export const FORMATS = {
  landscape: { w: 1600, h: 1100, exportScale: 2 },
  desktop: { w: 1920, h: 1080, exportScale: 2 },
  phone: { w: 1080, h: 1920, exportScale: 1 },
  square: { w: 1500, h: 1500, exportScale: 2 },
} as const;

export type FormatKey = keyof typeof FORMATS;

export const BACKGROUNDS = {
  paper: { color: "#ebe5da", texture: "paper", dark: false },
  cream: { color: "#f7f1e3", texture: "paper", dark: false },
  white: { color: "#ffffff", texture: null, dark: false },
  blush: { color: "#f6dfe4", texture: "paper", dark: false },
  sage: { color: "#dfe5d6", texture: "paper", dark: false },
  sky: { color: "#dce7f0", texture: "paper", dark: false },
  poster: { color: "#2b7fd4", texture: "paper", dark: true },
  linen: { color: "#ece6dc", texture: "paper", dark: false },
  kraft: { color: "#c8a57a", texture: "paper", dark: false },
  night: { color: "#1f1d1b", texture: "paper", dark: true },
  charcoal: { color: "#2a2b2e", texture: "paper", dark: true },
  cork: { color: "#b8895a", texture: "cork", dark: false },
} as const;

export type BackgroundKey = keyof typeof BACKGROUNDS;
