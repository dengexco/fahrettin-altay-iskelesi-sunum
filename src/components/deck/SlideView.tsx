"use client";

import { DeckEnvProvider } from "./env";
import type { SlideDef } from "./types";

export function SlideView({
  slide,
  step,
  index,
  total,
  thumbnail = false,
}: {
  slide: SlideDef;
  step: number;
  index: number;
  total: number;
  thumbnail?: boolean;
}) {
  return (
    <DeckEnvProvider value={{ thumbnail, index, total }}>
      {slide.render({ step })}
    </DeckEnvProvider>
  );
}
