"use client";

import clsx from "clsx";
import { useEffect, useRef } from "react";
import { useDeckEnv } from "./env";

/**
 * Son slaytın kapanış animasyonu. Videonun ilk karesi slaytın kendisidir;
 * bu yüzden etkinleşince geçiş görünmez, son karede logo ekranda kalır.
 */
export function ClosingVideo({ active }: { active: boolean }) {
  const { thumbnail } = useDeckEnv();
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.currentTime = 0;
    if (active) v.play().catch(() => {});
    else v.pause();
  }, [active]);

  if (thumbnail) return null;
  return (
    <video
      ref={ref}
      src="/dengex-kapanis.mp4"
      muted
      playsInline
      preload="auto"
      aria-label="dengeX kapanış animasyonu"
      className={clsx("absolute inset-0 z-20 h-full w-full object-cover", !active && "invisible")}
    />
  );
}
