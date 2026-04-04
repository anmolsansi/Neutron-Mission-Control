import { NextResponse } from 'next/server';
import { getTasks, getAgents, getActivityLogs } from '@/lib/db';

export async function GET() {
  const tasks = getTasks();
  const agents = getAgents();
  const logs = getActivityLogs();

  const today = new Date().toDateString();

  const openStatuses = ['Inbox', 'Planned', 'In Progress', 'Waiting', 'Blocked', 'Review', 'Recurring'];
  const priorityOrder: Record<string, number> = { critical: 0, high: 1, medium: 2, low: 3, none: 4 };

  const topPriorities = [...tasks]
    .filter(t => openStatuses.includes(t.status))
    .sort((a, b) => (priorityOrder[a.priority] ?? 4) - (priorityOrder[b.priority] ?? 4))
    .slice(0, 5);

  return NextResponse.json({
    total_open: tasks.filter(t => openStatuses.includes(t.status)).length,
    in_progress: tasks.filter(t => t.status === 'In Progress').length,
    waiting: tasks.filter(t => t.status === 'Waiting').length,
    blocked: tasks.filter(t => t.status === 'Blocked').length,
    review: tasks.filter(t => t.status === 'Review').length,
    done_today: tasks.filter(t => t.status === 'Done' && t.completed_at && new Date(t.completed_at).toDateString() === today).length,
    active_agents: agents.filter(a => a.status === 'active').length,
    unassigned: tasks.filter(t => !t.assigned_to || t.assigned_to === '').length,
    waiting_on_human: tasks.filter(t => t.status === 'Waiting').length,
    top_priorities: topPriorities,
    recent_activity: logs.slice(0, 10),
  });
}
