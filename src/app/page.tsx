import SiteFrame from '@/components/SiteFrame';
import { Hero, Clients, About, MusicReleases } from '@/components/Sections';
import WorkGrid from '@/components/WorkGrid';
import ContactForm from '@/components/ContactForm';
import SocialGallery from '@/components/SocialGallery';
import { readContent } from '@/lib/cms-store';
import { creatorService, isCreatorProject } from '@/lib/services';
import { mailConfigured } from '@/lib/contact-mail';
import upwork from '../../data/upwork.json';

export const dynamic = 'force-dynamic';

export default function Home() {
  const { profile, projects, serviceCopy, socialPosts } = readContent();
  const creatorWork = projects.filter(isCreatorProject);
  const service = serviceCopy?.creator ?? creatorService;
  return (
    <SiteFrame profile={profile}>
      <Hero p={profile} />
      <About p={profile} />

      <section id="portfolio" className="shell archive">
        <SocialGallery posts={socialPosts ?? []} />
        <WorkGrid projects={creatorWork} />
        <MusicReleases releases={projects.filter((project) => project.category === 'music')} />
      </section>
      <section className="service-strip" id="services">
        <div className="shell creator-service">
          <div>
            <p className="eyebrow">Services</p>
            <h2>
              Content <em>Creator.</em>
            </h2>
            <p>{service.description}</p>
          </div>
          <ul className="creator-deliverables">
            {service.deliverables.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        </div>
      </section>
      <Clients p={profile} />

      <section id="contact" className="shell page-section enquiry-layout">
        <div className="page-title">
          <h2>
            Let’s work <em>together.</em>
          </h2>
          <p>
            Tell me about your brand, the story you want to tell and when you
            plan to publish. You can book me for a creator collaboration
            or bring in Nelens, my creative agency, for a larger shoot.
          </p>
          <a className="text-link" href={'mailto:' + profile.email}>
            {profile.email}
          </a>
          <div className="upwork-contact">
            <a className="btn secondary" href={upwork.url} target="_blank" rel="noopener noreferrer">
              View Upwork Profile <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>

        <ContactForm canSend={mailConfigured()} email={profile.email} />
      </section>
    </SiteFrame>
  );
}
