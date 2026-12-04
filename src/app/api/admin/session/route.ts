import { NextRequest } from 'next/server';
import {
  adminConfigured,
  allowSetup,
  checkPassword,
  createSession,
  sessionCookie,
  setupAdmin,
} from '@/lib/admin-auth';
import {
  adminFailure,
  adminResponse,
  checkOrigin,
  readJson,
  requestHost,
  requestOrigin,
} from '@/lib/admin-http';
import { ContentError } from '@/lib/cms-model';
export const runtime = 'nodejs';
const attempts = { count: 0, reset: 0 };
export async function POST(req: NextRequest) {
  try {
    checkOrigin(req);
    const body = await readJson(req, 2000);
    const isHttps =
      requestOrigin(req)?.startsWith('https://') ??
      req.nextUrl.protocol === 'https:';
    const options = {
      httpOnly: true,
      sameSite: 'strict' as const,
      secure: isHttps,
      path: '/',
      maxAge: 8 * 60 * 60,
    };
    if (body.action === 'logout') {
      const result = adminResponse({ ok: true });
      result.cookies.set(sessionCookie, '', { ...options, maxAge: 0 });
      return result;
    }
    if (Date.now() > attempts.reset) {
      attempts.count = 0;
      attempts.reset = Date.now() + 15 * 60 * 1000;
    }
    if (attempts.count >= 8)
      throw new ContentError(
        'Too many sign-in attempts. Please wait 15 minutes.',
        429,
      );
    if (body.action === 'setup') {
      if (!allowSetup(requestHost(req.headers)) || adminConfigured())
        throw new ContentError(
          'Set up admin on this computer using the local preview.',
          403,
        );
      setupAdmin(body.password);
    } else {
      if (!checkPassword(body.password)) {
        attempts.count++;
        throw new ContentError('That password did not match.', 401);
      }
    }
    attempts.count = 0;
    const result = adminResponse({ ok: true });
    result.cookies.set(sessionCookie, createSession(), options);
    return result;
  } catch (error) {
    return adminFailure(error);
  }
}
