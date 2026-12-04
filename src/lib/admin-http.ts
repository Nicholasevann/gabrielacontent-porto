import { NextRequest, NextResponse } from 'next/server';
import { ContentError } from './cms-model';
import { sessionCookie, verifySession } from './admin-auth';
export const adminResponse = (body: unknown, status = 200) =>
  NextResponse.json(body, {
    status,
    headers: {
      'Cache-Control': 'private, no-store',
      'X-Robots-Tag': 'noindex, nofollow',
    },
  });
export function requestHost(headers: { get(name: string): string | null }) {
  return (
    headers.get('x-forwarded-host')?.split(',')[0]?.trim() ||
    headers.get('host') ||
    ''
  );
}
export function requestOrigin(req: NextRequest) {
  const forwardedProto = req.headers
    .get('x-forwarded-proto')
    ?.split(',')[0]
    ?.trim()
    .toLowerCase();
  const proto =
    forwardedProto === 'http' || forwardedProto === 'https'
      ? `${forwardedProto}:`
      : req.nextUrl.protocol;
  const host = requestHost(req.headers);
  return host ? `${proto}//${host}` : null;
}
export function checkOrigin(req: NextRequest) {
  const expected = requestOrigin(req);
  if (!expected || req.headers.get('origin') !== expected)
    throw new ContentError(
      'Open the admin page on this website before saving.',
      403,
    );
}
export function requireAdmin(req: NextRequest, mutation = false) {
  if (mutation) checkOrigin(req);
  if (!verifySession(req.cookies.get(sessionCookie)?.value))
    throw new ContentError(
      'Your session has ended. Sign in again; your unsaved edits are still in this window.',
      401,
    );
}
export async function readJson(req: NextRequest, limit = 2_000_000) {
  if (Number(req.headers.get('content-length')) > limit)
    throw new ContentError('This content file is too large.', 413);
  const raw = await req.text();
  if (Buffer.byteLength(raw) > limit)
    throw new ContentError('This content file is too large.', 413);
  try {
    return JSON.parse(raw);
  } catch {
    throw new ContentError(
      'The content could not be read. Choose a valid JSON backup.',
    );
  }
}
export const adminFailure = (error: unknown) =>
  error instanceof ContentError
    ? adminResponse({ error: error.message }, error.status)
    : adminResponse(
        {
          error:
            'The change could not be saved. Your previous content is safe. Please try again.',
        },
        500,
      );
