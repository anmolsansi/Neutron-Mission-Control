"use client";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ScheduledJob, Agent } from "@/lib/types";

const STATUS_COLORS: Record<string, string> = {
  active: "bg-green-500/20 text-green-400 border border-green-500/30",
  paused: "bg-yellow-500/20 text-yellow-400 border border-yellow-500/30",
  failed: "bg-red-500/20 text-red-400 border border-red-500/30",
};

interface JobForm {
  name: string;
  agent_id: string;
  cron_expression: string;
  linked_task_id: string;
}

const EMPTY_FORM: JobForm = { name: "", agent_id: "", cron_expression: "", linked_task_id: "" };

export default function ScheduledPage() {
  const [jobs, setJobs] = useState<ScheduledJob[]>([]);
  const [agents, setAgents] = useState<Agent[]>([]);
  const [createOpen, setCreateOpen] = useState(false);
  const [editJob, setEditJob] = useState<ScheduledJob | null>(null);
  const [form, setForm] = useState<JobForm>(EMPTY_FORM);

  const fetchJobs = () =>
    fetch("/api/scheduled").then(r => r.json()).then(setJobs).catch(() => setJobs([]));

  useEffect(() => {
    fetchJobs();
    fetch("/api/agents").then(r => r.json()).then(setAgents).catch(() => setAgents([]));
  }, []);

  const openCreate = () => { setForm(EMPTY_FORM); setCreateOpen(true); };
  const openEdit = (job: ScheduledJob) => {
    setForm({ name: job.name, agent_id: job.agent_id, cron_expression: job.cron_expression, linked_task_id: job.linked_task_id || "" });
    setEditJob(job);
  };

  const handleCreate = async () => {
    if (!form.name.trim() || !form.agent_id.trim() || !form.cron_expression.trim()) return;
    await fetch("/api/scheduled", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: form.name, agent_id: form.agent_id, cron_expression: form.cron_expression, linked_task_id: form.linked_task_id || undefined }),
    });
    setCreateOpen(false);
    fetchJobs();
  };

  const handleEdit = async () => {
    if (!editJob || !form.name.trim()) return;
    await fetch(`/api/scheduled/${editJob.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: form.name, agent_id: form.agent_id, cron_expression: form.cron_expression, linked_task_id: form.linked_task_id || undefined }),
    });
    setEditJob(null);
    fetchJobs();
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete job "${name}"?`)) return;
    await fetch(`/api/scheduled/${id}`, { method: "DELETE" });
    fetchJobs();
  };

  const toggleStatus = async (job: ScheduledJob) => {
    const newStatus = job.status === "active" ? "paused" : "active";
    await fetch(`/api/scheduled/${job.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    });
    fetchJobs();
  };

  const JobFormFields = () => (
    <div className="space-y-3 mt-2">
      <div>
        <label className="text-xs text-zinc-500 mb-1 block">Name</label>
        <Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className="bg-zinc-800 border-zinc-700 text-zinc-100" autoFocus />
      </div>
      <div>
        <label className="text-xs text-zinc-500 mb-1 block">Agent</label>
        <select
          className="w-full bg-zinc-800 border border-zinc-700 text-zinc-100 rounded-md px-3 py-2 text-sm"
          value={form.agent_id}
          onChange={e => setForm(f => ({ ...f, agent_id: e.target.value }))}
        >
          <option value="">Select agent...</option>
          {agents.map(a => <option key={a.id} value={a.id}>{a.name} ({a.id})</option>)}
        </select>
      </div>
      <div>
        <label className="text-xs text-zinc-500 mb-1 block">Schedule (cron expression)</label>
        <Input placeholder="0 9 * * 1-5" value={form.cron_expression} onChange={e => setForm(f => ({ ...f, cron_expression: e.target.value }))} className="bg-zinc-800 border-zinc-700 text-zinc-100 font-mono" />
      </div>
      <div>
        <label className="text-xs text-zinc-500 mb-1 block">Linked Task ID (optional)</label>
        <Input value={form.linked_task_id} onChange={e => setForm(f => ({ ...f, linked_task_id: e.target.value }))} className="bg-zinc-800 border-zinc-700 text-zinc-100" />
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-white">Scheduled Jobs</h2>
        <Button onClick={openCreate} className="bg-blue-600 hover:bg-blue-700 text-white">Add Job</Button>
      </div>

      {jobs.length === 0 ? (
        <div className="bg-zinc-800 border border-zinc-700 rounded-lg p-8 text-center text-zinc-500">
          No scheduled jobs yet.
        </div>
      ) : (
        <div className="bg-zinc-800 border border-zinc-700 rounded-lg overflow-hidden">
          <table className="w-full">
            <thead className="bg-zinc-900/70 text-left text-xs text-zinc-500">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Agent</th>
                <th className="px-4 py-3">Schedule</th>
                <th className="px-4 py-3">Next Run</th>
                <th className="px-4 py-3">Last Run</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-700">
              {jobs.map(job => (
                <tr key={job.id} className="text-sm">
                  <td className="px-4 py-3 text-zinc-100 font-medium">{job.name}</td>
                  <td className="px-4 py-3 text-zinc-400">{job.agent_id}</td>
                  <td className="px-4 py-3 font-mono text-zinc-400 text-xs">{job.cron_expression}</td>
                  <td className="px-4 py-3 text-zinc-400">{job.next_run || "—"}</td>
                  <td className="px-4 py-3 text-zinc-400">{job.last_run || "—"}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-1 rounded ${STATUS_COLORS[job.status] || ""}`}>
                      {job.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      <Button size="sm" variant="ghost" className="text-zinc-400 hover:text-zinc-100 px-2 text-xs" onClick={() => openEdit(job)}>Edit</Button>
                      {job.status !== "failed" && (
                        <Button size="sm" variant="ghost" className="text-zinc-400 hover:text-zinc-100 px-2 text-xs" onClick={() => toggleStatus(job)}>
                          {job.status === "active" ? "Pause" : "Resume"}
                        </Button>
                      )}
                      <Button size="sm" variant="ghost" className="text-red-500 hover:text-red-400 px-2 text-xs" onClick={() => handleDelete(job.id, job.name)}>Delete</Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Create Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="bg-zinc-900 border-zinc-700 text-zinc-100">
          <DialogHeader>
            <DialogTitle className="text-zinc-100">New Scheduled Job</DialogTitle>
          </DialogHeader>
          <JobFormFields />
          <div className="flex gap-2 justify-end mt-2">
            <Button variant="ghost" className="text-zinc-400" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button onClick={handleCreate} className="bg-blue-600 hover:bg-blue-700 text-white">Create</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={!!editJob} onOpenChange={open => !open && setEditJob(null)}>
        <DialogContent className="bg-zinc-900 border-zinc-700 text-zinc-100">
          <DialogHeader>
            <DialogTitle className="text-zinc-100">Edit Job</DialogTitle>
          </DialogHeader>
          <JobFormFields />
          <div className="flex gap-2 justify-end mt-2">
            <Button variant="ghost" className="text-zinc-400" onClick={() => setEditJob(null)}>Cancel</Button>
            <Button onClick={handleEdit} className="bg-blue-600 hover:bg-blue-700 text-white">Save</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
