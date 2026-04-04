"use client";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Project, Task } from "@/lib/types";

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newProjectName, setNewProjectName] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);

  const fetchData = () => {
    Promise.all([
      fetch("/api/projects").then(r => r.json()),
      fetch("/api/tasks").then(r => r.json()),
    ]).then(([p, t]) => { setProjects(p); setTasks(t); });
  };

  useEffect(() => { fetchData(); }, []);

  const handleCreate = async () => {
    if (!newProjectName.trim()) return;
    await fetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newProjectName }),
    });
    setNewProjectName("");
    setDialogOpen(false);
    fetchData();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-white">Projects</h2>
        <Button onClick={() => setDialogOpen(true)} className="bg-blue-600 hover:bg-blue-700 text-white">New Project</Button>
      </div>

      {projects.length === 0 && <p className="text-zinc-500">No projects yet. Create one to get started.</p>}

      <div className="grid grid-cols-2 gap-4">
        {projects.map(project => {
          const projectTasks = tasks.filter(t => t.project === project.id);
          const doneTasks = projectTasks.filter(t => t.status === "Done");
          const progress = projectTasks.length > 0 ? (doneTasks.length / projectTasks.length) * 100 : 0;
          return (
            <div key={project.id} className="bg-zinc-800 border border-zinc-700 rounded-lg p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-medium text-zinc-100">{project.name}</h3>
                <span className="text-xs bg-zinc-700 text-zinc-300 px-2 py-1 rounded">{project.status}</span>
              </div>
              {project.description && <p className="text-sm text-zinc-400">{project.description}</p>}
              <div>
                <div className="flex justify-between text-xs text-zinc-500 mb-1">
                  <span>{doneTasks.length}/{projectTasks.length} tasks</span>
                  <span>{Math.round(progress)}%</span>
                </div>
                <div className="h-1.5 bg-zinc-700 rounded-full">
                  <div className="h-1.5 bg-blue-500 rounded-full" style={{ width: `${progress}%` }} />
                </div>
              </div>
              <div className="space-y-1">
                {projectTasks.slice(0, 3).map(t => (
                  <div key={t.id} className="flex items-center gap-2 text-xs text-zinc-400">
                    <span className="w-1.5 h-1.5 rounded-full bg-zinc-500" />
                    <span className="truncate">{t.title}</span>
                    <span className="ml-auto text-zinc-600">{t.status}</span>
                  </div>
                ))}
                {projectTasks.length > 3 && <p className="text-xs text-zinc-500">+{projectTasks.length - 3} more</p>}
              </div>
            </div>
          );
        })}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="bg-zinc-900 border-zinc-700 text-zinc-100">
          <DialogHeader>
            <DialogTitle className="text-zinc-100">New Project</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 mt-2">
            <Input
              placeholder="Project name..."
              value={newProjectName}
              onChange={e => setNewProjectName(e.target.value)}
              className="bg-zinc-800 border-zinc-700 text-zinc-100"
              onKeyDown={e => e.key === "Enter" && handleCreate()}
              autoFocus
            />
            <div className="flex gap-2 justify-end">
              <Button variant="ghost" className="text-zinc-400" onClick={() => setDialogOpen(false)}>Cancel</Button>
              <Button onClick={handleCreate} className="bg-blue-600 hover:bg-blue-700 text-white">Create</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
