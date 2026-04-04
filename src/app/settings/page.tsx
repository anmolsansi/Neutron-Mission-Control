"use client";
import { useEffect, useState } from "react";

interface AppSettings {
  db_mode: string;
  app_name: string;
}

interface CollectionCounts {
  tasks: number;
  agents: number;
  projects: number;
  notes: number;
  memory_items: number;
  activity_logs: number;
  scheduled_jobs: number;
  files: number;
}

const PHASE2_TABLES = [
  { name: "tasks", description: "Task tracking with status, priority, assignees, tags" },
  { name: "projects", description: "Project groupings with color and progress" },
  { name: "notes", description: "Free-form notes linked to projects" },
  { name: "memory_items", description: "Agent memory / knowledge base entries" },
  { name: "activity_logs", description: "Audit trail for task and entity changes" },
  { name: "agents", description: "Agent roster with status and focus" },
  { name: "scheduled_jobs", description: "Cron-based job definitions with agent links" },
  { name: "files", description: "Uploaded file records with task links" },
];

export default function SettingsPage() {
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [counts, setCounts] = useState<CollectionCounts | null>(null);

  useEffect(() => {
    fetch("/api/settings").then(r => r.json()).then(setSettings).catch(() => {});

    Promise.all([
      fetch("/api/tasks").then(r => r.json()).catch(() => []),
      fetch("/api/agents").then(r => r.json()).catch(() => []),
      fetch("/api/projects").then(r => r.json()).catch(() => []),
      fetch("/api/notes").then(r => r.json()).catch(() => []),
      fetch("/api/memory").then(r => r.json()).catch(() => []),
      fetch("/api/activity").then(r => r.json()).catch(() => []),
      fetch("/api/scheduled").then(r => r.json()).catch(() => []),
      fetch("/api/files").then(r => r.json()).catch(() => []),
    ]).then(([tasks, agents, projects, notes, memory, activity, scheduled, files]) => {
      setCounts({
        tasks: tasks.length,
        agents: agents.length,
        projects: projects.length,
        notes: notes.length,
        memory_items: memory.length,
        activity_logs: activity.length,
        scheduled_jobs: scheduled.length,
        files: files.length,
      });
    });
  }, []);

  return (
    <div className="space-y-6 max-w-3xl">
      <h2 className="text-2xl font-bold text-white">Settings</h2>

      <div className="bg-zinc-800 border border-zinc-700 rounded-lg p-4 space-y-3">
        <h3 className="font-medium text-zinc-100">App Config</h3>
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="bg-zinc-900 rounded-md p-3 border border-zinc-700">
            <div className="text-zinc-500 text-xs mb-1">App name</div>
            <div className="text-zinc-200">{settings?.app_name ?? "Loading..."}</div>
          </div>
          <div className="bg-zinc-900 rounded-md p-3 border border-zinc-700">
            <div className="text-zinc-500 text-xs mb-1">DB mode</div>
            <div className="text-zinc-200 font-mono">{settings?.db_mode ?? "Loading..."}</div>
          </div>
        </div>
      </div>

      <div className="bg-zinc-800 border border-zinc-700 rounded-lg p-4 space-y-3">
        <h3 className="font-medium text-zinc-100">Data Health</h3>
        {counts ? (
          <div className="grid grid-cols-2 gap-2">
            {Object.entries(counts).map(([key, value]) => (
              <div key={key} className="flex justify-between bg-zinc-700 rounded px-3 py-2">
                <span className="text-sm text-zinc-400">{key.replace(/_/g, " ")}</span>
                <span className="text-sm font-mono text-zinc-200">{value}</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-zinc-500 text-sm">Loading...</p>
        )}
      </div>

      <div className="bg-zinc-800 border border-zinc-700 rounded-lg p-4 space-y-3">
        <div className="flex items-center gap-2">
          <h3 className="font-medium text-zinc-100">Phase 2 Schema Ready</h3>
          <span className="text-xs bg-green-500/20 text-green-400 border border-green-500/30 px-2 py-0.5 rounded">8 tables</span>
        </div>
        <p className="text-xs text-zinc-500">SQL schema available in <code className="font-mono">docs/supabase-schema.sql</code>. Switch to Supabase by setting <code className="font-mono">DB_MODE=supabase</code>.</p>
        <div className="space-y-2">
          {PHASE2_TABLES.map(t => (
            <div key={t.name} className="flex gap-3 text-sm">
              <code className="text-zinc-300 font-mono w-36 shrink-0">{t.name}</code>
              <span className="text-zinc-500">{t.description}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-zinc-800 border border-zinc-700 rounded-lg p-4 space-y-3">
        <h3 className="font-medium text-zinc-100">API Hardening</h3>
        <ul className="list-disc pl-5 text-sm text-zinc-400 space-y-1">
          <li>Input validation on create/update routes for tasks, projects, notes, and memory.</li>
          <li>Task status changes are constrained to known workflow states.</li>
          <li>No external sync, remote writes, or secret-backed services in local mode.</li>
          <li>JSON persistence uses atomic temp-file writes before rename.</li>
          <li>File uploads are isolated to <code className="font-mono">data/uploads/</code>.</li>
        </ul>
      </div>
    </div>
  );
}
