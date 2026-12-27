"use client";

import clsx from "clsx";
import { motion } from "framer-motion";
import { useId } from "react";
import { useDeckEnv } from "@/components/deck/env";
import { EdgeLabel, EdgePath } from "./Edge";
import { edgeGeometry } from "./geometry";
import { GroupFrame, GroupLabel } from "./Group";
import { ArrowMarkers } from "./Markers";
import { DiamondShape } from "./NodeCard";
import type { FlowEdge, FlowGroup, FlowNode } from "./types";

/**
 * Bildirimsel diyagram tuvali.
 * Katmanlar: SVG (çerçeve + hatlar) → HTML (çerçeve başlıkları, hat etiketleri, düğümler).
 * `step` ile düğümler ve hatlar `at` değerlerine göre sırayla açılır.
 */
export function FlowCanvas({
  width,
  height,
  nodes,
  edges,
  groups = [],
  step = 99,
  className,
}: {
  width: number;
  height: number;
  nodes: FlowNode[];
  edges: FlowEdge[];
  groups?: FlowGroup[];
  step?: number;
  className?: string;
}) {
  const { thumbnail } = useDeckEnv();
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const vis = (at?: number) => step >= (at ?? 0);

  const resolved = edges.flatMap((e, i) => {
    const a = byId.get(e.from);
    const b = byId.get(e.to);
    if (!a || !b) {
      if (process.env.NODE_ENV !== "production") console.warn(`FlowCanvas: bilinmeyen düğüm ${e.from} → ${e.to}`);
      return [];
    }
    // Hat, iki ucu da görünmeden açılmaz
    const show = vis(e.at) && vis(a.at) && vis(b.at);
    return [{ e, i, geo: edgeGeometry(a, b, e), show }];
  });

  return (
    <div className={clsx("relative", className)} style={{ width, height }}>
      <svg className="absolute inset-0 overflow-visible" width={width} height={height}>
        <ArrowMarkers uid={uid} />
        {groups.map((g) => (
          <GroupFrame key={g.id} group={g} show={vis(g.at)} />
        ))}
        {resolved.map(({ e, i, geo, show }) => (
          <EdgePath key={`${e.from}-${e.to}-${i}`} edge={e} geo={geo} show={show} uid={uid} index={i} animate={!thumbnail} />
        ))}
      </svg>

      {groups.map((g) => (
        <GroupLabel key={g.id} group={g} show={vis(g.at)} />
      ))}

      {nodes.map((n) => (
        <motion.div
          key={n.id}
          className="absolute"
          style={{ left: n.x, top: n.y, width: n.w, height: n.h }}
          initial={{ opacity: 0, scale: 0.96, y: 8 }}
          animate={vis(n.at) ? { opacity: 1, scale: 1, y: 0 } : { opacity: 0, scale: 0.96, y: 8 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        >
          {n.shape === "diamond" ? <DiamondShape w={n.w} h={n.h}>{n.content}</DiamondShape> : n.content}
        </motion.div>
      ))}

      {/* Etiketler düğümlerin üstünde kalır */}
      {resolved.map(({ e, i, geo, show }) => (
        <EdgeLabel key={`lbl-${i}`} edge={e} geo={geo} show={show} />
      ))}
    </div>
  );
}
