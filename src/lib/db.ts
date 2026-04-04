// src/lib/db.ts
import fs from 'fs';
import path from 'path';
import { Task, Agent, Project, Note, MemoryItem, ActivityLog, ScheduledJob, FileRecord } from './types';

const DATA_DIR = path.join(process.cwd(), 'data');

function readJson<T>(filename: string): T[] {
  const filePath = path.join(DATA_DIR, filename);
  if (!fs.existsSync(filePath)) return [];
  try {
    const raw = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(raw) as T[];
  } catch {
    return [];
  }
}

function writeJson<T>(filename: string, data: T[]): void {
  const filePath = path.join(DATA_DIR, filename);
  const tmpPath = filePath + '.tmp';
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf-8');
  fs.renameSync(tmpPath, filePath);
}

// Tasks
export const getTasks = (): Task[] => readJson<Task>('tasks.json');
export const saveTasks = (tasks: Task[]): void => writeJson('tasks.json', tasks);
export const getTask = (id: string): Task | undefined => getTasks().find(t => t.id === id);
export const createTask = (task: Task): Task => {
  const tasks = getTasks();
  tasks.push(task);
  saveTasks(tasks);
  return task;
};
export const updateTask = (id: string, updates: Partial<Task>): Task | null => {
  const tasks = getTasks();
  const idx = tasks.findIndex(t => t.id === id);
  if (idx === -1) return null;
  tasks[idx] = { ...tasks[idx], ...updates, updated_at: new Date().toISOString(), last_activity_at: new Date().toISOString() };
  saveTasks(tasks);
  return tasks[idx];
};
export const deleteTask = (id: string): boolean => {
  const tasks = getTasks();
  const filtered = tasks.filter(t => t.id !== id);
  if (filtered.length === tasks.length) return false;
  saveTasks(filtered);
  return true;
};

// Agents
export const getAgents = (): Agent[] => readJson<Agent>('agents.json');
export const saveAgents = (agents: Agent[]): void => writeJson('agents.json', agents);
export const updateAgent = (id: string, updates: Partial<Agent>): Agent | null => {
  const agents = getAgents();
  const idx = agents.findIndex(a => a.id === id);
  if (idx === -1) return null;
  agents[idx] = { ...agents[idx], ...updates };
  saveAgents(agents);
  return agents[idx];
};

// Projects
export const getProjects = (): Project[] => readJson<Project>('projects.json');
export const saveProjects = (projects: Project[]): void => writeJson('projects.json', projects);
export const createProject = (project: Project): Project => {
  const projects = getProjects();
  projects.push(project);
  saveProjects(projects);
  return project;
};
export const updateProject = (id: string, updates: Partial<Project>): Project | null => {
  const projects = getProjects();
  const idx = projects.findIndex(p => p.id === id);
  if (idx === -1) return null;
  projects[idx] = { ...projects[idx], ...updates, updated_at: new Date().toISOString() };
  saveProjects(projects);
  return projects[idx];
};
export const deleteProject = (id: string): boolean => {
  const projects = getProjects();
  const filtered = projects.filter(p => p.id !== id);
  if (filtered.length === projects.length) return false;
  saveProjects(filtered);
  return true;
};

// Notes
export const getNotes = (): Note[] => readJson<Note>('notes.json');
export const saveNotes = (notes: Note[]): void => writeJson('notes.json', notes);
export const createNote = (note: Note): Note => {
  const notes = getNotes();
  notes.push(note);
  saveNotes(notes);
  return note;
};
export const updateNote = (id: string, updates: Partial<Note>): Note | null => {
  const notes = getNotes();
  const idx = notes.findIndex(n => n.id === id);
  if (idx === -1) return null;
  notes[idx] = { ...notes[idx], ...updates, updated_at: new Date().toISOString() };
  saveNotes(notes);
  return notes[idx];
};
export const deleteNote = (id: string): boolean => {
  const notes = getNotes();
  const filtered = notes.filter(n => n.id !== id);
  if (filtered.length === notes.length) return false;
  saveNotes(filtered);
  return true;
};

// Memory Items
export const getMemoryItems = (): MemoryItem[] => readJson<MemoryItem>('memory_items.json');
export const saveMemoryItems = (items: MemoryItem[]): void => writeJson('memory_items.json', items);
export const createMemoryItem = (item: MemoryItem): MemoryItem => {
  const items = getMemoryItems();
  items.push(item);
  saveMemoryItems(items);
  return item;
};
export const updateMemoryItem = (id: string, updates: Partial<MemoryItem>): MemoryItem | null => {
  const items = getMemoryItems();
  const idx = items.findIndex(m => m.id === id);
  if (idx === -1) return null;
  items[idx] = { ...items[idx], ...updates, updated_at: new Date().toISOString() };
  saveMemoryItems(items);
  return items[idx];
};
export const deleteMemoryItem = (id: string): boolean => {
  const items = getMemoryItems();
  const filtered = items.filter(m => m.id !== id);
  if (filtered.length === items.length) return false;
  saveMemoryItems(filtered);
  return true;
};

// Activity Logs
export const getActivityLogs = (): ActivityLog[] => readJson<ActivityLog>('activity_logs.json');
export const logActivity = (entry: Omit<ActivityLog, 'id' | 'created_at'>): void => {
  const logs = getActivityLogs();
  const newEntry: ActivityLog = {
    ...entry,
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    created_at: new Date().toISOString(),
  };
  logs.unshift(newEntry);
  // Keep last 1000
  writeJson('activity_logs.json', logs.slice(0, 1000));
};

// Scheduled Jobs
export const getScheduledJobs = (): ScheduledJob[] => readJson<ScheduledJob>('scheduled_jobs.json');
export const saveScheduledJobs = (jobs: ScheduledJob[]): void => writeJson('scheduled_jobs.json', jobs);
export const createScheduledJob = (job: ScheduledJob): ScheduledJob => {
  const jobs = getScheduledJobs();
  jobs.push(job);
  saveScheduledJobs(jobs);
  return job;
};
export const updateScheduledJob = (id: string, updates: Partial<ScheduledJob>): ScheduledJob | null => {
  const jobs = getScheduledJobs();
  const idx = jobs.findIndex(j => j.id === id);
  if (idx === -1) return null;
  jobs[idx] = { ...jobs[idx], ...updates };
  saveScheduledJobs(jobs);
  return jobs[idx];
};
export const deleteScheduledJob = (id: string): boolean => {
  const jobs = getScheduledJobs();
  const filtered = jobs.filter(j => j.id !== id);
  if (filtered.length === jobs.length) return false;
  saveScheduledJobs(filtered);
  return true;
};

// Files
export const getFiles = (): FileRecord[] => readJson<FileRecord>('files.json');
export const saveFiles = (files: FileRecord[]): void => writeJson('files.json', files);
export const createFile = (file: FileRecord): FileRecord => {
  const files = getFiles();
  files.push(file);
  saveFiles(files);
  return file;
};
export const updateFile = (id: string, updates: Partial<FileRecord>): FileRecord | null => {
  const files = getFiles();
  const idx = files.findIndex(f => f.id === id);
  if (idx === -1) return null;
  files[idx] = { ...files[idx], ...updates };
  saveFiles(files);
  return files[idx];
};
export const deleteFile = (id: string): boolean => {
  const files = getFiles();
  const filtered = files.filter(f => f.id !== id);
  if (filtered.length === files.length) return false;
  saveFiles(filtered);
  return true;
};
