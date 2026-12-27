"use client";

import { motion } from "framer-motion";
import { TONES, toneText } from "./tones";
import type { FlowGroup } from "./types";

/** Düğümleri çevreleyen kesikli çerçeve (SVG). */
export function GroupFrame({ group, show }: { group: FlowGroup; show: boolean }) {
  const c = TONES[group.tone ?? "azure"];
  return (
    <motion.rect
      x={group.x}
      y={group.y}
      width={group.w}
      height={group.h}
      rx={26}
      fill={`${c}08`}
      stroke={`${c}59`}
      strokeDasharray="8 10"
      strokeWidth={1.5}
      initial={{ opacity: 0 }}
      animate={{ opacity: show ? 1 : 0 }}
      transition={{ duration: 0.5 }}
    />
  );
}

/** Çerçeve başlığı (HTML). */
export function GroupLabel({ group, show }: { group: FlowGroup; show: boolean }) {
  const c = TONES[group.tone ?? "azure"];
  return (
    <motion.div
      className="absolute font-mono text-[15px] uppercase tracking-[0.22em]"
      style={{ left: group.x + 26, top: group.y - 11, color: toneText(c) }}
      initial={{ opacity: 0 }}
      animate={{ opacity: show ? 1 : 0 }}
    >
      <span className="bg-ink-900 px-3">{group.label}</span>
    </motion.div>
  );
}
