"use client";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { MemoryItem } from "@/lib/types";
import { formatDistanceToNow } from "date-fns";
import { Trash2 } from "lucide-react";

export default function MemoryPage() {
  const [items, setItems] = useState<MemoryItem[]>([]);
  const [selected, setSelected] = useState<MemoryItem | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editContent, setEditContent] = useState("");
  const [editTags, setEditTags] = useState("");
  const [editSource, setEditSource] = useState("");

  const fetchItems = () => fetch("/api/memory").then(r => r.json()).then(setItems);
  useEffect(() => { fetchItems(); }, []);

  const handleNew = async () => {
    const res = await fetch("/api/memory", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: "New Memory", content: "" }),
    });
    const item = await res.json();
    await fetchItems();
    setSelected(item);
    setEditTitle(item.title);
    setEditContent(item.content);
    setEditTags(item.tags?.join(", ") || "");
    setEditSource(item.source || "");
  };

  const handleSelect = (item: MemoryItem) => {
    setSelected(item);
    setEditTitle(item.title);
    setEditContent(item.content);
    setEditTags(item.tags?.join(", ") || "");
    setEditSource(item.source || "");
  };

  const handleSave = async () => {
    if (!selected) return;
    await fetch(`/api/memory/${selected.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: editTitle, content: editContent, tags: editTags.split(",").map(t => t.trim()).filter(Boolean), source: editSource }),
    });
    fetchItems();
  };

  const handleDelete = async (id: string) => {
    await fetch(`/api/memory/${id}`, { method: "DELETE" });
    setSelected(null);
    fetchItems();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-white">Memory</h2>
        <Button onClick={handleNew} className="bg-blue-600 hover:bg-blue-700 text-white">New Item</Button>
      </div>
      <div className="flex gap-4 h-[calc(100vh-160px)]">
        <div className="w-64 shrink-0 space-y-1 overflow-y-auto">
          {items.length === 0 && <p className="text-zinc-500 text-sm p-2">No memory items yet.</p>}
          {items.map(item => (
            <div key={item.id} onClick={() => handleSelect(item)}
              className={`p-3 rounded-lg cursor-pointer border ${selected?.id === item.id ? "bg-zinc-700 border-zinc-600" : "bg-zinc-800 border-zinc-700 hover:border-zinc-600"}`}>
              <p className="text-sm font-medium text-zinc-100 truncate">{item.title}</p>
              {item.tags && item.tags.length > 0 && <p className="text-xs text-zinc-500">{item.tags.join(", ")}</p>}
              <p className="text-xs text-zinc-600">{formatDistanceToNow(new Date(item.updated_at), { addSuffix: true })}</p>
            </div>
          ))}
        </div>
        {selected ? (
          <div className="flex-1 flex flex-col gap-3">
            <Input value={editTitle} onChange={e => setEditTitle(e.target.value)} className="bg-zinc-800 border-zinc-700 text-zinc-100 text-lg font-medium" placeholder="Title..." />
            <Textarea value={editContent} onChange={e => setEditContent(e.target.value)} className="flex-1 bg-zinc-800 border-zinc-700 text-zinc-100 resize-none font-mono text-sm" placeholder="Memory content..." />
            <Input value={editTags} onChange={e => setEditTags(e.target.value)} className="bg-zinc-800 border-zinc-700 text-zinc-100" placeholder="Tags (comma separated)" />
            <Input value={editSource} onChange={e => setEditSource(e.target.value)} className="bg-zinc-800 border-zinc-700 text-zinc-100" placeholder="Source..." />
            <div className="flex gap-2">
              <Button onClick={handleSave} className="bg-blue-600 hover:bg-blue-700 text-white">Save</Button>
              <Button variant="ghost" className="text-red-400 hover:text-red-300" onClick={() => handleDelete(selected.id)}>
                <Trash2 size={14} className="mr-1" /> Delete
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center text-zinc-600">Select an item or create a new one</div>
        )}
      </div>
    </div>
  );
}
