'use client';
import { useEffect, useRef, useState } from 'react';
import type { Project } from '@/lib/cms-model';
import { socialSource } from '@/lib/social-post';
import Gallery from './Gallery';
import { Icon } from './Marks';
import { usePortfolioLimit } from './usePortfolioLimit';

type WorkFilter =
  | 'All'
  | 'Creative Producer'
  | 'Content Creator'
  | 'Video Editor';

const filters: WorkFilter[] = [
  'All',
  'Creative Producer',
  'Content Creator',
  'Video Editor',
];

function projectFilter(p: Project): Exclude<WorkFilter, 'All'> {
  const focus = p.focus ?? '';
  if (/editing|editor/i.test(focus)) {
    return 'Video Editor';
  }
  if (/production|producer|branded video/i.test(focus)) {
    return 'Creative Producer';
  }
  return 'Content Creator';
}

export default function WorkGrid({ projects }: { projects: Project[] }) {
  const [filter, setFilter] = useState<WorkFilter>('All');
  const [expanded, setExpanded] = useState(false);
  const [project, setProject] = useState<Project | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const defaultLimit = usePortfolioLimit();
  const original = socialSource(project?.source ?? '');

  const visible =
    filter === 'All'
      ? projects
      : projects.filter((p) => projectFilter(p) === filter);

  useEffect(() => {
    function syncProject() {
      const id = new URL(location.href).searchParams.get('project');
      const match = projects.find((p) => p.id === id);
      if (match) setProject(match);
      else setProject(null);
    }
    syncProject();
    window.addEventListener('popstate', syncProject);
    return () => window.removeEventListener('popstate', syncProject);
  }, [projects]);

  useEffect(() => {
    const modal = dialog.current;
    if (project && modal && !modal.open) modal.showModal();
    if (!project && modal?.open) modal.close();
  }, [project]);

  function closeProject() {
    const url = new URL(location.href);
    if (url.searchParams.has('project')) {
      url.searchParams.delete('project');
      window.history.replaceState(window.history.state, '', url);
    }
    setProject(null);
  }

  return (
    <div id="work" className="work-archive">
      <div className="archive-head">
          <div>
            <p className="eyebrow">Portfolio</p>
            <h2>
              In-house <em>Social Media.</em>
            </h2>
          </div>
          {projects.length > 0 && (
            <div className="filters" role="group" aria-label="Filter in-house projects">
              {filters.map((name) => {
                const count =
                  name === 'All'
                    ? projects.length
                    : projects.filter((p) => projectFilter(p) === name).length;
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
          )}
        </div>
        <div className="project-grid" id="creator-work">
          {(expanded ? visible : visible.slice(0, defaultLimit)).map((p) => (
            <button
              className="project-card"
              type="button"
              key={p.id}
              aria-haspopup="dialog"
              onClick={() => setProject(p)}
            >
              <span className={'card-image' + (p.cover === '/media/pick-cara-bahagia.webp' ? ' music-cover' : '')}>
                <img src={p.cover} alt="" loading="lazy" />
                {p.cover === '/media/pick-cara-bahagia.webp' && (
                  <span aria-hidden="true">Cara Bahagia</span>
                )}
                {(p.media.some((m) => m.type === 'video') ||
                  socialSource(p.source ?? '')?.format === 'Instagram Reels') && (
                  <span className="play-label">
                    <Icon name="play" size={17} />
                  </span>
                )}
              </span>
              <span className="card-category">
                {p.focus || 'Content Creator'}
              </span>
              <span className="card-title">{p.title}</span>
            </button>
          ))}
        </div>
        {!visible.length && <p>New creator work will appear here.</p>}
        {visible.length > defaultLimit && (
          <button
            className="btn secondary load"
            aria-controls="creator-work"
            aria-expanded={expanded}
            onClick={() => setExpanded(!expanded)}
          >
            {expanded
              ? 'Show featured projects'
              : 'Show all ' + visible.length + ' projects'}
          </button>
        )}
        <dialog
          ref={dialog}
          className="project-dialog"
          aria-labelledby="project-title"
          onClose={(e) => {
            if (e.target === e.currentTarget) closeProject();
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) dialog.current?.close();
          }}
        >
          {project && (
            <div className="project-content">
              <button
                className="project-close"
                type="button"
                aria-label="Close project"
                onClick={() => dialog.current?.close()}
              >
                <Icon name="close" />
              </button>
              <div className="case-heading">
                <span className="eyebrow">
                  {project.focus || 'Content Creator'}
                </span>
                <h2 id="project-title">{project.title}</h2>
                <p>{project.summary}</p>
                {project.result && (
                  <p className="case-result">{project.result}</p>
                )}
                {project.source && (
                  <a
                    className="text-link"
                    href={project.source}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {original?.format === 'Instagram Reels' ? 'Open on Instagram' : 'Original project'} ↗
                  </a>
                )}
              </div>
              {project.media.length ? (
                <Gallery media={project.media} title={project.title} />
              ) : original?.embed ? (
                <div className="social-frame inhouse-reel">
                  <iframe
                    title={project.title}
                    src={original.embed}
                    allow="autoplay; encrypted-media; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              ) : (
                <img src={project.cover} alt={project.title} />
              )}
            </div>
          )}
        </dialog>
    </div>
  );
}
