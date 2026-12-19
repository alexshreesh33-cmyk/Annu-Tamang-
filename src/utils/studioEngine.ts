import { ASSET_BY_ID } from '../data/assets';

export type AspectPresetId = '16:9' | '1:1' | '4:5' | '9:16';

export interface AspectPreset {
  id: AspectPresetId;
  label: string;
  width: number;
  height: number;
}

export const ASPECT_PRESETS: AspectPreset[] = [
  { id: '16:9', label: '16:9 Wide', width: 960, height: 540 },
  { id: '1:1', label: '1:1 Square', width: 720, height: 720 },
  { id: '4:5', label: '4:5 Portrait', width: 640, height: 800 },
  { id: '9:16', label: '9:16 Story', width: 540, height: 960 },
];

export type LayerType = 'text' | 'image' | 'shape';
export type LayerAnimation = 'none' | 'fadeUp' | 'float' | 'zoomDrift' | 'blurIn';
export type FilterPresetId = 'original' | 'cinemaGold' | 'pastelDream' | 'noir' | 'vintageFilm';
export type ShapeKind = 'rect' | 'circle' | 'line';
export type FontChoice = 'display' | 'serif' | 'sans';

export interface ImageFilters {
  brightness: number; // 50 - 160
  contrast: number;   // 50 - 160
  saturate: number;   // 0 - 180
  blur: number;       // 0 - 12
  sepia: number;      // 0 - 100
  grayscale: number;  // 0 - 100
}

export const DEFAULT_FILTERS: ImageFilters = {
  brightness: 100,
  contrast: 100,
  saturate: 100,
  blur: 0,
  sepia: 0,
  grayscale: 0,
};

export const FILTER_PRESETS: Record<FilterPresetId, { label: string; filters: ImageFilters }> = {
  original: {
    label: 'Original',
    filters: { ...DEFAULT_FILTERS },
  },
  cinemaGold: {
    label: 'Cinema Gold',
    filters: { brightness: 104, contrast: 116, saturate: 112, blur: 0, sepia: 22, grayscale: 0 },
  },
  pastelDream: {
    label: 'Pastel Dream',
    filters: { brightness: 112, contrast: 92, saturate: 118, blur: 0, sepia: 8, grayscale: 0 },
  },
  noir: {
    label: 'Noir Mono',
    filters: { brightness: 102, contrast: 130, saturate: 0, blur: 0, sepia: 0, grayscale: 100 },
  },
  vintageFilm: {
    label: 'Vintage Film',
    filters: { brightness: 98, contrast: 108, saturate: 88, blur: 0, sepia: 36, grayscale: 10 },
  },
};

export interface StudioLayer {
  id: string;
  name: string;
  type: LayerType;
  x: number; // center X percent (0-100)
  y: number; // center Y percent (0-100)
  width: number; // percent of canvas width
  height: number; // percent of canvas height
  rotation: number; // degrees
  opacity: number; // 0-1
  visible: boolean;
  locked: boolean;
  animation: LayerAnimation;
  // text props
  text?: string;
  fontSize?: number; // px relative to canvas base
  fontFamily?: FontChoice;
  fontWeight?: 400 | 500 | 600 | 700 | 800;
  italic?: boolean;
  color?: string;
  textAlign?: 'left' | 'center' | 'right';
  letterSpacing?: number; // em * 100
  // image props
  assetId?: string;
  src?: string;
  objectFit?: 'cover' | 'contain';
  borderRadius?: number; // px
  mixBlendMode?: 'normal' | 'screen' | 'multiply' | 'overlay';
  shadow?: boolean;
  filters?: ImageFilters;
  // shape props
  shape?: ShapeKind;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
}

export interface StudioBackground {
  color: string;
  gradient?: string;
  imageUrl?: string;
  videoUrl?: string;
  overlayOpacity: number;
}

export interface StudioDocument {
  id: string;
  title: string;
  aspect: AspectPresetId;
  background: StudioBackground;
  layers: StudioLayer[];
  accentColor: string;
}

export interface StudioTemplate {
  id: string;
  name: string;
  subtitle: string;
  doc: StudioDocument;
}

export interface HistoryState {
  past: StudioDocument[];
  present: StudioDocument;
  future: StudioDocument[];
}

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function buildCssFilter(filters?: ImageFilters): string {
  const f = filters ?? DEFAULT_FILTERS;
  return `brightness(${f.brightness}%) contrast(${f.contrast}%) saturate(${f.saturate}%) blur(${f.blur}px) sepia(${f.sepia}%) grayscale(${f.grayscale}%)`;
}

export function getFontFamilyCss(choice?: FontChoice): string {
  switch (choice) {
    case 'serif':
      return '"Cormorant Garamond", Georgia, serif';
    case 'sans':
      return '"Plus Jakarta Sans", system-ui, sans-serif';
    case 'display':
    default:
      return '"Bricolage Grotesque", system-ui, sans-serif';
  }
}

export function getAspectDimensions(aspect: AspectPresetId): AspectPreset {
  return ASPECT_PRESETS.find((p) => p.id === aspect) ?? ASPECT_PRESETS[0];
}

export function createLayerId(prefix = 'layer'): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export const STUDIO_TEMPLATES: StudioTemplate[] = [
  {
    id: 'pokhara-sunrise-tpl',
    name: 'Pokhara Sunrise',
    subtitle: 'Phewa Lake & Machhapuchhre cover',
    doc: {
      id: 'pokhara-sunrise-tpl',
      title: 'Alex Shreesh & Annu Tamang · Pokhara',
      aspect: '16:9',
      accentColor: '#E2A44D',
      background: {
        color: '#081119',
        imageUrl: ASSET_BY_ID['pokhara-sunrise'].url,
        overlayOpacity: 0.44,
      },
      layers: [
        {
          id: 'tpl-pkr-kicker',
          name: 'Location Line',
          type: 'text',
          text: 'POKHARA, NEPAL · PHEWA LAKE',
          x: 32,
          y: 23,
          width: 48,
          height: 8,
          rotation: 0,
          opacity: 0.92,
          visible: true,
          locked: false,
          animation: 'fadeUp',
          fontSize: 13,
          fontFamily: 'sans',
          fontWeight: 600,
          color: '#FDE6B8',
          textAlign: 'center',
          letterSpacing: 18,
        },
        {
          id: 'tpl-pkr-line',
          name: 'Sunrise Rule',
          type: 'shape',
          shape: 'line',
          x: 32,
          y: 30,
          width: 18,
          height: 1,
          rotation: 0,
          opacity: 0.95,
          visible: true,
          locked: false,
          animation: 'fadeUp',
          fill: '#E2A44D',
        },
        {
          id: 'tpl-pkr-alex',
          name: 'Alex Title',
          type: 'text',
          text: 'ALEX SHREESH',
          x: 32,
          y: 45,
          width: 52,
          height: 16,
          rotation: 0,
          opacity: 1,
          visible: true,
          locked: false,
          animation: 'fadeUp',
          fontSize: 48,
          fontFamily: 'display',
          fontWeight: 800,
          color: '#FFFFFF',
          textAlign: 'center',
          letterSpacing: -1,
        },
        {
          id: 'tpl-pkr-amp',
          name: 'Ampersand',
          type: 'text',
          text: '&',
          x: 32,
          y: 57,
          width: 12,
          height: 12,
          rotation: 0,
          opacity: 0.95,
          visible: true,
          locked: false,
          animation: 'fadeUp',
          fontSize: 44,
          fontFamily: 'serif',
          fontWeight: 600,
          italic: true,
          color: '#E2A44D',
          textAlign: 'center',
          letterSpacing: 0,
        },
        {
          id: 'tpl-pkr-annu',
          name: 'Annu Title',
          type: 'text',
          text: 'ANNU TAMANG',
          x: 32,
          y: 69,
          width: 50,
          height: 14,
          rotation: 0,
          opacity: 1,
          visible: true,
          locked: false,
          animation: 'fadeUp',
          fontSize: 42,
          fontFamily: 'serif',
          fontWeight: 700,
          italic: true,
          color: '#F3F7FA',
          textAlign: 'center',
          letterSpacing: 3,
        },
        {
          id: 'tpl-pkr-portrait',
          name: 'Executive Portrait',
          type: 'image',
          assetId: 'car-editorial',
          src: ASSET_BY_ID['car-editorial'].url,
          x: 75,
          y: 52,
          width: 30,
          height: 62,
          rotation: 0,
          opacity: 1,
          visible: true,
          locked: false,
          animation: 'zoomDrift',
          objectFit: 'cover',
          borderRadius: 16,
          mixBlendMode: 'normal',
          shadow: true,
          filters: { ...FILTER_PRESETS.cinemaGold.filters },
        },
        {
          id: 'tpl-pkr-lotus',
          name: 'Golden Lotus Emblem',
          type: 'image',
          assetId: 'annu-lotus-logo',
          src: ASSET_BY_ID['annu-lotus-logo'].url,
          x: 89,
          y: 20,
          width: 11,
          height: 20,
          rotation: 0,
          opacity: 0.98,
          visible: true,
          locked: false,
          animation: 'float',
          objectFit: 'contain',
          borderRadius: 12,
          mixBlendMode: 'normal',
          shadow: true,
          filters: { ...DEFAULT_FILTERS },
        },
      ],
    },
  },
  {
    id: 'duo-editorial',
    name: 'Duo Editorial',
    subtitle: 'Alex Shreesh & Annu Tamang cover',
    doc: {
      id: 'duo-editorial',
      title: 'Alex Shreesh & Annu Tamang',
      aspect: '16:9',
      accentColor: '#E2A44D',
      background: {
        color: '#081119',
        gradient: 'linear-gradient(135deg, #081119 0%, #0F1C27 55%, #162736 100%)',
        videoUrl: ASSET_BY_ID['motion-blossom'].url,
        overlayOpacity: 0.42,
      },
      layers: [
        {
          id: 'tpl-duo-kicker',
          name: 'Kicker Text',
          type: 'text',
          text: 'CREATIVE COLLECTION · 2026',
          x: 31,
          y: 22,
          width: 48,
          height: 8,
          rotation: 0,
          opacity: 0.9,
          visible: true,
          locked: false,
          animation: 'fadeUp',
          fontSize: 13,
          fontFamily: 'sans',
          fontWeight: 600,
          color: '#F4F4F5',
          textAlign: 'center',
          letterSpacing: 18,
        },
        {
          id: 'tpl-duo-frame',
          name: 'Editorial Line',
          type: 'shape',
          shape: 'line',
          x: 31,
          y: 29,
          width: 20,
          height: 1,
          rotation: 0,
          opacity: 0.95,
          visible: true,
          locked: false,
          animation: 'fadeUp',
          fill: '#D4A853',
        },
        {
          id: 'tpl-duo-alex',
          name: 'Alex Title',
          type: 'text',
          text: 'ALEX SHREESH',
          x: 31,
          y: 44,
          width: 50,
          height: 16,
          rotation: 0,
          opacity: 1,
          visible: true,
          locked: false,
          animation: 'fadeUp',
          fontSize: 48,
          fontFamily: 'display',
          fontWeight: 800,
          color: '#FFFFFF',
          textAlign: 'center',
          letterSpacing: -1,
        },
        {
          id: 'tpl-duo-amp',
          name: 'Ampersand',
          type: 'text',
          text: '&',
          x: 31,
          y: 56,
          width: 14,
          height: 12,
          rotation: 0,
          opacity: 0.98,
          visible: true,
          locked: false,
          animation: 'fadeUp',
          fontSize: 44,
          fontFamily: 'serif',
          fontWeight: 600,
          italic: true,
          color: '#D4A853',
          textAlign: 'center',
          letterSpacing: 0,
        },
        {
          id: 'tpl-duo-annu',
          name: 'Annu Title',
          type: 'text',
          text: 'ANNU TAMANG',
          x: 31,
          y: 68,
          width: 50,
          height: 14,
          rotation: 0,
          opacity: 1,
          visible: true,
          locked: false,
          animation: 'fadeUp',
          fontSize: 42,
          fontFamily: 'serif',
          fontWeight: 700,
          italic: true,
          color: '#F8F4EC',
          textAlign: 'center',
          letterSpacing: 3,
        },
        {
          id: 'tpl-duo-portrait',
          name: 'Guitar Portrait',
          type: 'image',
          assetId: 'guitar-spotlight',
          src: ASSET_BY_ID['guitar-spotlight'].url,
          x: 75,
          y: 50,
          width: 28,
          height: 76,
          rotation: -1.5,
          opacity: 1,
          visible: true,
          locked: false,
          animation: 'zoomDrift',
          objectFit: 'cover',
          borderRadius: 16,
          mixBlendMode: 'normal',
          shadow: true,
          filters: { ...FILTER_PRESETS.cinemaGold.filters },
        },
        {
          id: 'tpl-duo-lotus',
          name: 'Golden Lotus Emblem',
          type: 'image',
          assetId: 'annu-lotus-logo',
          src: ASSET_BY_ID['annu-lotus-logo'].url,
          x: 90,
          y: 19,
          width: 11,
          height: 20,
          rotation: 0,
          opacity: 0.98,
          visible: true,
          locked: false,
          animation: 'float',
          objectFit: 'contain',
          borderRadius: 12,
          mixBlendMode: 'normal',
          shadow: true,
          filters: { ...DEFAULT_FILTERS },
        },
      ],
    },
  },
  {
    id: 'alex-spotlight',
    name: 'Alex Noir Poster',
    subtitle: 'Executive suit & liquid ink emblem',
    doc: {
      id: 'alex-spotlight',
      title: 'Alex Shreesh Noir',
      aspect: '4:5',
      accentColor: '#D4A853',
      background: {
        color: '#09090C',
        gradient: 'radial-gradient(circle at 50% 25%, #1E242E 0%, #09090C 75%)',
        overlayOpacity: 0.15,
      },
      layers: [
        {
          id: 'tpl-alex-bg-photo',
          name: 'Executive Portrait',
          type: 'image',
          assetId: 'car-editorial',
          src: ASSET_BY_ID['car-editorial'].url,
          x: 50,
          y: 44,
          width: 86,
          height: 52,
          rotation: 0,
          opacity: 1,
          visible: true,
          locked: false,
          animation: 'blurIn',
          objectFit: 'cover',
          borderRadius: 18,
          mixBlendMode: 'normal',
          shadow: true,
          filters: { brightness: 100, contrast: 112, saturate: 94, blur: 0, sepia: 8, grayscale: 0 },
        },
        {
          id: 'tpl-alex-logo',
          name: 'Alex Emblem',
          type: 'image',
          assetId: 'alex-smoke-logo',
          src: ASSET_BY_ID['alex-smoke-logo'].url,
          x: 50,
          y: 78,
          width: 34,
          height: 16,
          rotation: 0,
          opacity: 0.96,
          visible: true,
          locked: false,
          animation: 'zoomDrift',
          objectFit: 'cover',
          borderRadius: 999,
          mixBlendMode: 'normal',
          shadow: true,
          filters: { ...DEFAULT_FILTERS },
        },
        {
          id: 'tpl-alex-name',
          name: 'Name Heading',
          type: 'text',
          text: 'ALEX SHREESH',
          x: 50,
          y: 12,
          width: 88,
          height: 12,
          rotation: 0,
          opacity: 1,
          visible: true,
          locked: false,
          animation: 'fadeUp',
          fontSize: 48,
          fontFamily: 'display',
          fontWeight: 800,
          color: '#FFFFFF',
          textAlign: 'center',
          letterSpacing: 2,
        },
        {
          id: 'tpl-alex-sub',
          name: 'Credit Line',
          type: 'text',
          text: 'In frame with Annu Tamang · Studio Edition',
          x: 50,
          y: 92,
          width: 84,
          height: 8,
          rotation: 0,
          opacity: 0.8,
          visible: true,
          locked: false,
          animation: 'fadeUp',
          fontSize: 15,
          fontFamily: 'serif',
          fontWeight: 600,
          italic: true,
          color: '#D4A853',
          textAlign: 'center',
          letterSpacing: 4,
        },
      ],
    },
  },
  {
    id: 'annu-botanical',
    name: 'Annu Lotus Brand',
    subtitle: 'Pastel floral & gold crest square',
    doc: {
      id: 'annu-botanical',
      title: 'Annu Tamang Signature',
      aspect: '1:1',
      accentColor: '#B48327',
      background: {
        color: '#F7E7EB',
        imageUrl: ASSET_BY_ID['pastel-floral-bg'].url,
        overlayOpacity: 0.12,
      },
      layers: [
        {
          id: 'tpl-annu-ring',
          name: 'Soft Frame',
          type: 'shape',
          shape: 'circle',
          x: 44,
          y: 44,
          width: 48,
          height: 48,
          rotation: 0,
          opacity: 0.92,
          visible: true,
          locked: false,
          animation: 'zoomDrift',
          fill: 'rgba(255, 255, 255, 0.92)',
          stroke: '#D4A853',
          strokeWidth: 2,
        },
        {
          id: 'tpl-annu-logo',
          name: 'Golden Lotus Logo',
          type: 'image',
          assetId: 'annu-lotus-logo',
          src: ASSET_BY_ID['annu-lotus-logo'].url,
          x: 44,
          y: 44,
          width: 36,
          height: 36,
          rotation: 0,
          opacity: 1,
          visible: true,
          locked: false,
          animation: 'float',
          objectFit: 'contain',
          borderRadius: 0,
          mixBlendMode: 'multiply',
          shadow: false,
          filters: { ...DEFAULT_FILTERS },
        },
        {
          id: 'tpl-annu-title',
          name: 'Annu Heading',
          type: 'text',
          text: 'ANNU TAMANG',
          x: 44,
          y: 78,
          width: 78,
          height: 12,
          rotation: 0,
          opacity: 1,
          visible: true,
          locked: false,
          animation: 'fadeUp',
          fontSize: 44,
          fontFamily: 'serif',
          fontWeight: 700,
          color: '#231F20',
          textAlign: 'center',
          letterSpacing: 6,
        },
        {
          id: 'tpl-annu-sub',
          name: 'Subtitle',
          type: 'text',
          text: 'Curated with Alex Shreesh',
          x: 44,
          y: 86,
          width: 70,
          height: 8,
          rotation: 0,
          opacity: 0.78,
          visible: true,
          locked: false,
          animation: 'fadeUp',
          fontSize: 16,
          fontFamily: 'sans',
          fontWeight: 500,
          color: '#52494B',
          textAlign: 'center',
          letterSpacing: 4,
        },
      ],
    },
  },
  {
    id: 'pastel-story',
    name: 'Motion Story',
    subtitle: 'Vertical reel with neon cinema portrait',
    aspect: '9:16',
    doc: {
      id: 'pastel-story',
      title: 'Alex & Annu Story Reel',
      aspect: '9:16',
      accentColor: '#E8A5B8',
      background: {
        color: '#191426',
        videoUrl: ASSET_BY_ID['motion-leaves'].url,
        overlayOpacity: 0.25,
      },
      layers: [
        {
          id: 'tpl-story-rainbow',
          name: 'Chromatic Mark',
          type: 'image',
          assetId: 'rainbow-eight-logo',
          src: ASSET_BY_ID['rainbow-eight-logo'].url,
          x: 50,
          y: 16,
          width: 24,
          height: 14,
          rotation: 0,
          opacity: 0.98,
          visible: true,
          locked: false,
          animation: 'float',
          objectFit: 'contain',
          borderRadius: 18,
          mixBlendMode: 'normal',
          shadow: true,
          filters: { ...DEFAULT_FILTERS },
        },
        {
          id: 'tpl-story-photo',
          name: 'Retro Neon Portrait',
          type: 'image',
          assetId: 'neon-hallway',
          src: ASSET_BY_ID['neon-hallway'].url,
          x: 50,
          y: 50,
          width: 76,
          height: 50,
          rotation: 0,
          opacity: 1,
          visible: true,
          locked: false,
          animation: 'zoomDrift',
          objectFit: 'cover',
          borderRadius: 20,
          mixBlendMode: 'normal',
          shadow: true,
          filters: { ...FILTER_PRESETS.pastelDream.filters },
        },
        {
          id: 'tpl-story-title',
          name: 'Story Heading',
          type: 'text',
          text: 'ALEX SHREESH\n× ANNU TAMANG',
          x: 50,
          y: 84,
          width: 86,
          height: 16,
          rotation: 0,
          opacity: 1,
          visible: true,
          locked: false,
          animation: 'fadeUp',
          fontSize: 32,
          fontFamily: 'display',
          fontWeight: 700,
          color: '#FFFFFF',
          textAlign: 'center',
          letterSpacing: 1,
        },
      ],
    },
  } as StudioTemplate & { aspect?: AspectPresetId },
];

export function cloneDoc(doc: StudioDocument): StudioDocument {
  return JSON.parse(JSON.stringify(doc)) as StudioDocument;
}

export function createInitialHistory(templateId = 'duo-editorial'): HistoryState {
  const tpl = STUDIO_TEMPLATES.find((t) => t.id === templateId) ?? STUDIO_TEMPLATES[0];
  return {
    past: [],
    present: cloneDoc(tpl.doc),
    future: [],
  };
}

export function pushHistory(history: HistoryState, nextPresent: StudioDocument): HistoryState {
  const nextPast = [...history.past.slice(-29), cloneDoc(history.present)];
  return {
    past: nextPast,
    present: cloneDoc(nextPresent),
    future: [],
  };
}

export function undoHistory(history: HistoryState): HistoryState {
  if (history.past.length === 0) return history;
  const previous = history.past[history.past.length - 1];
  return {
    past: history.past.slice(0, -1),
    present: cloneDoc(previous),
    future: [cloneDoc(history.present), ...history.future],
  };
}

export function redoHistory(history: HistoryState): HistoryState {
  if (history.future.length === 0) return history;
  const next = history.future[0];
  return {
    past: [...history.past, cloneDoc(history.present)],
    present: cloneDoc(next),
    future: history.future.slice(1),
  };
}

export function updateLayer(
  doc: StudioDocument,
  layerId: string,
  patch: Partial<StudioLayer>,
): StudioDocument {
  return {
    ...doc,
    layers: doc.layers.map((layer) =>
      layer.id === layerId ? { ...layer, ...patch } : layer,
    ),
  };
}

export function removeLayer(doc: StudioDocument, layerId: string): StudioDocument {
  return {
    ...doc,
    layers: doc.layers.filter((layer) => layer.id !== layerId),
  };
}

export function duplicateLayer(doc: StudioDocument, layerId: string): {
  doc: StudioDocument;
  newLayerId: string | null;
} {
  const source = doc.layers.find((l) => l.id === layerId);
  if (!source) return { doc, newLayerId: null };
  const newId = createLayerId(source.type);
  const copy: StudioLayer = {
    ...JSON.parse(JSON.stringify(source)),
    id: newId,
    name: `${source.name} Copy`,
    x: clamp(source.x + 4, 8, 92),
    y: clamp(source.y + 4, 8, 92),
    locked: false,
  };
  return {
    doc: { ...doc, layers: [...doc.layers, copy] },
    newLayerId: newId,
  };
}

export function reorderLayer(
  doc: StudioDocument,
  layerId: string,
  direction: 'up' | 'down',
): StudioDocument {
  const index = doc.layers.findIndex((l) => l.id === layerId);
  if (index === -1) return doc;
  const targetIndex = direction === 'up' ? index + 1 : index - 1;
  if (targetIndex < 0 || targetIndex >= doc.layers.length) return doc;
  const layers = [...doc.layers];
  const [item] = layers.splice(index, 1);
  layers.splice(targetIndex, 0, item);
  return { ...doc, layers };
}
