import fs from 'node:fs';
import path from 'node:path';
import { createHash, randomUUID } from 'node:crypto';
import { ContentError, validateContent, type Portfolio } from './cms-model';
import initialSocialPosts from '../../data/social-posts.json';
export const dataDir = () =>
  process.env.GABRIELA_DATA_DIR || path.join(process.cwd(), 'content-data');
const file = () => path.join(dataDir(), 'portfolio.json');
export function readContent(): Portfolio {
  try {
    const saved: Portfolio = JSON.parse(fs.readFileSync(file(), 'utf8'));
    return { ...saved, socialPosts: saved.socialPosts ?? initialSocialPosts };
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
  }
  const seed = JSON.parse(
    fs.readFileSync(path.join(process.cwd(), 'data', 'seed.json'), 'utf8'),
  );
  return {
    ...seed,
    socialPosts: initialSocialPosts,
    profile: {
      hero: '/media/hero.webp',
      detail: '/media/hero-detail.webp',
      aboutImage: '/media/about.webp',
      headline: 'Stories with',
      emphasis: 'perspective.',
      ...seed.profile,
    },
  };
}
export const revision = (data: Portfolio) =>
  createHash('sha256').update(JSON.stringify(data)).digest('hex');
export function saveContent(input: Portfolio, previous: string) {
  const data = validateContent(input);
  if (previous !== revision(readContent()))
    throw new ContentError(
      'Another editor has saved changes. Reload this page before editing again.',
      409,
    );
  fs.mkdirSync(dataDir(), { recursive: true });
  const tmp = file() + '.' + randomUUID() + '.tmp';
  try {
    fs.writeFileSync(tmp, JSON.stringify(data, null, 2), {
      flag: 'wx',
      mode: 0o600,
    });
    fs.renameSync(tmp, file());
  } finally {
    fs.rmSync(tmp, { force: true });
  }
  return { data, revision: revision(data) };
}
