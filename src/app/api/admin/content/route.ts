import { NextRequest } from 'next/server';
import {
  requireAdmin,
  adminResponse,
  adminFailure,
  readJson,
} from '@/lib/admin-http';
import { saveContent } from '@/lib/cms-store';
export async function PUT(req: NextRequest) {
  try {
    requireAdmin(req, true);
    const { data, revision } = await readJson(req);
    return adminResponse(saveContent(data, revision));
  } catch (error) {
    return adminFailure(error);
  }
}
