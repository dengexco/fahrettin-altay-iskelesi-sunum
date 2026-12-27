"use client";

import { useSyncExternalStore } from "react";

/** Chrome ve Edge'in ekran yönetimi arayüzü (Window Management API). */
export interface ScreenInfo extends Screen {
  label: string;
  isPrimary: boolean;
  isInternal: boolean;
  left: number;
  top: number;
  availLeft: number;
  availTop: number;
}
type ScreenApi = Window & { getScreenDetails?: () => Promise<{ screens: ScreenInfo[]; currentScreen: ScreenInfo }> };
type ExtendedScreen = Screen & Partial<EventTarget> & { isExtended?: boolean };

/** Bilgisayara ikinci bir ekran (projektör, monitör) "genişlet" düzeninde bağlı mı? */
export const useExtended = () =>
  useSyncExternalStore(
    (fn) => {
      const s = window.screen as ExtendedScreen;
      s.addEventListener?.("change", fn);
      return () => s.removeEventListener?.("change", fn);
    },
    () => (window.screen as ExtendedScreen).isExtended === true,
    () => false,
  );

/** Bağlı ekranlar. Tarayıcı desteklemiyorsa ya da izin verilmediyse null. */
export async function listScreens(): Promise<{ screens: ScreenInfo[]; current: ScreenInfo } | null> {
  const w = window as ScreenApi;
  if (!w.getScreenDetails) return null;
  try {
    const d = await w.getScreenDetails();
    return { screens: [...d.screens], current: d.currentScreen };
  } catch {
    return null;
  }
}

/** Metin penceresini açar; ekran verilmezse bulunulan ekranda açılır, kendiliğinden taşınmaz. */
export function openWindow(url: string, screen?: ScreenInfo) {
  const place = screen
    ? `left=${screen.availLeft},top=${screen.availTop},width=${screen.availWidth},height=${screen.availHeight}`
    : "width=1280,height=760";
  const w = window.open(url, "sunum-metin-ekrani", `popup,${place}`);
  if (!w) window.location.assign(url);
  else w.focus();
}

/** Pencereyi verilen ekranda tam ekran yapar. Tarayıcı başka ekranda açarsa geri alır ve hata verir. */
export async function fullscreenOn(screen: ScreenInfo) {
  await document.documentElement.requestFullscreen({ screen } as FullscreenOptions & { screen: ScreenInfo });
  await new Promise((r) => setTimeout(r, 700));
  const now = (await listScreens())?.current;
  const moved = now?.left === screen.left && now.top === screen.top;
  const inside = window.screenX >= screen.left - 20 && window.screenX < screen.left + screen.width && window.screenY >= screen.top - 60 && window.screenY < screen.top + screen.height;
  if (moved || inside) return;
  if (document.fullscreenElement) await document.exitFullscreen();
  throw new Error("Tarayıcı pencereyi istenen ekrana taşımadı");
}
