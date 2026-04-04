import { NextRequest, NextResponse } from 'next/server';
import { getTask, updateTask, logActivity } from '@/lib/db';
import { badRequest, isTaskStatus } from '@/lib/validators';

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await request.json();
  const { status } = body;
  if (!isTaskStatus(status)) return badRequest(`Invalid task status: ${String(status)}`);

  const existing = getTask(id);
  if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  const updated = updateTask(id, { status });

  logActivity({
    task_id: id,
    agent_id: 'system',
    action: 'move',
    summary: `Task "${existing.title}" moved from ${existing.status} to ${status}`,
  });

  return NextResponse.json(updated);
}
