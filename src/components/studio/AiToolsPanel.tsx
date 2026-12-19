import {
  Camera,
  Clapperboard,
  Languages,
  LayoutTemplate,
  Loader2,
  Palette,
  PenLine,
} from 'lucide-react';
import { useState } from 'react';
import { MEDIA_ASSETS } from '../../data/assets';
import type { FontChoice, LayerAnimation } from '../../utils/studioEngine';

type AiToolId = 'write' | 'palette' | 'vision' | 'layout' | 'translate' | 'reels';

export interface AiComposedLayout {
  title: string;
  kicker: string;
  headline: string;
  subline: string;
  aspect: '16:9' | '1:1' | '4:5' | '9:16';
  backgroundColor: string;
  accentColor: string;
  textColor: string;
  primaryImageId: string;
  logoAssetId: string;
  useVideoBackdrop: boolean;
  videoId: string;
  animation: Exclude<LayerAnimation, 'none'>;
}

interface AiToolsPanelProps {
  selectedAssetId?: string;
  selectedText?: string;
  onAddText: (text: string, size?: number, font?: FontChoice) => void;
  onReplaceSelectedText: (text: string) => void;
  onApplyPalette: (palette: {
    backgroundColor: string;
    gradient: string;
    accentColor: string;
    textColor: string;
    font: FontChoice;
  }) => void;
  onApplyImageGrade: (
    assetId: string,
    filters: { brightness: number; contrast: number; saturate: number; sepia: number },
  ) => void;
  onApplyComposedLayout: (layout: AiComposedLayout) => void;
}

const TOOLS: { id: AiToolId; label: string; icon: typeof PenLine }[] = [
  { id: 'write', label: 'Write', icon: PenLine },
  { id: 'palette', label: 'Color', icon: Palette },
  { id: 'vision', label: 'Photo', icon: Camera },
  { id: 'layout', label: 'Layout', icon: LayoutTemplate },
  { id: 'translate', label: 'Nepali', icon: Languages },
  { id: 'reels', label: 'Reels', icon: Clapperboard },
];

export function AiToolsPanel({
  selectedAssetId,
  selectedText,
  onAddText,
  onReplaceSelectedText,
  onApplyPalette,
  onApplyImageGrade,
  onApplyComposedLayout,
}: AiToolsPanelProps) {
  const [activeTool, setActiveTool] = useState<AiToolId>('write');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Magic Write
  const [writeTopic, setWriteTopic] = useState(
    'Pokhara sunrise editorial poster for Alex Shreesh and Annu Tamang',
  );
  const [writeTone, setWriteTone] = useState('Modern Luxury');
  const [writeResult, setWriteResult] = useState<{
    headline: string;
    subheadline: string;
    options: { label: string; text: string }[];
  } | null>(null);

  // Palette
  const [moodPrompt, setMoodPrompt] = useState(
    'Real Nepal Pokhara Phewa Lake midnight teal with Annapurna sunrise amber',
  );
  const [paletteResult, setPaletteResult] = useState<{
    themeName: string;
    rationale: string;
    backgroundColor: string;
    accentColor: string;
    textColor: string;
    swatches: string[];
    gradient: string;
    recommendedFont: FontChoice;
  } | null>(null);

  // Short Video Reels AI
  const [reelTopic, setReelTopic] = useState(
    'Morning boat reel at Phewa Lake Pokhara with Alex Shreesh and Annu Tamang',
  );
  const [reelResult, setReelResult] = useState<{
    hookTitle: string;
    caption: string;
    scenes: { time: string; shot: string }[];
  } | null>(null);

  // Photo Director
  const imageAssets = MEDIA_ASSETS.filter((a) => a.type === 'image');
  const [targetAssetId, setTargetAssetId] = useState(
    selectedAssetId && imageAssets.some((a) => a.id === selectedAssetId)
      ? selectedAssetId
      : 'guitar-spotlight',
  );
  const [visionResult, setVisionResult] = useState<{
    suggestedTitle: string;
    critique: string;
    moodTag: string;
    filters: { brightness: number; contrast: number; saturate: number; sepia: number };
  } | null>(null);

  // Layout Composer
  const [layoutPrompt, setLayoutPrompt] = useState(
    'Trending vertical story poster with pastel motion leaves and both names',
  );
  const [layoutResult, setLayoutResult] = useState<AiComposedLayout | null>(null);

  // Translate
  const [translateInput, setTranslateInput] = useState(
    selectedText || 'ALEX SHREESH & ANNU TAMANG — Creative Collection',
  );
  const [targetLang, setTargetLang] = useState('Nepali (Devanagari)');
  const [translateResult, setTranslateResult] = useState<{
    translatedText: string;
    language: string;
  } | null>(null);

  async function callApi<T>(url: string, body: Record<string, unknown>): Promise<T | null> {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || 'AI request failed. Please try again.');
        return null;
      }
      return data as T;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Network error calling AI service.');
      return null;
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-6 gap-0.5 rounded-lg bg-[var(--bg-elevated)] p-1">
        {TOOLS.map((tool) => {
          const Icon = tool.icon;
          const active = activeTool === tool.id;
          return (
            <button
              key={tool.id}
              type="button"
              onClick={() => {
                setActiveTool(tool.id);
                setError(null);
              }}
              className={`flex flex-col items-center gap-1 rounded-md py-1.5 text-[10px] font-medium transition-colors ${
                active
                  ? 'bg-[var(--bg-surface)] text-[var(--accent)] shadow-sm'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tool.label}</span>
            </button>
          );
        })}
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-400"
        >
          {error}
        </div>
      )}

      {activeTool === 'write' && (
        <div className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
              Topic or Poster Idea
            </label>
            <textarea
              rows={2}
              value={writeTopic}
              onChange={(e) => setWriteTopic(e.target.value)}
              className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
              Tone
            </label>
            <select
              value={writeTone}
              onChange={(e) => setWriteTone(e.target.value)}
              className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
            >
              <option>Modern Luxury</option>
              <option>Poetic Minimal</option>
              <option>Bold Editorial</option>
              <option>Warm Nepali &amp; English</option>
            </select>
          </div>
          <button
            type="button"
            disabled={loading}
            onClick={async () => {
              const data = await callApi<NonNullable<typeof writeResult>>('/api/ai/magic-write', {
                topic: writeTopic,
                tone: writeTone,
              });
              if (data) setWriteResult(data);
            }}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-3 py-2 text-xs font-semibold text-[var(--accent-contrast)] hover:bg-[var(--accent-strong)] disabled:opacity-60"
          >
            {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Generate Headlines
          </button>

          {writeResult && (
            <div className="space-y-2 border-t border-[var(--border-hairline)] pt-3">
              <button
                type="button"
                onClick={() => onAddText(writeResult.headline, 44, 'display')}
                className="block w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-2.5 text-left hover:border-[var(--accent)]"
              >
                <span className="block text-[10px] text-[var(--accent)]">Add Headline</span>
                <span className="font-display text-sm font-bold text-[var(--text-primary)]">
                  {writeResult.headline}
                </span>
              </button>
              <button
                type="button"
                onClick={() => onAddText(writeResult.subheadline, 18, 'serif')}
                className="block w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-2.5 text-left hover:border-[var(--accent)]"
              >
                <span className="block text-[10px] text-[var(--accent)]">Add Subline</span>
                <span className="text-xs text-[var(--text-secondary)]">
                  {writeResult.subheadline}
                </span>
              </button>
              {writeResult.options?.map((opt) => (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => onAddText(opt.text, 20, 'sans')}
                  className="block w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-2 text-left hover:border-[var(--accent)]"
                >
                  <span className="block text-[10px] text-[var(--text-muted)]">{opt.label}</span>
                  <span className="text-xs text-[var(--text-primary)]">{opt.text}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTool === 'palette' && (
        <div className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
              Color Mood
            </label>
            <textarea
              rows={2}
              value={moodPrompt}
              onChange={(e) => setMoodPrompt(e.target.value)}
              className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
            />
          </div>
          <button
            type="button"
            disabled={loading}
            onClick={async () => {
              const data = await callApi<NonNullable<typeof paletteResult>>('/api/ai/palette', {
                mood: moodPrompt,
              });
              if (data) setPaletteResult(data);
            }}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-3 py-2 text-xs font-semibold text-[var(--accent-contrast)] hover:bg-[var(--accent-strong)] disabled:opacity-60"
          >
            {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Create Color Theme
          </button>

          {paletteResult && (
            <div className="space-y-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3">
              <div>
                <p className="font-display text-sm font-bold text-[var(--text-primary)]">
                  {paletteResult.themeName}
                </p>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  {paletteResult.rationale}
                </p>
              </div>
              <div className="flex overflow-hidden rounded-md border border-[var(--border-hairline)]">
                {paletteResult.swatches.map((hex) => (
                  <div
                    key={hex}
                    title={hex}
                    className="h-8 flex-1"
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={() =>
                  onApplyPalette({
                    backgroundColor: paletteResult.backgroundColor,
                    gradient: paletteResult.gradient,
                    accentColor: paletteResult.accentColor,
                    textColor: paletteResult.textColor,
                    font: paletteResult.recommendedFont,
                  })
                }
                className="w-full rounded-lg border border-[var(--accent)] py-1.5 text-xs font-semibold text-[var(--accent)] hover:bg-[var(--accent)]/10"
              >
                Apply Theme to Canvas
              </button>
            </div>
          )}
        </div>
      )}

      {activeTool === 'vision' && (
        <div className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
              Inspect Photo or Logo
            </label>
            <select
              value={targetAssetId}
              onChange={(e) => setTargetAssetId(e.target.value)}
              className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
            >
              {imageAssets.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.title} ({a.creator})
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            disabled={loading}
            onClick={async () => {
              const data = await callApi<NonNullable<typeof visionResult>>(
                '/api/ai/analyze-image',
                { assetId: targetAssetId },
              );
              if (data) setVisionResult(data);
            }}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-3 py-2 text-xs font-semibold text-[var(--accent-contrast)] hover:bg-[var(--accent-strong)] disabled:opacity-60"
          >
            {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Analyze &amp; Recommend Grade
          </button>

          {visionResult && (
            <div className="space-y-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3">
              <p className="text-[11px] font-medium text-[var(--accent)]">{visionResult.moodTag}</p>
              <p className="font-display text-sm font-bold text-[var(--text-primary)]">
                {visionResult.suggestedTitle}
              </p>
              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                {visionResult.critique}
              </p>
              <div className="flex flex-col gap-1.5 pt-1">
                <button
                  type="button"
                  onClick={() => onApplyImageGrade(targetAssetId, visionResult.filters)}
                  className="w-full rounded-lg border border-[var(--accent)] py-1.5 text-xs font-semibold text-[var(--accent)] hover:bg-[var(--accent)]/10"
                >
                  Apply Color Grade
                </button>
                <button
                  type="button"
                  onClick={() => onAddText(visionResult.suggestedTitle, 38, 'serif')}
                  className="w-full rounded-lg border border-[var(--border-hairline)] py-1.5 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]"
                >
                  Insert Title Layer
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {activeTool === 'layout' && (
        <div className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
              Describe Your Design
            </label>
            <textarea
              rows={3}
              value={layoutPrompt}
              onChange={(e) => setLayoutPrompt(e.target.value)}
              className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
            />
          </div>
          <button
            type="button"
            disabled={loading}
            onClick={async () => {
              const data = await callApi<AiComposedLayout>('/api/ai/compose-layout', {
                prompt: layoutPrompt,
              });
              if (data) setLayoutResult(data);
            }}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-3 py-2 text-xs font-semibold text-[var(--accent-contrast)] hover:bg-[var(--accent-strong)] disabled:opacity-60"
          >
            {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Compose Poster Layout
          </button>

          {layoutResult && (
            <div className="space-y-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3">
              <p className="font-display text-sm font-bold text-[var(--text-primary)]">
                {layoutResult.headline}
              </p>
              <p className="text-xs text-[var(--text-secondary)]">
                {layoutResult.aspect} · {layoutResult.animation} motion
              </p>
              <button
                type="button"
                onClick={() => onApplyComposedLayout(layoutResult)}
                className="w-full rounded-lg border border-[var(--accent)] py-1.5 text-xs font-semibold text-[var(--accent)] hover:bg-[var(--accent)]/10"
              >
                Build on Canvas
              </button>
            </div>
          )}
        </div>
      )}

      {activeTool === 'translate' && (
        <div className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
              Text to Translate
            </label>
            <textarea
              rows={2}
              value={translateInput}
              onChange={(e) => setTranslateInput(e.target.value)}
              className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
              Target Language
            </label>
            <select
              value={targetLang}
              onChange={(e) => setTargetLang(e.target.value)}
              className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
            >
              <option>Nepali (Devanagari)</option>
              <option>Romanized Nepali</option>
              <option>English (Editorial)</option>
              <option>Hindi (Devanagari)</option>
            </select>
          </div>
          <button
            type="button"
            disabled={loading}
            onClick={async () => {
              const data = await callApi<NonNullable<typeof translateResult>>(
                '/api/ai/translate',
                {
                  text: translateInput,
                  targetLanguage: targetLang,
                },
              );
              if (data) setTranslateResult(data);
            }}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-3 py-2 text-xs font-semibold text-[var(--accent-contrast)] hover:bg-[var(--accent-strong)] disabled:opacity-60"
          >
            {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Translate Copy
          </button>

          {translateResult && (
            <div className="space-y-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3">
              <p className="text-xs text-[var(--text-primary)]">{translateResult.translatedText}</p>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => onAddText(translateResult.translatedText, 28, 'display')}
                  className="flex-1 rounded-md border border-[var(--accent)] py-1.5 text-[11px] font-semibold text-[var(--accent)]"
                >
                  Add Layer
                </button>
                {selectedText !== undefined && (
                  <button
                    type="button"
                    onClick={() => onReplaceSelectedText(translateResult.translatedText)}
                    className="flex-1 rounded-md border border-[var(--border-hairline)] py-1.5 text-[11px] font-medium text-[var(--text-primary)]"
                  >
                    Replace Selected
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {activeTool === 'reels' && (
        <div className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
              Short Video Concept
            </label>
            <textarea
              rows={2}
              value={reelTopic}
              onChange={(e) => setReelTopic(e.target.value)}
              className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
            />
          </div>
          <button
            type="button"
            disabled={loading}
            onClick={async () => {
              const data = await callApi<NonNullable<typeof reelResult>>('/api/ai/reel-script', {
                topic: reelTopic,
              });
              if (data) setReelResult(data);
            }}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-3 py-2 text-xs font-semibold text-[var(--accent-contrast)] hover:bg-[var(--accent-strong)] disabled:opacity-60"
          >
            {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Generate Reel Script
          </button>

          {reelResult && (
            <div className="space-y-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3">
              <p className="font-display text-sm font-bold text-[var(--text-primary)]">
                {reelResult.hookTitle}
              </p>
              <p className="text-xs text-[var(--text-secondary)]">{reelResult.caption}</p>
              <ul className="space-y-1 border-t border-[var(--border-hairline)] pt-2 text-[11px] text-[var(--text-secondary)]">
                {reelResult.scenes.map((scene) => (
                  <li key={scene.time}>
                    <span className="font-semibold text-[var(--accent)]">{scene.time}:</span>{' '}
                    {scene.shot}
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => onAddText(reelResult.hookTitle, 38, 'display')}
                className="w-full rounded-md border border-[var(--accent)] py-1.5 text-[11px] font-semibold text-[var(--accent)]"
              >
                Insert Hook Title
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
