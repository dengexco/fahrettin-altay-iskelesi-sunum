"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { LiveClient } from "@/live/client";
import type { DeckPosition, SlideDef } from "./types";

const CHANNEL = "dengex-deck";

/** `live`: gönderen pencere konumu sunucuya kendisi yazıyor */
type Message = { type: "goto"; pos: DeckPosition; from: string; live?: boolean } | { type: "hello"; from: string };

function clamp(slides: SlideDef[], pos: DeckPosition): DeckPosition {
  const index = Math.min(Math.max(pos.index, 0), slides.length - 1);
  const max = slides[index]?.steps ?? 0;
  return { index, step: Math.min(Math.max(pos.step, 0), max) };
}

function parseHash(): DeckPosition | null {
  const m = window.location.hash.match(/^#(\d+)(?:\.(\d+))?$/);
  if (!m) return null;
  return { index: Number(m[1]) - 1, step: Number(m[2] ?? 0) };
}

/**
 * Sunum durumunu yönetir. Aynı tarayıcıdaki pencereler BroadcastChannel ile,
 * diğer cihazlar canlı bağlantı (`live`) ile eşitlenir: hangisinde ilerlenirse
 * diğerleri de takip eder. Bağlantı varken geçerli konum sunucudaki konumdur;
 * sayfa yenilenince sunum kaldığı yerden devam eder.
 */
export function useDeck(slides: SlideDef[], { syncHash, live }: { syncHash: boolean; live?: LiveClient }) {
  const [pos, setPos] = useState<DeckPosition>({ index: 0, step: 0 });
  const [direction, setDirection] = useState<1 | -1>(1);
  const posRef = useRef(pos);
  const channelRef = useRef<BroadcastChannel | null>(null);
  const idRef = useRef("");

  const apply = useCallback(
    (next: DeckPosition, broadcast: boolean) => {
      const c = clamp(slides, next);
      const cur = posRef.current;
      if (c.index === cur.index && c.step === cur.step) return;
      setDirection(c.index > cur.index || (c.index === cur.index && c.step > cur.step) ? 1 : -1);
      posRef.current = c;
      setPos(c);
      if (broadcast) {
        channelRef.current?.postMessage({ type: "goto", pos: c, from: idRef.current, live: Boolean(live) } satisfies Message);
        live?.move(c);
      }
    },
    [slides, live],
  );

  useEffect(() => {
    if (!live) return;
    const follow = () => {
      const s = live.getView().state;
      if (s) apply({ index: s.index, step: s.step }, false);
    };
    follow();
    return live.subscribe(follow);
  }, [live, apply]);

  // Kanal + hash başlangıcı
  useEffect(() => {
    idRef.current = Math.random().toString(36).slice(2);
    const ch = new BroadcastChannel(CHANNEL);
    channelRef.current = ch;
    ch.onmessage = (ev: MessageEvent<Message>) => {
      const msg = ev.data;
      if (msg.from === idRef.current) return;
      if (msg.type === "goto") {
        apply(msg.pos, false);
        // Sunucu görünümü (P) canlı bağlı değildir; onun hareketini bu pencere iletir
        if (msg.live === false) live?.move(clamp(slides, msg.pos));
      }
      if (msg.type === "hello") {
        ch.postMessage({ type: "goto", pos: posRef.current, from: idRef.current, live: true } satisfies Message);
      }
    };
    const fromHash = syncHash ? parseHash() : null;
    // Adresteki konum yalnızca bu pencerede uygulanır; canlı sunumu yerinden oynatmaz
    if (fromHash) apply(fromHash, !live);
    else ch.postMessage({ type: "hello", from: idRef.current } satisfies Message);

    const onHash = () => {
      const h = parseHash();
      if (h) apply(h, true);
    };
    if (syncHash) window.addEventListener("hashchange", onHash);
    return () => {
      ch.close();
      window.removeEventListener("hashchange", onHash);
    };
  }, [apply, slides, syncHash, live]);

  useEffect(() => {
    if (!syncHash) return;
    const h = `#${pos.index + 1}${pos.step ? `.${pos.step}` : ""}`;
    if (window.location.hash !== h) history.replaceState(null, "", h);
  }, [pos, syncHash]);

  const next = useCallback(() => {
    const { index, step } = posRef.current;
    const max = slides[index].steps ?? 0;
    if (step < max) apply({ index, step: step + 1 }, true);
    else if (index < slides.length - 1) apply({ index: index + 1, step: 0 }, true);
  }, [apply, slides]);

  const prev = useCallback(() => {
    const { index, step } = posRef.current;
    if (step > 0) apply({ index, step: step - 1 }, true);
    else if (index > 0) apply({ index: index - 1, step: slides[index - 1].steps ?? 0 }, true);
  }, [apply, slides]);

  const go = useCallback((index: number, step = 0) => apply({ index, step }, true), [apply]);

  return { pos, direction, next, prev, go, slide: slides[pos.index], total: slides.length };
}
