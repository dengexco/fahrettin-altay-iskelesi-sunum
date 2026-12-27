"use client";

import clsx from "clsx";
import { useEffect, useRef } from "react";
import { useDeckEnv } from "./env";

/**
 * Slayt içine yerleştirilen dengeX animasyonu. Kesintisiz döner: videonun son
 * karesi ilk kareye bağlanır, birleşim logonun durduğu ana denk gelir.
 */
export function DengexClip({ name, width, height, className }: { name: string; width: number; height: number; className?: string }) {
  const { thumbnail } = useDeckEnv();
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    // Slayt geçişi (0,45 sn) bitsin, sonra başlasın
    const t = setTimeout(() => ref.current?.play().catch(() => {}), 500);
    return () => clearTimeout(t);
  }, []);

  const box = clsx("block h-auto w-full bg-ink-850", className);
  if (thumbnail) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={`/${name}.jpg`} alt="dengeX" width={width} height={height} className={box} />;
  }
  return (
    <video
      ref={ref}
      src={`/${name}.mp4`}
      width={width}
      height={height}
      poster={`/${name}.jpg`}
      loop
      muted
      playsInline
      preload="auto"
      aria-label="dengeX logo animasyonu"
      className={box}
    />
  );
}
