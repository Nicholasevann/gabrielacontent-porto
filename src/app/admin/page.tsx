import { cookies, headers } from 'next/headers';
import Link from 'next/link';
import {
  verifySession,
  adminConfigured,
  allowSetup,
  sessionCookie,
} from '@/lib/admin-auth';
import { readContent, revision } from '@/lib/cms-store';
import { requestHost } from '@/lib/admin-http';
import { Flower } from '@/components/Marks';
import { Login, Editor } from './studio';
import './admin.css';
export const dynamic = 'force-dynamic';
export const metadata = {
  title: 'Portfolio studio',
  robots: { index: false, follow: false },
};
export default async function AdminPage() {
  const authenticated = verifySession(
    (await cookies()).get(sessionCookie)?.value,
  );
  const data = authenticated ? readContent() : null;
  return (
    <>
      <header className="mast">
        <div className="shell mast-inner">
          <Link href="/" className="wordmark">
            <Flower />
            Gabriela Isabell
          </Link>
          {authenticated && (
            <Link className="back" href="/admin/enquiries">
              Project enquiries
            </Link>
          )}
          <Link className="back" href="/">
            View portfolio
          </Link>
        </div>
      </header>
      <main id="main" className="shell studio">
        {data ? (
          <Editor initial={data} version={revision(data)} />
        ) : (
          <Login
            configured={adminConfigured()}
            local={allowSetup(requestHost(await headers()))}
          />
        )}
      </main>
    </>
  );
}
