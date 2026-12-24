import { NextRequest, NextResponse } from 'next/server';
import {
  SESSION_COOKIE_NAME,
  SESSION_TTL_SECONDS,
  signSessionToken,
} from '@/lib/auth';
import {
  authenticateCredentials,
  checkLoginRateLimit,
  clearFailedLogins,
  recordFailedLogin,
} from '@/lib/user-store';

export async function POST(request: NextRequest) {
  const ip =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    '127.0.0.1';

  if (!checkLoginRateLimit(ip)) {
    return NextResponse.json(
      { error: 'Too many failed login attempts. Please try again in 15 minutes.' },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const email = typeof body?.email === 'string' ? body.email : '';
    const password = typeof body?.password === 'string' ? body.password : '';

    const user = await authenticateCredentials(email, password);
    if (!user) {
      recordFailedLogin(ip);
      return NextResponse.json(
        { error: 'Invalid email or password.' },
        { status: 401 }
      );
    }

    clearFailedLogins(ip);
    const token = await signSessionToken(user);

    const response = NextResponse.json({
      success: true,
      user,
      redirectTo: user.role === 'admin' ? '/admin/dashboard' : '/dashboard',
    });

    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: SESSION_TTL_SECONDS,
    });

    return response;
  } catch {
    return NextResponse.json(
      { error: 'Unable to process login request.' },
      { status: 400 }
    );
  }
}
