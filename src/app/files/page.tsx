"use client";
import { useEffect, useState } from "react";
import { formatDistanceToNow } from "date-fns";

interface DataFile {
  name: string;
  path: string;
  bytes: number;
  updated_at: string;
  item_count: number | null;
}

interface FilesResponse {
  storage_mode: string;
  root: string;
  file_count: number;
  files: DataFile[];
}

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function FilesPage() {
  const [payload, setPayload] = useState<FilesResponse | null>(null);

  useEffect(() => {
    fetch("/api/files").then((r) => r.json()).then(setPayload);
  }, []);

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-bold text-white">Files</h2>
        <p className="text-sm text-zinc-500 mt-1">
          Local, read-only view of the JSON collections that back Mission Control.
        </p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="bg-zinc-800 border border-zinc-700 rounded-lg p-4">
          <p className="text-xs text-zinc-500">Storage mode</p>
          <p className="text-lg text-zinc-100 font-medium">{payload?.storage_mode ?? "Loading..."}</p>
        </div>
        <div className="bg-zinc-800 border border-zinc-700 rounded-lg p-4">
          <p className="text-xs text-zinc-500">Collections</p>
          <p className="text-lg text-zinc-100 font-medium">{payload?.file_count ?? "—"}</p>
        </div>
        <div className="bg-zinc-800 border border-zinc-700 rounded-lg p-4">
          <p className="text-xs text-zinc-500">Data root</p>
          <p className="text-sm text-zinc-300 break-all">{payload?.root ?? "Loading..."}</p>
        </div>
      </div>

      <div className="bg-zinc-800 border border-zinc-700 rounded-lg overflow-hidden">
        <table className="w-full">
          <thead className="bg-zinc-900/70 text-left text-xs text-zinc-500">
            <tr>
              <th className="px-4 py-3">File</th>
              <th className="px-4 py-3">Items</th>
              <th className="px-4 py-3">Size</th>
              <th className="px-4 py-3">Updated</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-700">
            {payload?.files.map((file) => (
              <tr key={file.path} className="text-sm">
                <td className="px-4 py-3">
                  <div className="text-zinc-200 font-medium">{file.name}</div>
                  <div className="text-xs text-zinc-500">{file.path}</div>
                </td>
                <td className="px-4 py-3 text-zinc-300">{file.item_count ?? "—"}</td>
                <td className="px-4 py-3 text-zinc-400">{formatBytes(file.bytes)}</td>
                <td className="px-4 py-3 text-zinc-400">
                  {formatDistanceToNow(new Date(file.updated_at), { addSuffix: true })}
                </td>
              </tr>
            ))}
            {payload?.files.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-zinc-500">
                  No local JSON collections found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="bg-zinc-900 border border-zinc-700 rounded-lg p-4 text-sm text-zinc-400">
        This page is intentionally localhost-only and read-only. File uploads and arbitrary attachment
        management are still out of scope for v1.
      </div>
    </div>
  );
}
