// Supabase adapter — placeholder implementation
// To activate: set DB_MODE=supabase, SUPABASE_URL, SUPABASE_ANON_KEY in .env.local
// Then replace placeholder comments with real Supabase client calls.

import {
  Task,
  Agent,
  Project,
  Note,
  MemoryItem,
  ActivityLog,
  ScheduledJob,
  FileRecord,
} from "./types";

export interface DbAdapter {
  // Tasks
  getTasks(): Promise<Task[]>;
  getTask(id: string): Promise<Task | undefined>;
  createTask(task: Task): Promise<Task>;
  updateTask(id: string, updates: Partial<Task>): Promise<Task | null>;
  deleteTask(id: string): Promise<boolean>;

  // Agents
  getAgents(): Promise<Agent[]>;
  updateAgent(id: string, updates: Partial<Agent>): Promise<Agent | null>;

  // Projects
  getProjects(): Promise<Project[]>;
  createProject(project: Project): Promise<Project>;
  updateProject(id: string, updates: Partial<Project>): Promise<Project | null>;
  deleteProject(id: string): Promise<boolean>;

  // Notes
  getNotes(): Promise<Note[]>;
  createNote(note: Note): Promise<Note>;
  updateNote(id: string, updates: Partial<Note>): Promise<Note | null>;
  deleteNote(id: string): Promise<boolean>;

  // Memory
  getMemoryItems(): Promise<MemoryItem[]>;
  createMemoryItem(item: MemoryItem): Promise<MemoryItem>;
  updateMemoryItem(id: string, updates: Partial<MemoryItem>): Promise<MemoryItem | null>;
  deleteMemoryItem(id: string): Promise<boolean>;

  // Activity
  getActivityLogs(): Promise<ActivityLog[]>;
  logActivity(entry: Omit<ActivityLog, "id" | "created_at">): Promise<void>;

  // Scheduled jobs
  getScheduledJobs(): Promise<ScheduledJob[]>;
  createScheduledJob(job: ScheduledJob): Promise<ScheduledJob>;
  updateScheduledJob(id: string, updates: Partial<ScheduledJob>): Promise<ScheduledJob | null>;
  deleteScheduledJob(id: string): Promise<boolean>;

  // Files
  getFiles(): Promise<FileRecord[]>;
  createFile(file: FileRecord): Promise<FileRecord>;
  updateFile(id: string, updates: Partial<FileRecord>): Promise<FileRecord | null>;
  deleteFile(id: string): Promise<boolean>;
}

export function createSupabaseDb({ url, anonKey }: { url: string; anonKey: string }): DbAdapter {
  // TODO: import { createClient } from "@supabase/supabase-js"
  // const supabase = createClient(url, anonKey)
  void url;
  void anonKey;

  return {
    async getTasks() {
      // TODO: const { data } = await supabase.from("tasks").select("*")
      // return data ?? []
      return [];
    },
    async getTask(id) {
      // TODO: const { data } = await supabase.from("tasks").select("*").eq("id", id).single()
      // return data ?? undefined
      void id;
      return undefined;
    },
    async createTask(task) {
      // TODO: await supabase.from("tasks").insert(task)
      return task;
    },
    async updateTask(id, updates) {
      // TODO: const { data } = await supabase.from("tasks").update(updates).eq("id", id).select().single()
      // return data ?? null
      void id; void updates;
      return null;
    },
    async deleteTask(id) {
      // TODO: await supabase.from("tasks").delete().eq("id", id)
      void id;
      return false;
    },

    async getAgents() {
      // TODO: const { data } = await supabase.from("agents").select("*")
      return [];
    },
    async updateAgent(id, updates) {
      // TODO: const { data } = await supabase.from("agents").update(updates).eq("id", id).select().single()
      void id; void updates;
      return null;
    },

    async getProjects() {
      // TODO: const { data } = await supabase.from("projects").select("*")
      return [];
    },
    async createProject(project) {
      // TODO: await supabase.from("projects").insert(project)
      return project;
    },
    async updateProject(id, updates) {
      // TODO: const { data } = await supabase.from("projects").update(updates).eq("id", id).select().single()
      void id; void updates;
      return null;
    },
    async deleteProject(id) {
      // TODO: await supabase.from("projects").delete().eq("id", id)
      void id;
      return false;
    },

    async getNotes() {
      // TODO: const { data } = await supabase.from("notes").select("*")
      return [];
    },
    async createNote(note) {
      // TODO: await supabase.from("notes").insert(note)
      return note;
    },
    async updateNote(id, updates) {
      // TODO: const { data } = await supabase.from("notes").update(updates).eq("id", id).select().single()
      void id; void updates;
      return null;
    },
    async deleteNote(id) {
      // TODO: await supabase.from("notes").delete().eq("id", id)
      void id;
      return false;
    },

    async getMemoryItems() {
      // TODO: const { data } = await supabase.from("memory_items").select("*")
      return [];
    },
    async createMemoryItem(item) {
      // TODO: await supabase.from("memory_items").insert(item)
      return item;
    },
    async updateMemoryItem(id, updates) {
      // TODO: const { data } = await supabase.from("memory_items").update(updates).eq("id", id).select().single()
      void id; void updates;
      return null;
    },
    async deleteMemoryItem(id) {
      // TODO: await supabase.from("memory_items").delete().eq("id", id)
      void id;
      return false;
    },

    async getActivityLogs() {
      // TODO: const { data } = await supabase.from("activity_logs").select("*").order("created_at", { ascending: false }).limit(1000)
      return [];
    },
    async logActivity(entry) {
      // TODO: await supabase.from("activity_logs").insert({ ...entry, id: crypto.randomUUID(), created_at: new Date().toISOString() })
      void entry;
    },

    async getScheduledJobs() {
      // TODO: const { data } = await supabase.from("scheduled_jobs").select("*")
      return [];
    },
    async createScheduledJob(job) {
      // TODO: await supabase.from("scheduled_jobs").insert(job)
      return job;
    },
    async updateScheduledJob(id, updates) {
      // TODO: const { data } = await supabase.from("scheduled_jobs").update(updates).eq("id", id).select().single()
      void id; void updates;
      return null;
    },
    async deleteScheduledJob(id) {
      // TODO: await supabase.from("scheduled_jobs").delete().eq("id", id)
      void id;
      return false;
    },

    async getFiles() {
      // TODO: const { data } = await supabase.from("files").select("*")
      return [];
    },
    async createFile(file) {
      // TODO: await supabase.from("files").insert(file)
      return file;
    },
    async updateFile(id, updates) {
      // TODO: const { data } = await supabase.from("files").update(updates).eq("id", id).select().single()
      void id; void updates;
      return null;
    },
    async deleteFile(id) {
      // TODO: await supabase.from("files").delete().eq("id", id)
      void id;
      return false;
    },
  };
}
