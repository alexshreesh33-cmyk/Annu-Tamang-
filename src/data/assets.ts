export type AssetCategory = 'portrait' | 'logo' | 'motion' | 'background';

export interface MediaAsset {
  id: string;
  filename: string;
  url: string;
  title: string;
  subtitle: string;
  creator: 'Alex Shreesh' | 'Annu Tamang' | 'Alex Shreesh & Annu Tamang';
  category: AssetCategory;
  type: 'image' | 'video';
  aspectLabel: string;
  naturalAspect: number;
  lightMatte?: boolean;
  blendHint?: 'normal' | 'screen' | 'multiply';
  objectPosition?: string;
  description: string;
  sizeLabel: string;
}

export const MEDIA_ASSETS: MediaAsset[] = [
  {
    id: 'car-editorial',
    filename: 'Copilot_20260429_205306_209f13dd.png',
    url: '/assets/aistudio/Copilot_20260429_205306_209f13dd.png',
    title: 'Executive Noir',
    subtitle: 'Editorial portrait in charcoal & glass',
    creator: 'Alex Shreesh',
    category: 'portrait',
    type: 'image',
    aspectLabel: '3:2',
    naturalAspect: 1.5,
    objectPosition: '50% 18%',
    description: 'High-contrast tailored suit portrait seated inside a black coupe.',
    sizeLabel: '1.4 MB',
  },
  {
    id: 'guitar-spotlight',
    filename: '1000006926_fae8b38c.png',
    url: '/assets/aistudio/1000006926_fae8b38c.png',
    title: 'Acoustic Spotlight',
    subtitle: 'Solo studio performance study',
    creator: 'Alex Shreesh',
    category: 'portrait',
    type: 'image',
    aspectLabel: '3:4',
    naturalAspect: 0.75,
    objectPosition: '50% 78%',
    description: 'Overhead stage beam framing an intimate acoustic guitar session.',
    sizeLabel: '1.3 MB',
  },
  {
    id: 'meadow-portrait',
    filename: 'IMG_20260217_092009__1__37e784cb.png',
    url: '/assets/aistudio/IMG_20260217_092009__1__37e784cb.png',
    title: 'Quiet Horizon',
    subtitle: 'Natural daylight outdoor study',
    creator: 'Alex Shreesh',
    category: 'portrait',
    type: 'image',
    aspectLabel: '4:5',
    naturalAspect: 0.8,
    objectPosition: '50% 22%',
    description: 'Soft evening portrait in white linen beside weathered cedar fencing.',
    sizeLabel: '1.4 MB',
  },
  {
    id: 'neon-hallway',
    filename: '1000006726_df8f4d3a.jpg',
    url: '/assets/aistudio/1000006726_df8f4d3a.jpg',
    title: 'After-Hours Cinema',
    subtitle: 'Retro print corridor & neon wash',
    creator: 'Alex Shreesh',
    category: 'portrait',
    type: 'image',
    aspectLabel: '3:4',
    naturalAspect: 0.75,
    objectPosition: '50% 25%',
    description: '35mm-inspired portrait beneath a cyan and crimson signboard.',
    sizeLabel: '1.5 MB',
  },
  {
    id: 'alex-smoke-logo',
    filename: 'image_search_1777999279294_fc695d3f.jpg',
    url: '/assets/aistudio/image_search_1777999279294_fc695d3f.jpg',
    title: 'Alex Signature Emblem',
    subtitle: 'Liquid ink & chromatic circle mark',
    creator: 'Alex Shreesh',
    category: 'logo',
    type: 'image',
    aspectLabel: '16:9',
    naturalAspect: 1.777,
    blendHint: 'normal',
    description: 'Primary fluid pigment wordmark identity for Alex Shreesh.',
    sizeLabel: '68 KB',
  },
  {
    id: 'annu-lotus-logo',
    filename: '_Pngtree_salon_logo_vector_6872052_6d6b220f.png',
    url: '/assets/aistudio/_Pngtree_salon_logo_vector_6872052_6d6b220f.png',
    title: 'Golden Lotus Emblem',
    subtitle: 'Metallic crest for Annu Tamang',
    creator: 'Annu Tamang',
    category: 'logo',
    type: 'image',
    aspectLabel: '1:1',
    naturalAspect: 1,
    lightMatte: true,
    blendHint: 'normal',
    description: 'Brushed gold botanical silhouette crest representing Annu Tamang.',
    sizeLabel: '105 KB',
  },
  {
    id: 'rainbow-eight-logo',
    filename: '_Pngtree_rainbow_colored_abstract_shaped_number_15323648_f40d6205.png',
    url: '/assets/aistudio/_Pngtree_rainbow_colored_abstract_shaped_number_15323648_f40d6205.png',
    title: 'Chromatic Infinity Mark',
    subtitle: 'Sculptural ribbon monogram',
    creator: 'Alex Shreesh & Annu Tamang',
    category: 'logo',
    type: 'image',
    aspectLabel: '1:1',
    naturalAspect: 1,
    lightMatte: true,
    blendHint: 'normal',
    description: 'Layered spectrum ribbon emblem uniting both creative signatures.',
    sizeLabel: '3.8 MB',
  },
  {
    id: 'pastel-floral-bg',
    filename: 'lovely-pastel-background-soft-light-minimal-design__1__f6533237.jpeg',
    url: '/assets/aistudio/lovely-pastel-background-soft-light-minimal-design__1__f6533237.jpeg',
    title: 'Blush & Mist Botanical',
    subtitle: 'Soft studio background plate',
    creator: 'Annu Tamang',
    category: 'background',
    type: 'image',
    aspectLabel: '16:9',
    naturalAspect: 1.777,
    description: 'Minimal pastel blush and cerulean floral plate for editorial layouts.',
    sizeLabel: '252 KB',
  },
  {
    id: 'motion-blossom',
    filename: 'animate__5__d9617088.mp4',
    url: '/assets/aistudio/animate__5__d9617088.mp4',
    title: 'Blossom Drift Reel',
    subtitle: 'Animated drifting petal loop',
    creator: 'Annu Tamang',
    category: 'motion',
    type: 'video',
    aspectLabel: '16:9',
    naturalAspect: 1.777,
    description: 'Seamless 5-second motion backdrop with falling blush petals.',
    sizeLabel: '607 KB',
  },
  {
    id: 'motion-leaves',
    filename: 'animate__4__772c6519.mp4',
    url: '/assets/aistudio/animate__4__772c6519.mp4',
    title: 'Iridescent Canopy Reel',
    subtitle: 'Pastel foliage motion study',
    creator: 'Alex Shreesh & Annu Tamang',
    category: 'motion',
    type: 'video',
    aspectLabel: '16:9',
    naturalAspect: 1.777,
    description: 'Ambient 5-second botanical loop in rose, lilac, and sky tones.',
    sizeLabel: '1.9 MB',
  },
];

export const ASSET_BY_ID: Record<string, MediaAsset> = Object.fromEntries(
  MEDIA_ASSETS.map((item) => [item.id, item]),
);

export const ASSET_CATEGORIES: { id: 'all' | AssetCategory; label: string }[] = [
  { id: 'all', label: 'All Works' },
  { id: 'portrait', label: 'Portraits' },
  { id: 'logo', label: 'Logos' },
  { id: 'motion', label: 'Motion' },
  { id: 'background', label: 'Backgrounds' },
];
