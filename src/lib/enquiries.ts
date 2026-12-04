import fs from 'node:fs/promises';
import path from 'node:path';
import { dataDir } from './cms-store';

export type Enquiry = {
  name: string;
  email: string;
  service: string;
  message: string;
  createdAt: string;
};
const folder = () => path.join(dataDir(), 'enquiries');

export async function storeEnquiry(id: string, enquiry: Enquiry) {
  await fs.mkdir(folder(), { recursive: true });
  // Publishing via a hard link makes retries idempotent and keeps partial writes out of the inbox.
  const temporary = path.join(folder(), crypto.randomUUID() + '.tmp');
  try {
    await fs.writeFile(temporary, JSON.stringify(enquiry), {
      flag: 'wx',
      mode: 0o600,
    });
    await fs.link(temporary, path.join(folder(), id + '.json'));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'EEXIST') throw error;
  } finally {
    await fs.rm(temporary, { force: true });
  }
}
export async function readEnquiries(): Promise<Enquiry[]> {
  let names: string[];
  try {
    names = await fs.readdir(folder());
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return [];
    throw error;
  }
  const items: Enquiry[] = await Promise.all(
    names
      .filter((name) => name.endsWith('.json'))
      .map(async (name) =>
        JSON.parse(await fs.readFile(path.join(folder(), name), 'utf8')),
      ),
  );
  return items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
