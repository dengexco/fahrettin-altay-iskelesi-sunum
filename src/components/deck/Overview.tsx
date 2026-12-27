"use client";

import clsx from "clsx";
import { motion } from "framer-motion";
import { X } from "lucide-react";
import { SlideView } from "./SlideView";
import { Stage } from "./Stage";
import type { SlideDef } from "./types";

export function Overview({
  slides,
  current,
  onPick,
  onClose,
}: {
  slides: SlideDef[];
  current: number;
  onPick: (i: number) => void;
  onClose: () => void;
}) {
  return (
    <motion.div
      className="fixed inset-0 z-40 overflow-y-auto bg-ink-950"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
    >
      <div className="mx-auto max-w-[1600px] px-10 py-10">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.3em] text-azure">Genel bakış</p>
            <h2 className="font-display text-2xl font-semibold">{slides.length} slayt</h2>
          </div>
          <button
            onClick={onClose}
            className="glass flex h-10 w-10 items-center justify-center rounded-xl text-haze hover:text-mist"
            aria-label="Genel bakışı kapat"
          >
            <X size={18} />
          </button>
        </div>
        <div className="grid grid-cols-2 gap-6 md:grid-cols-3 xl:grid-cols-4">
          {slides.map((s, i) => (
            <button
              key={s.id}
              onClick={() => onPick(i)}
              className={clsx(
                "group text-left outline-none",
                "focus-visible:[&>div]:ring-2 focus-visible:[&>div]:ring-azure",
              )}
            >
              <div
                className={clsx(
                  "aspect-video overflow-hidden rounded-xl ring-1 transition",
                  i === current ? "ring-2 ring-azure" : "ring-veil/20 group-hover:ring-veil/45",
                )}
              >
                <Stage>
                  <SlideView slide={s} step={s.steps ?? 0} index={i} total={slides.length} thumbnail />
                </Stage>
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="font-mono text-xs text-azure">{String(i + 1).padStart(2, "0")}</span>
                <span className="truncate text-sm text-haze group-hover:text-mist">{s.title}</span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
