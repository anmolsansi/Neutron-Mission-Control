import { NextRequest, NextResponse } from 'next/server';
import { getScheduledJobs, createScheduledJob } from '@/lib/db';
import { ScheduledJob } from '@/lib/types';
import { v4 as uuidv4 } from 'uuid';

export async function GET() {
  return NextResponse.json(getScheduledJobs());
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  if (!body.name?.trim()) return NextResponse.json({ error: "Name is required" }, { status: 400 });
  if (!body.agent_id?.trim()) return NextResponse.json({ error: "agent_id is required" }, { status: 400 });
  if (!body.cron_expression?.trim()) return NextResponse.json({ error: "cron_expression is required" }, { status: 400 });

  const job: ScheduledJob = {
    id: `job-${uuidv4().slice(0, 8)}`,
    name: body.name.trim(),
    agent_id: body.agent_id.trim(),
    cron_expression: body.cron_expression.trim(),
    status: "active",
    linked_task_id: body.linked_task_id?.trim() || undefined,
    created_at: new Date().toISOString(),
  };
  return NextResponse.json(createScheduledJob(job), { status: 201 });
}
