'use client';
import { useEffect, useRef, useState } from 'react';
import type { Media } from '@/lib/cms-model';
import { Icon } from './Marks';
export default function Gallery({
  media,
  title,
}: {
  media: Media[];
  title: string;
}) {
  const [active, setActive] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = dialog.current;
    if (active === null) {
      d?.close();
      return;
    }
    if (!d?.open) d?.showModal();
  }, [active]);
  const move = (dir: number) =>
    setActive((i) =>
      i === null ? i : (i + dir + media.length) % media.length,
    );
  const item = active === null ? null : media[active];
  return (
    <>
      <div className="gallery-grid">
        {media.map((m, i) =>
          m.type === 'video' ? (
            <figure key={i} className="video-tile">
              <video
                src={m.src}
                poster={m.poster}
                controls
                playsInline
                preload={m.poster ? 'none' : 'metadata'}
                aria-label={m.alt}
              />
              <figcaption>{m.alt}</figcaption>
            </figure>
          ) : (
            <button
              className="gallery-tile"
              key={i}
              onClick={() => setActive(i)}
              aria-label={'Enlarge ' + m.alt}
            >
              <img src={m.src} alt={m.alt} loading="lazy" />
            </button>
          ),
        )}
      </div>
      <dialog
        ref={dialog}
        onClose={() => setActive(null)}
        onClick={(e) => {
          if (e.target === dialog.current) setActive(null);
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') move(-1);
          if (e.key === 'ArrowRight') move(1);
        }}
        aria-label={title + ' gallery'}
      >
        {item && (
          <div className="lightbox">
            <button
              className="close"
              aria-label="Close gallery"
              onClick={() => setActive(null)}
            >
              <Icon name="close" />
            </button>
            {item.type === 'image' ? (
              <img src={item.src} alt={item.alt} />
            ) : (
              <video key={item.src} src={item.src} poster={item.poster} controls playsInline />
            )}
            <div className="lightbox-bar">
              <button onClick={() => move(-1)} disabled={media.length < 2}>
                Previous
              </button>
              <span>
                {(active ?? 0) + 1} / {media.length}
              </span>
              <button onClick={() => move(1)} disabled={media.length < 2}>
                Next
              </button>
            </div>
            <p>{item.alt}</p>
          </div>
        )}
      </dialog>
    </>
  );
}
