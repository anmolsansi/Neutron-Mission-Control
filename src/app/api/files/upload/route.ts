import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { createFile } from "@/lib/db";
import { FileRecord } from "@/lib/types";
import { v4 as uuidv4 } from "uuid";

const UPLOADS_DIR = path.join(process.cwd(), "data", "uploads");

export async function POST(req: NextRequest) {
  const formData = await req.formData();
  const file = formData.get("file") as File | null;
  if (!file) return NextResponse.json({ error: "No file provided" }, { status: 400 });

  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }

  const id = `file-${uuidv4().slice(0, 8)}`;
  const ext = file.name.includes(".") ? file.name.slice(file.name.lastIndexOf(".")) : "";
  const filename = `${id}${ext}`;
  const filePath = path.join(UPLOADS_DIR, filename);

  const buffer = Buffer.from(await file.arrayBuffer());
  fs.writeFileSync(filePath, buffer);

  const record: FileRecord = {
    id,
    name: file.name,
    size: file.size,
    type: file.type || "application/octet-stream",
    uploaded_at: new Date().toISOString(),
    path: `data/uploads/${filename}`,
  };

  return NextResponse.json(createFile(record), { status: 201 });
}
