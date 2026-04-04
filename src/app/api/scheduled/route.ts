import { NextResponse } from 'next/server';
import { getScheduledJobs } from '@/lib/db';

export async function GET() {
  return NextResponse.json(getScheduledJobs());
}
