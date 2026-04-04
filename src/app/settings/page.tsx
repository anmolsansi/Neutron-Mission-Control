"use client";
import { useEffect, useState } from "react";

interface CollectionCounts {
  tasks: number;
  agents: number;
  projects: number;
  notes: number;
  memory_items: number;
  activity_logs: number;
  scheduled_jobs: number;
}

interface FilesResponse {
  storage_mode: string;
  root: string;
  file_count: number;
}

export default function SettingsPage() {
  const [counts, setCounts] = useState<CollectionCounts | null>(null);
  const [files, setFiles] = useState<FilesResponse | null>(null);

  useEffect(() => {
    Promise.all([
      fetch("/api/tasks").then(r => r.json()),
      fetch("/api/agents").then(r => r.json()),
      fetch("/api/projects").then(r => r.json()),
      fetch("/api/notes").then(r => r.json()),
      fetch("/api/memory").then(r => r.json()),
      fetch("/api/activity").then(r => r.json()),
      fetch("/api/scheduled").then(r => r.json()).catch(() => []),
      fetch("/api/files").then(r => r.json()).catch(() => null),
    ]).then(([tasks, agents, projects, notes, memory, activity, scheduled, filesPayload]) => {
      setCounts({
        tasks: tasks.length,
        agents: agents.length,
        projects: projects.length,
        notes: notes.length,
        memory_items: memory.length,
        activity_logs: activity.length,
        scheduled_jobs: scheduled.length,
      });
      setFiles(filesPayload);
    });
  }, []);

  return (
    <div className="space-y-6 max-w-3xl">
      <h2 className="text-2xl font-bold text-white">Settings</h2>

      <div className="bg-zinc-800 border border-zinc-700 rounded-lg p-4 space-y-3">
        <h3 className="font-medium text-zinc-100">Deployment Profile</h3>
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="bg-zinc-900 rounded-md p-3 border border-zinc-700">
            <div className="text-zinc-500 text-xs mb-1">App mode</div>
            <div className="text-zinc-200">Localhost-only</div>
          </div>
          <div className="bg-zinc-900 rounded-md p-3 border border-zinc-700">
            <div className="text-zinc-500 text-xs mb-1">Persistence</div>
            <div className="text-zinc-200">Local JSON files</div>
          </div>
          <div className="bg-zinc-900 rounded-md p-3 border border-zinc-700">
            <div className="text-zinc-500 text-xs mb-1">Network integrations</div>
            <div className="text-zinc-200">None in v1</div>
          </div>
          <div className="bg-zinc-900 rounded-md p-3 border border-zinc-700">
            <div className="text-zinc-500 text-xs mb-1">Secrets required</div>
            <div className="text-zinc-200">No</div>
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
        <h3 className="font-medium text-zinc-100">Storage Details</h3>
        <div className="space-y-2 text-sm text-zinc-400">
          <div className="flex justify-between gap-6">
            <span>Storage mode</span>
            <span className="text-zinc-200">{files?.storage_mode ?? "local-json"}</span>
          </div>
          <div className="flex justify-between gap-6">
            <span>Tracked collections</span>
            <span className="text-zinc-200">{files?.file_count ?? "—"}</span>
          </div>
          <div className="flex justify-between gap-6">
            <span>Data root</span>
            <span className="text-zinc-200 text-right break-all">{files?.root ?? "Loading..."}</span>
          </div>
        </div>
      </div>

      <div className="bg-zinc-800 border border-zinc-700 rounded-lg p-4 space-y-3">
        <h3 className="font-medium text-zinc-100">API Hardening in v1</h3>
        <ul className="list-disc pl-5 text-sm text-zinc-400 space-y-1">
          <li>Input validation on create/update routes for tasks, projects, notes, and memory.</li>
          <li>Task status changes are constrained to known workflow states.</li>
          <li>No external sync, remote writes, or secret-backed services.</li>
          <li>JSON persistence uses atomic temp-file writes before rename.</li>
        </ul>
      </div>

      <div className="bg-zinc-800 border border-zinc-700 rounded-lg p-4 space-y-3">
        <h3 className="font-medium text-zinc-100">Still Mocked / Deferred</h3>
        <ul className="list-disc pl-5 text-sm text-zinc-400 space-y-1">
          <li>Files are visible as local collections, but uploads/attachments are not implemented.</li>
          <li>Scheduled jobs are read-only in v1; execution and cron management are deferred.</li>
          <li>There is no auth, multi-user support, realtime sync, or external database.</li>
        </ul>
      </div>
    </div>
  );
}
