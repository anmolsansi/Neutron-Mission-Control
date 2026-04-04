import { NextRequest, NextResponse } from 'next/server';
import { getTask, updateTask, deleteTask, logActivity } from '@/lib/db';
import { badRequest, sanitizeTaskPatch } from '@/lib/validators';

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const task = getTask(id);
  if (!task) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json(task);
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await request.json();
  const existing = getTask(id);
  if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  const parsed = sanitizeTaskPatch(body);
  if ('error' in parsed) return badRequest(parsed.error ?? 'Bad request');

  const updated = updateTask(id, parsed.value);

  if (parsed.value.status && parsed.value.status !== existing.status) {
    logActivity({
      task_id: id,
      agent_id: body.updated_by || 'system',
      action: 'status_change',
      summary: `Task ${id} moved from ${existing.status} to ${parsed.value.status}`,
    });
  }

  return NextResponse.json(updated);
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const deleted = deleteTask(id);
  if (!deleted) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json({ success: true });
}
