import { NextRequest, NextResponse } from 'next/server';
import { getNotes, createNote } from '@/lib/db';
import { Note } from '@/lib/types';
import { badRequest, sanitizeNoteCreate } from '@/lib/validators';
import { v4 as uuidv4 } from 'uuid';

export async function GET() {
  return NextResponse.json(getNotes());
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const parsed = sanitizeNoteCreate(body);
  if ('error' in parsed) return badRequest(parsed.error ?? 'Bad request');

  const now = new Date().toISOString();
  const note: Note = {
    id: `note-${uuidv4().slice(0, 8)}`,
    title: parsed.value.title,
    content: parsed.value.content || '',
    project: parsed.value.project,
    tags: parsed.value.tags || [],
    created_at: now,
    updated_at: now,
  };
  return NextResponse.json(createNote(note), { status: 201 });
}
