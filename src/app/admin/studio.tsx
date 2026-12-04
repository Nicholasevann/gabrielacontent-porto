'use client';
import { useEffect, useRef, useState } from 'react';
import { creatorService } from '@/lib/services';
import type { SocialPost } from '@/lib/social-post';
import {
  categories,
  type Portfolio,
  type Profile,
  type Media,
  type Project,
} from '@/lib/cms-model';

async function request(url: string, method: string, payload: unknown) {
  const file = payload instanceof FormData;
  const res = await fetch('/api/admin/' + url, {
    method,
    headers: file ? undefined : { 'Content-Type': 'application/json' },
    body: file ? payload : JSON.stringify(payload),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok)
    throw new Error(json.error || 'The request could not be completed.');
  return json;
}
const errorText = (e: unknown) =>
  e instanceof Error ? e.message : 'The request could not be completed.';
export function Login({
  configured,
  local,
}: {
  configured: boolean;
  local: boolean;
}) {
  const [error, setError] = useState(''),
    [busy, setBusy] = useState(false);
  return (
    <section className="login">
      <div className="eyebrow">
        <i />
        Portfolio studio
      </div>
      <h1>{configured ? 'Welcome back.' : 'Set up your studio.'}</h1>
      {configured || local ? (
        <>
          <p>
            {configured
              ? 'Sign in to manage your portfolio.'
              : 'Choose an administrator password of at least 12 characters.'}
          </p>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const password = new FormData(e.currentTarget).get('password');
              setBusy(true);
              setError('');
              try {
                await request('session', 'POST', {
                  action: configured ? 'login' : 'setup',
                  password,
                });
                window.location.reload();
              } catch (e) {
                setError(errorText(e));
                setBusy(false);
              }
            }}
          >
            <label>
              Password
              <input
                name="password"
                type="password"
                required
                autoComplete={configured ? 'current-password' : 'new-password'}
                minLength={configured ? 1 : 12}
                maxLength={128}
              />
            </label>
            {error && (
              <p role="alert" className="error">
                {error}
              </p>
            )}
            <button disabled={busy} className="btn">
              {busy
                ? 'Please wait…'
                : configured
                  ? 'Sign in'
                  : 'Create password'}
            </button>
          </form>
        </>
      ) : (
        <p>
          Open the local studio on the host computer to create the administrator
          password.
        </p>
      )}
    </section>
  );
}

function TextField({
  label,
  value,
  onChange,
  long = false,
}: {
  label: string;
  value: string;
  onChange: (s: string) => void;
  long?: boolean;
}) {
  return (
    <label>
      {label}
      {long ? (
        <textarea
          rows={4}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : (
        <input value={value} onChange={(e) => onChange(e.target.value)} />
      )}
    </label>
  );
}
type UploadProps = {
  label: string;
  video?: boolean;
  onFile: (m: Media) => void;
  onBusy: (n: number) => void;
};
function Upload({ label, video = false, onFile, onBusy }: UploadProps) {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState('');
  return (
    <label className="upload">
      {busy ? 'Uploading…' : label}
      <input
        type="file"
        disabled={busy}
        accept={
          'image/jpeg,image/png,image/webp,image/avif' +
          (video ? ',video/mp4' : '')
        }
        onChange={async (e) => {
          const f = e.target.files?.[0];
          e.target.value = '';
          if (!f) return;
          const form = new FormData();
          form.set('file', f);
          setBusy(true);
          onBusy(1);
          setError('');
          try {
            const result = await request('media', 'POST', form);
            onFile({
              ...result,
              alt: f.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '),
            });
          } catch (e) {
            setError(errorText(e));
          } finally {
            setBusy(false);
            onBusy(-1);
          }
        }}
      />
      {error && (
        <span className="error" role="alert">
          {error}
        </span>
      )}
    </label>
  );
}
function ImageField({
  label,
  src,
  onChange,
  onBusy,
}: {
  label: string;
  src: string;
  onChange: (s: string) => void;
  onBusy: (n: number) => void;
}) {
  return (
    <div className="image-field">
      {src && <img src={src} alt={label} />}
      <Upload
        label={(src ? 'Replace ' : 'Upload ') + label.toLowerCase()}
        onFile={(m) => onChange(m.src)}
        onBusy={onBusy}
      />
    </div>
  );
}
export function Editor({
  initial,
  version,
}: {
  initial: Portfolio;
  version: string;
}) {
  const [data, setData] = useState(initial),
    [rev, setRev] = useState(version),
    [selected, select] = useState('profile'),
    [dirty, setDirty] = useState(false);
  const [notice, setNotice] = useState(''),
    [error, setError] = useState(''),
    [saving, setSaving] = useState(false),
    [uploads, setUploads] = useState(0);
  const savedRef = useRef(false);
  const [socialIndex, setSocialIndex] = useState(0);
  const socialPosts = data.socialPosts ?? [];
  const social = socialPosts[socialIndex];
  function updateSocial(patch: Partial<SocialPost>) {
    change((d) => ({
      ...d,
      socialPosts: d.socialPosts?.map((post, i) =>
        i === socialIndex ? { ...post, ...patch } : post,
      ),
    }));
  }
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (dirty && !savedRef.current) e.preventDefault();
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);
  function change(update: (prev: Portfolio) => Portfolio) {
    setData(update);
    setDirty(true);
    setNotice('');
    setError('');
  }
  const updateProfile = (key: keyof Profile, value: string) =>
    change((d) => ({ ...d, profile: { ...d.profile, [key]: value } }));
  const p = data.projects.find((x) => x.id === selected);
  function editProject(id: string, update: (p: Project) => Project) {
    change((d) => ({
      ...d,
      projects: d.projects.map((existing) =>
        existing.id === id ? update(existing) : existing,
      ),
    }));
  }
  function moveProject(id: string, step: number) {
    change((d) => {
      const items = [...d.projects];
      const i = items.findIndex((p) => p.id === id);
      const next = i + step;
      if (next >= 0 && next < items.length)
        [items[i], items[next]] = [items[next], items[i]];
      return { ...d, projects: items };
    });
  }
  const onBusy = (n: number) => setUploads((x) => x + n);
  const locked = saving || uploads > 0;
  async function save() {
    setSaving(true);
    setNotice('');
    setError('');
    try {
      const res = await request('content', 'PUT', { data, revision: rev });
      setData(res.data);
      setRev(res.revision);
      setDirty(false);
      setNotice('Your changes are live on the portfolio.');
    } catch (e) {
      setError(errorText(e));
    } finally {
      setSaving(false);
    }
  }
  async function logout() {
    if (dirty && !window.confirm('Discard your unsaved changes and sign out?'))
      return;
    try {
      await request('session', 'POST', { action: 'logout' });
      savedRef.current = true;
      window.location.reload();
    } catch (e) {
      setError(errorText(e));
    }
  }
  function add() {
    const id = 'project-' + crypto.randomUUID().slice(0, 8);
    change((d) => ({
      ...d,
      projects: [
        ...d.projects,
        {
          id,
          title: 'Untitled project',
          summary: '',
          category: 'creator',
          cover: d.profile.detail,
          media: [],
        },
      ],
    }));
    select(id);
  }
  return (
    <>
      <div className="editor-head">
        <div>
          <div className="eyebrow">
            <i />
            Administration
          </div>
          <h1>Portfolio studio.</h1>
        </div>
        <div className="editor-actions">
          <button disabled={locked} className="small-btn" onClick={logout}>
            Sign out
          </button>
          <button className="btn" disabled={!dirty || locked} onClick={save}>
            {saving ? 'Saving…' : 'Save changes'}
          </button>
        </div>
      </div>
      <div className="notice" role="status">
        {error || notice || (dirty ? 'Unsaved changes' : 'All changes saved')}
      </div>
      <fieldset className="editor-layout" disabled={saving}>
        <aside className="editor-nav">
          <button
            aria-pressed={selected === 'profile'}
            onClick={() => select('profile')}
          >
            Profile & homepage
          </button>
          <button
            aria-pressed={selected === '@social'}
            onClick={() => select('@social')}
          >
            Instagram &amp; TikTok
          </button>
          <h2>Projects</h2>
          <p className="nav-hint">
            The first three Content Creator projects appear on the homepage. Use
            Move earlier to change the selection.
          </p>
          {data.projects.map((p) => (
            <button
              key={p.id}
              aria-pressed={selected === p.id}
              onClick={() => select(p.id)}
            >
              {p.title || 'Untitled project'}
            </button>
          ))}
          <button onClick={add} className="add">
            + Add project
          </button>
        </aside>
        {selected === '@social' ? (
          <section className="edit-panel">
            <h2>Instagram &amp; TikTok</h2>
            <div className="fields">
              {!!socialPosts.length && (
                <label>
                  Choose a post
                  <select
                    value={socialIndex}
                    disabled={locked}
                    onChange={(e) => setSocialIndex(Number(e.target.value))}
                  >
                    {socialPosts.map((post, i) => (
                      <option key={i} value={i}>
                        {post.title || 'Untitled post'}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              {social && (
                <>
                  <TextField
                    label="Post title"
                    value={social.title}
                    onChange={(title) => updateSocial({ title })}
                  />
                  <TextField
                    label="Post URL"
                    value={social.url}
                    onChange={(url) => updateSocial({ url })}
                  />
                    {social.url.startsWith('https://vt.tiktok.com/') && (
                      <p>For playback here, open this short link and paste the full TikTok video address.</p>
                    )}
                  <ImageField
                    label="Post cover"
                    src={social.cover}
                    onChange={(cover) => updateSocial({ cover })}
                    onBusy={onBusy}
                  />
                  <button
                    className="small-btn"
                    disabled={locked || socialIndex === 0}
                    onClick={() => {
                      change((d) => {
                        const list = [...(d.socialPosts ?? [])];
                        const [post] = list.splice(socialIndex, 1);
                        list.unshift(post);
                        return { ...d, socialPosts: list };
                      });
                      setSocialIndex(0);
                    }}
                  >
                    Move to first position
                  </button>
                  <button
                    className="small-btn"
                    disabled={locked}
                    onClick={() => {
                      change((d) => ({
                        ...d,
                        socialPosts: d.socialPosts?.filter(
                          (_, i) => i !== socialIndex,
                        ),
                      }));
                      setSocialIndex(Math.max(0, socialIndex - 1));
                    }}
                  >
                    Remove post
                  </button>
                </>
              )}
              <button
                className="small-btn"
                disabled={locked}
                onClick={() => {
                  change((d) => ({
                    ...d,
                    socialPosts: [
                      ...(d.socialPosts ?? []),
                      { title: '', url: '', cover: '' },
                    ],
                  }));
                  setSocialIndex(socialPosts.length);
                }}
              >
                Add social post
              </button>
            </div>
          </section>
        ) : selected === 'profile' ? (
          <section className="edit-panel">
            <h2>Profile & homepage</h2>
            <div className="fields">
              {(
                [
                  ['name', 'Display name'],
                  ['location', 'Location'],
                  ['email', 'Contact email'],
                  ['headline', 'Headline'],
                  ['emphasis', 'Headline in italics'],
                  ['intro', 'Introduction'],
                  ['about', 'Biography'],
                  ['experience', 'Experience and portfolio figures'],
                  ['toolkit', 'Tools'],
                  ['feedback', 'Client feedback'],
                  ['instagram', 'Instagram URL'],
                  ['tiktok', 'TikTok URL'],
                  ['linkedin', 'LinkedIn URL'],
                  ['whatsapp', 'WhatsApp URL'],
                ] as const
              ).map(([key, label]) => (
                <TextField
                  key={key}
                  label={label}
                  value={data.profile[key] ?? ''}
                  onChange={(v) => updateProfile(key, v)}
                  long={[
                    'about',
                    'intro',
                    'experience',
                    'toolkit',
                    'feedback',
                  ].includes(key)}
                />
              ))}
              <h3>Achievements</h3>
              {(data.profile.metrics ?? []).map((metric, i) => (
                <div className="metric-edit" key={i}>
                  {(['value', 'label'] as const).map((key) => (
                    <TextField
                      key={key}
                      label={key === 'value' ? 'Figure' : 'Description'}
                      value={metric[key]}
                      onChange={(value) =>
                        change((d) => ({
                          ...d,
                          profile: {
                            ...d.profile,
                            metrics: d.profile.metrics?.map((m, j) =>
                              i === j ? { ...m, [key]: value } : m,
                            ),
                          },
                        }))
                      }
                    />
                  ))}
                  <button
                    className="small-btn"
                    onClick={() =>
                      change((d) => ({
                        ...d,
                        profile: {
                          ...d.profile,
                          metrics: d.profile.metrics?.filter((_, j) => j !== i),
                        },
                      }))
                    }
                  >
                    Remove figure
                  </button>
                </div>
              ))}
              {(data.profile.metrics?.length ?? 0) < 8 && (
                <button
                  className="small-btn"
                  onClick={() =>
                    change((d) => ({
                      ...d,
                      profile: {
                        ...d.profile,
                        metrics: [
                          ...(d.profile.metrics ?? []),
                          { value: '', label: '' },
                        ],
                      },
                    }))
                  }
                >
                  Add achievement
                </button>
              )}
              <h3>Content Creator service</h3>
              <TextField
                long
                label="Service description"
                value={
                  (data.serviceCopy?.creator ?? creatorService).description
                }
                onChange={(description) =>
                  change((d) => ({
                    ...d,
                    serviceCopy: {
                      ...d.serviceCopy,
                      creator: {
                        ...(d.serviceCopy?.creator ?? creatorService),
                        description,
                      },
                    },
                  }))
                }
              />
              <TextField
                long
                label="Deliverables (one per line)"
                value={(
                  data.serviceCopy?.creator ?? creatorService
                ).deliverables.join('\n')}
                onChange={(text) =>
                  change((d) => ({
                    ...d,
                    serviceCopy: {
                      ...d.serviceCopy,
                      creator: {
                        ...(d.serviceCopy?.creator ?? creatorService),
                        deliverables: text.split('\n'),
                      },
                    },
                  }))
                }
              />
              <ImageField
                label="Default cover for new projects"
                src={data.profile.detail}
                onChange={(v) => updateProfile('detail', v)}
                onBusy={onBusy}
              />
              <ImageField
                label="Homepage portrait (Meet Gabriela)"
                src={data.profile.aboutImage}
                onChange={(v) => updateProfile('aboutImage', v)}
                onBusy={onBusy}
              />
            </div>
          </section>
        ) : (
          p && (
            <section className="edit-panel" key={p.id}>
              <h2>Edit project</h2>
              <div className="fields">
                <TextField
                  label="Project title"
                  value={p.title}
                  onChange={(title) =>
                    editProject(p.id, (x) => ({ ...x, title }))
                  }
                />
                <label>
                  Discipline
                  <select
                    value={p.category}
                    onChange={(e) => {
                      const category = e.target.value as Project['category'];
                      editProject(p.id, (x) => ({
                        ...x,
                        category,
                        alsoIn: x.alsoIn === category ? undefined : x.alsoIn,
                      }));
                    }}
                  >
                    {Object.entries(categories).map(([k, v]) => (
                      <option value={k} key={k}>
                        {v}
                      </option>
                    ))}
                  </select>
                </label>
                <TextField
                  label="Project description"
                  long
                  value={p.summary}
                  onChange={(summary) =>
                    editProject(p.id, (x) => ({ ...x, summary }))
                  }
                />
                <label>
                  Also show in
                  <select
                    value={p.alsoIn || ''}
                    onChange={(e) => {
                      const alsoIn = (e.target.value ||
                        undefined) as Project['alsoIn'];
                      editProject(p.id, (x) => ({ ...x, alsoIn }));
                    }}
                  >
                    <option value="">Primary discipline only</option>
                    {Object.entries(categories)
                      .filter(
                        ([key]) => key !== 'archive' && key !== p.category,
                      )
                      .map(([key, label]) => (
                        <option value={key} key={key}>
                          {label}
                        </option>
                      ))}
                  </select>
                </label>
                {(
                  [
                    ['focus', 'Project focus'],
                    ['result', 'Result or credit'],
                    ['source', 'Original project URL'],
                  ] as const
                ).map(([key, label]) => (
                  <TextField
                    key={key}
                    label={label}
                    value={p[key] ?? ''}
                    long={key === 'result'}
                    onChange={(value) =>
                      editProject(p.id, (x) => ({ ...x, [key]: value }))
                    }
                  />
                ))}
                <ImageField
                  label="Project cover"
                  src={p.cover}
                  onChange={(cover) =>
                    editProject(p.id, (x) => ({ ...x, cover }))
                  }
                  onBusy={onBusy}
                />
                <h3>Gallery</h3>
                {p.media.map((m, i) => (
                  <div className="media-row" key={m.src + '-' + i}>
                    {m.type === 'image' ? (
                      <img src={m.src} alt="" />
                    ) : (
                      <video
                        src={m.src}
                        poster={m.poster}
                        controls
                        preload={m.poster ? 'none' : 'metadata'}
                      />
                    )}
                    <TextField
                      label="Media description"
                      value={m.alt}
                      onChange={(alt) =>
                        editProject(p.id, (x) => ({
                          ...x,
                          media: x.media.map((a, j) =>
                            j === i ? { ...a, alt } : a,
                          ),
                        }))
                      }
                    />
                    <button
                      className="small-btn"
                      onClick={() =>
                        editProject(p.id, (x) => ({
                          ...x,
                          media: x.media.filter((_, j) => j !== i),
                        }))
                      }
                    >
                      Remove
                    </button>
                  </div>
                ))}
                <Upload
                  label="Add an image or MP4"
                  video
                  onBusy={onBusy}
                  onFile={(m) =>
                    editProject(p.id, (x) => ({ ...x, media: [...x.media, m] }))
                  }
                />
                <div className="editor-actions">
                  <button
                    className="small-btn"
                    disabled={data.projects[0]?.id === p.id}
                    onClick={() => moveProject(p.id, -1)}
                  >
                    Move earlier
                  </button>
                  <button
                    className="small-btn"
                    disabled={data.projects.at(-1)?.id === p.id}
                    onClick={() => moveProject(p.id, 1)}
                  >
                    Move later
                  </button>
                  <button
                    className="small-btn danger"
                    onClick={() => {
                      if (
                        window.confirm(
                          'Remove ' +
                            p.title +
                            ' from the portfolio when changes are saved?',
                        )
                      ) {
                        change((d) => ({
                          ...d,
                          projects: d.projects.filter((x) => x.id !== p.id),
                        }));
                        select('profile');
                      }
                    }}
                  >
                    Remove project
                  </button>
                </div>
              </div>
            </section>
          )
        )}
      </fieldset>
    </>
  );
}
