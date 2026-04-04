import { NextRequest, NextResponse } from 'next/server';
import { getTasks, createTask } from '@/lib/db';
import { Task } from '@/lib/types';
import { badRequest, sanitizeTaskCreate } from '@/lib/validators';
import { v4 as uuidv4 } from 'uuid';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  let tasks = getTasks();

  const status = searchParams.get('status');
  const assigned_to = searchParams.get('assigned_to');
  const priority = searchParams.get('priority');
  const project = searchParams.get('project');

  if (status) tasks = tasks.filter(t => t.status === status);
  if (assigned_to) tasks = tasks.filter(t => t.assigned_to === assigned_to);
  if (priority) tasks = tasks.filter(t => t.priority === priority);
  if (project) tasks = tasks.filter(t => t.project === project);

  return NextResponse.json(tasks);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const parsed = sanitizeTaskCreate(body);
  if ("error" in parsed) return badRequest(parsed.error ?? 'Bad request');

  const now = new Date().toISOString();
  const task: Task = {
    id: body.id || `task-${uuidv4().slice(0, 8)}`,
    title: parsed.value.title,
    description: parsed.value.description,
    status: parsed.value.status || 'Inbox',
    priority: parsed.value.priority || 'none',
    project: parsed.value.project,
    created_by: parsed.value.created_by || 'neutron',
    assigned_to: parsed.value.assigned_to || 'neutron',
    tags: parsed.value.tags || [],
    kind: parsed.value.kind,
    details: parsed.value.details,
    created_at: now,
    updated_at: now,
    last_activity_at: now,
  };
  const created = createTask(task);
  return NextResponse.json(created, { status: 201 });
}
