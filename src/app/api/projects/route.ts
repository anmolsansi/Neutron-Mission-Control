import { NextRequest, NextResponse } from 'next/server';
import { getProjects, createProject } from '@/lib/db';
import { Project } from '@/lib/types';
import { badRequest, sanitizeProjectCreate } from '@/lib/validators';
import { v4 as uuidv4 } from 'uuid';

export async function GET() {
  return NextResponse.json(getProjects());
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const parsed = sanitizeProjectCreate(body);
  if ('error' in parsed) return badRequest(parsed.error ?? 'Bad request');

  const now = new Date().toISOString();
  const project: Project = {
    id: `proj-${uuidv4().slice(0, 8)}`,
    name: parsed.value.name,
    description: parsed.value.description,
    status: parsed.value.status || 'active',
    created_at: now,
    updated_at: now,
  };
  return NextResponse.json(createProject(project), { status: 201 });
}
