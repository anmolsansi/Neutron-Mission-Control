"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Project, Task } from "@/lib/types";

const DEFAULT_COLORS = ["#3b82f6", "#8b5cf6", "#10b981", "#f59e0b", "#ef4444", "#ec4899", "#06b6d4"];

function ProjectCard({
  project,
  tasks,
  onEdit,
  onDelete,
}: {
  project: Project;
  tasks: Task[];
  onEdit: (p: Project) => void;
  onDelete: (id: string) => void;
}) {
  const router = useRouter();
  const doneTasks = tasks.filter(t => t.status === "Done");
  const progress = tasks.length > 0 ? (doneTasks.length / tasks.length) * 100 : 0;
  const dotColor = project.color || "#3b82f6";

  return (
    <div className="bg-zinc-800 border border-zinc-700 rounded-lg p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: dotColor }} />
          <h3 className="font-medium text-zinc-100">{project.name}</h3>
        </div>
        <span className="text-xs bg-zinc-700 text-zinc-300 px-2 py-1 rounded">{project.status}</span>
      </div>
      {project.description && <p className="text-sm text-zinc-400">{project.description}</p>}
      <div>
        <div className="flex justify-between text-xs text-zinc-500 mb-1">
          <span>{doneTasks.length}/{tasks.length} tasks</span>
          <span>{Math.round(progress)}%</span>
        </div>
        <div className="h-1.5 bg-zinc-700 rounded-full">
          <div className="h-1.5 rounded-full transition-all" style={{ width: `${progress}%`, backgroundColor: dotColor }} />
        </div>
      </div>
      <div className="flex gap-2 pt-1">
        <Button
          size="sm"
          variant="ghost"
          className="text-zinc-400 hover:text-zinc-100 text-xs px-2"
          onClick={() => router.push(`/kanban?project=${encodeURIComponent(project.name)}`)}
        >
          View tasks
        </Button>
        <Button
          size="sm"
          variant="ghost"
          className="text-zinc-400 hover:text-zinc-100 text-xs px-2"
          onClick={() => onEdit(project)}
        >
          Edit
        </Button>
        <Button
          size="sm"
          variant="ghost"
          className="text-red-500 hover:text-red-400 text-xs px-2 ml-auto"
          onClick={() => {
            if (confirm(`Delete project "${project.name}"?`)) onDelete(project.id);
          }}
        >
          Delete
        </Button>
      </div>
    </div>
  );
}

interface ProjectForm {
  name: string;
  description: string;
  color: string;
}

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [createOpen, setCreateOpen] = useState(false);
  const [editProject, setEditProject] = useState<Project | null>(null);
  const [form, setForm] = useState<ProjectForm>({ name: "", description: "", color: DEFAULT_COLORS[0] });

  const fetchData = () => {
    Promise.all([
      fetch("/api/projects").then(r => r.json()),
      fetch("/api/tasks").then(r => r.json()),
    ]).then(([p, t]) => { setProjects(p); setTasks(t); });
  };

  useEffect(() => { fetchData(); }, []);

  const openCreate = () => {
    setForm({ name: "", description: "", color: DEFAULT_COLORS[0] });
    setCreateOpen(true);
  };

  const openEdit = (project: Project) => {
    setForm({ name: project.name, description: project.description || "", color: project.color || DEFAULT_COLORS[0] });
    setEditProject(project);
  };

  const handleCreate = async () => {
    if (!form.name.trim()) return;
    await fetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: form.name, description: form.description, color: form.color }),
    });
    setCreateOpen(false);
    fetchData();
  };

  const handleEdit = async () => {
    if (!editProject || !form.name.trim()) return;
    await fetch(`/api/projects/${editProject.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: form.name, description: form.description, color: form.color }),
    });
    setEditProject(null);
    fetchData();
  };

  const handleDelete = async (id: string) => {
    await fetch(`/api/projects/${id}`, { method: "DELETE" });
    fetchData();
  };

  const ProjectFormFields = () => (
    <div className="space-y-3 mt-2">
      <div>
        <label className="text-xs text-zinc-500 mb-1 block">Name</label>
        <Input
          placeholder="Project name..."
          value={form.name}
          onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
          className="bg-zinc-800 border-zinc-700 text-zinc-100"
          autoFocus
        />
      </div>
      <div>
        <label className="text-xs text-zinc-500 mb-1 block">Description</label>
        <Textarea
          placeholder="Optional description..."
          value={form.description}
          onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
          className="bg-zinc-800 border-zinc-700 text-zinc-100"
          rows={2}
        />
      </div>
      <div>
        <label className="text-xs text-zinc-500 mb-1 block">Color</label>
        <div className="flex items-center gap-2">
          <Input
            type="color"
            value={form.color}
            onChange={e => setForm(f => ({ ...f, color: e.target.value }))}
            className="w-10 h-8 p-1 bg-zinc-800 border-zinc-700 cursor-pointer"
          />
          <div className="flex gap-1">
            {DEFAULT_COLORS.map(c => (
              <button
                key={c}
                className="w-5 h-5 rounded-full border-2 transition-all"
                style={{ backgroundColor: c, borderColor: form.color === c ? "white" : "transparent" }}
                onClick={() => setForm(f => ({ ...f, color: c }))}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-white">Projects</h2>
        <Button onClick={openCreate} className="bg-blue-600 hover:bg-blue-700 text-white">New Project</Button>
      </div>

      {projects.length === 0 && (
        <p className="text-zinc-500">No projects yet. Create one to get started.</p>
      )}

      <div className="grid grid-cols-2 gap-4">
        {projects.map(project => (
          <ProjectCard
            key={project.id}
            project={project}
            tasks={tasks.filter(t => t.project === project.id || t.project === project.name)}
            onEdit={openEdit}
            onDelete={handleDelete}
          />
        ))}
      </div>

      {/* Create Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="bg-zinc-900 border-zinc-700 text-zinc-100">
          <DialogHeader>
            <DialogTitle className="text-zinc-100">New Project</DialogTitle>
          </DialogHeader>
          <ProjectFormFields />
          <div className="flex gap-2 justify-end mt-2">
            <Button variant="ghost" className="text-zinc-400" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button onClick={handleCreate} className="bg-blue-600 hover:bg-blue-700 text-white">Create</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={!!editProject} onOpenChange={open => !open && setEditProject(null)}>
        <DialogContent className="bg-zinc-900 border-zinc-700 text-zinc-100">
          <DialogHeader>
            <DialogTitle className="text-zinc-100">Edit Project</DialogTitle>
          </DialogHeader>
          <ProjectFormFields />
          <div className="flex gap-2 justify-end mt-2">
            <Button variant="ghost" className="text-zinc-400" onClick={() => setEditProject(null)}>Cancel</Button>
            <Button onClick={handleEdit} className="bg-blue-600 hover:bg-blue-700 text-white">Save</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
