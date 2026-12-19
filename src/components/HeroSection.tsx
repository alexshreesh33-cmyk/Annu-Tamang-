import { ArrowRight, Download, Pause, Play } from 'lucide-react';
import { useRef, useState } from 'react';
import { ASSET_BY_ID } from '../data/assets';

interface HeroSectionProps {
  onOpenStudio: () => void;
  onJumpDownload: () => void;
}

const REELS = [
  { id: 'motion-blossom', label: 'Blossom' },
  { id: 'motion-leaves', label: 'Canopy' },
  { id: 'pokhara-sunrise', label: 'Pokhara' },
] as const;

export function HeroSection({ onOpenStudio, onJumpDownload }: HeroSectionProps) {
  const [activeReelIdx, setActiveReelIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const activeReel = ASSET_BY_ID[REELS[activeReelIdx].id];
  const heroPortrait = ASSET_BY_ID['guitar-spotlight'];
  const lotusLogo = ASSET_BY_ID['annu-lotus-logo'];
  const pokharaTwilight = ASSET_BY_ID['pokhara-twilight'];

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().catch(() => undefined);
      setIsPlaying(true);
    } else {
      v.pause();
      setIsPlaying(false);
    }
  };

  const selectReel = (idx: number) => {
    setActiveReelIdx(idx);
    setIsPlaying(true);
  };

  return (
    <section id="home" className="relative overflow-hidden border-b border-[var(--border-hairline)]">
      {/* Real Pokhara Twilight Atmosphere Backdrop */}
      <div className="pointer-events-none absolute inset-0">
        <img
          src={pokharaTwilight.url}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-center opacity-28 dark:opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[var(--bg-canvas)]/70 via-[var(--bg-canvas)]/82 to-[var(--bg-canvas)]" />
      </div>

      <div className="relative mx-auto max-w-[1380px] px-5 pt-10 pb-14 sm:px-8 lg:pt-14">
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left Editorial Column */}
          <div className="flex flex-col justify-center lg:col-span-6 lg:py-8">
            <p className="mb-4 text-xs font-medium tracking-wide text-[var(--accent)]">
              Pokhara, Nepal · Photography, Brand Marks &amp; Motion
            </p>

            <h1 className="font-display text-balance text-[clamp(2.6rem,5.2vw,4.35rem)] font-extrabold leading-[1.03] tracking-[-0.03em] text-[var(--text-primary)]">
              Alex Shreesh
              <span className="font-editorial block font-semibold italic text-[var(--accent)]">
                &amp; Annu Tamang
              </span>
            </h1>

            <p className="mt-6 max-w-[54ch] text-[15px] leading-relaxed text-[var(--text-secondary)] sm:text-[16px]">
              A Pokhara-inspired creative archive uniting every portrait, signature logo, and
              looping motion reel—paired with a Canva-style AI studio, short-video link showcase,
              and instant website downloads.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onOpenStudio}
                className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-lg bg-[var(--accent)] px-6 py-3 text-sm font-semibold text-[var(--accent-contrast)] transition-transform duration-200 hover:-translate-y-0.5 hover:bg-[var(--accent-strong)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
              >
                Open Design Studio
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={onJumpDownload}
                className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)]/90 px-5 py-3 text-sm font-medium text-[var(--text-primary)] backdrop-blur-sm transition-colors duration-200 hover:bg-[var(--bg-elevated)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
              >
                <Download className="h-4 w-4" />
                Download Website
              </button>
            </div>
          </div>

          {/* Right Showcase Reel Column */}
          <div className="lg:col-span-6">
            <div className="relative h-full min-h-[380px] overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[#0F1C27] shadow-2xl sm:min-h-[440px]">
              {activeReel.type === 'video' ? (
                <video
                  key={activeReel.url}
                  ref={videoRef}
                  src={activeReel.url}
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="h-full w-full object-cover"
                />
              ) : (
                <img
                  key={activeReel.url}
                  src={activeReel.url}
                  alt={activeReel.title}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover animate-ken-burns"
                />
              )}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#081119]/85 via-[#081119]/15 to-transparent" />

              {/* Framed Spotlight Portrait */}
              <div className="absolute top-5 right-5 w-[132px] overflow-hidden rounded-xl border border-white/25 bg-black/50 shadow-2xl sm:w-[164px]">
                <img
                  src={heroPortrait.url}
                  alt={heroPortrait.title}
                  referrerPolicy="no-referrer"
                  style={{ objectPosition: heroPortrait.objectPosition ?? '50% 78%' }}
                  className="aspect-[3/4] w-full object-cover animate-ken-burns"
                />
              </div>

              {/* Golden Lotus Signature Pedestal */}
              <div className="absolute top-5 left-5 flex h-16 w-16 items-center justify-center rounded-xl bg-white/95 p-2 shadow-lg">
                <img
                  src={lotusLogo.url}
                  alt={lotusLogo.title}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-contain"
                />
              </div>

              {/* Bottom Controls */}
              <div className="absolute right-5 bottom-5 left-5 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="font-display text-lg font-bold text-white">{activeReel.title}</p>
                  <p className="text-xs text-white/80">
                    {activeReel.creator} · {activeReel.aspectLabel}
                  </p>
                </div>

                <div className="flex items-center gap-1 rounded-lg bg-[#081119]/70 p-1 backdrop-blur-md">
                  {REELS.map((reel, idx) => (
                    <button
                      key={reel.id}
                      type="button"
                      onClick={() => selectReel(idx)}
                      className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                        activeReelIdx === idx
                          ? 'bg-[var(--accent)] text-[#09131B]'
                          : 'text-white/85 hover:text-white'
                      }`}
                    >
                      {reel.label}
                    </button>
                  ))}
                  {activeReel.type === 'video' && (
                    <button
                      type="button"
                      onClick={togglePlay}
                      aria-label={isPlaying ? 'Pause motion reel' : 'Play motion reel'}
                      className="inline-flex h-7 w-7 items-center justify-center rounded-md text-white/90 hover:bg-white/15"
                    >
                      {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 4-Column Archive Index Row */}
        <div className="mt-10 grid grid-cols-2 border-y border-[var(--border-hairline)] bg-[var(--bg-canvas)]/60 backdrop-blur-sm sm:grid-cols-4">
          {[
            { value: '04', label: 'Studio Portraits' },
            { value: '03', label: 'Signature Logos' },
            { value: '02', label: 'Pokhara Views' },
            { value: '06', label: 'AI Design Tools' },
          ].map((item, idx) => (
            <div
              key={item.label}
              className={`px-4 py-5 ${idx > 0 ? 'sm:border-l sm:border-[var(--border-hairline)]' : ''}`}
            >
              <div className="font-display tabular-nums text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
                {item.value}
              </div>
              <div className="mt-1 text-xs text-[var(--text-muted)]">{item.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
