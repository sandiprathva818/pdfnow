import { NextRequest, NextResponse } from 'next/server';
import { signPasswordResetToken } from '@/lib/auth';
import { getUserForPasswordReset } from '@/lib/user-store';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
    }

    const user = getUserForPasswordReset(email);
    let devResetUrl: string | undefined;

    if (user) {
      const resetToken = await signPasswordResetToken(user.email, user.passwordHash);
      const resetUrl = `${request.nextUrl.origin}/reset-password?token=${encodeURIComponent(resetToken)}`;

      const resendApiKey = process.env.RESEND_API_KEY;
      if (resendApiKey) {
        await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${resendApiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: process.env.RESEND_FROM_EMAIL || 'PDFNow <onboarding@resend.dev>',
            to: [user.email],
            subject: 'Reset your PDFNow password',
            text: `Hi ${user.name},\n\nClick the link below to reset your PDFNow password (expires in 15 minutes):\n\n${resetUrl}\n\nIf you didn't request this, you can safely ignore this email.`,
          }),
        }).catch(() => {});
      }

      if (process.env.NODE_ENV !== 'production') {
        devResetUrl = resetUrl;
      }
    }

    return NextResponse.json({
      success: true,
      message:
        'If an email/password account exists for that address, a password reset link has been sent (valid for 15 minutes).',
      ...(devResetUrl ? { devResetUrl } : {}),
    });
  } catch {
    return NextResponse.json({ error: 'Unable to process request.' }, { status: 400 });
  }
}
