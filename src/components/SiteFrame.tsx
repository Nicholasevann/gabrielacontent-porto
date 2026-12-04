import { Header } from './Header';
import { Footer } from './Sections';
import type { Profile } from '@/lib/cms-model';

export default function SiteFrame({
  profile,
  children,
}: {
  profile: Profile;
  children: React.ReactNode;
}) {
  return (
    <>
      <Header name={profile.name} />
      <main id="main">{children}</main>
      <Footer p={profile} />
    </>
  );
}
