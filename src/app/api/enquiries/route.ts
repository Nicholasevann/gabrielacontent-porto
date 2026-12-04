import { NextRequest, NextResponse } from 'next/server';
import { storeEnquiry } from '@/lib/enquiries';
import { checkOrigin, readJson } from '@/lib/admin-http';
import { ContentError } from '@/lib/cms-model';

export async function POST(request: NextRequest) {
  try {
    checkOrigin(request);
    const data = await readJson(request, 24_000);
    const clean = (key: string) =>
      typeof data?.[key] === 'string' ? data[key].trim() : '';
    const name = clean('name'),
      email = clean('email'),
      message = clean('message');
    if (clean('website')) return NextResponse.json({ ok: true });
    if (
      !name ||
      name.length > 100 ||
      email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    )
      throw new ContentError(
        'Please enter your name and a valid email address.',
      );
    if (message.length < 10 || message.length > 3000)
      throw new ContentError(
        'Please describe your project in 10 to 3,000 characters.',
      );
    if (clean('service') !== 'content-creator')
      throw new ContentError('Please submit a Content Creator enquiry.');
    const id = clean('id');
    if (
      !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
        id,
      )
    )
      throw new ContentError('Please reload the form and try again.');
    await storeEnquiry(id, {
      name,
      email,
      message,
      service: 'Content Creator',
      createdAt: new Date().toISOString(),
    });
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (error) {
    const expected = error instanceof ContentError;
    return NextResponse.json(
      {
        error: expected
          ? error.message
          : 'Your enquiry could not be saved. Please try again or contact me by email.',
      },
      { status: expected ? error.status : 500 },
    );
  }
}
