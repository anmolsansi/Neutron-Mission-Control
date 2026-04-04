"use client";
import { useEffect, useState } from "react";
import { formatDistanceToNow } from "date-fns";
import { ActivityLog } from "@/lib/types";

export default function ActivityPage() {
  const [logs, setLogs] = useState<ActivityLog[]>([]);

  useEffect(() => {
    const fetchLogs = () => fetch("/api/activity").then(r => r.json()).then(setLogs);
    fetchLogs();
    const interval = setInterval(fetchLogs, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold text-white">Activity Feed</h2>
      <div className="space-y-2">
        {logs.length === 0 && <p className="text-zinc-500">No activity logged yet.</p>}
        {logs.map(log => (
          <div key={log.id} className={`flex items-start gap-4 p-3 bg-zinc-800 rounded-lg border-l-4 ${log.task_id ? "border-blue-500" : "border-orange-500"}`}>
            <div className="flex-1">
              <p className="text-sm text-zinc-200">{log.summary}</p>
              <div className="flex items-center gap-3 mt-1">
                <span className="text-xs text-zinc-500">
                  {formatDistanceToNow(new Date(log.created_at), { addSuffix: true })}
                </span>
                {log.task_id && <span className="text-xs text-blue-400 font-mono">{log.task_id}</span>}
                {log.agent_id && <span className="text-xs text-zinc-500">{log.agent_id}</span>}
                {!log.task_id && <span className="text-xs bg-orange-500/20 text-orange-400 px-1.5 py-0.5 rounded">Orphaned</span>}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
