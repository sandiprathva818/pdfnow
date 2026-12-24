import { NextRequest, NextResponse } from 'next/server';

const RECIPIENT_EMAIL = 'rathvasandip111@gmail.com';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const name = typeof body?.name === 'string' ? body.name.trim() : '';
    const email = typeof body?.email === 'string' ? body.email.trim() : '';
    const message = typeof body?.message === 'string' ? body.message.trim() : '';

    if (!name || !email || !message) {
      return NextResponse.json(
        { error: 'Please fill in your name, email, and message.' },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: 'Please enter a valid email address.' },
        { status: 400 }
      );
    }

    // Option 1: Send via Resend if RESEND_API_KEY is configured
    const resendApiKey = process.env.RESEND_API_KEY;
    if (resendApiKey) {
      const resendRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: process.env.RESEND_FROM_EMAIL || 'PDFNow Contact <onboarding@resend.dev>',
          to: [RECIPIENT_EMAIL],
          reply_to: email,
          subject: `PDFNow Contact: ${name}`,
          text: `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`,
        }),
      });

      if (!resendRes.ok) {
        const errText = await resendRes.text();
        console.error('Resend API error:', errText);
        return NextResponse.json(
          { error: 'Failed to send message via email provider.' },
          { status: 502 }
        );
      }

      return NextResponse.json({ success: true });
    }

    // Option 2: Forward via FormSubmit.co directly to rathvasandip111@gmail.com
    const origin = request.headers.get('origin') || 'https://pdfnow.vercel.app';
    const formSubmitRes = await fetch(`https://formsubmit.co/ajax/${RECIPIENT_EMAIL}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Origin: origin,
        Referer: `${origin}/contact`,
      },
      body: JSON.stringify({
        name,
        email,
        message,
        _subject: `New PDFNow Message from ${name}`,
        _replyto: email,
        _template: 'table',
        _captcha: 'false',
      }),
    });

    const result = await formSubmitRes.json().catch(() => null);

    if (!formSubmitRes.ok || (result && result.success === 'false')) {
      console.error('FormSubmit error:', result);
      return NextResponse.json(
        { error: result?.message || 'Unable to deliver message right now. Please email us directly.' },
        { status: 502 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Contact API error:', error);
    return NextResponse.json(
      { error: 'An unexpected error occurred while sending your message.' },
      { status: 500 }
    );
  }
}
