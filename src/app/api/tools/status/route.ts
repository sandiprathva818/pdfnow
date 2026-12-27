import { NextResponse } from 'next/server';
import { getDisabledTools } from '@/lib/analytics-store';

export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json(
    { disabledTools: getDisabledTools() },
    {
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
      },
    }
  );
}
