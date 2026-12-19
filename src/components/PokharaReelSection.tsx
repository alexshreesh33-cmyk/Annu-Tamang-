import { Link2, Plus, Trash2 } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { ASSET_BY_ID } from '../data/assets';

interface SavedVideoLink {
  id: string;
  title: string;
  rawUrl: string;
  kind: 'embed' | 'video';
  src: string;
}

const STORAGE_KEY = 'alex_annu_short_videos_v1';

function parseShortVideoUrl(input: string): { kind: 'embed' | 'video'; src: string } | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;

  const host = parsed.hostname.replace(/^www\./, '');
  if (host === 'youtube.com' || host === 'm.youtube.com') {
    if (parsed.pathname.startsWith('/shorts/')) {
      const id = parsed.pathname.split('/shorts/')[1]?.split('/')[0];
      if (id) return { kind: 'embed', src: `https://www.youtube.com/embed/${id}` };
    }
    const v = parsed.searchParams.get('v');
    if (v) return { kind: 'embed', src: `https://www.youtube.com/embed/${v}` };
  }
  if (host === 'youtu.be') {
    const id = parsed.pathname.replace('/', '').split('/')[0];
    if (id) return { kind: 'embed', src: `https://www.youtube.com/embed/${id}` };
  }
  if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(parsed.pathname + parsed.search)) {
    return { kind: 'video', src: parsed.toString() };
  }
  return null;
}

function loadSavedLinks(): SavedVideoLink[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SavedVideoLink[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function PokharaReelSection() {
  const [customVideos, setCustomVideos] = useState<SavedVideoLink[]>(loadSavedLinks);
  const [videoTitle, setVideoTitle] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const sunrise = ASSET_BY_ID['pokhara-sunrise'];
  const blossom = ASSET_BY_ID['motion-blossom'];
  const leaves = ASSET_BY_ID['motion-leaves'];

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(customVideos));
    } catch {
      // ignore storage quota errors
    }
  }, [customVideos]);

  const handleAddLink = (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const parsed = parseShortVideoUrl(videoUrl);
    if (!parsed) {
      setFormError('Enter a valid YouTube, YouTube Shorts, MP4, or WebM link (https://...).');
      return;
    }
    const nextItem: SavedVideoLink = {
      id: `vid-${Date.now().toString(36)}`,
      title: videoTitle.trim() || 'Short Video Reel',
      rawUrl: videoUrl.trim(),
      kind: parsed.kind,
      src: parsed.src,
    };
    setCustomVideos((prev) => [nextItem, ...prev]);
    setVideoTitle('');
    setVideoUrl('');
  };

  return (
    <section
      id="pokhara"
      className="border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] py-20"
    >
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8">
        {/* Panoramic Pokhara Banner */}
        <div className="relative overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[#081119]">
          <img
            src={sunrise.url}
            alt="Phewa Lake, Pokhara, Nepal at sunrise with Machhapuchhre peak"
            referrerPolicy="no-referrer"
            className="h-[320px] w-full object-cover animate-ken-burns sm:h-[400px]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#081119]/95 via-[#081119]/50 to-transparent" />
          <div className="absolute right-6 bottom-6 left-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-medium text-[var(--accent)]">
                Pokhara, Nepal · Phewa Lake &amp; Machhapuchhre
              </p>
              <h2 className="font-display mt-1.5 text-2xl font-bold text-white sm:text-3xl">
                Short Videos &amp; Himalayan Horizon
              </h2>
              <p className="mt-1 max-w-[54ch] text-sm text-white/80">
                Color-graded across the entire website from Phewa Lake midnight blues and Annapurna
                sunrise amber.
              </p>
            </div>
          </div>
        </div>

        {/* Short Video Link Adder */}
        <form
          onSubmit={handleAddLink}
          className="mt-8 flex flex-col gap-3 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-5 md:flex-row md:items-end"
        >
          <div className="flex-1">
            <label
              htmlFor="short-video-url"
              className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)]"
            >
              <Link2 className="h-3.5 w-3.5 text-[var(--accent)]" />
              Add Short Video Link (YouTube Shorts, YouTube, MP4, or WebM)
            </label>
            <input
              id="short-video-url"
              type="url"
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              placeholder="https://youtube.com/shorts/... or https://.../video.mp4"
              className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
            />
          </div>

          <div className="md:w-64">
            <label
              htmlFor="short-video-title"
              className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
            >
              Reel Title (Optional)
            </label>
            <input
              id="short-video-title"
              type="text"
              value={videoTitle}
              onChange={(e) => setVideoTitle(e.target.value)}
              placeholder="Pokhara Boat Reel"
              className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-[var(--accent-contrast)] hover:bg-[var(--accent-strong)]"
          >
            <Plus className="h-4 w-4" />
            Add Short Video
          </button>
        </form>

        {formError && (
          <p role="alert" className="mt-2 text-xs text-red-400">
            {formError}
          </p>
        )}

        {/* Short Video Grid */}
        <div
          className={`mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 ${
            customVideos.length > 0 ? 'lg:grid-cols-3' : 'lg:grid-cols-2'
          }`}
        >
          {customVideos.map((vid) => (
            <article
              key={vid.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)]"
            >
              <div className="aspect-[16/9] bg-[#081119]">
                {vid.kind === 'embed' ? (
                  <iframe
                    src={vid.src}
                    title={vid.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="h-full w-full border-0"
                  />
                ) : (
                  <video src={vid.src} controls playsInline className="h-full w-full object-cover" />
                )}
              </div>
              <div className="flex items-center justify-between gap-2 px-4 py-3">
                <div className="min-w-0">
                  <p className="truncate font-display text-sm font-bold text-[var(--text-primary)]">
                    {vid.title}
                  </p>
                  <p className="truncate text-[11px] text-[var(--text-muted)]">Added Link</p>
                </div>
                <button
                  type="button"
                  aria-label={`Remove ${vid.title}`}
                  onClick={() => setCustomVideos((prev) => prev.filter((item) => item.id !== vid.id))}
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[var(--text-muted)] hover:bg-red-500/10 hover:text-red-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </article>
          ))}

          {[blossom, leaves].map((vid) => (
            <article
              key={vid.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)]"
            >
              <div className="aspect-[16/9] bg-[#081119]">
                <video
                  src={vid.url}
                  autoPlay
                  loop
                  muted
                  playsInline
                  controls
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="px-4 py-3">
                <p className="font-display text-sm font-bold text-[var(--text-primary)]">
                  {vid.title}
                </p>
                <p className="text-[11px] text-[var(--text-muted)]">
                  {vid.creator} · {vid.sizeLabel}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
