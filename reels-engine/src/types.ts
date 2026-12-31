export interface BookMeta {
  title: string;
  author: string;
  chapterLabel: string;
  chapterTitle: string;
}

export interface ReelTheme {
  background: string;
  surface: string;
  accent: string;
  text: string;
  muted: string;
  secondaryAccent?: string;
}

export interface CaptionWord {
  text: string;
  startSec: number;
  endSec: number;
}

export interface CaptionStyle {
  wordsPerLine?: number;
  highlightBg?: string;
  highlightText?: string;
}

export type MotionVisualType =
  | 'dot-matrix'
  | 'grid-multiply'
  | 'kinetic-stat'
  | 'versus-split'
  | 'concept-diagram'
  | 'quote-spotlight'
  | 'key-points'
  | 'kinetic-headline';

export interface SlideVisual {
  type: MotionVisualType;
  /** Main big metric/symbol (e.g. "0 → 1", "۸۰٪", "۱۰۰") */
  metric?: string;
  /** Short caption under metric or visual */
  label?: string;
  /** Dot-matrix / grid-multiply total items (default 100) */
  totalDots?: number;
  /** Number of highlighted accent dots (e.g. 80 out of 100, or 1 out of 100) */
  highlightDots?: number;
  /** Optional secondary color dots count */
  secondaryDots?: number;
  /** Left/negative side for versus-split */
  leftTitle?: string;
  leftSubtitle?: string;
  /** Right/positive side for versus-split */
  rightTitle?: string;
  rightSubtitle?: string;
  /** Ordered nodes for concept-diagram or bullets for key-points (2-4 short items) */
  items?: string[];
  /** Author/source tag for quote-spotlight */
  attribution?: string;
  /** Optional subtle badge text */
  badge?: string;
}

export interface SlideMediaFields {
  visual?: SlideVisual;
  media?: string;
  mediaType?: 'image' | 'video';
  mediaPrompt?: string;
  audio?: string;
  captions?: CaptionWord[];
  narration?: string;
  // Resolved internal paths populated by render-reel.mjs
  resolvedMedia?: string;
  resolvedAudio?: string;
}

export interface HookSlide extends SlideMediaFields {
  headline: string;
  subheadline?: string;
  durationSec: number;
}

export interface ContentScene extends SlideMediaFields {
  type: 'insight' | 'quote';
  tag?: string;
  title: string;
  body: string;
  highlight?: string;
  durationSec: number;
}

export interface OutroSlide extends SlideMediaFields {
  headline: string;
  cta: string;
  durationSec: number;
}

export interface BrandOutroConfig {
  /** Enabled by default on all rendered reels unless explicitly set to false */
  enabled?: boolean;
  /** Duration of the branded end-card bumper in seconds (default: 3.4) */
  durationSec?: number;
  website?: string;
  handle?: string;
  tagline?: string;
}

export interface ReelData {
  id: string;
  book: BookMeta;
  theme: ReelTheme;
  fps: number;
  voice?: string;
  audio?: string;
  music?: string;
  musicVolume?: number;
  resolvedAudio?: string;
  resolvedMusic?: string;
  /** Global word-level captions synced to a single full-reel voice recording (from editable .srt) */
  globalCaptions?: CaptionWord[];
  captionStyle?: CaptionStyle;
  /** Optional override for the automatic PubLab branded logo + contact end-card */
  brandOutro?: BrandOutroConfig;
  hook: HookSlide;
  scenes: ContentScene[];
  outro: OutroSlide;
  narration: string;
  caption: string;
}

export const DEFAULT_BRAND_OUTRO_SEC = 3.4;

export const getBrandOutroDurationSec = (data: ReelData): number => {
  if (data.brandOutro?.enabled === false) return 0;
  const sec = Number(data.brandOutro?.durationSec);
  return Number.isFinite(sec) && sec > 0 ? sec : DEFAULT_BRAND_OUTRO_SEC;
};

export const getTotalDurationInFrames = (data: ReelData): number => {
  const totalSec =
    data.hook.durationSec +
    data.scenes.reduce((acc, s) => acc + s.durationSec, 0) +
    data.outro.durationSec +
    getBrandOutroDurationSec(data);
  return Math.max(1, Math.round(totalSec * (data.fps || 30)));
};
