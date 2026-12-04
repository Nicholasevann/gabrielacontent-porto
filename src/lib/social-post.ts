export type SocialPost = { title: string; url: string; cover: string };
export type SocialFormat = 'Instagram Reels' | 'Instagram posts' | 'TikTok';

export function socialSource(
  input: string,
): { format: SocialFormat; embed?: string; url: string } | undefined {
  if (!URL.canParse(input)) return;
  const { hostname, pathname, protocol } = new URL(input);
  if (protocol !== 'https:') return;
  if (hostname === 'www.instagram.com' || hostname === 'instagram.com') {
    const match = /^\/(reel|p)\/([\w-]+)\/?$/.exec(pathname);
    if (!match) return;
    const url = 'https://www.instagram.com/' + match[1] + '/' + match[2] + '/';
    return {
      format: match[1] === 'reel' ? 'Instagram Reels' : 'Instagram posts',
      url,
      embed: url + 'embed/',
    };
  }
  if (hostname === 'www.tiktok.com' || hostname === 'tiktok.com') {
    const match = /^\/@([\w.-]+)\/video\/(\d+)\/?$/.exec(pathname);
    if (match)
      return {
        format: 'TikTok',
        url: 'https://www.tiktok.com/@' + match[1] + '/video/' + match[2],
        embed:
          'https://www.tiktok.com/player/v1/' +
          match[2] +
          '?embed_from=oembed&music_info=1&description=1&autoplay=1&muted=1',
      };
  }
  if (hostname === 'vt.tiktok.com' && /^\/[\w-]+\/?$/.test(pathname)) {
    return { format: 'TikTok', url: 'https://vt.tiktok.com' + pathname };
  }
}
