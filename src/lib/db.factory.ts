// db.factory.ts — returns the appropriate DbAdapter based on DB_MODE env var
import { DbAdapter } from "./db.supabase";
import * as local from "./db";

function makeLocalAdapter(): DbAdapter {
  return {
    async getTasks() { return local.getTasks(); },
    async getTask(id) { return local.getTask(id); },
    async createTask(task) { return local.createTask(task); },
    async updateTask(id, updates) { return local.updateTask(id, updates); },
    async deleteTask(id) { return local.deleteTask(id); },

    async getAgents() { return local.getAgents(); },
    async updateAgent(id, updates) { return local.updateAgent(id, updates); },

    async getProjects() { return local.getProjects(); },
    async createProject(project) { return local.createProject(project); },
    async updateProject(id, updates) { return local.updateProject(id, updates); },
    async deleteProject(id) { return local.deleteProject(id); },

    async getNotes() { return local.getNotes(); },
    async createNote(note) { return local.createNote(note); },
    async updateNote(id, updates) { return local.updateNote(id, updates); },
    async deleteNote(id) { return local.deleteNote(id); },

    async getMemoryItems() { return local.getMemoryItems(); },
    async createMemoryItem(item) { return local.createMemoryItem(item); },
    async updateMemoryItem(id, updates) { return local.updateMemoryItem(id, updates); },
    async deleteMemoryItem(id) { return local.deleteMemoryItem(id); },

    async getActivityLogs() { return local.getActivityLogs(); },
    async logActivity(entry) { local.logActivity(entry); },

    async getScheduledJobs() { return local.getScheduledJobs(); },
    async createScheduledJob(job) { return local.createScheduledJob(job); },
    async updateScheduledJob(id, updates) { return local.updateScheduledJob(id, updates); },
    async deleteScheduledJob(id) { return local.deleteScheduledJob(id); },

    async getFiles() { return local.getFiles(); },
    async createFile(file) { return local.createFile(file); },
    async updateFile(id, updates) { return local.updateFile(id, updates); },
    async deleteFile(id) { return local.deleteFile(id); },
  };
}

export function getDb(): DbAdapter {
  const mode = process.env.DB_MODE || "local";

  if (mode === "supabase") {
    const url = process.env.SUPABASE_URL;
    const anonKey = process.env.SUPABASE_ANON_KEY;
    if (!url || !anonKey) {
      throw new Error("DB_MODE=supabase requires SUPABASE_URL and SUPABASE_ANON_KEY to be set.");
    }
    // Dynamic import to avoid loading Supabase client in local mode
    const { createSupabaseDb } = require("./db.supabase");
    return createSupabaseDb({ url, anonKey });
  }

  return makeLocalAdapter();
}
