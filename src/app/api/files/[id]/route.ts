import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { getFiles, updateFile, deleteFile } from "@/lib/db";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();
  const updated = updateFile(id, { linked_to: body.linked_to });
  if (!updated) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(updated);
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const files = getFiles();
  const record = files.find(f => f.id === id);
  if (!record) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const fullPath = path.join(process.cwd(), /*turbopackIgnore: true*/ record.path);
  if (fs.existsSync(fullPath)) {
    fs.unlinkSync(fullPath);
  }

  const ok = deleteFile(id);
  if (!ok) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
