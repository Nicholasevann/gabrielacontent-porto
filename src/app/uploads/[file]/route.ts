import fs from 'node:fs';
import path from 'node:path';
import { Readable } from 'node:stream';
import { NextRequest } from 'next/server';
import { dataDir } from '@/lib/cms-store';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ file: string }> },
) {
  const { file } = await params;
  if (!/^[a-f0-9-]+(?:-poster)?\.(webp|mp4)$/.test(file))
    return new Response(null, { status: 404 });
  const target = path.join(dataDir(), 'uploads', file);
  let stat: fs.Stats;
  try {
    stat = fs.statSync(target);
  } catch {
    return new Response(null, { status: 404 });
  }
  const headers: Record<string, string> = {
    'Content-Type': file.endsWith('.mp4') ? 'video/mp4' : 'image/webp',
    'Cache-Control': 'public, max-age=31536000, immutable',
    'X-Content-Type-Options': 'nosniff',
    'Accept-Ranges': 'bytes',
  };
  const range = req.headers.get('range');
  let start = 0,
    end = stat.size - 1;
  if (range) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(range);
    if (!match || (!match[1] && !match[2]))
      return new Response(null, {
        status: 416,
        headers: { 'Content-Range': `bytes */${stat.size}` },
      });
    start = match[1]
      ? Number(match[1])
      : Math.max(0, stat.size - Number(match[2]));
    end = match[1] && match[2] ? Math.min(Number(match[2]), end) : end;
    if (
      !Number.isSafeInteger(start) ||
      !Number.isSafeInteger(end) ||
      start > end ||
      start >= stat.size
    )
      return new Response(null, {
        status: 416,
        headers: { 'Content-Range': `bytes */${stat.size}` },
      });
    headers['Content-Range'] = `bytes ${start}-${end}/${stat.size}`;
  }
  headers['Content-Length'] = String(end - start + 1);
  return new Response(
    Readable.toWeb(
      fs.createReadStream(target, { start, end }),
    ) as ReadableStream,
    { status: range ? 206 : 200, headers },
  );
}
