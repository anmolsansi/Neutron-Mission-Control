export interface Task {
  id: string;
  title: string;
  description?: string;
  status: "Inbox" | "Planned" | "In Progress" | "Waiting" | "Blocked" | "Review" | "Done" | "Recurring";
  priority: "critical" | "high" | "medium" | "low" | "none";
  project?: string;
  requester?: string;
  created_by: string;
  assigned_to: string;
  supervising_agent?: string;
  task_type?: string;
  parent_task_id?: string;
  depends_on?: string[];
  source?: string;
  tags?: string[];
  review_required?: boolean;
  review_owner?: string;
  blocker_reason?: string;
  created_at: string;
  updated_at: string;
  started_at?: string;
  completed_at?: string;
  due_at?: string;
  scheduled_job_id?: string;
  linked_note_ids?: string[];
  linked_memory_ids?: string[];
  linked_file_ids?: string[];
  last_activity_at: string;
  last_activity_summary?: string;
  kind?: string;
  details?: string;
}

export interface Agent {
  id: string;
  name: string;
  role: string;
  current_focus: string | null;
  status: "active" | "idle" | "offline";
  last_seen: string | null;
}

export interface Project {
  id: string;
  name: string;
  description?: string;
  status: "active" | "paused" | "done";
  color?: string;
  created_at: string;
  updated_at: string;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  project?: string;
  tags?: string[];
  created_at: string;
  updated_at: string;
}

export interface MemoryItem {
  id: string;
  title: string;
  content: string;
  tags?: string[];
  source?: string;
  created_at: string;
  updated_at: string;
}

export interface ActivityLog {
  id: string;
  task_id?: string;
  agent_id?: string;
  action: string;
  summary: string;
  created_at: string;
}

export interface ScheduledJob {
  id: string;
  name: string;
  agent_id: string;
  cron_expression: string;
  next_run?: string;
  last_run?: string;
  last_run_result?: string;
  status: "active" | "paused" | "failed";
  linked_task_id?: string;
  created_at: string;
}

export interface FileRecord {
  id: string;
  name: string;
  size: number;
  type: string;
  uploaded_at: string;
  linked_to?: string;
  path: string;
}

export interface DashboardStats {
  total_open: number;
  in_progress: number;
  waiting: number;
  blocked: number;
  review: number;
  done_today: number;
  active_agents: number;
  unassigned: number;
  waiting_on_human: number;
  top_priorities: Task[];
  recent_activity: ActivityLog[];
}
