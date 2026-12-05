import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { sessionCookie, verifySession } from '@/lib/admin-auth';
import { readEnquiries } from '@/lib/enquiries';

export const dynamic = 'force-dynamic';
export const metadata = {
  title: 'Project enquiries',
  robots: { index: false, follow: false },
};
export default async function Enquiries() {
  if (!verifySession((await cookies()).get(sessionCookie)?.value))
    redirect('/admin');
  const enquiries = await readEnquiries();
  return (
    <main id="main" className="shell page-section inbox">
      <Link className="back" href="/admin">
        Back to portfolio studio
      </Link>
      <div className="page-title">
        <h1>Project enquiries</h1>
      </div>
      {enquiries.length === 0 && (
        <p>No archived enquiries. New enquiries go directly to your email or WhatsApp.</p>
      )}
      {enquiries.map((item, i) => (
        <article key={i}>
          <p className="eyebrow">{item.service}</p>
          <h2>{item.name}</h2>
          <time dateTime={item.createdAt}>
            {new Date(item.createdAt).toLocaleString('en-GB', {
              timeZone: 'Asia/Makassar',
            })}{' '}
            WITA
          </time>
          <p className="message">{item.message}</p>
          <a
            className="text-link"
            href={'mailto:' + encodeURIComponent(item.email)}
          >
            {item.email}
          </a>
        </article>
      ))}
    </main>
  );
}
