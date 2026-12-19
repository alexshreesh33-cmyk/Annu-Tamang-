import { AlignCenter, AlignLeft, AlignRight, Copy, Trash2 } from 'lucide-react';
import { MEDIA_ASSETS } from '../../data/assets';
import {
  DEFAULT_FILTERS,
  FILTER_PRESETS,
  type FilterPresetId,
  type FontChoice,
  type ImageFilters,
  type LayerAnimation,
  type StudioBackground,
  type StudioLayer,
} from '../../utils/studioEngine';

interface LayerInspectorProps {
  layer: StudioLayer | null;
  background: StudioBackground;
  onUpdateLayer: (patch: Partial<StudioLayer>) => void;
  onDeleteLayer: () => void;
  onDuplicateLayer: () => void;
  onUpdateBackground: (patch: Partial<StudioBackground>) => void;
}

const ANIMATION_OPTIONS: { id: LayerAnimation; label: string }[] = [
  { id: 'none', label: 'None' },
  { id: 'fadeUp', label: 'Fade Up' },
  { id: 'float', label: 'Float' },
  { id: 'zoomDrift', label: 'Zoom Drift' },
  { id: 'blurIn', label: 'Blur In' },
];

export function LayerInspector({
  layer,
  background,
  onUpdateLayer,
  onDeleteLayer,
  onDuplicateLayer,
  onUpdateBackground,
}: LayerInspectorProps) {
  const videoAssets = MEDIA_ASSETS.filter((a) => a.type === 'video');
  const bgImages = MEDIA_ASSETS.filter((a) => a.category === 'background' || a.category === 'portrait');

  if (!layer) {
    return (
      <div className="space-y-4">
        <div>
          <h4 className="font-display text-sm font-bold text-[var(--text-primary)]">
            Canvas Background
          </h4>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Click any element on the canvas to edit its properties, or customize the backdrop below.
          </p>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
            Base Color
          </label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              aria-label="Canvas background color"
              value={background.color}
              onChange={(e) => onUpdateBackground({ color: e.target.value, gradient: undefined })}
              className="h-9 w-12 cursor-pointer rounded border border-[var(--border-hairline)] bg-transparent p-0.5"
            />
            <span className="font-mono text-xs uppercase text-[var(--text-secondary)]">
              {background.color}
            </span>
          </div>
        </div>

        <div>
          <label className="mb-1.5 flex justify-between text-xs font-medium text-[var(--text-secondary)]">
            <span>Shade Overlay</span>
            <span className="tabular-nums">{Math.round(background.overlayOpacity * 100)}%</span>
          </label>
          <input
            type="range"
            min={0}
            max={85}
            value={Math.round(background.overlayOpacity * 100)}
            onChange={(e) =>
              onUpdateBackground({ overlayOpacity: Number(e.target.value) / 100 })
            }
            className="w-full accent-[var(--accent)]"
          />
        </div>

        <div>
          <span className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
            Motion Video Backdrop
          </span>
          <div className="flex flex-col gap-1.5">
            <button
              type="button"
              onClick={() => onUpdateBackground({ videoUrl: undefined })}
              className={`rounded-lg border px-3 py-2 text-left text-xs ${
                !background.videoUrl
                  ? 'border-[var(--accent)] bg-[var(--accent)]/10 text-[var(--accent)]'
                  : 'border-[var(--border-hairline)] text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]'
              }`}
            >
              No Video Backdrop
            </button>
            {videoAssets.map((vid) => (
              <button
                key={vid.id}
                type="button"
                onClick={() => onUpdateBackground({ videoUrl: vid.url, imageUrl: undefined })}
                className={`rounded-lg border px-3 py-2 text-left text-xs ${
                  background.videoUrl === vid.url
                    ? 'border-[var(--accent)] bg-[var(--accent)]/10 text-[var(--accent)]'
                    : 'border-[var(--border-hairline)] text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]'
                }`}
              >
                {vid.title}
              </button>
            ))}
          </div>
        </div>

        <div>
          <span className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
            Photo Backdrop
          </span>
          <div className="grid grid-cols-3 gap-1.5">
            {[...bgImages]
              .sort((a, b) => (a.category === 'background' ? -1 : b.category === 'background' ? 1 : 0))
              .slice(0, 6)
              .map((img) => (
              <button
                key={img.id}
                type="button"
                onClick={() => onUpdateBackground({ imageUrl: img.url, videoUrl: undefined })}
                className={`aspect-video overflow-hidden rounded-md border ${
                  background.imageUrl === img.url
                    ? 'border-[var(--accent)] ring-1 ring-[var(--accent)]'
                    : 'border-[var(--border-hairline)]'
                }`}
              >
                <img src={img.url} alt={img.title} className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const filters: ImageFilters = layer.filters ?? DEFAULT_FILTERS;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-3">
        <div className="min-w-0">
          <p className="truncate font-display text-sm font-bold text-[var(--text-primary)]">
            {layer.name}
          </p>
          <p className="text-[11px] capitalize text-[var(--text-muted)]">{layer.type} layer</p>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label="Duplicate layer"
            onClick={onDuplicateLayer}
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            <Copy className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            aria-label="Delete layer"
            onClick={onDeleteLayer}
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--border-hairline)] text-red-400 hover:bg-red-500/10"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Text controls */}
      {layer.type === 'text' && (
        <div className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
              Text Content
            </label>
            <textarea
              rows={2}
              value={layer.text ?? ''}
              onChange={(e) => onUpdateLayer({ text: e.target.value })}
              className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-2 text-xs text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                Font
              </label>
              <select
                value={layer.fontFamily ?? 'display'}
                onChange={(e) => onUpdateLayer({ fontFamily: e.target.value as FontChoice })}
                className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2 py-1.5 text-xs text-[var(--text-primary)]"
              >
                <option value="display">Display Sans</option>
                <option value="serif">Editorial Serif</option>
                <option value="sans">Clean Body</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                Color
              </label>
              <input
                type="color"
                aria-label="Text color"
                value={layer.color ?? '#FFFFFF'}
                onChange={(e) => onUpdateLayer({ color: e.target.value })}
                className="h-8 w-full cursor-pointer rounded border border-[var(--border-hairline)] bg-transparent p-0.5"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 flex justify-between text-xs text-[var(--text-secondary)]">
              <span>Font Size</span>
              <span className="tabular-nums">{layer.fontSize ?? 32}px</span>
            </label>
            <input
              type="range"
              min={12}
              max={96}
              value={layer.fontSize ?? 32}
              onChange={(e) => onUpdateLayer({ fontSize: Number(e.target.value) })}
              className="w-full accent-[var(--accent)]"
            />
          </div>

          <div className="flex items-center gap-1">
            {(['left', 'center', 'right'] as const).map((align) => {
              const Icon = align === 'left' ? AlignLeft : align === 'right' ? AlignRight : AlignCenter;
              return (
                <button
                  key={align}
                  type="button"
                  aria-label={`Align ${align}`}
                  onClick={() => onUpdateLayer({ textAlign: align })}
                  className={`flex h-8 flex-1 items-center justify-center rounded-md border text-xs ${
                    (layer.textAlign ?? 'center') === align
                      ? 'border-[var(--accent)] bg-[var(--accent)]/15 text-[var(--accent)]'
                      : 'border-[var(--border-hairline)] text-[var(--text-secondary)]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => onUpdateLayer({ italic: !layer.italic })}
              className={`h-8 rounded-md border px-2.5 font-editorial text-sm italic ${
                layer.italic
                  ? 'border-[var(--accent)] bg-[var(--accent)]/15 text-[var(--accent)]'
                  : 'border-[var(--border-hairline)] text-[var(--text-secondary)]'
              }`}
            >
              I
            </button>
          </div>
        </div>
      )}

      {/* Shape controls */}
      {layer.type === 'shape' && (
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
              Fill
            </label>
            <input
              type="color"
              aria-label="Shape fill color"
              value={(layer.fill ?? '#D4A853').startsWith('#') ? layer.fill : '#D4A853'}
              onChange={(e) => onUpdateLayer({ fill: e.target.value })}
              className="h-8 w-full cursor-pointer rounded border border-[var(--border-hairline)] bg-transparent p-0.5"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
              Radius
            </label>
            <input
              type="number"
              min={0}
              max={200}
              value={layer.borderRadius ?? 8}
              onChange={(e) => onUpdateLayer({ borderRadius: Number(e.target.value) })}
              className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2 py-1.5 text-xs tabular-nums text-[var(--text-primary)]"
            />
          </div>
        </div>
      )}

      {/* Image Filters & Blend */}
      {layer.type === 'image' && (
        <div className="space-y-3">
          <div>
            <span className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
              Filter Presets
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              {(Object.keys(FILTER_PRESETS) as FilterPresetId[]).map((presetKey) => (
                <button
                  key={presetKey}
                  type="button"
                  onClick={() =>
                    onUpdateLayer({ filters: { ...FILTER_PRESETS[presetKey].filters } })
                  }
                  className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2 py-1.5 text-[11px] font-medium text-[var(--text-primary)] hover:border-[var(--accent)]"
                >
                  {FILTER_PRESETS[presetKey].label}
                </button>
              ))}
            </div>
          </div>

          {(
            [
              { key: 'brightness', label: 'Brightness', min: 50, max: 160, unit: '%' },
              { key: 'contrast', label: 'Contrast', min: 50, max: 160, unit: '%' },
              { key: 'saturate', label: 'Saturation', min: 0, max: 180, unit: '%' },
              { key: 'sepia', label: 'Warmth', min: 0, max: 100, unit: '%' },
              { key: 'grayscale', label: 'Mono', min: 0, max: 100, unit: '%' },
              { key: 'blur', label: 'Soft Blur', min: 0, max: 10, unit: 'px' },
            ] as const
          ).map((ctrl) => (
            <div key={ctrl.key}>
              <label className="mb-0.5 flex justify-between text-[11px] text-[var(--text-secondary)]">
                <span>{ctrl.label}</span>
                <span className="tabular-nums">
                  {filters[ctrl.key]}
                  {ctrl.unit}
                </span>
              </label>
              <input
                type="range"
                min={ctrl.min}
                max={ctrl.max}
                value={filters[ctrl.key]}
                onChange={(e) =>
                  onUpdateLayer({ filters: { ...filters, [ctrl.key]: Number(e.target.value) } })
                }
                className="w-full accent-[var(--accent)]"
              />
            </div>
          ))}

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="mb-1 block text-[11px] text-[var(--text-secondary)]">
                Blend Mode
              </label>
              <select
                value={layer.mixBlendMode ?? 'normal'}
                onChange={(e) =>
                  onUpdateLayer({
                    mixBlendMode: e.target.value as StudioLayer['mixBlendMode'],
                  })
                }
                className="w-full rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2 py-1 text-xs text-[var(--text-primary)]"
              >
                <option value="normal">Normal</option>
                <option value="multiply">Multiply</option>
                <option value="screen">Screen</option>
                <option value="overlay">Overlay</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-[var(--text-secondary)]">
                Corners (px)
              </label>
              <input
                type="number"
                min={0}
                max={999}
                value={layer.borderRadius ?? 0}
                onChange={(e) => onUpdateLayer({ borderRadius: Number(e.target.value) })}
                className="w-full rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2 py-1 text-xs tabular-nums text-[var(--text-primary)]"
              />
            </div>
          </div>
        </div>
      )}

      {/* Shared Transform & Animation Controls */}
      <div className="space-y-3 border-t border-[var(--border-hairline)] pt-3">
        <div>
          <label className="mb-0.5 flex justify-between text-[11px] text-[var(--text-secondary)]">
            <span>Size (Width)</span>
            <span className="tabular-nums">{Math.round(layer.width)}%</span>
          </label>
          <input
            type="range"
            min={8}
            max={100}
            value={Math.round(layer.width)}
            onChange={(e) => onUpdateLayer({ width: Number(e.target.value) })}
            className="w-full accent-[var(--accent)]"
          />
        </div>

        <div>
          <label className="mb-0.5 flex justify-between text-[11px] text-[var(--text-secondary)]">
            <span>Rotation</span>
            <span className="tabular-nums">{Math.round(layer.rotation)}°</span>
          </label>
          <input
            type="range"
            min={-180}
            max={180}
            value={Math.round(layer.rotation)}
            onChange={(e) => onUpdateLayer({ rotation: Number(e.target.value) })}
            className="w-full accent-[var(--accent)]"
          />
        </div>

        <div>
          <label className="mb-0.5 flex justify-between text-[11px] text-[var(--text-secondary)]">
            <span>Opacity</span>
            <span className="tabular-nums">{Math.round(layer.opacity * 100)}%</span>
          </label>
          <input
            type="range"
            min={10}
            max={100}
            value={Math.round(layer.opacity * 100)}
            onChange={(e) => onUpdateLayer({ opacity: Number(e.target.value) / 100 })}
            className="w-full accent-[var(--accent)]"
          />
        </div>

        <div>
          <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
            Layer Animation
          </label>
          <select
            value={layer.animation}
            onChange={(e) =>
              onUpdateLayer({ animation: e.target.value as LayerAnimation })
            }
            className="w-full rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2 py-1.5 text-xs text-[var(--text-primary)]"
          >
            {ANIMATION_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
