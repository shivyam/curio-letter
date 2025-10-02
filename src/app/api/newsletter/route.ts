import { NextResponse } from 'next/server';
import { emailService } from '@/lib/email-service';

export async function POST(request: Request) {
  const { email } = await request.json();

  if (!email) {
    return NextResponse.json({ error: 'Missing user email' }, { status: 400 });
  }

  const success = await emailService.sendDailyNewsletter(email);
  if (!success) {
    return NextResponse.json(
      { error: 'Failed to send newsletter' },
      { status: 500 }
    );
  }

  return NextResponse.json(
    { message: 'Newsletter sent successfully' },
    { status: 200 }
  );
}
