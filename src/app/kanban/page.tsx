"use client";
import { useEffect, useState, useCallback, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus } from "lucide-react";
import { Task } from "@/lib/types";

const COLUMNS = ["Inbox", "Planned", "In Progress", "Waiting", "Blocked", "Review", "Done"] as const;
type ColumnType = typeof COLUMNS[number];

const priorityColors: Record<string, string> = {
  critical: "bg-red-500/20 text-red-400 border-red-500/30",
  high: "bg-orange-500/20 text-orange-400 border-orange-500/30",
  medium: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
  low: "bg-blue-500/20 text-blue-400 border-blue-500/30",
  none: "bg-zinc-500/20 text-zinc-400 border-zinc-500/30",
};

const QUICK_FILTERS = [
  { label: "All", assignee: "", status: "" },
  { label: "My Tasks (Anmol)", assignee: "Anmol", status: "" },
  { label: "CEO Tasks (neutron)", assignee: "neutron", status: "" },
  { label: "Agent Tasks", assignee: "agent", status: "" },
  { label: "Blocked", assignee: "", status: "Blocked" },
  { label: "Review", assignee: "", status: "Review" },
  { label: "Waiting on Human", assignee: "", status: "Waiting" },
];

const ASSIGNEE_OPTIONS = [
  { label: "Unassigned", value: "__unassigned__" },
  { label: "Anmol", value: "Anmol" },
  { label: "Neutron", value: "Neutron" },
  { label: "assistant_1", value: "assistant_1" },
  { label: "assistant_2", value: "assistant_2" },
  { label: "ops_team", value: "ops_team" },
  { label: "research_team", value: "research_team" },
  { label: "business_research_team", value: "business_research_team" },
  { label: "staff_engineer", value: "staff_engineer" },
  { label: "job_search", value: "job_search" },
] as const;

function TaskCard({ task, onClick }: { task: Task; onClick: () => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: task.id });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={onClick}
      className="bg-zinc-800 border border-zinc-700 rounded-md p-3 cursor-pointer hover:border-zinc-500 transition-colors"
    >
      <p className="text-xs text-zinc-500 mb-1">{task.id}</p>
      <p className="text-sm text-zinc-100 leading-snug mb-2">{task.title}</p>
      <div className="flex items-center gap-2 flex-wrap">
        <Badge className={`text-xs ${priorityColors[task.priority] || priorityColors.none}`}>
          {task.priority}
        </Badge>
        <span className="text-xs text-zinc-500">{task.assigned_to}</span>
        {task.tags?.map(tag => (
          <span key={tag} className="text-xs bg-zinc-700 text-zinc-300 px-1.5 py-0.5 rounded">{tag}</span>
        ))}
      </div>
      {task.due_at && (
        <p className="text-xs text-zinc-500 mt-1">Due: {new Date(task.due_at).toLocaleDateString()}</p>
      )}
    </div>
  );
}

function KanbanColumn({
  column,
  tasks,
  onCardClick,
  onAddTask,
}: {
  column: ColumnType;
  tasks: Task[];
  onCardClick: (task: Task) => void;
  onAddTask: (column: ColumnType) => void;
}) {
  return (
    <div className="bg-zinc-900 border border-zinc-700 rounded-lg flex flex-col min-h-[200px] w-[220px] shrink-0">
      <div className="flex items-center justify-between px-3 py-2 border-b border-zinc-700">
        <span className="text-sm font-medium text-zinc-300">{column}</span>
        <span className="text-xs bg-zinc-700 text-zinc-400 rounded-full px-2 py-0.5">{tasks.length}</span>
      </div>
      <div className="flex flex-col gap-2 p-2 flex-1">
        <SortableContext items={tasks.map(t => t.id)} strategy={verticalListSortingStrategy}>
          {tasks.map(task => (
            <TaskCard key={task.id} task={task} onClick={() => onCardClick(task)} />
          ))}
        </SortableContext>
      </div>
      <div className="p-2 border-t border-zinc-700">
        <Button
          size="sm"
          variant="ghost"
          className="w-full text-zinc-500 hover:text-zinc-300 text-xs"
          onClick={() => onAddTask(column)}
        >
          <Plus size={12} className="mr-1" /> Add task
        </Button>
      </div>
    </div>
  );
}

function KanbanBoard() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [tasks, setTasks] = useState<Task[]>([]);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [addingToColumn, setAddingToColumn] = useState<ColumnType | null>(null);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [editFields, setEditFields] = useState<Partial<Task>>({});

  const filterAssignee = searchParams.get("assignee") || "";
  const filterStatus = searchParams.get("status") || "";
  const filterProject = searchParams.get("project") || "";

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));

  const fetchTasks = useCallback(() => {
    fetch("/api/tasks").then(r => r.json()).then(setTasks);
  }, []);

  useEffect(() => { fetchTasks(); }, [fetchTasks]);

  const setUrlParams = (assignee: string, status: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (assignee) params.set("assignee", assignee); else params.delete("assignee");
    if (status) params.set("status", status); else params.delete("status");
    router.push(`?${params.toString()}`, { scroll: false } as Parameters<typeof router.push>[1]);
  };

  const filteredTasks = tasks.filter(t => {
    if (filterProject && t.project !== filterProject) return false;
    if (filterAssignee) {
      if (filterAssignee === "agent") {
        if (!t.assigned_to?.toLowerCase().includes("agent") && !t.task_type?.toLowerCase().includes("agent")) return false;
      } else if (t.assigned_to !== filterAssignee) return false;
    }
    if (filterStatus && t.status !== filterStatus) return false;
    return true;
  });

  const tasksByColumn = COLUMNS.reduce((acc, col) => {
    acc[col] = filteredTasks.filter(t => t.status === col);
    return acc;
  }, {} as Record<ColumnType, Task[]>);

  const handleDragStart = (event: DragStartEvent) => {
    const task = tasks.find(t => t.id === event.active.id);
    setActiveTask(task || null);
  };

  const moveTaskStatus = async (taskId: string, newStatus: ColumnType) => {
    const previousTasks = tasks;
    const previousSelectedTask = selectedTask;
    const previousEditFields = editFields;

    setTasks(current => current.map(task => (
      task.id === taskId ? { ...task, status: newStatus } : task
    )));
    setSelectedTask(current => current?.id === taskId ? { ...current, status: newStatus } : current);
    setEditFields(current => ({ ...current, status: newStatus }));

    const response = await fetch(`/api/tasks/${taskId}/move`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    });

    if (!response.ok) {
      setTasks(previousTasks);
      setSelectedTask(previousSelectedTask);
      setEditFields(previousEditFields);
      return;
    }

    fetchTasks();
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    setActiveTask(null);
    const { active, over } = event;
    if (!over) return;

    const draggedTask = tasks.find(t => t.id === active.id);
    if (!draggedTask) return;

    let targetColumn: ColumnType | null = null;
    if (COLUMNS.includes(over.id as ColumnType)) {
      targetColumn = over.id as ColumnType;
    } else {
      const overTask = tasks.find(t => t.id === over.id);
      if (overTask) targetColumn = overTask.status as ColumnType;
    }

    if (targetColumn && targetColumn !== draggedTask.status) {
      await moveTaskStatus(draggedTask.id, targetColumn);
    }
  };

  const handleSaveTask = async () => {
    if (!selectedTask) return;
    await fetch(`/api/tasks/${selectedTask.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editFields),
    });
    fetchTasks();
    setSelectedTask(null);
  };

  const updateAssignedTo = async (taskId: string, assignedTo?: string | null) => {
    const normalizedAssignedTo = assignedTo?.trim() ? assignedTo : "";

    setTasks(current => current.map(task => (
      task.id === taskId ? { ...task, assigned_to: normalizedAssignedTo } : task
    )));
    setSelectedTask(current => current?.id === taskId ? { ...current, assigned_to: normalizedAssignedTo } : current);
    setEditFields(current => ({ ...current, assigned_to: normalizedAssignedTo }));

    const response = await fetch(`/api/tasks/${taskId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ assigned_to: normalizedAssignedTo }),
    });

    if (!response.ok) {
      fetchTasks();
      return;
    }

    fetchTasks();
  };

  const handleAddTask = async () => {
    if (!newTaskTitle.trim() || !addingToColumn) return;
    await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: newTaskTitle, status: addingToColumn }),
    });
    setNewTaskTitle("");
    setAddingToColumn(null);
    fetchTasks();
  };

  const openTask = (task: Task) => {
    setSelectedTask(task);
    setEditFields({ title: task.title, description: task.description, status: task.status, priority: task.priority, assigned_to: task.assigned_to, tags: task.tags, due_at: task.due_at });
  };

  const activeFilter = QUICK_FILTERS.find(f => f.assignee === filterAssignee && f.status === filterStatus);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">
            Kanban Board
            {filterProject && <span className="text-zinc-400 font-normal text-lg ml-2">— {filterProject}</span>}
          </h2>
        </div>
        <Button
          onClick={() => setAddingToColumn("Inbox")}
          className="bg-blue-600 hover:bg-blue-700 text-white"
          size="sm"
        >
          <Plus size={14} className="mr-1" /> Create task
        </Button>
      </div>

      {/* Quick filter bar */}
      <div className="flex gap-2 flex-wrap">
        {QUICK_FILTERS.map(f => (
          <button
            key={f.label}
            className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
              activeFilter?.label === f.label
                ? "bg-blue-600 border-blue-600 text-white"
                : "border-zinc-700 text-zinc-400 hover:border-zinc-500 hover:text-zinc-200"
            }`}
            onClick={() => setUrlParams(f.assignee, f.status)}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="overflow-x-auto pb-4">
        <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
          <div className="flex gap-4">
            {COLUMNS.map(column => (
              <KanbanColumn
                key={column}
                column={column}
                tasks={tasksByColumn[column] || []}
                onCardClick={openTask}
                onAddTask={setAddingToColumn}
              />
            ))}
          </div>
          <DragOverlay>
            {activeTask && (
              <div className="bg-zinc-800 border border-zinc-600 rounded-md p-3 shadow-xl w-[220px]">
                <p className="text-xs text-zinc-500 mb-1">{activeTask.id}</p>
                <p className="text-sm text-zinc-100">{activeTask.title}</p>
              </div>
            )}
          </DragOverlay>
        </DndContext>
      </div>

      {/* Task Detail Sheet */}
      <Sheet open={!!selectedTask} onOpenChange={(open) => !open && setSelectedTask(null)}>
        <SheetContent className="bg-zinc-900 border-zinc-700 text-zinc-100 w-[480px] overflow-y-auto">
          <SheetHeader>
            <SheetTitle className="text-zinc-100 text-sm font-mono">{selectedTask?.id}</SheetTitle>
          </SheetHeader>
          {selectedTask && (
            <div className="space-y-4 mt-4">
              <div>
                <label className="text-xs text-zinc-500 mb-1 block">Title</label>
                <Input
                  value={editFields.title || ""}
                  onChange={e => setEditFields(f => ({ ...f, title: e.target.value }))}
                  className="bg-zinc-800 border-zinc-700 text-zinc-100"
                />
              </div>
              <div>
                <label className="text-xs text-zinc-500 mb-1 block">Description</label>
                <Textarea
                  value={editFields.description || ""}
                  onChange={e => setEditFields(f => ({ ...f, description: e.target.value }))}
                  className="bg-zinc-800 border-zinc-700 text-zinc-100"
                  rows={3}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-zinc-500 mb-1 block">Status</label>
                  <Select
                    value={editFields.status}
                    onValueChange={async (value) => {
                      if (!selectedTask) return;
                      const newStatus = value as ColumnType;
                      if (newStatus === selectedTask.status) return;
                      await moveTaskStatus(selectedTask.id, newStatus);
                    }}
                  >
                    <SelectTrigger className="border-zinc-600 bg-zinc-800 text-zinc-50 shadow-sm focus:ring-zinc-500 data-[placeholder]:text-zinc-300">
                      <SelectValue className="text-zinc-50" />
                    </SelectTrigger>
                    <SelectContent className="border-zinc-700 bg-zinc-800 text-zinc-50">
                      {COLUMNS.map(status => (
                        <SelectItem key={status} value={status}>{status}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-xs text-zinc-500 mb-1 block">Priority</label>
                  <Select value={editFields.priority} onValueChange={v => setEditFields(f => ({ ...f, priority: v as Task["priority"] }))}>
                    <SelectTrigger className="bg-zinc-800 border-zinc-700 text-zinc-100">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-zinc-800 border-zinc-700">
                      {["critical", "high", "medium", "low", "none"].map(p => (
                        <SelectItem key={p} value={p}>{p}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <label className="text-xs text-zinc-500 mb-1 block">Assigned To</label>
                <Select
                  value={editFields.assigned_to || "__unassigned__"}
                  onValueChange={async (value) => {
                    if (!selectedTask) return;
                    await updateAssignedTo(
                      selectedTask.id,
                      value === "__unassigned__" ? undefined : value,
                    );
                  }}
                >
                  <SelectTrigger className="bg-zinc-800 border-zinc-700 text-zinc-100">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-zinc-800 border-zinc-700 text-zinc-100">
                    {ASSIGNEE_OPTIONS.map(option => (
                      <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-xs text-zinc-500 mb-1 block">Due Date</label>
                <Input
                  type="date"
                  value={editFields.due_at ? editFields.due_at.slice(0, 10) : ""}
                  onChange={e => setEditFields(f => ({ ...f, due_at: e.target.value ? new Date(e.target.value).toISOString() : undefined }))}
                  className="bg-zinc-800 border-zinc-700 text-zinc-100"
                />
              </div>
              <div>
                <label className="text-xs text-zinc-500 mb-1 block">Tags (comma separated)</label>
                <Input
                  value={editFields.tags?.join(", ") || ""}
                  onChange={e => setEditFields(f => ({ ...f, tags: e.target.value.split(",").map(t => t.trim()).filter(Boolean) }))}
                  className="bg-zinc-800 border-zinc-700 text-zinc-100"
                />
              </div>
              {selectedTask.depends_on && selectedTask.depends_on.length > 0 && (
                <div>
                  <label className="text-xs text-zinc-500 mb-1 block">Depends On</label>
                  <div className="flex flex-wrap gap-1">
                    {selectedTask.depends_on.map(dep => (
                      <span key={dep} className="text-xs bg-zinc-700 text-zinc-300 px-2 py-1 rounded font-mono">{dep}</span>
                    ))}
                  </div>
                </div>
              )}
              {selectedTask.blocker_reason && (
                <div>
                  <label className="text-xs text-zinc-500 mb-1 block">Blocker Reason</label>
                  <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded p-2">{selectedTask.blocker_reason}</p>
                </div>
              )}
              {selectedTask.details && (
                <div>
                  <label className="text-xs text-zinc-500 mb-1 block">Details</label>
                  <pre className="text-xs text-zinc-400 bg-zinc-800 p-3 rounded whitespace-pre-wrap">{selectedTask.details}</pre>
                </div>
              )}
              <div className="pt-2 border-t border-zinc-700 space-y-1">
                <p className="text-xs text-zinc-500">Created: {new Date(selectedTask.created_at).toLocaleString()}</p>
                <p className="text-xs text-zinc-500">Updated: {new Date(selectedTask.updated_at).toLocaleString()}</p>
              </div>
              <Button onClick={handleSaveTask} className="w-full bg-blue-600 hover:bg-blue-700 text-white">
                Save Changes
              </Button>
            </div>
          )}
        </SheetContent>
      </Sheet>

      {/* Add Task Dialog */}
      <Dialog open={!!addingToColumn} onOpenChange={(open) => !open && setAddingToColumn(null)}>
        <DialogContent className="bg-zinc-900 border-zinc-700 text-zinc-100">
          <DialogHeader>
            <DialogTitle className="text-zinc-100">Add Task to {addingToColumn}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 mt-2">
            <Input
              placeholder="Task title..."
              value={newTaskTitle}
              onChange={e => setNewTaskTitle(e.target.value)}
              className="bg-zinc-800 border-zinc-700 text-zinc-100"
              onKeyDown={e => e.key === "Enter" && handleAddTask()}
              autoFocus
            />
            <div className="flex gap-2 justify-end">
              <Button variant="ghost" className="text-zinc-400" onClick={() => setAddingToColumn(null)}>Cancel</Button>
              <Button onClick={handleAddTask} className="bg-blue-600 hover:bg-blue-700 text-white">Add</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function KanbanPage() {
  return (
    <Suspense fallback={<div className="text-zinc-500">Loading...</div>}>
      <KanbanBoard />
    </Suspense>
  );
}
