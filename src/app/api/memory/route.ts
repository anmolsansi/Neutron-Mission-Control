import { NextRequest, NextResponse } from 'next/server';
import { getMemoryItems, createMemoryItem } from '@/lib/db';
import { MemoryItem } from '@/lib/types';
import { badRequest, sanitizeMemoryCreate } from '@/lib/validators';
import { v4 as uuidv4 } from 'uuid';

export async function GET() {
  return NextResponse.json(getMemoryItems());
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const parsed = sanitizeMemoryCreate(body);
  if ('error' in parsed) return badRequest(parsed.error ?? 'Bad request');

  const now = new Date().toISOString();
  const item: MemoryItem = {
    id: `mem-${uuidv4().slice(0, 8)}`,
    title: parsed.value.title,
    content: parsed.value.content || '',
    tags: parsed.value.tags || [],
    source: parsed.value.source,
    created_at: now,
    updated_at: now,
  };
  return NextResponse.json(createMemoryItem(item), { status: 201 });
}
