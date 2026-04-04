"use client";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { ScheduledJob } from "@/lib/types";

export default function ScheduledPage() {
  const [jobs, setJobs] = useState<ScheduledJob[]>([]);

  useEffect(() => {
    fetch("/api/scheduled").then(r => r.json()).then(setJobs).catch(() => setJobs([]));
  }, []);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-white">Scheduled Jobs</h2>
        <Button className="bg-blue-600 hover:bg-blue-700 text-white" disabled>Add Job (coming soon)</Button>
      </div>
      {jobs.length === 0 ? (
        <div className="bg-zinc-800 border border-zinc-700 rounded-lg p-8 text-center text-zinc-500">
          No scheduled jobs yet.
        </div>
      ) : (
        <table className="w-full">
          <thead>
            <tr className="text-left text-xs text-zinc-500 border-b border-zinc-700">
              <th className="pb-2 pr-4">Name</th>
              <th className="pb-2 pr-4">Agent</th>
              <th className="pb-2 pr-4">Cron</th>
              <th className="pb-2 pr-4">Next Run</th>
              <th className="pb-2 pr-4">Last Run</th>
              <th className="pb-2">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800">
            {jobs.map(job => (
              <tr key={job.id} className="text-sm">
                <td className="py-3 pr-4 text-zinc-200">{job.name}</td>
                <td className="py-3 pr-4 text-zinc-400">{job.agent_id}</td>
                <td className="py-3 pr-4 font-mono text-zinc-400 text-xs">{job.cron_expression}</td>
                <td className="py-3 pr-4 text-zinc-400">{job.next_run || "—"}</td>
                <td className="py-3 pr-4 text-zinc-400">{job.last_run || "—"}</td>
                <td className="py-3 text-zinc-400">{job.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
