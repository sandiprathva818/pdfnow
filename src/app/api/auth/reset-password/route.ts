import { NextRequest, NextResponse } from 'next/server';
import { verifyPasswordResetToken } from '@/lib/auth';
import { resetUserPassword } from '@/lib/user-store';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const token = typeof body?.token === 'string' ? body.token : '';
    const newPassword = typeof body?.newPassword === 'string' ? body.newPassword : '';

    const verified = await verifyPasswordResetToken(token);
    if (!verified) {
      return NextResponse.json(
        { error: 'Reset link is invalid or has expired.' },
        { status: 400 }
      );
    }

    const result = await resetUserPassword(verified.email, verified.fp, newPassword);
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Unable to reset password.' }, { status: 400 });
  }
}
