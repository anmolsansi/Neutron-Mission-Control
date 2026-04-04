# Mission Control

Mission Control is a localhost-only Next.js dashboard for running a small operator workflow over local JSON data.
It currently supports task tracking, project summaries, notes, memory items, agent visibility, activity history,
and a read-only view of the underlying collection files.

## Current v1 status

### Real today
- Dashboard with aggregated stats from local data
- Kanban board with drag/drop task movement
- Task create + edit flows
- Projects overview with progress derived from tasks
- Notes CRUD backed by `data/notes.json`
- Memory CRUD backed by `data/memory_items.json`
- Agents page backed by `data/agents.json`
- Activity feed backed by `data/activity_logs.json`
- Settings page showing storage mode, data health, and hardening notes
- Files page showing the actual local JSON collections in `data/`
- Local file-backed API routes with atomic writes in `src/lib/db.ts`
- Basic request validation for create/update APIs

### Partial
- Scheduled jobs page is real but currently read-only
- Activity logging exists for task moves/status changes, but not every entity mutation is logged yet
- Sample data is usable, but some seeded tasks are still legacy/demo content rather than Mission Control-native examples

### Mocked / deferred
- File uploads and attachments
- Scheduler execution / cron management UI
- Authentication and multi-user permissions
- External database, realtime sync, or cloud integrations
- Push integrations, secrets, and any non-localhost deployment flow

## Run locally

### Requirements
- Node.js 20+
- npm

### Install
```bash
npm install
```

### Start dev server
```bash
npm run dev
```

Open: [http://localhost:3000](http://localhost:3000)

### Production build check
```bash
npm run build
npm run start
```

### Lint
```bash
npm run lint
```

## Project structure

```text
src/
  app/
    page.tsx                  # Dashboard home
    kanban/page.tsx           # Task board
    activity/page.tsx         # Activity feed
    agents/page.tsx           # Agent roster + workload snapshot
    projects/page.tsx         # Project summaries
    notes/page.tsx            # Notes CRUD UI
    memory/page.tsx           # Memory CRUD UI
    scheduled/page.tsx        # Read-only scheduled jobs table
    files/page.tsx            # Read-only local collection explorer
    settings/page.tsx         # Storage mode + health + hardening summary
    api/
      activity/route.ts       # Activity feed API
      agents/route.ts         # Agent list API
      agents/[id]/route.ts    # Agent patch API
      dashboard/route.ts      # Aggregated dashboard stats
      files/route.ts          # Local collection metadata
      memory/route.ts         # Memory list/create
      memory/[id]/route.ts    # Memory update/delete
      notes/route.ts          # Notes list/create
      notes/[id]/route.ts     # Notes update/delete
      projects/route.ts       # Projects list/create
      scheduled/route.ts      # Scheduled jobs list
      tasks/route.ts          # Tasks list/create
      tasks/[id]/route.ts     # Task get/update/delete
      tasks/[id]/move/route.ts# Task move endpoint
  components/ui/              # UI primitives
  lib/
    db.ts                     # Local JSON read/write layer with atomic writes
    types.ts                  # Shared TS contracts
    validators.ts             # Request validation / sanitization

data/
  activity_logs.json
  agents.json
  memory_items.json
  notes.json
  projects.json
  scheduled_jobs.json
  tasks.json
```

## Architecture notes

- Persistence is local JSON only.
- `src/lib/db.ts` writes through a temp file and renames it to reduce partial-write risk.
- API handlers live under `src/app/api/*` and return JSON only.
- The app assumes single-user/local usage and is intentionally optimized for simplicity over distributed correctness.

## Quick audit summary

What was already solid:
- App scaffold and route structure existed
- Local JSON persistence already worked
- Main pages rendered and the app built successfully
- Core task/project/note/memory concepts were already present

Main gaps found:
- README overstated some implementation status and lacked exact reality/mocked boundaries
- Files page was only a placeholder
- API routes accepted mostly unchecked payloads
- Scheduled jobs were present in UI/API but not editable/executable
- Seed data is not yet fully aligned with Mission Control-specific workflows

## Recommended next steps

1. Replace legacy sample tasks with Mission Control-native seeded scenarios.
2. Add activity logging for notes, memory, projects, and deletes.
3. Add lightweight tests for validators and API happy/error paths.
4. Add project/task linking controls in the UI.
5. Decide whether scheduled jobs should remain read-only or get a minimal local create/pause flow.

## Phase 2

### What's new in Phase 2

- **Projects CRUD** — create/edit/delete with color picker and progress bar; "View tasks" links to kanban filtered by project.
- **Files** — drag-and-drop upload zone, file card list, per-file task linking, delete (removes from disk + records).
- **Scheduled jobs CRUD** — create/edit/delete/pause/resume jobs with agent dropdown; status badges (green/yellow/red).
- **Kanban improvements** — quick-filter bar (All / My Tasks / CEO / Agent / Blocked / Review / Waiting on Human), URL param sync (`?assignee=`, `?status=`, `?project=`), task detail drawer now shows due date, depends_on, blocker_reason.
- **Supabase adapter layer** — `src/lib/db.supabase.ts` defines the `DbAdapter` interface + `createSupabaseDb` factory. `src/lib/db.factory.ts` exports `getDb()` which returns local or Supabase adapter based on `DB_MODE`.
- **Settings page** — fetches `/api/settings` for db mode + app name; lists all Phase 2 tables with descriptions.
- **SQL schema** — `docs/supabase-schema.sql` has `CREATE TABLE` for all 8 collections.
- **.env.example** — documents all supported env vars.

### New API routes

| Route | Methods | Description |
|-------|---------|-------------|
| `/api/projects/[id]` | PATCH, DELETE | Update or delete a project |
| `/api/scheduled/[id]` | PATCH, DELETE | Update (incl. status toggle) or delete a job |
| `/api/files` | GET | List uploaded FileRecords |
| `/api/files/upload` | POST (FormData) | Upload a file to `data/uploads/` |
| `/api/files/[id]` | PATCH, DELETE | Update linked_to or delete file from disk + DB |
| `/api/settings` | GET | App name and DB mode |

### Switching to Supabase

1. Copy `.env.example` to `.env.local`
2. Set `DB_MODE=supabase`, `SUPABASE_URL`, and `SUPABASE_ANON_KEY`
3. Run `docs/supabase-schema.sql` in the Supabase SQL editor
4. Fill in the `TODO` placeholders in `src/lib/db.supabase.ts` with real Supabase client calls

## Daily log

| Date | Shipped |
|------|---------|
| 2026-04-03 | Baseline scaffold + local JSON app + dashboard/kanban/pages |
| 2026-04-03 | v1 hardening pass: request validation, real files page, clearer settings + README audit |
| 2026-04-04 | Phase 2: full CRUD on projects/scheduled/files, Supabase adapter layer, SQL schema, kanban filters |
