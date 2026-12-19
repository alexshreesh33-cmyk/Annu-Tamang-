import { ChevronLeft, ChevronRight, Download, SlidersHorizontal, X } from 'lucide-react';
import { useEffect } from 'react';
import type { MediaAsset } from '../data/assets';
import { triggerFileDownload } from '../utils/canvasRenderer';

interface LightboxModalProps {
  asset: MediaAsset | null;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  onEditInStudio: (asset: MediaAsset) => void;
}

export function LightboxModal({
  asset,
  onClose,
  onPrev,
  onNext,
  onEditInStudio,
}: LightboxModalProps) {
  useEffect(() => {
    if (!asset) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') onPrev();
      if (e.key === 'ArrowRight') onNext();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [asset, onClose, onPrev, onNext]);

  if (!asset) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={asset.title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm sm:p-8"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950 text-zinc-100"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-zinc-800 px-5 py-3.5">
          <div className="min-w-0">
            <h3 className="font-display truncate text-base font-bold text-white">{asset.title}</h3>
            <p className="truncate text-xs text-zinc-400">
              {asset.creator} · {asset.category} · {asset.aspectLabel} · {asset.sizeLabel}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close preview"
            onClick={onClose}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-zinc-800 text-zinc-300 hover:bg-zinc-900 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div
          className={`relative flex max-h-[68vh] min-h-[300px] items-center justify-center overflow-hidden p-4 ${
            asset.lightMatte ? 'bg-[#F5F5F2]' : 'bg-zinc-950'
          }`}
        >
          <button
            type="button"
            aria-label="Previous item"
            onClick={onPrev}
            className="absolute left-3 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          {asset.type === 'video' ? (
            <video
              src={asset.url}
              autoPlay
              loop
              controls
              playsInline
              className="max-h-[64vh] max-w-full rounded-lg object-contain"
            />
          ) : (
            <img
              src={asset.url}
              alt={asset.title}
              referrerPolicy="no-referrer"
              className="max-h-[64vh] max-w-full rounded-lg object-contain"
            />
          )}

          <button
            type="button"
            aria-label="Next item"
            onClick={onNext}
            className="absolute right-3 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-zinc-800 px-5 py-4">
          <p className="max-w-xl text-xs text-zinc-400">{asset.description}</p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onEditInStudio(asset);
                onClose();
              }}
              className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-zinc-950 hover:bg-[var(--accent-strong)]"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Edit in Studio
            </button>
            <button
              type="button"
              onClick={() => triggerFileDownload(asset.url, asset.filename)}
              className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-zinc-700 px-4 py-2 text-xs font-medium text-white hover:bg-zinc-900"
            >
              <Download className="h-3.5 w-3.5" />
              Download File
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
