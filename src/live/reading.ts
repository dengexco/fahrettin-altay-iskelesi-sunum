"use client";

import { useSyncExternalStore } from "react";

/** Konuşmacının okuma ayarı: yazı boyu ve tam/kısa metin. Cihazda saklanır. */
export interface Reading {
  scale: number;
  short: boolean;
}
const KEY = "sunum-okuma";
const DEFAULT: Reading = { scale: 1, short: false };
export const SCALES = [0.85, 1, 1.15, 1.3, 1.5, 1.7];

let cache: Reading | null = null;
const listeners = new Set<() => void>();

function read(): Reading {
  if (cache) return cache;
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "null") as Partial<Reading> | null;
    cache = { scale: SCALES.includes(v?.scale ?? 0) ? v!.scale! : 1, short: v?.short === true };
  } catch {
    cache = DEFAULT;
  }
  return cache;
}

export function setReading(change: Partial<Reading>) {
  cache = { ...read(), ...change };
  try {
    localStorage.setItem(KEY, JSON.stringify(cache));
  } catch {
    // gizli sekme: ayar yalnızca bu oturumda geçerli olur
  }
  listeners.forEach((fn) => fn());
}

export const useReading = () =>
  useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    read,
    () => DEFAULT,
  );
