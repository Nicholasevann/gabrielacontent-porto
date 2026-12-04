import os from 'node:os';
import type { NextConfig } from 'next';

function normalizeOriginHost(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return '';
  try {
    if (trimmed.includes('://')) return new URL(trimmed).hostname.toLowerCase();
  } catch {
    // Fall back to stripping any port suffix below.
  }
  return trimmed.replace(/:\d+$/, '').toLowerCase();
}

function getAllowedDevOrigins() {
  const origins = new Set<string>([
    'localhost',
    '127.0.0.1',
    '**.ts.net',
    '100.*.*.*',
  ]);
  const hostname = os.hostname().trim().toLowerCase();
  if (hostname) origins.add(hostname);
  for (const entries of Object.values(os.networkInterfaces())) {
    for (const entry of entries ?? []) {
      if (!entry.internal && entry.family === 'IPv4') {
        origins.add(entry.address);
      }
    }
  }
  for (const item of (process.env.ALLOWED_DEV_ORIGINS || '').split(',')) {
    const normalized = normalizeOriginHost(item);
    if (normalized) origins.add(normalized);
  }
  return [...origins];
}

const config: NextConfig = {
  poweredByHeader: false,
  devIndicators: false,
  allowedDevOrigins: getAllowedDevOrigins(),
  outputFileTracingExcludes: { '*': ['./content-data/**/*'] },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'DENY' },
        ],
      },
    ];
  },
};
export default config;
