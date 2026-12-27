"use client";

import { useEffect } from "react";

/** Sunum sürerken ekranın kararmasını ve uykuya geçmesini engeller (HTTPS ya da localhost gerekir). */
export function useWakeLock() {
  useEffect(() => {
    let lock: WakeLockSentinel | null = null;
    let done = false;
    const ask = async () => {
      if (document.visibilityState !== "visible" || !("wakeLock" in navigator)) return;
      try {
        const l = await navigator.wakeLock.request("screen");
        if (done) void l.release();
        else lock = l;
      } catch {
        // pil tasarrufu ya da izin yok: ekran normal davranır
      }
    };
    void ask();
    document.addEventListener("visibilitychange", ask);
    return () => {
      done = true;
      document.removeEventListener("visibilitychange", ask);
      void lock?.release();
    };
  }, []);
}
