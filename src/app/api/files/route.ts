import fs from "fs";
import path from "path";
import { NextResponse } from "next/server";

const DATA_DIR = path.join(process.cwd(), "data");

export async function GET() {
  const exists = fs.existsSync(DATA_DIR);
  const files = exists
    ? fs
        .readdirSync(DATA_DIR)
        .filter((name) => name.endsWith(".json"))
        .map((name) => {
          const fullPath = path.join(DATA_DIR, name);
          const stats = fs.statSync(fullPath);
          let itemCount: number | null = null;

          try {
            const parsed = JSON.parse(fs.readFileSync(fullPath, "utf-8"));
            itemCount = Array.isArray(parsed) ? parsed.length : null;
          } catch {
            itemCount = null;
          }

          return {
            name,
            path: `data/${name}`,
            bytes: stats.size,
            updated_at: stats.mtime.toISOString(),
            item_count: itemCount,
          };
        })
        .sort((a, b) => a.name.localeCompare(b.name))
    : [];

  return NextResponse.json({
    storage_mode: "local-json",
    root: DATA_DIR,
    file_count: files.length,
    files,
  });
}
