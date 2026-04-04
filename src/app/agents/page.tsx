"use client";
import { useEffect, useState } from "react";
import { formatDistanceToNow } from "date-fns";
import { Agent, Task } from "@/lib/types";

export default function AgentsPage() {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);

  useEffect(() => {
    Promise.all([
      fetch("/api/agents").then(r => r.json()),
      fetch("/api/tasks").then(r => r.json()),
    ]).then(([a, t]) => { setAgents(a); setTasks(t); });
  }, []);

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold text-white">Agents</h2>
      <div className="grid grid-cols-3 gap-4">
        {agents.map(agent => {
          const inProgressTasks = tasks.filter(t => t.assigned_to === agent.id && t.status === "In Progress");
          return (
            <div key={agent.id} className="bg-zinc-800 border border-zinc-700 rounded-lg p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-medium text-zinc-100">{agent.name}</h3>
                <div className={`w-2 h-2 rounded-full ${agent.status === "active" ? "bg-green-400" : "bg-zinc-500"}`} />
              </div>
              <div className="text-xs bg-zinc-700 text-zinc-300 px-2 py-1 rounded inline-block">{agent.role}</div>
              {agent.current_focus && (
                <p className="text-xs text-zinc-400">{agent.current_focus}</p>
              )}
              <div className="text-xs text-zinc-500">
                <span className="text-zinc-300">{inProgressTasks.length}</span> tasks in progress
              </div>
              {agent.last_seen && (
                <p className="text-xs text-zinc-500">
                  Last seen: {formatDistanceToNow(new Date(agent.last_seen), { addSuffix: true })}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
