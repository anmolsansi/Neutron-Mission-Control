import { NextRequest, NextResponse } from 'next/server';
import { updateNote, deleteNote } from '@/lib/db';
import { badRequest, sanitizeNotePatch } from '@/lib/validators';

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await request.json();
  const parsed = sanitizeNotePatch(body);
  if ('error' in parsed) return badRequest(parsed.error ?? 'Bad request');
  const updated = updateNote(id, parsed.value);
  if (!updated) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json(updated);
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const deleted = deleteNote(id);
  if (!deleted) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json({ success: true });
}
