import { NextResponse } from 'next/server';
import { getDisabledTools } from '@/lib/analytics-store';

export async function GET() {
  return NextResponse.json(
    { disabledTools: getDisabledTools() },
    {
      headers: {
        'Cache-Control': 'no-store, max-age=0',
      },
    }
  );
}
