"use client";

import { ChevronLeft, ChevronRight, RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";
import { slides } from "@/slides";
import { SlideView } from "./SlideView";
import { Stage } from "./Stage";
import { useDeck } from "./useDeck";

function fmt(ms: number) {
  const s = Math.floor(ms / 1000);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = s % 60;
  return `${h ? `${h}:` : ""}${String(m).padStart(2, "0")}:${String(ss).padStart(2, "0")}`;
}

/** Sunucu görünümü: mevcut + sonraki slayt, notlar, süre. Ana sunumla eşitlenir. */
export function Presenter({ notes }: { notes: Record<string, string> }) {
  const { pos, next, prev, slide, total } = useDeck(slides, { syncHash: false });
  const [start, setStart] = useState(() => Date.now());
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (["ArrowRight", "PageDown", " ", "Enter"].includes(e.key)) {
        e.preventDefault();
        next();
      }
      if (["ArrowLeft", "PageUp", "Backspace"].includes(e.key)) {
        e.preventDefault();
        prev();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, prev]);

  const maxStep = slide.steps ?? 0;
  const hasNextStep = pos.step < maxStep;
  const nextSlide = slides[pos.index + 1];

  return (
    <div className="flex h-full flex-col gap-4 bg-ink-950 p-5">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="font-mono text-xs uppercase tracking-[0.3em] text-azure">Sunucu görünümü</span>
          <span className="text-sm text-haze">
            {pos.index + 1} / {total} · {slide.section}
          </span>
        </div>
        <div className="flex items-center gap-6 font-mono tabular-nums">
          <div className="flex items-center gap-2">
            <span className="text-3xl font-semibold text-mist">{fmt(now - start)}</span>
            <button
              onClick={() => setStart(Date.now())}
              className="rounded-lg p-1.5 text-haze hover:bg-veil/12 hover:text-mist"
              title="Süreyi sıfırla"
            >
              <RotateCcw size={16} />
            </button>
          </div>
          <span className="text-lg text-haze">
            {new Date(now).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" })}
          </span>
        </div>
      </header>

      <div className="grid min-h-0 flex-1 grid-cols-[1.7fr_1fr] gap-4">
        <div className="flex min-h-0 flex-col gap-3">
          <div className="min-h-0 flex-1 overflow-hidden rounded-xl ring-1 ring-veil/20">
            <Stage>
              <SlideView slide={slide} step={pos.step} index={pos.index} total={total} />
            </Stage>
          </div>
          <div className="flex items-center justify-between">
            <p className="text-sm text-haze">
              Adım {pos.step + 1} / {maxStep + 1}
              {hasNextStep && <span className="ml-2 text-azure">· bu slaytta {maxStep - pos.step} adım daha var</span>}
            </p>
            <div className="flex gap-2">
              <button onClick={prev} className="glass flex items-center gap-1 rounded-xl px-4 py-2 text-sm">
                <ChevronLeft size={16} /> Geri
              </button>
              <button onClick={next} className="bg-brand flex items-center gap-1 rounded-xl px-5 py-2 text-sm font-medium">
                İleri <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>

        <div className="flex min-h-0 flex-col gap-4">
          <div>
            <p className="mb-2 font-mono text-[11px] uppercase tracking-[0.25em] text-haze">Sıradaki</p>
            <div className="aspect-video overflow-hidden rounded-xl opacity-80 ring-1 ring-veil/20">
              {hasNextStep ? (
                <Stage>
                  <SlideView slide={slide} step={pos.step + 1} index={pos.index} total={total} thumbnail />
                </Stage>
              ) : nextSlide ? (
                <Stage>
                  <SlideView slide={nextSlide} step={0} index={pos.index + 1} total={total} thumbnail />
                </Stage>
              ) : (
                <div className="flex h-full items-center justify-center text-haze">Sunum sonu</div>
              )}
            </div>
          </div>
          <div className="glass min-h-0 flex-1 overflow-y-auto rounded-xl p-5">
            <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.25em] text-azure">Notlar</p>
            <h3 className="mb-3 font-display text-xl font-semibold">{slide.title}</h3>
            <div className="whitespace-pre-line text-[17px] leading-relaxed text-mist/90">
              {notes[slide.id] ?? "Bu slayt için not yok."}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
