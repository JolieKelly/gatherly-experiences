export type GlobeMode = 'banner' | 'story' | 'background';
export type GlobePalette = 'light' | 'coral';

export interface GlobeOptions {
  mode?: GlobeMode;
  palette?: GlobePalette;
  /** Sideways shift as a fraction of width (wide screens only). */
  shiftX?: number;
  /** Portion of the story the scroll plays, [start, end] in 0–1. */
  range?: [number, number];
  /** Freeze at a point in the story (0–1). */
  progress?: number;
  scrollLength?: string;
  floorGrid?: boolean;
  parallax?: boolean;
  zIndex?: number;
  colors?: Record<string, string>;
  /** Colours of the pop-up icons above the people, e.g. { chat: '#ffffff' } for white chat bubbles. */
  iconColors?: { sparkle?: string; heart?: string; chat?: string };
  maxPixelRatio?: number;
  /** Globe settings, merged over the defaults. startLongitude (degrees, west negative) faces the viewer at the start (default 20). */
  globe?: { center?: [number, number, number]; radius?: number; spinSpeed?: number; startLongitude?: number };
  /** Skip the 3-second spin-in and jump straight to the given progress (useful for previews). */
  skipIntro?: boolean;
}

export interface GlobeInstance {
  /** Drive the animation yourself (0–1); null returns to following the scroll. */
  setProgress(progress: number | null): void;
  destroy(): void;
  /** Current (smoothed) story progress, 0–1. */
  readonly progress: number;
  /** The WebGL canvas, or null when WebGL isn't available. */
  readonly canvas: HTMLCanvasElement | null;
}

export function mount(element: Element | string, options?: GlobeOptions): GlobeInstance;
export const DEFAULTS: GlobeOptions;
export const PALETTES: Record<string, Record<string, string>>;
