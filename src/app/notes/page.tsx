"use client";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Note } from "@/lib/types";
import { formatDistanceToNow } from "date-fns";
import { Trash2 } from "lucide-react";

export default function NotesPage() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editContent, setEditContent] = useState("");

  const fetchNotes = () => fetch("/api/notes").then(r => r.json()).then(setNotes);
  useEffect(() => { fetchNotes(); }, []);

  const handleNew = async () => {
    const res = await fetch("/api/notes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: "Untitled Note", content: "" }),
    });
    const note = await res.json();
    await fetchNotes();
    setSelectedNote(note);
    setEditTitle(note.title);
    setEditContent(note.content);
  };

  const handleSelect = (note: Note) => {
    setSelectedNote(note);
    setEditTitle(note.title);
    setEditContent(note.content);
  };

  const handleSave = async () => {
    if (!selectedNote) return;
    await fetch(`/api/notes/${selectedNote.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: editTitle, content: editContent }),
    });
    fetchNotes();
  };

  const handleDelete = async (id: string) => {
    await fetch(`/api/notes/${id}`, { method: "DELETE" });
    setSelectedNote(null);
    fetchNotes();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-white">Notes</h2>
        <Button onClick={handleNew} className="bg-blue-600 hover:bg-blue-700 text-white">New Note</Button>
      </div>
      <div className="flex gap-4 h-[calc(100vh-160px)]">
        <div className="w-64 shrink-0 space-y-1 overflow-y-auto">
          {notes.length === 0 && <p className="text-zinc-500 text-sm p-2">No notes yet.</p>}
          {notes.map(note => (
            <div
              key={note.id}
              onClick={() => handleSelect(note)}
              className={`p-3 rounded-lg cursor-pointer border ${selectedNote?.id === note.id ? "bg-zinc-700 border-zinc-600" : "bg-zinc-800 border-zinc-700 hover:border-zinc-600"}`}
            >
              <p className="text-sm font-medium text-zinc-100 truncate">{note.title}</p>
              <p className="text-xs text-zinc-500">{formatDistanceToNow(new Date(note.updated_at), { addSuffix: true })}</p>
            </div>
          ))}
        </div>
        {selectedNote ? (
          <div className="flex-1 flex flex-col gap-3">
            <Input
              value={editTitle}
              onChange={e => setEditTitle(e.target.value)}
              className="bg-zinc-800 border-zinc-700 text-zinc-100 text-lg font-medium"
              placeholder="Note title..."
            />
            <Textarea
              value={editContent}
              onChange={e => setEditContent(e.target.value)}
              className="flex-1 bg-zinc-800 border-zinc-700 text-zinc-100 resize-none font-mono text-sm"
              placeholder="Write your note..."
            />
            <div className="flex gap-2">
              <Button onClick={handleSave} className="bg-blue-600 hover:bg-blue-700 text-white">Save</Button>
              <Button variant="ghost" className="text-red-400 hover:text-red-300" onClick={() => handleDelete(selectedNote.id)}>
                <Trash2 size={14} className="mr-1" /> Delete
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center text-zinc-600">
            Select a note or create a new one
          </div>
        )}
      </div>
    </div>
  );
}
