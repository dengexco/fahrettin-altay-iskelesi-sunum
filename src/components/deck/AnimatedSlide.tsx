"use client";

import { AnimatePresence, motion } from "framer-motion";
import { SlideView } from "./SlideView";
import { Stage } from "./Stage";
import type { SlideDef } from "./types";

/** Slaytı geçiş animasyonuyla sahneye yerleştirir (perde ve hoca ekranı). */
export function AnimatedSlide({ slide, step, index, total, direction }: { slide: SlideDef; step: number; index: number; total: number; direction: 1 | -1 }) {
  return (
    <Stage>
      <AnimatePresence initial={false} custom={direction} mode="popLayout">
        <motion.div
          key={slide.id}
          custom={direction}
          className="absolute inset-0"
          variants={{
            enter: (d: number) => ({ opacity: 0, x: d * 80 }),
            center: { opacity: 1, x: 0 },
            exit: (d: number) => ({ opacity: 0, x: d * -80 }),
          }}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        >
          <SlideView slide={slide} step={step} index={index} total={total} />
        </motion.div>
      </AnimatePresence>
    </Stage>
  );
}
