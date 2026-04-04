"use client";
import { useEffect, useRef, useState } from "react";
import { formatDistanceToNow } from "date-fns";
import { Button } from "@/components/ui/button";
import { FileRecord, Task } from "@/lib/types";

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function FilesPage() {
  const [files, setFiles] = useState<FileRecord[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const fetchFiles = () =>
    fetch("/api/files").then(r => r.json()).then(setFiles).catch(() => setFiles([]));

  useEffect(() => {
    fetchFiles();
    fetch("/api/tasks").then(r => r.json()).then(setTasks).catch(() => setTasks([]));
  }, []);

  const uploadFile = async (file: File) => {
    setUploading(true);
    const fd = new FormData();
    fd.append("file", file);
    await fetch("/api/files/upload", { method: "POST", body: fd });
    await fetchFiles();
    setUploading(false);
  };

  const handleInputChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) await uploadFile(file);
    e.target.value = "";
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) await uploadFile(file);
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete "${name}"?`)) return;
    await fetch(`/api/files/${id}`, { method: "DELETE" });
    await fetchFiles();
  };

  const handleLink = async (id: string, linked_to: string) => {
    await fetch(`/api/files/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ linked_to: linked_to || null }),
    });
    await fetchFiles();
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-bold text-white">Files</h2>
        <p className="text-sm text-zinc-500 mt-1">Upload and manage attachments linked to tasks.</p>
      </div>

      {/* Drop zone */}
      <div
        className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors cursor-pointer ${
          dragging ? "border-blue-500 bg-blue-500/10" : "border-zinc-600 hover:border-zinc-500"
        }`}
        onDragOver={e => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
      >
        <input ref={inputRef} type="file" className="hidden" onChange={handleInputChange} />
        {uploading ? (
          <p className="text-zinc-400">Uploading...</p>
        ) : (
          <>
            <p className="text-zinc-300 font-medium">Drop a file here or click to upload</p>
            <p className="text-zinc-500 text-sm mt-1">Any file type accepted</p>
          </>
        )}
      </div>

      {/* File list */}
      {files.length === 0 ? (
        <div className="bg-zinc-800 border border-zinc-700 rounded-lg p-8 text-center text-zinc-500">
          No files uploaded yet.
        </div>
      ) : (
        <div className="grid gap-3">
          {files.map(file => (
            <div key={file.id} className="bg-zinc-800 border border-zinc-700 rounded-lg p-4 flex items-center gap-4">
              <div className="flex-1 min-w-0">
                <p className="text-zinc-100 font-medium truncate">{file.name}</p>
                <p className="text-xs text-zinc-500 mt-0.5">
                  {file.type} · {formatBytes(file.size)} · uploaded {formatDistanceToNow(new Date(file.uploaded_at), { addSuffix: true })}
                </p>
                {file.linked_to && (
                  <p className="text-xs text-blue-400 mt-0.5">Linked to: {file.linked_to}</p>
                )}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <select
                  className="bg-zinc-700 border border-zinc-600 text-zinc-300 text-xs rounded px-2 py-1"
                  value={file.linked_to || ""}
                  onChange={e => handleLink(file.id, e.target.value)}
                >
                  <option value="">No link</option>
                  {tasks.map(t => (
                    <option key={t.id} value={t.id}>{t.title}</option>
                  ))}
                </select>
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-red-500 hover:text-red-400 px-2 text-xs"
                  onClick={() => handleDelete(file.id, file.name)}
                >
                  Delete
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
