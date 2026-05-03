export type BackgroundStyle =
  | 'white'
  | 'light-gray'
  | 'gradient'
  | 'warm-beige'
  | 'dark-premium';

export type AspectRatio = '1:1' | '4:5' | '16:9';

export interface EditorSettings {
  backgroundStyle: BackgroundStyle;
  productScale: number;
  padding: number;
  shadowEnabled: boolean;
  shadowIntensity: number;
  aspectRatio: AspectRatio;
}

export const DEFAULT_SETTINGS: EditorSettings = {
  backgroundStyle: 'white',
  productScale: 0.7,
  padding: 40,
  shadowEnabled: true,
  shadowIntensity: 0.3,
  aspectRatio: '1:1',
};

export const ASPECT_RATIOS: Record<AspectRatio, { w: number; h: number; label: string }> = {
  '1:1': { w: 1, h: 1, label: '1:1 Square' },
  '4:5': { w: 4, h: 5, label: '4:5 Social' },
  '16:9': { w: 16, h: 9, label: '16:9 Banner' },
};

export const BACKGROUND_STYLES: { value: BackgroundStyle; label: string }[] = [
  { value: 'white', label: 'Pure White' },
  { value: 'light-gray', label: 'Light Gray' },
  { value: 'gradient', label: 'Soft Gradient' },
  { value: 'warm-beige', label: 'Warm Beige' },
  { value: 'dark-premium', label: 'Dark Premium' },
];

export const ACCEPTED_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
