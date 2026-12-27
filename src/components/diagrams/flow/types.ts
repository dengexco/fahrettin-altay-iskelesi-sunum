import type { ReactNode } from "react";

/** Düğümün kenarı: sol, sağ, üst, alt */
export type Side = "l" | "r" | "t" | "b";
export type Tone = "azure" | "sky" | "lilac" | "muted" | "amber";
export type Point = [number, number];

export interface FlowNode {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  /** Bu düğümün göründüğü adım */
  at?: number;
  shape?: "card" | "diamond" | "pill";
  content: ReactNode;
}

export interface FlowEdge {
  from: string;
  to: string;
  fromSide?: Side;
  toSide?: Side;
  /** Bağlantı noktasını kenar boyunca kaydırır (px, kenarın ortasından) */
  fromOffset?: number;
  toOffset?: number;
  /** Görüneceği adım */
  at?: number;
  label?: string;
  /** Etiketin hat üzerindeki konumu (0–1, varsayılan 0.5) */
  labelAt?: number;
  dashed?: boolean;
  tone?: Tone;
  /** Akan nokta animasyonu (varsayılan: açık) */
  flow?: boolean;
  /** Dik açılı (ortogonal) çizgi; köşeler yumuşatılır */
  orth?: boolean;
  /** Ortogonal hattın kırılma koordinatı (yatay başlangıçta x, dikeyde y) */
  bend?: number;
  /** Ok başı yok */
  noArrow?: boolean;
  /** Çift yönlü */
  both?: boolean;
}

export interface FlowGroup {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
  at?: number;
  tone?: Tone;
}
