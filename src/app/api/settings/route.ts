import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    db_mode: process.env.DB_MODE || "local",
    app_name: process.env.NEXT_PUBLIC_APP_NAME || "Mission Control",
  });
}
