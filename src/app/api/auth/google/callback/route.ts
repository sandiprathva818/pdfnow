import { NextRequest, NextResponse } from 'next/server';
import {
  SESSION_COOKIE_NAME,
  SESSION_TTL_SECONDS,
  signSessionToken,
} from '@/lib/auth';
import { isDisposableEmail } from '@/lib/disposable-emails';
import { upsertOAuthUser } from '@/lib/user-store';

const OAUTH_STATE_COOKIE = 'pdfnow_oauth_state';

function redirectWithError(request: NextRequest, errorCode: string) {
  const loginUrl = new URL('/login', request.url);
  loginUrl.searchParams.set('error', errorCode);
  const res = NextResponse.redirect(loginUrl);
  res.cookies.delete(OAUTH_STATE_COOKIE);
  return res;
}

export async function GET(request: NextRequest) {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    return redirectWithError(request, 'google_not_configured');
  }

  const code = request.nextUrl.searchParams.get('code');
  const state = request.nextUrl.searchParams.get('state');
  const oauthError = request.nextUrl.searchParams.get('error');
  const storedState = request.cookies.get(OAUTH_STATE_COOKIE)?.value;

  if (oauthError) {
    return redirectWithError(request, 'google_cancelled');
  }

  if (!code || !state || !storedState || state !== storedState) {
    return redirectWithError(request, 'google_state_invalid');
  }

  try {
    const redirectUri = `${request.nextUrl.origin}/api/auth/google/callback`;

    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code',
      }),
    });

    if (!tokenRes.ok) {
      return redirectWithError(request, 'google_token_failed');
    }

    const tokenData = await tokenRes.json();
    const accessToken = tokenData?.access_token as string | undefined;
    if (!accessToken) {
      return redirectWithError(request, 'google_token_failed');
    }

    const profileRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (!profileRes.ok) {
      return redirectWithError(request, 'google_profile_failed');
    }

    const profile = await profileRes.json();
    const email = typeof profile?.email === 'string' ? profile.email : '';
    const name = typeof profile?.name === 'string' ? profile.name : '';
    const picture = typeof profile?.picture === 'string' ? profile.picture : undefined;
    const emailVerified = Boolean(profile?.email_verified);

    if (!email || !emailVerified) {
      return redirectWithError(request, 'google_unverified_email');
    }

    if (isDisposableEmail(email)) {
      return redirectWithError(request, 'disposable_email_blocked');
    }

    const user = upsertOAuthUser(name, email, picture);
    const sessionToken = await signSessionToken(user);

    const targetPath = user.role === 'admin' ? '/admin/dashboard' : '/dashboard';
    const response = NextResponse.redirect(new URL(targetPath, request.url));

    response.cookies.delete(OAUTH_STATE_COOKIE);
    response.cookies.set(SESSION_COOKIE_NAME, sessionToken, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: SESSION_TTL_SECONDS,
    });

    return response;
  } catch (err) {
    console.error('Google OAuth callback error:', err);
    return redirectWithError(request, 'google_failed');
  }
}
