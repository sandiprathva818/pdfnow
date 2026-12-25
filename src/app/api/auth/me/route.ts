import { NextRequest, NextResponse } from 'next/server';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/auth';
import { getAccountMeta } from '@/lib/user-store';

export async function GET(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = await verifySessionToken(token);

  if (!session) {
    return NextResponse.json({ authenticated: false, user: null }, { status: 200 });
  }

  const meta = getAccountMeta(session.email);

  return NextResponse.json({
    authenticated: true,
    user: {
      name: session.name,
      email: session.email,
      role: session.role,
      avatarUrl: session.avatarUrl || meta.avatarUrl || null,
      authProvider: meta.authProvider,
      deleteScheduledAt: meta.deleteScheduledAt,
    },
  });
}
