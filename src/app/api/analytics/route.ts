import { NextRequest, NextResponse } from 'next/server';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/auth';
import {
  enableAllTools,
  getAdminAnalytics,
  recordToolRun,
  recordTrafficHit,
  resetAnalytics,
  toggleToolDisabled,
} from '@/lib/analytics-store';
import { listRegisteredUsers } from '@/lib/user-store';

export const dynamic = 'force-dynamic';

async function requireAdmin(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = await verifySessionToken(token);
  if (!session) {
    return { error: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }) };
  }
  if (session.role !== 'admin') {
    return {
      error: NextResponse.json({ error: 'Forbidden: Admin access required' }, { status: 403 }),
    };
  }
  return { session };
}

export async function GET(request: NextRequest) {
  const auth = await requireAdmin(request);
  if (auth.error) return auth.error;

  return NextResponse.json({
    ...getAdminAnalytics(),
    registeredUsers: listRegisteredUsers(),
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const ip =
      request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      '127.0.0.1';
    const dayBucket = new Date().toISOString().slice(0, 10);
    const visitorKey = `${ip}:${dayBucket}`;

    if (body?.type === 'tool' && typeof body?.toolId === 'string') {
      const toolId = body.toolId.slice(0, 64);
      const toolName =
        typeof body.toolName === 'string' && body.toolName.trim()
          ? body.toolName.trim().slice(0, 80)
          : toolId;
      recordToolRun(toolId, toolName, visitorKey);
    } else {
      const path = typeof body?.path === 'string' ? body.path.slice(0, 120) : undefined;
      recordTrafficHit(visitorKey, path);
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}

export async function PATCH(request: NextRequest) {
  const auth = await requireAdmin(request);
  if (auth.error) return auth.error;

  try {
    const body = await request.json();
    if (body?.action === 'enable-all') {
      const disabledTools = enableAllTools();
      return NextResponse.json({ ok: true, disabledTools });
    }
    const toolId = typeof body?.toolId === 'string' ? body.toolId.trim() : '';
    if (!toolId) {
      return NextResponse.json({ error: 'toolId is required' }, { status: 400 });
    }
    const disabledTools = toggleToolDisabled(toolId);
    return NextResponse.json({ ok: true, disabledTools });
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}

export async function DELETE(request: NextRequest) {
  const auth = await requireAdmin(request);
  if (auth.error) return auth.error;

  resetAnalytics();
  return NextResponse.json({ ok: true });
}
