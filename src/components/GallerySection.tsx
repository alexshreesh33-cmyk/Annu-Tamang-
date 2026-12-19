import { Download, Play, SlidersHorizontal } from 'lucide-react';
import { useState } from 'react';
import {
  ASSET_CATEGORIES,
  MEDIA_ASSETS,
  type AssetCategory,
  type MediaAsset,
} from '../data/assets';
import { triggerFileDownload } from '../utils/canvasRenderer';

interface GallerySectionProps {
  onSelectAsset: (asset: MediaAsset) => void;
  onEditInStudio: (asset: MediaAsset) => void;
}

export function GallerySection({ onSelectAsset, onEditInStudio }: GallerySectionProps) {
  const [activeCategory, setActiveCategory] = useState<'all' | AssetCategory>('all');

  const filteredAssets =
    activeCategory === 'all'
      ? MEDIA_ASSETS
      : MEDIA_ASSETS.filter((item) => item.category === activeCategory);

  return (
    <section id="gallery" className="mx-auto max-w-[1380px] px-5 py-20 sm:px-8">
      <div className="flex flex-col justify-between gap-6 border-b border-[var(--border-hairline)] pb-8 md:flex-row md:items-end">
        <div>
          <h2 className="font-display text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
            Complete Visual Collection
          </h2>
          <p className="mt-2 max-w-[58ch] text-sm text-[var(--text-secondary)] sm:text-[15px]">
            Every photo, logo emblem, pastel plate, and motion reel in one searchable gallery. Click
            any piece to inspect, edit in the studio, or download the original file.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Filter collection by category"
          className="inline-flex w-fit flex-wrap items-center gap-1 rounded-lg bg-[var(--bg-elevated)] p-1"
        >
          {ASSET_CATEGORIES.map((cat) => {
            const active = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setActiveCategory(cat.id)}
                className={`whitespace-nowrap shrink-0 rounded-md px-3.5 py-2 text-xs font-medium transition-colors duration-200 ${
                  active
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Media-First Bento Grid */}
      <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filteredAssets.map((asset, index) => {
          const isWideFeature = activeCategory === 'all' && index === 0;
          return (
            <article
              key={asset.id}
              className={`group flex flex-col overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] transition-transform duration-300 hover:-translate-y-1 ${
                isWideFeature ? 'sm:col-span-2 lg:col-span-2' : ''
              }`}
            >
              <button
                type="button"
                onClick={() => onSelectAsset(asset)}
                className={`relative block w-full overflow-hidden text-left focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[var(--accent)] ${
                  asset.lightMatte ? 'bg-[#F6F6F4] p-8 sm:p-10' : 'bg-[#16161B]'
                } ${isWideFeature ? 'aspect-[16/9] lg:aspect-[2/1]' : 'aspect-[4/3]'}`}
              >
                {asset.type === 'video' ? (
                  <>
                    <video
                      src={asset.url}
                      autoPlay
                      loop
                      muted
                      playsInline
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <span
                      aria-hidden="true"
                      className="absolute right-4 bottom-4 inline-flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-sm"
                    >
                      <Play className="h-4 w-4 translate-x-0.5" />
                    </span>
                  </>
                ) : (
                  <img
                    src={asset.url}
                    alt={`${asset.title} — ${asset.creator}`}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    style={asset.objectPosition ? { objectPosition: asset.objectPosition } : undefined}
                    className={`h-full w-full transition-transform duration-500 group-hover:scale-105 ${
                      asset.lightMatte ? 'object-contain' : 'object-cover'
                    }`}
                  />
                )}
              </button>

              <div className="flex flex-1 flex-col justify-between gap-4 p-5">
                <div>
                  <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
                    {asset.title}
                  </h3>
                  <p className="mt-1 text-xs text-[var(--text-muted)]">
                    <span>{asset.creator}</span>
                    <span className="mx-1.5" aria-hidden="true"> · </span>
                    <span className="capitalize">{asset.category}</span>
                    <span className="mx-1.5" aria-hidden="true"> · </span>
                    <span>{asset.aspectLabel}</span>
                    <span className="mx-1.5" aria-hidden="true"> · </span>
                    <span className="tabular-nums">{asset.sizeLabel}</span>
                  </p>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => onEditInStudio(asset)}
                    className="inline-flex min-h-[36px] flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  >
                    <SlidersHorizontal className="h-3.5 w-3.5" />
                    Edit in Studio
                  </button>
                  <button
                    type="button"
                    aria-label={`Download ${asset.title}`}
                    onClick={() => triggerFileDownload(asset.url, asset.filename)}
                    className="inline-flex h-[36px] w-[36px] shrink-0 items-center justify-center rounded-lg border border-[var(--border-hairline)] text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
                  >
                    <Download className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
