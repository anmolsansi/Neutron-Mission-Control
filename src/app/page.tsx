"use client";
import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDistanceToNow } from "date-fns";
import { DashboardStats } from "@/lib/types";

const priorityColors: Record<string, string> = {
  critical: "bg-red-500/20 text-red-400 border-red-500/30",
  high: "bg-orange-500/20 text-orange-400 border-orange-500/30",
  medium: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
  low: "bg-blue-500/20 text-blue-400 border-blue-500/30",
  none: "bg-zinc-500/20 text-zinc-400 border-zinc-500/30",
};

export default function Home() {
  const [stats, setStats] = useState<DashboardStats | null>(null);

  useEffect(() => {
    fetch("/api/dashboard")
      .then(r => r.json())
      .then(setStats);
  }, []);

  if (!stats) return <div className="text-zinc-400">Loading...</div>;

  const statCards = [
    { label: "Total Open", value: stats.total_open, color: "text-zinc-100" },
    { label: "In Progress", value: stats.in_progress, color: "text-blue-400" },
    { label: "Waiting", value: stats.waiting, color: "text-yellow-400" },
    { label: "Blocked", value: stats.blocked, color: "text-red-400" },
    { label: "In Review", value: stats.review, color: "text-purple-400" },
    { label: "Done Today", value: stats.done_today, color: "text-green-400" },
    { label: "Active Agents", value: stats.active_agents, color: "text-cyan-400" },
    { label: "Unassigned", value: stats.unassigned, color: "text-orange-400" },
  ];

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-white">Dashboard</h2>

      <div className="grid grid-cols-4 gap-4">
        {statCards.map(({ label, value, color }) => (
          <Card key={label} className="bg-zinc-800 border-zinc-700">
            <CardContent className="pt-6">
              <div className={`text-3xl font-bold ${color}`}>{value}</div>
              <div className="text-sm text-zinc-400 mt-1">{label}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-6">
        <Card className="bg-zinc-800 border-zinc-700">
          <CardHeader>
            <CardTitle className="text-white text-base">Top Priorities</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {stats.top_priorities.length === 0 && <p className="text-zinc-500 text-sm">No open tasks</p>}
            {stats.top_priorities.map(task => (
              <div key={task.id} className="flex items-start gap-3">
                <Badge className={`text-xs shrink-0 ${priorityColors[task.priority] || priorityColors.none}`}>
                  {task.priority}
                </Badge>
                <div>
                  <p className="text-sm text-zinc-200">{task.title}</p>
                  <p className="text-xs text-zinc-500">{task.id} · {task.assigned_to}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="bg-zinc-800 border-zinc-700">
          <CardHeader>
            <CardTitle className="text-white text-base">Recent Activity</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {stats.recent_activity.length === 0 && <p className="text-zinc-500 text-sm">No activity yet</p>}
            {stats.recent_activity.map(log => (
              <div key={log.id} className="flex items-start gap-3 border-l-2 border-zinc-600 pl-3">
                <div>
                  <p className="text-sm text-zinc-200">{log.summary}</p>
                  <p className="text-xs text-zinc-500">
                    {formatDistanceToNow(new Date(log.created_at), { addSuffix: true })}
                    {log.task_id && ` · ${log.task_id}`}
                  </p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {stats.blocked > 0 && (
        <Card className="bg-zinc-800 border-red-800">
          <CardHeader>
            <CardTitle className="text-red-400 text-base">Blockers</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-zinc-400">{stats.blocked} task(s) are blocked. Check the Kanban board.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
