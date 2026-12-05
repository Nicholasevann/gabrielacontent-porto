'use client';
import { useRef, useState } from 'react';
import {
  socialSource,
  type SocialFormat,
  type SocialPost,
} from '@/lib/social-post';
import { Icon } from './Marks';
import { usePortfolioLimit } from './usePortfolioLimit';

type Filter = 'All' | SocialFormat;
const filters: Filter[] = [
  'All',
  'Instagram Reels',
  'Instagram posts',
  'TikTok',
];

export default function SocialGallery({ posts }: { posts: SocialPost[] }) {
  const items = posts.flatMap((post) => {
    const source = socialSource(post.url);
    return source ? [{ ...post, ...source }] : [];
  });
  const [filter, setFilter] = useState<Filter>('All');
  const [expanded, setExpanded] = useState(false);
  const [selected, setSelected] = useState<(typeof items)[number] | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const defaultLimit = usePortfolioLimit();
  const visible =
    filter === 'All' ? items : items.filter((item) => item.format === filter);
  if (!items.length) return null;
  return (
    <section
      id="social"
      className="social-archive"
      aria-labelledby="social-heading"
    >
      <div className="social-header">
        <div>
          <p className="eyebrow">Portfolio</p>
          <h2 id="social-heading">
            On Instagram <em>&amp; TikTok.</em>
          </h2>
        </div>
        <div className="filters" role="group" aria-label="Filter social posts">
          {filters.map((name) => {
            const count =
              name === 'All'
                ? items.length
                : items.filter((item) => item.format === name).length;
            return (
              count > 0 && (
                <button
                  type="button"
                  key={name}
                  aria-pressed={name === filter}
                  onClick={() => {
                    setFilter(name);
                    setExpanded(false);
                  }}
                >
                  {name} <span className="filter-count">{count}</span>
                </button>
              )
            );
          })}
        </div>
      </div>
      <ul id="social-collection" className="social-grid">
        {(expanded ? visible : visible.slice(0, defaultLimit)).map((item) => (
          <li key={item.url}>
            <button
              type="button"
              className="project-card social-card"
              aria-haspopup="dialog"
              onClick={() => {
                setSelected(item);
                dialog.current?.showModal();
              }}
            >
              <span className="social-cover">
                <img loading="lazy" decoding="async" src={item.cover} alt="" />
                <span className="play-label">
                  <Icon
                    name={item.format === 'Instagram posts' ? 'camera' : 'play'}
                    size={18}
                  />
                </span>
              </span>
              <span className="card-category">
                {item.format === 'Instagram posts'
                  ? 'Instagram post'
                  : item.format === 'Instagram Reels'
                    ? 'Instagram Reel'
                    : 'TikTok'}
              </span>
              <span className="card-title">{item.title}</span>
            </button>
          </li>
        ))}
      </ul>
      {visible.length > defaultLimit && !expanded && (
        <button
          type="button"
          className="btn secondary load"
          aria-expanded={expanded}
          aria-controls="social-collection"
          onClick={() => setExpanded(!expanded)}
        >
          {expanded
            ? 'Show fewer posts'
            : 'Show all ' + visible.length + ' posts'}
        </button>
      )}
      <dialog
        ref={dialog}
        className="social-dialog"
        aria-labelledby="social-post-title"
        onClose={() => setSelected(null)}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
      >
        {selected && (
          <div className="social-viewer">
            <div className="social-viewer-head">
              <h3 id="social-post-title">{selected.title}</h3>
              <button
                className="project-close"
                type="button"
                aria-label="Close post"
                autoFocus
                onClick={() => dialog.current?.close()}
              >
                <Icon name="close" />
              </button>
            </div>
            <a
              className="text-link"
              href={selected.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              Open on {selected.format === 'TikTok' ? 'TikTok' : 'Instagram'} ↗
            </a>
            <div className="social-frame">
              <a
                className="social-preview"
                href={selected.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={'Open ' + selected.title + ' on ' + (selected.format === 'TikTok' ? 'TikTok' : 'Instagram')}
              >
                <img src={selected.cover} alt={selected.title} />
                <span className="play-label">
                  <Icon
                    name={selected.format === 'Instagram posts' ? 'camera' : 'play'}
                    size={20}
                  />
                </span>
              </a>
              {selected.embed && (
                <iframe
                  key={selected.url}
                  title={selected.title}
                  src={selected.embed}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; fullscreen; gyroscope; picture-in-picture; web-share"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                />
              )}
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
