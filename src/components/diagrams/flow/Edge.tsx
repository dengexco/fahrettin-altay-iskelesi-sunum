"use client";

import { motion } from "framer-motion";
import { markerId } from "./Markers";
import { EDGE_STYLE, TONES } from "./tones";
import type { EdgeGeometry } from "./geometry";
import type { FlowEdge } from "./types";

const EASE = [0.65, 0, 0.35, 1] as const;

/** Tek bir bağlantı hattı (SVG): hale, çizgi, ok başı ve akan nokta. */
export function EdgePath({
  edge,
  geo,
  show,
  uid,
  index,
  animate,
}: {
  edge: FlowEdge;
  geo: EdgeGeometry;
  show: boolean;
  uid: string;
  index: number;
  /** Küçük resimlerde akış animasyonu kapalı */
  animate: boolean;
}) {
  const tone = edge.tone ?? "azure";
  const color = TONES[tone];
  const marker = `url(#${markerId(uid, tone)})`;
  return (
    <g>
      <motion.path
        d={geo.d}
        fill="none"
        stroke={color}
        strokeOpacity={EDGE_STYLE.haloOpacity}
        strokeWidth={EDGE_STYLE.haloWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ opacity: 0 }}
        animate={{ opacity: show ? 1 : 0 }}
        transition={{ duration: 0.5 }}
      />
      {edge.dashed ? (
        <motion.path
          d={geo.d}
          fill="none"
          stroke={color}
          strokeWidth={EDGE_STYLE.width}
          strokeDasharray={EDGE_STYLE.dash}
          strokeLinecap="round"
          markerEnd={edge.noArrow ? undefined : marker}
          markerStart={edge.both ? marker : undefined}
          initial={{ opacity: 0 }}
          animate={{ opacity: show ? 1 : 0 }}
          transition={{ duration: 0.5 }}
        />
      ) : (
        <motion.path
          d={geo.d}
          fill="none"
          stroke={color}
          strokeWidth={EDGE_STYLE.width}
          strokeLinecap="round"
          strokeLinejoin="round"
          markerEnd={show && !edge.noArrow ? marker : undefined}
          markerStart={show && edge.both ? marker : undefined}
          initial={{ pathLength: 0, opacity: 0 }}
          animate={show ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 }}
          transition={{ duration: EDGE_STYLE.drawDuration, ease: EASE }}
        />
      )}
      {show && animate && edge.flow !== false && !edge.dashed && (
        // Nokta, hareket başlayana kadar gizli kalır (aksi hâlde 0,0'da görünür)
        <circle r={EDGE_STYLE.dot} fill={color} opacity={0}>
          <set attributeName="opacity" to="1" begin={`${EDGE_STYLE.drawDuration + (index % 4) * 0.4}s`} />
          <animateMotion
            dur={`${EDGE_STYLE.flowDuration}s`}
            begin={`${EDGE_STYLE.drawDuration + (index % 4) * 0.4}s`}
            repeatCount="indefinite"
            path={geo.d}
          />
        </circle>
      )}
    </g>
  );
}

/** Hat etiketi (HTML): hattın üzerinde okunaklı kapsül. */
export function EdgeLabel({ edge, geo, show }: { edge: FlowEdge; geo: EdgeGeometry; show: boolean }) {
  if (!edge.label) return null;
  const tone = edge.tone ?? "azure";
  return (
    <motion.div
      className="absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full border bg-ink-900 px-3.5 py-1 font-mono text-[15px] leading-tight text-mist"
      style={{ left: geo.label[0], top: geo.label[1], borderColor: `${TONES[tone]}55` }}
      initial={{ opacity: 0 }}
      animate={{ opacity: show ? 1 : 0 }}
      transition={{ duration: 0.35, delay: show ? EDGE_STYLE.drawDuration * 0.6 : 0 }}
    >
      {edge.label}
    </motion.div>
  );
}
