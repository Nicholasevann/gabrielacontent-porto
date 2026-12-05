import { createHash } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { requestOrigin, readJson } from '@/lib/admin-http';
import { ContentError } from '@/lib/cms-model';
import { deliverEnquiry, mailConfigured } from '@/lib/contact-mail';
import { whatsappDigits } from '@/lib/phone';

export const maxDuration = 25;
// Best-effort per-instance throttle. Store only a digest of the number.
const attempts = new Map<string, { count: number; reset: number }>();
const uncertain = 'Delivery could not be confirmed. Try again or reach me directly.';

export async function POST(request: NextRequest) {
  try {
    const origin = requestOrigin(request);
    if (!origin || request.headers.get('origin') !== origin)
      throw new ContentError('Please send your enquiry from this website.', 403);
    const data = await readJson(request, 20_000);
    const clean = (key: string) =>
      typeof data?.[key] === 'string' ? data[key].trim() : '';
    if (clean('website')) throw new ContentError('Please check the form.');
    const name = clean('name');
    const phone = whatsappDigits(clean('whatsapp'));
    const message = clean('message');
    if (!name || name.length > 100 || /[\r\n]/.test(name))
      throw new ContentError('Please enter your name.');
    if (!phone) throw new ContentError('Please enter a WhatsApp number with country code.');
    if ((data.message != null && typeof data.message !== 'string') || message.length > 3000)
      throw new ContentError('Your message must be 3,000 characters or fewer.');
    const id = clean('id');
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id))
      throw new ContentError('Please reload the form and try again.');
    if (!mailConfigured())
      throw new ContentError('Please use WhatsApp or email to send your enquiry.', 503);

    const now = Date.now();
    for (const [key, entry] of attempts) if (entry.reset <= now) attempts.delete(key);
    const key = createHash('sha256').update(phone).digest('hex');
    const entry = attempts.get(key) ?? { count: 0, reset: now + 600_000 };
    if (entry.count >= 5 || attempts.size >= 10000)
      throw new ContentError('Please wait ten minutes or contact me directly.', 429);
    entry.count++;
    attempts.set(key, entry);
    const outcome = await deliverEnquiry(id, name, phone, message);
    if (outcome === 'limited') throw new ContentError('Please retry in a minute.', 429);
    if (outcome !== 'accepted') throw new ContentError(uncertain, 502);
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (error) {
    const expected = error instanceof ContentError;
    return NextResponse.json(
      { error: expected ? error.message : uncertain },
      { status: expected ? error.status : 502 },
    );
  }
}
