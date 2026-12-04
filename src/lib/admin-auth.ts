import fs from 'node:fs';
import path from 'node:path';
import {
  createHmac,
  randomBytes,
  scryptSync,
  timingSafeEqual,
} from 'node:crypto';
import { dataDir } from './cms-store.ts';
import { ContentError } from './cms-model.ts';
type Credentials = { salt: string; hash: string; signingKey: string };
export const sessionCookie = 'gabriela-admin';
const authFile = () => path.join(dataDir(), 'admin.json');
function credentials(): Credentials | null {
  try {
    return JSON.parse(fs.readFileSync(authFile(), 'utf8'));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return null;
    throw new ContentError('Admin settings could not be read.', 503);
  }
}
export const adminConfigured = () => Boolean(credentials());
export function setupAdmin(password: unknown) {
  if (
    typeof password !== 'string' ||
    password.length < 12 ||
    password.length > 128
  )
    throw new ContentError('Choose a password between 12 and 128 characters.');
  const salt = randomBytes(24).toString('hex');
  const auth: Credentials = {
    salt,
    hash: scryptSync(password, salt, 64).toString('hex'),
    signingKey: randomBytes(48).toString('hex'),
  };
  fs.mkdirSync(dataDir(), { recursive: true });
  try {
    fs.writeFileSync(authFile(), JSON.stringify(auth), {
      flag: 'wx',
      mode: 0o600,
    });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'EEXIST')
      throw new ContentError(
        'Admin has already been set up. Sign in with your password.',
        409,
      );
    throw error;
  }
}
export function checkPassword(password: unknown) {
  const auth = credentials();
  if (!auth || typeof password !== 'string' || password.length > 128)
    return false;
  return timingSafeEqual(
    Buffer.from(auth.hash, 'hex'),
    scryptSync(password, auth.salt, 64),
  );
}
export function createSession(now = Date.now()) {
  const auth = credentials();
  if (!auth) throw new ContentError('Set up your admin password first.', 401);
  const body = Buffer.from(
    JSON.stringify({
      expires: now + 8 * 60 * 60 * 1000,
      nonce: randomBytes(16).toString('hex'),
    }),
  ).toString('base64url');
  return `${body}.${createHmac('sha256', auth.signingKey).update(body).digest('base64url')}`;
}
export function verifySession(token: string | undefined, now = Date.now()) {
  const auth = credentials();
  if (!auth || !token || token.length > 600) return false;
  const [body, signature, extra] = token.split('.');
  if (!body || !signature || extra) return false;
  const expected = createHmac('sha256', auth.signingKey).update(body).digest();
  const actual = Buffer.from(signature, 'base64url');
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected))
    return false;
  try {
    const session = JSON.parse(Buffer.from(body, 'base64url').toString());
    return (
      typeof session.expires === 'number' &&
      session.expires > now &&
      session.expires <= now + 8 * 60 * 60 * 1000
    );
  } catch {
    return false;
  }
}
const localOrTailscaleIpHost =
  /^(?:localhost|127\.0\.0\.1|100\.(?:6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.\d{1,3}\.\d{1,3})(?::\d+)?$/;

export function allowSetup(host: string) {
  if (process.env.GABRIELA_ALLOW_SETUP !== '1') return false;
  if (process.env.GABRIELA_ALLOW_REMOTE_SETUP === '1') return true;
  return localOrTailscaleIpHost.test(host);
}
