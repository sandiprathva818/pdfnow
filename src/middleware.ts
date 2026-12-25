import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/auth';

// Basic in-memory rate limiting per IP
const rateLimitMap = new Map<string, { count: number; lastReset: number }>();
const RATE_LIMIT_WINDOW = 60 * 1000; // 1 minute
const MAX_GENERAL_REQUESTS = 120;
const MAX_AUTH_REQUESTS = 30;

function checkRateLimit(key: string, maxRequests: number): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(key) || { count: 0, lastReset: now };
  if (now - entry.lastReset > RATE_LIMIT_WINDOW) {
    entry.count = 1;
    entry.lastReset = now;
  } else {
    entry.count++;
  }
  rateLimitMap.set(key, entry);
  return entry.count <= maxRequests;
}

export async function middleware(request: NextRequest) {
  const ip =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    (request as { ip?: string }).ip ||
    '127.0.0.1';
  const { pathname } = request.nextUrl;
  const isApi = pathname.startsWith('/api/');
  const isAuthApi = pathname.startsWith('/api/auth/');

  // Rate limit API & page requests
  const allowed = isAuthApi
    ? checkRateLimit(`auth:${ip}`, MAX_AUTH_REQUESTS)
    : checkRateLimit(`gen:${ip}`, MAX_GENERAL_REQUESTS);

  if (!allowed) {
    return isApi
      ? NextResponse.json({ error: 'Too many requests. Please slow down.' }, { status: 429 })
      : new NextResponse('Too Many Requests', { status: 429 });
  }

  // Cross-origin CSRF protection on state-changing API requests
  if (
    isApi &&
    (request.method === 'POST' ||
      request.method === 'PUT' ||
      request.method === 'PATCH' ||
      request.method === 'DELETE')
  ) {
    const origin = request.headers.get('origin');
    const host = request.headers.get('host');
    if (origin && host) {
      try {
        if (new URL(origin).host !== host) {
          return NextResponse.json({ error: 'Cross-origin request blocked' }, { status: 403 });
        }
      } catch {
        return NextResponse.json({ error: 'Invalid origin' }, { status: 403 });
      }
    }
  }

  // Page route protection (skip auth redirects for /api/*)
  if (!isApi) {
    const sessionToken = request.cookies.get(SESSION_COOKIE_NAME)?.value;
    const session = await verifySessionToken(sessionToken);

    const protectedRoutes = ['/dashboard', '/admin'];
    const isProtectedRoute = protectedRoutes.some((route) => pathname.startsWith(route));

    if (isProtectedRoute) {
      if (!session) {
        const loginUrl = new URL('/login', request.url);
        loginUrl.searchParams.set('redirect', pathname);
        return NextResponse.redirect(loginUrl);
      }

      if (pathname.startsWith('/admin') && session.role !== 'admin') {
        return NextResponse.redirect(new URL('/dashboard', request.url));
      }
    }

    if ((pathname === '/login' || pathname === '/register') && session) {
      return NextResponse.redirect(
        new URL(session.role === 'admin' ? '/admin/dashboard' : '/dashboard', request.url)
      );
    }
  }

  const response = NextResponse.next();

  // Security Headers
  const securityHeaders: Record<string, string> = {
    'Content-Security-Policy':
      "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https://lh3.googleusercontent.com https://*.googleusercontent.com; font-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self' https://accounts.google.com;",
    'X-Frame-Options': 'DENY',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
    'Strict-Transport-Security': 'max-age=31536000; includeSubDomains; preload',
    'X-DNS-Prefetch-Control': 'off',
  };

  if (isAuthApi || pathname.startsWith('/dashboard') || pathname.startsWith('/admin')) {
    securityHeaders['Cache-Control'] = 'no-store, max-age=0';
  }

  Object.entries(securityHeaders).forEach(([key, value]) => {
    response.headers.set(key, value);
  });

  return response;
}

export const config = {
  matcher: '/((?!_next/static|_next/image|favicon.ico).*)',
};
