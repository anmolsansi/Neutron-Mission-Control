import { NextResponse } from 'next/server';
import { getActivityLogs } from '@/lib/db';

export async function GET() {
  const logs = getActivityLogs();
  return NextResponse.json(logs.slice(0, 100));
}
