import type { Profile, Project } from '@/lib/cms-model';
import upwork from '../../data/upwork.json';

function UpworkProfile() {
  return (
    <section className="upwork-profile" aria-labelledby="upwork-heading">
      <h4 id="upwork-heading">Upwork Track Record</h4>
      <dl className="upwork-stats">
        <div>
          <dt>Job Success</dt>
          <dd>{upwork.jobSuccess}%</dd>
        </div>
        <div>
          <dt>Total Earnings</dt>
          <dd>{upwork.totalEarnings}</dd>
        </div>
        <div>
          <dt>Completed Jobs</dt>
          <dd>{upwork.completedJobs}</dd>
        </div>
        <div>
          <dt>Hours Worked</dt>
          <dd>{upwork.hours}</dd>
        </div>
      </dl>
      <a
        className="btn secondary"
        href={upwork.url}
        target="_blank"
        rel="noopener noreferrer"
      >
        View My Upwork Profile <span aria-hidden="true">↗</span>
      </a>
    </section>
  );
}

export function Hero({ p }: { p: Profile }) {
  return (
    <section className="hero shell">
      <div className="hero-copy">
        <div className="eyebrow">
          <i />
          Content Creator
        </div>
        <h1>
          {p.headline}
          <br />
          <em>{p.emphasis}</em>
        </h1>
        <p>{p.intro}</p>
        <div className="hero-actions">
          <a className="btn" href="#portfolio">
            Explore my work
          </a>
          <a
            className="btn secondary"
            href="https://nelens.id/en"
            target="_blank"
            rel="noopener noreferrer"
          >
            Agency Portfolio <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
      <div className="collage">
        <div className="striped-mat" aria-hidden="true" />
        <figure className="portrait-print">
          <img src={p.aboutImage} alt={p.name} fetchPriority="high" />
          <figcaption>{p.name}</figcaption>
        </figure>
      </div>
    </section>
  );
}

export function Clients({ p }: { p: Profile }) {
  return (
    <section id="clients" className="clients-band">
      <div className="shell page-section">
        <h2>
          Clients & <em>collaborations.</em>
        </h2>
        <p className="section-copy">
          I edit beauty tutorials for creators and produce short films for
          brands. My work includes Haley Kim’s TikTok launch, Unilever’s
          CleanTok campaign and collaborations through Kitanara.
        </p>
        <div className="client-panels">
          <figure>
            <img
              src="/media/agency-brands.webp"
              loading="lazy"
              alt="Kitanara, Kuddles Baby, Kira Beauty, Unilever, Lukumades, Nutrimart, Kota Laundry, Intresse, Dago Dreampark and Rootsy."
            />
            <figcaption>Brand collaborations</figcaption>
          </figure>
          <figure>
            <img
              src="/media/brand-partners.webp"
              loading="lazy"
              alt="Selected partners including Royelle Boutique, Derma Express, Eiger, Mixue, Jacquelle, Mizzu and Gojek."
            />
            <figcaption>Partnerships &amp; endorsements</figcaption>
          </figure>
          <figure>
            <img
              src="/media/brand-endorsements.webp"
              loading="lazy"
              alt="Endorsement partners including BonCabe, Azarine, Scarlett, Miranda and Dermies."
            />
            <figcaption>More creator partnerships</figcaption>
          </figure>
        </div>
        <p className="section-copy client-note">
          As a Royelle Boutique ambassador, I shared stories about
          self-acceptance. Other partnerships include BonCabe, Realfood,
          Azarine and Dermies. I also appeared in Yotari Kezia’s music video
          for “Cara Bahagia”.
        </p>
        <h3 className="subhead">Client feedback</h3>
        {p.feedback && <p className="section-copy">{p.feedback}</p>}
        <div className="quote-grid">
          {upwork.reviews.map((review) => (
            <figure key={review.project}>
              <p className="review-stars">
                <span aria-hidden="true">★★★★★</span> 5.0/5 · Upwork
              </p>
              {'paraphrased' in review && review.paraphrased ? (
                <p className="review-paraphrase">“{review.comment}”</p>
              ) : (
                <blockquote cite={upwork.url}>“{review.comment}”</blockquote>
              )}
              <figcaption>
                {review.project}
                <small className="review-context">{review.context}</small>
              </figcaption>
            </figure>
          ))}
          <figure>
            <blockquote>
              “I really want to continue our collaboration for long-term”
            </blockquote>
            <figcaption>Haley Kim · TikTok content</figcaption>
          </figure>
          <figure>
            <blockquote>
              “I will continue our collaboration in the coming months”
            </blockquote>
            <figcaption>Sleepfolio · Social content</figcaption>
          </figure>
        </div>
        <a className="text-link feedback-source" href={upwork.url} target="_blank" rel="noopener noreferrer">
          See all reviews on Upwork <span aria-hidden="true">↗</span>
        </a>
      </div>
    </section>
  );
}

export function About({ p }: { p: Profile }) {
  return (
    <section id="about" className="about-band">
      <div className="shell page-section creator-bio">
        <div>
        <p className="eyebrow">About</p>
        <h2>
          Meet <em>{p.name.split(' ')[0]}.</em>
        </h2>
        <p className="section-copy">{p.about}</p>
        <p className="location">{p.location}</p>
        <h3 className="subhead">Why work with me?</h3>
        <p className="section-copy">
          You work directly with me on the script, shoot and edit. If your
          campaign also needs property photography or a full production crew,
          I bring in my team at Nelens and stay your point of contact.
        </p>
        <a className="text-link" href="https://nelens.id/en" target="_blank" rel="noopener noreferrer">
          Agency Portfolio ↗
        </a>
        {p.toolkit && <p className="section-copy">{p.toolkit}</p>}
      </div>
        <div className="bio-results">
          <h3 className="subhead">Achievements</h3>
          {!!p.metrics?.length && <dl className="achievement-grid">
            {p.metrics.map((metric, i) => (
              <div key={i}>
                <dt>{metric.label}</dt>
                <dd>{metric.value}</dd>
              </div>
            ))}
          </dl>}
          {p.experience && <p>{p.experience}</p>}
          <UpworkProfile />
        </div>
      </div>
    </section>
  );
}

export function MusicReleases({ releases }: { releases: Project[] }) {
  if (!releases.length) return null;

  return (
    <section id="music" className="music-releases" aria-labelledby="music-heading">
      <div className="social-header">
        <h2 id="music-heading">Music.</h2>
      </div>
      {releases.map((release) => (
        <article key={release.id} className="music-release">
          <img src={release.cover} alt="" width={144} height={144} loading="lazy" />
          <div>
            {release.focus && <p className="eyebrow">{release.focus}</p>}
            <h3>{release.title}</h3>
            <p>{release.summary}</p>
            {release.source && (
              <a className="text-link" href={release.source} target="_blank" rel="noopener noreferrer">
                Listen on Apple Music <span aria-hidden="true">↗</span>
              </a>
            )}
          </div>
        </article>
      ))}
    </section>
  );
}

export function Footer({ p }: { p: Profile }) {
  return (
    <footer>
      <div className="shell footer-bottom">
        <span>
          © {new Date().getFullYear()} {p.name}
        </span>
        <div className="contact-channels">
          {(
            [
              ['Instagram', p.instagram],
              ['TikTok', p.tiktok],
              ['Upwork', upwork.url],
            ] as const
          ).map(([name, url]) =>
            url ? (
              <a href={url} key={name}>
                {name}
              </a>
            ) : null,
          )}
        </div>
      </div>
    </footer>
  );
}
