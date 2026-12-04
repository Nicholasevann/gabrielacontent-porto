import { socialSource, type SocialPost } from './social-post';
export const categories = {
  social: 'Social Media Specialist',
  creator: 'Content Creator',
  photo: 'Photography',
  archive: 'Related work',
} as const;
export type Category = keyof typeof categories;
export type Media = {
  src: string;
  type: 'image' | 'video';
  alt: string;
  poster?: string;
};
export type Project = {
  id: string;
  category: Category;
  title: string;
  summary: string;
  focus?: string;
  result?: string;
  source?: string;
  alsoIn?: Category;
  cover: string;
  media: Media[];
};
export type Profile = {
  name: string;
  intro: string;
  about: string;
  email: string;
  location: string;
  hero: string;
  detail: string;
  aboutImage: string;
  headline: string;
  emphasis: string;
  experience?: string;
  toolkit?: string;
  feedback?: string;
  metrics?: { value: string; label: string }[];
  instagram?: string;
  tiktok?: string;
  linkedin?: string;
  whatsapp?: string;
};
export type ServiceCopy = { description: string; deliverables: string[] };
type ServiceCopyMap = Partial<
  Record<'social' | 'creator' | 'photo', ServiceCopy>
>;
export type Portfolio = {
  socialPosts?: SocialPost[];
  profile: Profile;
  projects: Project[];
  serviceCopy?: ServiceCopyMap;
};
export class ContentError extends Error {
  constructor(
    message: string,
    public status = 400,
  ) {
    super(message);
  }
}
const field = (value: unknown, max: number, label: string) => {
  if (typeof value !== 'string' || !value.trim() || value.trim().length > max)
    throw new ContentError('Please check the ' + label + ' field.');
  return value.trim();
};
function mediaPath(value: unknown, video = false) {
  const src = field(value, 220, 'media path');
  if (
    !/^\/(?:media|uploads)\/[a-zA-Z0-9_-]+\.(webp|jpg|jpeg|png|mp4)$/i.test(
      src,
    ) ||
    src.endsWith('.mp4') !== video
  )
    throw new ContentError('Choose a valid portfolio media file.');
  return src;
}
const optionalText = (value: unknown, max: number, label: string) =>
  value === undefined || value === '' ? undefined : field(value, max, label);

function website(value: unknown) {
  const url = optionalText(value, 500, 'website address');
  if (url && (!URL.canParse(url) || new URL(url).protocol !== 'https:'))
    throw new ContentError('Enter a complete HTTPS website address.');
  return url;
}
export function validateContent(value: Portfolio): Portfolio {
  if (
    !value?.profile ||
    !Array.isArray(value.projects) ||
    value.projects.length > 200
  )
    throw new ContentError('Please check the portfolio details.');
  const p = value.profile;
  if (p.metrics && (!Array.isArray(p.metrics) || p.metrics.length > 8))
    throw new ContentError('Please check the achievement figures.');
  const profile = {
    name: field(p.name, 80, 'name'),
    email: field(p.email, 180, 'email'),
    location: field(p.location, 100, 'location'),
    intro: field(p.intro, 480, 'introduction'),
    about: field(p.about, 2000, 'biography'),
    hero: mediaPath(p.hero),
    detail: mediaPath(p.detail),
    aboutImage: mediaPath(p.aboutImage),
    headline: field(p.headline, 90, 'headline'),
    emphasis: field(p.emphasis, 90, 'headline ending'),
    experience: optionalText(p.experience, 900, 'experience'),
    toolkit: optionalText(p.toolkit, 900, 'tools'),
    feedback: optionalText(p.feedback, 900, 'client feedback'),
    metrics: p.metrics?.map((metric) => ({
      value: field(metric.value, 24, 'achievement figure'),
      label: field(metric.label, 100, 'achievement label'),
    })),
    instagram: website(p.instagram),
    tiktok: website(p.tiktok),
    linkedin: website(p.linkedin),
    whatsapp: website(p.whatsapp),
  };
  if (!/^[^\s@?&#]+@[^\s@?&#]+\.[^\s@?&#]+$/.test(profile.email))
    throw new ContentError('Enter a valid contact email.');
  const ids = new Set<string>();
  const projects = value.projects.map((p) => {
    if (
      !p ||
      !Object.hasOwn(categories, p.category) ||
      !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(p.id) ||
      p.id.length > 100 ||
      ids.has(p.id)
    )
      throw new ContentError(
        'Each project needs a unique address and a discipline.',
      );
    ids.add(p.id);
    if (p.alsoIn && !Object.hasOwn(categories, p.alsoIn))
      throw new ContentError('Choose a valid second discipline.');
    if (!Array.isArray(p.media) || p.media.length > 80)
      throw new ContentError('A project may contain up to 80 media files.');
    return {
      id: p.id,
      category: p.category,
      title: field(p.title, 120, 'project title'),
      summary: field(p.summary, 3000, 'project description'),
      focus: optionalText(p.focus, 100, 'project focus'),
      result: optionalText(p.result, 900, 'project result'),
      source: website(p.source),
      alsoIn: p.alsoIn && p.alsoIn !== p.category ? p.alsoIn : undefined,
      cover: mediaPath(p.cover),
      media: p.media.map((m) => {
        if (!m || !['image', 'video'].includes(m.type))
          throw new ContentError('Choose an image or video.');
        return {
          src: mediaPath(m.src, m.type === 'video'),
          type: m.type,
          alt: field(m.alt, 450, 'media description'),
          poster:
            m.type === 'video' && m.poster ? mediaPath(m.poster) : undefined,
        };
      }),
    };
  });
  const serviceCopy: ServiceCopyMap = {};
  for (const key of ['social', 'creator', 'photo'] as const) {
    const copy = value.serviceCopy?.[key];
    if (!copy) continue;
    if (
      !Array.isArray(copy.deliverables) ||
      !copy.deliverables.length ||
      copy.deliverables.length > 12
    )
      throw new ContentError(
        'List between one and twelve deliverables per service.',
      );
    serviceCopy[key] = {
      description: field(copy.description, 1600, 'service description'),
      deliverables: copy.deliverables.map((item) =>
        field(item, 200, 'deliverable'),
      ),
    };
  }
  if (value.socialPosts !== undefined && !Array.isArray(value.socialPosts))
    throw new ContentError('Please check the social posts.');
  const socialUrls = new Set<string>();
  const socialPosts = value.socialPosts?.map((post) => {
    const source = socialSource(field(post?.url, 500, 'post URL'));
    if (!source)
      throw new ContentError(
        'Use a link to an Instagram post, Reel or TikTok video.',
      );
    if (socialUrls.has(source.url))
      throw new ContentError('This social post is already in the collection.');
    socialUrls.add(source.url);
    return {
      title: field(post.title, 120, 'post title'),
      url: source.url,
      cover: mediaPath(post.cover),
    };
  });
  return { profile, projects, serviceCopy, socialPosts };
}
