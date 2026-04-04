-- Mission Control — Supabase Schema
-- Run this in the Supabase SQL editor to create all tables.
-- Matches the TypeScript interfaces in src/lib/types.ts

create extension if not exists "uuid-ossp";

-- Tasks
create table if not exists tasks (
  id text primary key,
  title text not null,
  description text,
  status text not null check (status in ('Inbox','Planned','In Progress','Waiting','Blocked','Review','Done','Recurring')),
  priority text not null check (priority in ('critical','high','medium','low','none')),
  project text,
  requester text,
  created_by text not null default 'system',
  assigned_to text not null default 'unassigned',
  supervising_agent text,
  task_type text,
  parent_task_id text,
  depends_on text[],
  source text,
  tags text[],
  review_required boolean default false,
  review_owner text,
  blocker_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  started_at timestamptz,
  completed_at timestamptz,
  due_at timestamptz,
  scheduled_job_id text,
  linked_note_ids text[],
  linked_memory_ids text[],
  linked_file_ids text[],
  last_activity_at timestamptz not null default now(),
  last_activity_summary text,
  kind text,
  details text
);

-- Projects
create table if not exists projects (
  id text primary key,
  name text not null,
  description text,
  status text not null check (status in ('active','paused','done')) default 'active',
  color text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Notes
create table if not exists notes (
  id text primary key,
  title text not null,
  content text not null default '',
  project text,
  tags text[],
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Memory items
create table if not exists memory_items (
  id text primary key,
  title text not null,
  content text not null default '',
  tags text[],
  source text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Activity logs
create table if not exists activity_logs (
  id text primary key,
  task_id text,
  agent_id text,
  action text not null,
  summary text not null,
  created_at timestamptz not null default now()
);

create index if not exists activity_logs_created_at_idx on activity_logs (created_at desc);

-- Agents
create table if not exists agents (
  id text primary key,
  name text not null,
  role text not null,
  current_focus text,
  status text not null check (status in ('active','idle','offline')) default 'idle',
  last_seen timestamptz
);

-- Scheduled jobs
create table if not exists scheduled_jobs (
  id text primary key,
  name text not null,
  agent_id text not null,
  cron_expression text not null,
  next_run timestamptz,
  last_run timestamptz,
  last_run_result text,
  status text not null check (status in ('active','paused','failed')) default 'active',
  linked_task_id text,
  created_at timestamptz not null default now()
);

-- Files
create table if not exists files (
  id text primary key,
  name text not null,
  size bigint not null,
  type text not null,
  uploaded_at timestamptz not null default now(),
  linked_to text,
  path text not null
);
