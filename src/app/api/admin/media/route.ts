import fs from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import sharp from 'sharp';
import { NextRequest } from 'next/server';
import { requireAdmin, adminResponse, adminFailure } from '@/lib/admin-http';
import { dataDir } from '@/lib/cms-store';
import { ContentError } from '@/lib/cms-model';

export async function POST(req: NextRequest) {
  try {
    requireAdmin(req, true);
    if (Number(req.headers.get('content-length')) > 64 * 1024 * 1024 + 65536)
      throw new ContentError('Upload a file under 64 MB.', 413);
    const file = (await req.formData()).get('file');
    if (!(file instanceof File) || !file.size)
      throw new ContentError('Select a media file.');
    const video = file.type === 'video/mp4';
    if (file.size > (video ? 64 : 16) * 1024 * 1024)
      throw new ContentError(
        'Use an image under 16 MB or an MP4 under 64 MB.',
        413,
      );
    const source = Buffer.from(await file.arrayBuffer());
    let output: Buffer;
    if (video) {
      if (source.length < 12 || source.toString('ascii', 4, 8) !== 'ftyp')
        throw new ContentError('Select a valid MP4 video.');
      output = source;
    } else {
      try {
        const img = sharp(source, { limitInputPixels: 45_000_000 });
        if (
          !['png', 'jpeg', 'webp', 'avif', 'heif'].includes(
            (await img.metadata()).format || '',
          )
        )
          throw Error();
        output = await img
          .rotate()
          .resize({
            width: 2000,
            height: 2000,
            fit: 'inside',
            withoutEnlargement: true,
          })
          .webp({ quality: 84 })
          .toBuffer();
      } catch {
        throw new ContentError(
          'Select a JPEG, PNG, WebP or AVIF image under 45 megapixels.',
        );
      }
    }
    const folder = path.join(dataDir(), 'uploads'),
      name = randomUUID() + (video ? '.mp4' : '.webp');
    await fs.mkdir(folder, { recursive: true });
    await fs.writeFile(path.join(folder, name), output, { flag: 'wx' });
    return adminResponse({
      src: '/uploads/' + name,
      type: video ? 'video' : 'image',
    });
  } catch (error) {
    return adminFailure(error);
  }
}
