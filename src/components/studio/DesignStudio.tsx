import {
  ArrowDown,
  ArrowUp,
  Download,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Layers,
  LayoutTemplate,
  Lock,
  Play,
  Redo2,
  RotateCcw,
  Save,
  Sparkles,
  Type,
  Undo2,
  Unlock,
} from 'lucide-react';
import {
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type Ref,
} from 'react';
import { ASSET_BY_ID, MEDIA_ASSETS, type MediaAsset } from '../../data/assets';
import {
  downloadTextFile,
  renderStudioToDataUrl,
  triggerFileDownload,
} from '../../utils/canvasRenderer';
import { buildSvgExport } from '../../utils/exportEngine';
import {
  ASPECT_PRESETS,
  buildCssFilter,
  clamp,
  createInitialHistory,
  createLayerId,
  DEFAULT_FILTERS,
  duplicateLayer,
  getAspectDimensions,
  getFontFamilyCss,
  pushHistory,
  redoHistory,
  removeLayer,
  reorderLayer,
  STUDIO_TEMPLATES,
  undoHistory,
  updateLayer,
  type AspectPresetId,
  type FontChoice,
  type HistoryState,
  type StudioDocument,
  type StudioLayer,
} from '../../utils/studioEngine';
import { AiToolsPanel, type AiComposedLayout } from './AiToolsPanel';
import { LayerInspector } from './LayerInspector';

type LeftTab = 'templates' | 'media' | 'text' | 'ai' | 'layers';

const STORAGE_KEY = 'alex_annu_studio_draft_v1';

export interface DesignStudioHandle {
  exportPosterPng: () => Promise<string | null>;
  loadTemplate: (templateId: string) => void;
  addAssetToCanvas: (asset: MediaAsset) => void;
}

interface DesignStudioProps {
  ref?: Ref<DesignStudioHandle>;
  onDocChange?: (doc: StudioDocument) => void;
}

function loadSavedDoc(): HistoryState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialHistory('pokhara-sunrise-tpl');
    const parsed = JSON.parse(raw) as StudioDocument;
    if (!parsed || !Array.isArray(parsed.layers) || !parsed.aspect) {
      return createInitialHistory('pokhara-sunrise-tpl');
    }
    return { past: [], present: parsed, future: [] };
  } catch {
    return createInitialHistory('pokhara-sunrise-tpl');
  }
}

export function DesignStudio({ ref, onDocChange }: DesignStudioProps) {
  const [history, setHistory] = useState<HistoryState>(loadSavedDoc);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [leftTab, setLeftTab] = useState<LeftTab>('templates');
  const [animKey, setAnimKey] = useState(1);
  const [statusNote, setStatusNote] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const dragRef = useRef<{
    layerId: string;
    startClientX: number;
    startClientY: number;
    originX: number;
    originY: number;
    moved: boolean;
    baseDoc: StudioDocument;
  } | null>(null);

  const doc = history.present;
  const dims = getAspectDimensions(doc.aspect);
  const selectedLayer = doc.layers.find((l) => l.id === selectedId) ?? null;

  useEffect(() => {
    onDocChange?.(doc);
  }, [doc, onDocChange]);

  const notify = useCallback((message: string) => {
    setStatusNote(message);
    window.setTimeout(() => {
      setStatusNote((current) => (current === message ? null : current));
    }, 2800);
  }, []);

  const commitDoc = useCallback((nextDoc: StudioDocument) => {
    setHistory((prev) => pushHistory(prev, nextDoc));
  }, []);

  const handleLoadTemplate = useCallback(
    (templateId: string) => {
      const tpl = STUDIO_TEMPLATES.find((t) => t.id === templateId) ?? STUDIO_TEMPLATES[0];
      commitDoc(JSON.parse(JSON.stringify(tpl.doc)) as StudioDocument);
      setSelectedId(null);
      setAnimKey((k) => k + 1);
      notify(`Loaded "${tpl.name}" template.`);
    },
    [commitDoc, notify],
  );

  const handleAddAsset = useCallback(
    (asset: MediaAsset) => {
      if (asset.type === 'video') {
        commitDoc({
          ...doc,
          background: { ...doc.background, videoUrl: asset.url, imageUrl: undefined },
        });
        notify(`Set "${asset.title}" as live motion backdrop.`);
        return;
      }
      const id = createLayerId('img');
      const isLogo = asset.category === 'logo';
      const newLayer: StudioLayer = {
        id,
        name: asset.title,
        type: 'image',
        assetId: asset.id,
        src: asset.url,
        x: 50,
        y: 50,
        width: isLogo ? 28 : 42,
        height: isLogo ? 28 : 48,
        rotation: 0,
        opacity: 1,
        visible: true,
        locked: false,
        animation: 'zoomDrift',
        objectFit: isLogo ? 'contain' : 'cover',
        borderRadius: isLogo ? 10 : 14,
        mixBlendMode: asset.blendHint ?? 'normal',
        shadow: !isLogo,
        filters: { ...DEFAULT_FILTERS },
      };
      commitDoc({ ...doc, layers: [...doc.layers, newLayer] });
      setSelectedId(id);
      notify(`Added "${asset.title}" to canvas.`);
    },
    [commitDoc, doc, notify],
  );

  const handleAddText = useCallback(
    (text: string, fontSize = 36, fontFamily: FontChoice = 'display') => {
      const id = createLayerId('txt');
      const newLayer: StudioLayer = {
        id,
        name: text.slice(0, 22),
        type: 'text',
        text,
        x: 50,
        y: 50,
        width: 70,
        height: 14,
        rotation: 0,
        opacity: 1,
        visible: true,
        locked: false,
        animation: 'fadeUp',
        fontSize,
        fontFamily,
        fontWeight: fontFamily === 'serif' ? 600 : 700,
        italic: fontFamily === 'serif',
        color: '#FFFFFF',
        textAlign: 'center',
        letterSpacing: 0,
      };
      commitDoc({ ...doc, layers: [...doc.layers, newLayer] });
      setSelectedId(id);
    },
    [commitDoc, doc],
  );

  const handleAddShape = useCallback(
    (shape: 'rect' | 'circle' | 'line') => {
      const id = createLayerId('shp');
      const newLayer: StudioLayer = {
        id,
        name: shape === 'circle' ? 'Circle' : shape === 'line' ? 'Divider Line' : 'Frame Block',
        type: 'shape',
        shape,
        x: 50,
        y: 50,
        width: shape === 'line' ? 40 : 28,
        height: shape === 'line' ? 2 : shape === 'circle' ? 28 : 22,
        rotation: 0,
        opacity: shape === 'line' ? 0.9 : 0.35,
        visible: true,
        locked: false,
        animation: 'zoomDrift',
        fill: doc.accentColor,
        borderRadius: shape === 'circle' ? 999 : 14,
      };
      commitDoc({ ...doc, layers: [...doc.layers, newLayer] });
      setSelectedId(id);
    },
    [commitDoc, doc],
  );

  const handleSaveDraft = useCallback(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(doc));
      notify('Draft saved in your browser.');
    } catch {
      notify('Could not save draft locally.');
    }
  }, [doc, notify]);

  const exportPosterPng = useCallback(async (): Promise<string | null> => {
    try {
      return await renderStudioToDataUrl(doc, {
        format: 'png',
        scale: 2,
        videoElement: videoRef.current,
      });
    } catch {
      return null;
    }
  }, [doc]);

  useImperativeHandle(
    ref,
    () => ({
      exportPosterPng,
      loadTemplate: handleLoadTemplate,
      addAssetToCanvas: handleAddAsset,
    }),
    [exportPosterPng, handleLoadTemplate, handleAddAsset],
  );

  const handleExport = async (format: 'png' | 'jpeg' | 'svg' | 'json') => {
    setExporting(true);
    try {
      if (format === 'svg') {
        downloadTextFile(buildSvgExport(doc), 'alex-shreesh-annu-tamang.svg', 'image/svg+xml');
        notify('Exported SVG vector.');
      } else if (format === 'json') {
        downloadTextFile(
          JSON.stringify(doc, null, 2),
          'alex-shreesh-annu-tamang-project.json',
          'application/json',
        );
        notify('Exported editable JSON project.');
      } else {
        const dataUrl = await renderStudioToDataUrl(doc, {
          format,
          scale: 2,
          videoElement: videoRef.current,
        });
        triggerFileDownload(dataUrl, `alex-shreesh-annu-tamang.${format === 'jpeg' ? 'jpg' : 'png'}`);
        notify(`Exported ${format.toUpperCase()} poster.`);
      }
    } catch {
      notify('Export failed. Try again.');
    } finally {
      setExporting(false);
    }
  };

  // Dragging layers on canvas
  const handlePointerDownLayer = (e: ReactPointerEvent, layer: StudioLayer) => {
    e.stopPropagation();
    setSelectedId(layer.id);
    if (layer.locked) return;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    dragRef.current = {
      layerId: layer.id,
      startClientX: e.clientX,
      startClientY: e.clientY,
      originX: layer.x,
      originY: layer.y,
      moved: false,
      baseDoc: doc,
    };
  };

  const handlePointerMoveLayer = (e: ReactPointerEvent) => {
    const drag = dragRef.current;
    const stage = stageRef.current;
    if (!drag || !stage) return;
    const rect = stage.getBoundingClientRect();
    const dxPct = ((e.clientX - drag.startClientX) / Math.max(1, rect.width)) * 100;
    const dyPct = ((e.clientY - drag.startClientY) / Math.max(1, rect.height)) * 100;
    if (Math.abs(dxPct) > 0.3 || Math.abs(dyPct) > 0.3) drag.moved = true;

    let nx = clamp(drag.originX + dxPct, 4, 96);
    let ny = clamp(drag.originY + dyPct, 4, 96);
    if (Math.abs(nx - 50) < 1.2) nx = 50;
    if (Math.abs(ny - 50) < 1.2) ny = 50;

    setHistory((prev) => ({
      ...prev,
      present: updateLayer(prev.present, drag.layerId, { x: nx, y: ny }),
    }));
  };

  const handlePointerUpLayer = () => {
    const drag = dragRef.current;
    dragRef.current = null;
    if (drag && drag.moved) {
      setHistory((prev) => ({
        past: [...prev.past.slice(-29), drag.baseDoc],
        present: prev.present,
        future: [],
      }));
    }
  };

  // Apply AI composed layout
  const handleApplyComposedLayout = (layout: AiComposedLayout) => {
    const primaryAsset = ASSET_BY_ID[layout.primaryImageId] ?? ASSET_BY_ID['guitar-spotlight'];
    const logoAsset = ASSET_BY_ID[layout.logoAssetId] ?? ASSET_BY_ID['annu-lotus-logo'];
    const videoAsset = ASSET_BY_ID[layout.videoId] ?? ASSET_BY_ID['motion-blossom'];

    const nextDoc: StudioDocument = {
      id: createLayerId('ai'),
      title: layout.title,
      aspect: layout.aspect,
      accentColor: layout.accentColor,
      background: {
        color: layout.backgroundColor,
        videoUrl: layout.useVideoBackdrop ? videoAsset.url : undefined,
        overlayOpacity: layout.useVideoBackdrop ? 0.36 : 0.1,
      },
      layers: [
        {
          id: createLayerId('img'),
          name: primaryAsset.title,
          type: 'image',
          assetId: primaryAsset.id,
          src: primaryAsset.url,
          x: 50,
          y: 44,
          width: layout.aspect === '16:9' ? 38 : 68,
          height: layout.aspect === '16:9' ? 72 : 48,
          rotation: 0,
          opacity: 1,
          visible: true,
          locked: false,
          animation: layout.animation,
          objectFit: 'cover',
          borderRadius: 18,
          shadow: true,
          filters: { ...DEFAULT_FILTERS },
        },
        {
          id: createLayerId('logo'),
          name: logoAsset.title,
          type: 'image',
          assetId: logoAsset.id,
          src: logoAsset.url,
          x: 84,
          y: 18,
          width: 18,
          height: 18,
          rotation: 0,
          opacity: 0.96,
          visible: true,
          locked: false,
          animation: 'float',
          objectFit: 'contain',
          borderRadius: 14,
          shadow: true,
          filters: { ...DEFAULT_FILTERS },
        },
        {
          id: createLayerId('kicker'),
          name: 'Kicker',
          type: 'text',
          text: layout.kicker,
          x: 50,
          y: 10,
          width: 82,
          height: 8,
          rotation: 0,
          opacity: 0.9,
          visible: true,
          locked: false,
          animation: 'fadeUp',
          fontSize: 13,
          fontFamily: 'sans',
          fontWeight: 600,
          color: layout.accentColor,
          textAlign: 'center',
          letterSpacing: 16,
        },
        {
          id: createLayerId('head'),
          name: 'Headline',
          type: 'text',
          text: layout.headline,
          x: 50,
          y: 78,
          width: 88,
          height: 14,
          rotation: 0,
          opacity: 1,
          visible: true,
          locked: false,
          animation: layout.animation,
          fontSize: layout.aspect === '16:9' ? 44 : 38,
          fontFamily: 'display',
          fontWeight: 800,
          color: layout.textColor,
          textAlign: 'center',
          letterSpacing: 0,
        },
        {
          id: createLayerId('sub'),
          name: 'Subline',
          type: 'text',
          text: layout.subline,
          x: 50,
          y: 89,
          width: 80,
          height: 8,
          rotation: 0,
          opacity: 0.85,
          visible: true,
          locked: false,
          animation: 'fadeUp',
          fontSize: 16,
          fontFamily: 'serif',
          fontWeight: 600,
          italic: true,
          color: layout.textColor,
          textAlign: 'center',
          letterSpacing: 2,
        },
      ],
    };
    commitDoc(nextDoc);
    setAnimKey((k) => k + 1);
    notify(`Applied AI layout "${layout.title}".`);
  };

  return (
    <section id="studio" className="mx-auto max-w-[1440px] px-4 py-20 sm:px-8">
      <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-medium text-[var(--accent)]">Interactive Editor</p>
          <h2 className="font-display mt-2 text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
            AI Design Studio
          </h2>
          <p className="mt-2 max-w-[58ch] text-sm text-[var(--text-secondary)]">
            Drag photos, logos, and text directly on the canvas—adjust filters, motion presets, and
            aspect ratios, or use six built-in Gemini AI tools to compose posters instantly.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {statusNote && (
            <span
              role="status"
              className="mr-2 text-xs font-medium text-[var(--accent)]"
            >
              {statusNote}
            </span>
          )}
          <button
            type="button"
            disabled={history.past.length === 0}
            aria-label="Undo"
            onClick={() => setHistory((prev) => undoHistory(prev))}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)] disabled:opacity-35"
          >
            <Undo2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            disabled={history.future.length === 0}
            aria-label="Redo"
            onClick={() => setHistory((prev) => redoHistory(prev))}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)] disabled:opacity-35"
          >
            <Redo2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            aria-label="Replay animations"
            onClick={() => setAnimKey((k) => k + 1)}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]"
          >
            <Play className="h-3.5 w-3.5" />
            Animate
          </button>
          <button
            type="button"
            onClick={handleSaveDraft}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]"
          >
            <Save className="h-3.5 w-3.5" />
            Save
          </button>
          <button
            type="button"
            disabled={exporting}
            onClick={() => handleExport('png')}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3.5 text-xs font-semibold text-[var(--accent-contrast)] hover:bg-[var(--accent-strong)] disabled:opacity-60"
          >
            <Download className="h-3.5 w-3.5" />
            Export PNG
          </button>
        </div>
      </div>

      {/* Main 3-Pane Studio Shell */}
      <div className="grid grid-cols-1 overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] lg:grid-cols-[290px_minmax(0,1fr)_270px]">
        {/* Left Sidebar */}
        <aside className="flex flex-col border-b border-[var(--border-hairline)] lg:border-r lg:border-b-0">
          <div className="grid grid-cols-5 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]/50">
            {(
              [
                { id: 'templates', label: 'Templates', icon: LayoutTemplate },
                { id: 'media', label: 'Media', icon: ImageIcon },
                { id: 'text', label: 'Text', icon: Type },
                { id: 'ai', label: 'AI', icon: Sparkles },
                { id: 'layers', label: 'Layers', icon: Layers },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = leftTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setLeftTab(tab.id)}
                  className={`flex flex-col items-center gap-1 border-b-2 py-2.5 text-[10px] font-medium transition-colors ${
                    active
                      ? 'border-[var(--accent)] text-[var(--accent)]'
                      : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="max-h-[420px] overflow-y-auto p-4 lg:max-h-[600px]">
            {leftTab === 'templates' && (
              <div className="space-y-2.5">
                {STUDIO_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => handleLoadTemplate(tpl.id)}
                    className={`block w-full rounded-xl border p-3 text-left transition-colors ${
                      doc.id === tpl.id
                        ? 'border-[var(--accent)] bg-[var(--accent)]/10'
                        : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] hover:border-[var(--accent)]/60'
                    }`}
                  >
                    <p className="font-display text-sm font-bold text-[var(--text-primary)]">
                      {tpl.name}
                    </p>
                    <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                      {tpl.doc.aspect} · {tpl.subtitle}
                    </p>
                  </button>
                ))}
              </div>
            )}

            {leftTab === 'media' && (
              <div className="grid grid-cols-2 gap-2">
                {MEDIA_ASSETS.map((asset) => (
                  <button
                    key={asset.id}
                    type="button"
                    onClick={() => handleAddAsset(asset)}
                    className={`group relative aspect-square overflow-hidden rounded-lg border border-[var(--border-hairline)] text-left ${
                      asset.lightMatte ? 'bg-[#F6F6F4] p-2' : 'bg-zinc-900'
                    }`}
                  >
                    {asset.type === 'video' ? (
                      <video
                        src={asset.url}
                        muted
                        loop
                        playsInline
                        autoPlay
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <img
                        src={asset.url}
                        alt={asset.title}
                        className={`h-full w-full ${
                          asset.lightMatte ? 'object-contain' : 'object-cover object-top'
                        }`}
                      />
                    )}
                    <span className="absolute inset-x-0 bottom-0 truncate bg-black/75 px-1.5 py-1 text-[10px] font-medium text-white">
                      {asset.title}
                    </span>
                  </button>
                ))}
              </div>
            )}

            {leftTab === 'text' && (
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => handleAddText('ALEX SHREESH', 46, 'display')}
                  className="block w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-3 text-left font-display text-lg font-extrabold text-[var(--text-primary)] hover:border-[var(--accent)]"
                >
                  ALEX SHREESH
                </button>
                <button
                  type="button"
                  onClick={() => handleAddText('ANNU TAMANG', 42, 'serif')}
                  className="block w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-3 text-left font-editorial text-2xl italic text-[var(--text-primary)] hover:border-[var(--accent)]"
                >
                  Annu Tamang
                </button>
                <button
                  type="button"
                  onClick={() => handleAddText('Add a heading', 38, 'display')}
                  className="block w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2.5 text-left text-sm font-bold text-[var(--text-primary)] hover:border-[var(--accent)]"
                >
                  Add a Heading
                </button>
                <button
                  type="button"
                  onClick={() => handleAddText('Editorial caption text', 18, 'sans')}
                  className="block w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2.5 text-left text-xs text-[var(--text-secondary)] hover:border-[var(--accent)]"
                >
                  Add Body Text
                </button>

                <div className="border-t border-[var(--border-hairline)] pt-3">
                  <p className="mb-2 text-[11px] font-medium text-[var(--text-muted)]">Shapes</p>
                  <div className="grid grid-cols-3 gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleAddShape('rect')}
                      className="rounded-md border border-[var(--border-hairline)] py-2 text-xs text-[var(--text-primary)] hover:border-[var(--accent)]"
                    >
                      Box
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAddShape('circle')}
                      className="rounded-md border border-[var(--border-hairline)] py-2 text-xs text-[var(--text-primary)] hover:border-[var(--accent)]"
                    >
                      Circle
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAddShape('line')}
                      className="rounded-md border border-[var(--border-hairline)] py-2 text-xs text-[var(--text-primary)] hover:border-[var(--accent)]"
                    >
                      Line
                    </button>
                  </div>
                </div>
              </div>
            )}

            {leftTab === 'ai' && (
              <AiToolsPanel
                selectedAssetId={selectedLayer?.assetId}
                selectedText={selectedLayer?.type === 'text' ? selectedLayer.text : undefined}
                onAddText={(txt, size, font) => handleAddText(txt, size, font)}
                onReplaceSelectedText={(txt) => {
                  if (!selectedLayer || selectedLayer.type !== 'text') return;
                  commitDoc(updateLayer(doc, selectedLayer.id, { text: txt }));
                }}
                onApplyPalette={(palette) => {
                  const nextLayers = doc.layers.map((layer) =>
                    layer.type === 'text'
                      ? { ...layer, color: palette.textColor, fontFamily: palette.font }
                      : layer.type === 'shape' && layer.shape === 'line'
                        ? { ...layer, fill: palette.accentColor }
                        : layer,
                  );
                  commitDoc({
                    ...doc,
                    accentColor: palette.accentColor,
                    background: {
                      ...doc.background,
                      color: palette.backgroundColor,
                      gradient: palette.gradient,
                    },
                    layers: nextLayers,
                  });
                  notify('Applied AI color palette.');
                }}
                onApplyImageGrade={(assetId, filters) => {
                  const target =
                    doc.layers.find((l) => l.assetId === assetId) ??
                    doc.layers.find((l) => l.type === 'image');
                  if (!target) {
                    notify('Add the photo to canvas first to apply grading.');
                    return;
                  }
                  commitDoc(
                    updateLayer(doc, target.id, {
                      filters: {
                        brightness: filters.brightness,
                        contrast: filters.contrast,
                        saturate: filters.saturate,
                        sepia: filters.sepia,
                        blur: 0,
                        grayscale: 0,
                      },
                    }),
                  );
                  setSelectedId(target.id);
                  notify('Applied AI color grading.');
                }}
                onApplyComposedLayout={handleApplyComposedLayout}
              />
            )}

            {leftTab === 'layers' && (
              <div className="space-y-1.5">
                {[...doc.layers].reverse().map((layer) => {
                  const selected = selectedId === layer.id;
                  return (
                    <div
                      key={layer.id}
                      className={`flex items-center justify-between gap-1 rounded-lg border px-2.5 py-2 text-xs ${
                        selected
                          ? 'border-[var(--accent)] bg-[var(--accent)]/10 text-[var(--text-primary)]'
                          : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedId(layer.id)}
                        className="min-w-0 flex-1 truncate text-left font-medium"
                      >
                        {layer.name}
                      </button>
                      <button
                        type="button"
                        aria-label={`Move ${layer.name} up`}
                        onClick={() => commitDoc(reorderLayer(doc, layer.id, 'up'))}
                        className="p-1 hover:text-[var(--text-primary)]"
                      >
                        <ArrowUp className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Move ${layer.name} down`}
                        onClick={() => commitDoc(reorderLayer(doc, layer.id, 'down'))}
                        className="p-1 hover:text-[var(--text-primary)]"
                      >
                        <ArrowDown className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        aria-label={layer.visible ? `Hide ${layer.name}` : `Show ${layer.name}`}
                        onClick={() =>
                          commitDoc(updateLayer(doc, layer.id, { visible: !layer.visible }))
                        }
                        className="p-1 hover:text-[var(--text-primary)]"
                      >
                        {layer.visible ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                      </button>
                      <button
                        type="button"
                        aria-label={layer.locked ? `Unlock ${layer.name}` : `Lock ${layer.name}`}
                        onClick={() =>
                          commitDoc(updateLayer(doc, layer.id, { locked: !layer.locked }))
                        }
                        className="p-1 hover:text-[var(--text-primary)]"
                      >
                        {layer.locked ? <Lock className="h-3 w-3" /> : <Unlock className="h-3 w-3" />}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </aside>

        {/* Center Canvas Stage */}
        <div className="flex flex-col justify-between bg-[var(--bg-canvas)] p-4 sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1 rounded-lg bg-[var(--bg-elevated)] p-1">
              {ASPECT_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() =>
                    commitDoc({ ...doc, aspect: preset.id as AspectPresetId })
                  }
                  className={`whitespace-nowrap rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
                    doc.aspect === preset.id
                      ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5 text-xs">
              <button
                type="button"
                onClick={() => handleExport('jpeg')}
                className="rounded-md border border-[var(--border-hairline)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                JPG
              </button>
              <button
                type="button"
                onClick={() => handleExport('svg')}
                className="rounded-md border border-[var(--border-hairline)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                SVG
              </button>
              <button
                type="button"
                onClick={() => handleExport('json')}
                className="rounded-md border border-[var(--border-hairline)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                JSON
              </button>
              <button
                type="button"
                aria-label="Reset template"
                onClick={() => handleLoadTemplate('pokhara-sunrise-tpl')}
                className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                <RotateCcw className="h-3 w-3" />
              </button>
            </div>
          </div>

          {/* Interactive Stage */}
          <div className="checker-bg flex flex-1 items-center justify-center rounded-xl border border-[var(--border-hairline)] p-4 sm:p-6">
            <div
              key={animKey}
              ref={stageRef}
              data-testid="studio-canvas"
              onClick={() => setSelectedId(null)}
              style={{
                containerType: 'inline-size',
                aspectRatio: `${dims.width} / ${dims.height}`,
                backgroundColor: doc.background.color,
                backgroundImage: doc.background.gradient,
                maxWidth: doc.aspect === '9:16' ? '340px' : doc.aspect === '4:5' ? '440px' : doc.aspect === '1:1' ? '490px' : '720px',
              }}
              className="relative w-full overflow-hidden rounded-lg shadow-2xl select-none"
            >
              {doc.background.videoUrl && (
                <video
                  ref={videoRef}
                  src={doc.background.videoUrl}
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover"
                />
              )}
              {!doc.background.videoUrl && doc.background.imageUrl && (
                <img
                  src={doc.background.imageUrl}
                  alt="Canvas background"
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover"
                />
              )}
              {doc.background.overlayOpacity > 0 && (
                <div
                  className="pointer-events-none absolute inset-0"
                  style={{ backgroundColor: `rgba(0, 0, 0, ${doc.background.overlayOpacity})` }}
                />
              )}

              {doc.layers.map((layer) => {
                if (!layer.visible) return null;
                const isSelected = selectedId === layer.id;
                const animClass =
                  layer.animation !== 'none' ? `layer-anim-${layer.animation}` : '';

                return (
                  <div
                    key={layer.id}
                    onPointerDown={(e) => handlePointerDownLayer(e, layer)}
                    onPointerMove={handlePointerMoveLayer}
                    onPointerUp={handlePointerUpLayer}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedId(layer.id);
                    }}
                    style={{
                      left: `${layer.x}%`,
                      top: `${layer.y}%`,
                      width: `${layer.width}%`,
                      height: `${layer.height}%`,
                      transform: `translate(-50%, -50%) rotate(${layer.rotation}deg)`,
                      opacity: layer.opacity,
                      mixBlendMode: layer.mixBlendMode ?? 'normal',
                      cursor: layer.locked ? 'not-allowed' : 'move',
                    }}
                    className={`absolute ${
                      isSelected ? 'ring-2 ring-[var(--accent)] ring-offset-1 ring-offset-transparent' : ''
                    }`}
                  >
                    <div className={`flex h-full w-full items-center justify-center ${animClass}`}>
                      {layer.type === 'shape' && (
                        <div
                          className="h-full w-full"
                          style={{
                            backgroundColor: layer.fill ?? '#E2A44D',
                            borderRadius:
                              layer.shape === 'circle'
                                ? '9999px'
                                : layer.shape === 'line'
                                  ? '9999px'
                                  : `${layer.borderRadius ?? 8}px`,
                            border:
                              layer.stroke && layer.strokeWidth
                                ? `${layer.strokeWidth}px solid ${layer.stroke}`
                                : 'none',
                          }}
                        />
                      )}

                      {layer.type === 'image' && layer.src && (
                        <div
                          className={`h-full w-full overflow-hidden ${
                            layer.assetId &&
                            ASSET_BY_ID[layer.assetId]?.lightMatte &&
                            layer.mixBlendMode !== 'multiply'
                              ? 'bg-white/95 p-2'
                              : ''
                          }`}
                          style={{
                            borderRadius: `${layer.borderRadius ?? 0}px`,
                            boxShadow: layer.shadow ? '0 16px 36px rgba(0,0,0,0.42)' : 'none',
                          }}
                        >
                          <img
                            src={layer.src}
                            alt={layer.name}
                            draggable={false}
                            className="pointer-events-none h-full w-full"
                            style={{
                              objectFit: layer.objectFit ?? 'cover',
                              objectPosition:
                                (layer.assetId && ASSET_BY_ID[layer.assetId]?.objectPosition) ||
                                '50% 50%',
                              filter: buildCssFilter(layer.filters),
                            }}
                          />
                        </div>
                      )}

                      {layer.type === 'text' && (
                        <div
                          className="pointer-events-none w-full whitespace-pre-wrap break-words leading-[1.12]"
                          style={{
                            fontFamily: getFontFamilyCss(layer.fontFamily),
                            fontSize: `clamp(10px, ${((layer.fontSize ?? 32) / dims.width) * 100}cqw, ${(layer.fontSize ?? 32) * 1.1}px)`,
                            fontWeight: layer.fontWeight ?? 700,
                            fontStyle: layer.italic ? 'italic' : 'normal',
                            color: layer.color ?? '#FFFFFF',
                            textAlign: layer.textAlign ?? 'center',
                            letterSpacing: `${((layer.letterSpacing ?? 0) / 100).toFixed(3)}em`,
                          }}
                        >
                          {layer.text}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Inspector */}
        <aside className="max-h-[480px] overflow-y-auto border-t border-[var(--border-hairline)] p-4 lg:max-h-[660px] lg:border-t-0 lg:border-l">
          <LayerInspector
            layer={selectedLayer}
            background={doc.background}
            onUpdateLayer={(patch) => {
              if (!selectedLayer) return;
              commitDoc(updateLayer(doc, selectedLayer.id, patch));
            }}
            onDeleteLayer={() => {
              if (!selectedLayer) return;
              commitDoc(removeLayer(doc, selectedLayer.id));
              setSelectedId(null);
            }}
            onDuplicateLayer={() => {
              if (!selectedLayer) return;
              const { doc: nextDoc, newLayerId } = duplicateLayer(doc, selectedLayer.id);
              commitDoc(nextDoc);
              setSelectedId(newLayerId);
            }}
            onUpdateBackground={(patch) => {
              commitDoc({ ...doc, background: { ...doc.background, ...patch } });
            }}
          />
        </aside>
      </div>
    </section>
  );
}
