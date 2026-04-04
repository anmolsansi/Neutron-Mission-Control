import { NextResponse } from "next/server";
import { getFiles } from "@/lib/db";

export async function GET() {
  return NextResponse.json(getFiles());
}
