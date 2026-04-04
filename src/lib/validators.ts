import { Agent, MemoryItem, Note, Project, Task } from "./types";

export const TASK_STATUSES: Task["status"][] = [
  "Inbox",
  "Planned",
  "In Progress",
  "Waiting",
  "Blocked",
  "Review",
  "Done",
  "Recurring",
];

export const TASK_PRIORITIES: Task["priority"][] = ["critical", "high", "medium", "low", "none"];
export const PROJECT_STATUSES: Project["status"][] = ["active", "paused", "done"];
export const AGENT_STATUSES: Agent["status"][] = ["active", "idle", "offline"];
export const SCHEDULED_JOB_STATUSES = ["active", "paused", "failed"] as const;

export function asTrimmedString(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

export function asStringArray(value: unknown): string[] | undefined {
  if (!Array.isArray(value)) return undefined;
  return value
    .map((item) => (typeof item === "string" ? item.trim() : ""))
    .filter(Boolean);
}

export function isTaskStatus(value: unknown): value is Task["status"] {
  return typeof value === "string" && TASK_STATUSES.includes(value as Task["status"]);
}

export function isTaskPriority(value: unknown): value is Task["priority"] {
  return typeof value === "string" && TASK_PRIORITIES.includes(value as Task["priority"]);
}

export function isProjectStatus(value: unknown): value is Project["status"] {
  return typeof value === "string" && PROJECT_STATUSES.includes(value as Project["status"]);
}

export function isAgentStatus(value: unknown): value is Agent["status"] {
  return typeof value === "string" && AGENT_STATUSES.includes(value as Agent["status"]);
}

export function badRequest(message: string) {
  return Response.json({ error: message }, { status: 400 });
}

export function sanitizeTaskCreate(body: any) {
  const title = asTrimmedString(body?.title);
  if (!title) return { error: "Task title is required." };

  const status = body?.status;
  if (status !== undefined && !isTaskStatus(status)) {
    return { error: `Invalid task status: ${String(status)}` };
  }

  const priority = body?.priority;
  if (priority !== undefined && !isTaskPriority(priority)) {
    return { error: `Invalid task priority: ${String(priority)}` };
  }

  return {
    value: {
      title,
      description: asTrimmedString(body?.description),
      status: isTaskStatus(status) ? status : undefined,
      priority: isTaskPriority(priority) ? priority : undefined,
      project: asTrimmedString(body?.project),
      created_by: asTrimmedString(body?.created_by),
      assigned_to: asTrimmedString(body?.assigned_to),
      tags: asStringArray(body?.tags) ?? [],
      kind: asTrimmedString(body?.kind),
      details: asTrimmedString(body?.details),
    },
  };
}

export function sanitizeTaskPatch(body: any) {
  const updates: Partial<Task> = {};

  if (body?.title !== undefined) {
    const title = asTrimmedString(body.title);
    if (!title) return { error: "Task title cannot be empty." };
    updates.title = title;
  }

  if (body?.description !== undefined) updates.description = asTrimmedString(body.description);
  if (body?.project !== undefined) updates.project = asTrimmedString(body.project);
  if (body?.assigned_to !== undefined) updates.assigned_to = asTrimmedString(body.assigned_to) ?? "";
  if (body?.details !== undefined) updates.details = asTrimmedString(body.details);
  if (body?.kind !== undefined) updates.kind = asTrimmedString(body.kind);
  if (body?.tags !== undefined) updates.tags = asStringArray(body.tags) ?? [];

  if (body?.status !== undefined) {
    if (!isTaskStatus(body.status)) return { error: `Invalid task status: ${String(body.status)}` };
    updates.status = body.status;
    if (body.status === "Done") updates.completed_at = new Date().toISOString();
    if (body.status === "In Progress") updates.started_at = new Date().toISOString();
  }

  if (body?.priority !== undefined) {
    if (!isTaskPriority(body.priority)) return { error: `Invalid task priority: ${String(body.priority)}` };
    updates.priority = body.priority;
  }

  return { value: updates };
}

export function sanitizeNoteCreate(body: any) {
  const title = asTrimmedString(body?.title);
  if (!title) return { error: "Note title is required." };
  return {
    value: {
      title,
      content: typeof body?.content === "string" ? body.content : "",
      project: asTrimmedString(body?.project),
      tags: asStringArray(body?.tags) ?? [],
    } satisfies Partial<Note>,
  };
}

export function sanitizeNotePatch(body: any) {
  const updates: Partial<Note> = {};
  if (body?.title !== undefined) {
    const title = asTrimmedString(body.title);
    if (!title) return { error: "Note title cannot be empty." };
    updates.title = title;
  }
  if (body?.content !== undefined) updates.content = typeof body.content === "string" ? body.content : "";
  if (body?.project !== undefined) updates.project = asTrimmedString(body.project);
  if (body?.tags !== undefined) updates.tags = asStringArray(body.tags) ?? [];
  return { value: updates };
}

export function sanitizeMemoryCreate(body: any) {
  const title = asTrimmedString(body?.title);
  if (!title) return { error: "Memory title is required." };
  return {
    value: {
      title,
      content: typeof body?.content === "string" ? body.content : "",
      tags: asStringArray(body?.tags) ?? [],
      source: asTrimmedString(body?.source),
    } satisfies Partial<MemoryItem>,
  };
}

export function sanitizeMemoryPatch(body: any) {
  const updates: Partial<MemoryItem> = {};
  if (body?.title !== undefined) {
    const title = asTrimmedString(body.title);
    if (!title) return { error: "Memory title cannot be empty." };
    updates.title = title;
  }
  if (body?.content !== undefined) updates.content = typeof body.content === "string" ? body.content : "";
  if (body?.tags !== undefined) updates.tags = asStringArray(body.tags) ?? [];
  if (body?.source !== undefined) updates.source = asTrimmedString(body.source);
  return { value: updates };
}

export function sanitizeProjectCreate(body: any) {
  const name = asTrimmedString(body?.name);
  if (!name) return { error: "Project name is required." };
  if (body?.status !== undefined && !isProjectStatus(body.status)) {
    return { error: `Invalid project status: ${String(body.status)}` };
  }
  return {
    value: {
      name,
      description: asTrimmedString(body?.description),
      status: isProjectStatus(body?.status) ? body.status : undefined,
    } satisfies Partial<Project>,
  };
}
