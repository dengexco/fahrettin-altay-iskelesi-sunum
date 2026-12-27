import type { Tone } from "./types";

/** Diyagramların ortak renk paleti */
export const TONES: Record<Tone, string> = {
  azure: "#2563eb",
  sky: "#0891b2",
  lilac: "#7a1fa2",
  muted: "#64748b",
  amber: "#b45309",
};

/** Beyaz zeminde küçük yazı için yeterli kontrastlı ton karşılığı */
export const toneText = (c: string) => (c === TONES.sky ? "#0e7490" : c);

export const TONE_KEYS = Object.keys(TONES) as Tone[];

/** Hat stilinin tek kaynağı */
export const EDGE_STYLE = {
  width: 2.2,
  haloWidth: 8,
  haloOpacity: 0.1,
  dash: "7 8",
  /** Ok ucu ile düğüm kenarı arasındaki boşluk */
  gap: 5,
  /** Ortogonal köşe yarıçapı */
  radius: 18,
  arrow: 11,
  dot: 4.5,
  drawDuration: 0.8,
  flowDuration: 2.8,
} as const;
