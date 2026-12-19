import { ArrowUpRight } from 'lucide-react';
import { ASSET_BY_ID } from '../data/assets';

interface DuoShowcaseProps {
  onLoadTemplate: (templateId: string) => void;
}

export function DuoShowcase({ onLoadTemplate }: DuoShowcaseProps) {
  const alexLogo = ASSET_BY_ID['alex-smoke-logo'];
  const alexNeon = ASSET_BY_ID['neon-hallway'];
  const alexMeadow = ASSET_BY_ID['meadow-portrait'];

  const annuLogo = ASSET_BY_ID['annu-lotus-logo'];
  const annuPastel = ASSET_BY_ID['pastel-floral-bg'];
  const annuVideo = ASSET_BY_ID['motion-leaves'];
  const infinityMark = ASSET_BY_ID['rainbow-eight-logo'];

  return (
    <section
      id="motion"
      className="border-y border-[var(--border-hairline)] bg-[var(--bg-surface)] py-20"
    >
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8">
        <div className="mb-12 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-medium text-[var(--accent)]">Featured Signatures</p>
            <h2 className="font-display mt-2 text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
              Alex Shreesh &amp; Annu Tamang
            </h2>
          </div>
          <p className="max-w-[46ch] text-sm text-[var(--text-secondary)]">
            Two distinct visual directions brought together in one creative edition—load either
            signature template directly into the studio.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          {/* ALEX SHREESH PANEL */}
          <article className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
            <div className="grid h-[380px] grid-cols-2 gap-1 p-1 sm:h-[420px]">
              <div className="h-full min-h-0 overflow-hidden rounded-tl-xl bg-zinc-900">
                <img
                  src={alexNeon.url}
                  alt="Alex Shreesh neon corridor portrait"
                  referrerPolicy="no-referrer"
                  style={{ objectPosition: '50% 25%' }}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="grid h-full min-h-0 grid-rows-2 gap-1">
                <div className="min-h-0 overflow-hidden rounded-tr-xl bg-zinc-900">
                  <img
                    src={alexMeadow.url}
                    alt="Alex Shreesh daylight portrait"
                    referrerPolicy="no-referrer"
                    style={{ objectPosition: '50% 22%' }}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="min-h-0 overflow-hidden bg-zinc-950">
                  <img
                    src={alexLogo.url}
                    alt="Alex Shreesh liquid ink emblem"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-end justify-between gap-4 p-6 sm:p-7">
              <div>
                <h3 className="font-display text-2xl font-bold text-[var(--text-primary)]">
                  Alex Shreesh
                </h3>
                <p className="mt-1 text-sm text-[var(--text-secondary)]">
                  Moody studio portraiture, acoustic frames, and liquid-ink wordmark identity.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onLoadTemplate('alex-spotlight')}
                className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[var(--border-hairline)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                Use Template
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </article>

          {/* ANNU TAMANG PANEL */}
          <article className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
            <div className="grid h-[380px] grid-cols-2 gap-1 p-1 sm:h-[420px]">
              <div className="h-full min-h-0 overflow-hidden rounded-tl-xl bg-[#201929]">
                <video
                  src={annuVideo.url}
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="grid h-full min-h-0 grid-rows-2 gap-1">
                <div className="flex min-h-0 items-center justify-center overflow-hidden rounded-tr-xl bg-[#F7F6F3] p-5">
                  <img
                    src={annuLogo.url}
                    alt="Annu Tamang golden lotus crest"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-contain"
                  />
                </div>
                <div className="relative min-h-0 overflow-hidden bg-[#F7E7EB]">
                  <img
                    src={annuPastel.url}
                    alt="Soft pastel floral plate"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute right-3 bottom-3 flex h-12 w-12 items-center justify-center rounded-xl bg-white/95 p-1.5 shadow-md">
                    <img
                      src={infinityMark.url}
                      alt="Chromatic infinity emblem"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-contain"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-end justify-between gap-4 p-6 sm:p-7">
              <div>
                <h3 className="font-editorial text-[28px] font-bold italic leading-tight text-[var(--text-primary)]">
                  Annu Tamang
                </h3>
                <p className="mt-1 text-sm text-[var(--text-secondary)]">
                  Golden lotus brand identity, pastel botanical backdrops, and ambient motion loops.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onLoadTemplate('annu-botanical')}
                className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[var(--border-hairline)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                Use Template
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
