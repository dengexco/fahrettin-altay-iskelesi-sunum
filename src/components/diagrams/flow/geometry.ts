import { EDGE_STYLE } from "./tones";
import type { FlowEdge, FlowNode, Point, Side } from "./types";

export const NORMAL: Record<Side, Point> = { l: [-1, 0], r: [1, 0], t: [0, -1], b: [0, 1] };
const horizontal = (s: Side) => s === "l" || s === "r";

/** Kenar üzerindeki bağlantı noktası (offset: kenar boyunca kaydırma). */
export function anchor(n: FlowNode, s: Side, offset = 0): Point {
  switch (s) {
    case "l":
      return [n.x, n.y + n.h / 2 + offset];
    case "r":
      return [n.x + n.w, n.y + n.h / 2 + offset];
    case "t":
      return [n.x + n.w / 2 + offset, n.y];
    case "b":
      return [n.x + n.w / 2 + offset, n.y + n.h];
  }
}

/** İki düğümün göreli konumuna göre en uygun kenarları seçer. */
export function autoSides(a: FlowNode, b: FlowNode): [Side, Side] {
  const dx = b.x + b.w / 2 - (a.x + a.w / 2);
  const dy = b.y + b.h / 2 - (a.y + a.h / 2);
  if (Math.abs(dx) >= Math.abs(dy)) return dx > 0 ? ["r", "l"] : ["l", "r"];
  return dy > 0 ? ["b", "t"] : ["t", "b"];
}

const push = (p: Point, s: Side, d: number): Point => [p[0] + NORMAL[s][0] * d, p[1] + NORMAL[s][1] * d];

/** Ortogonal kırık çizginin noktaları. */
function orthPoints(p0: Point, sa: Side, p3: Point, sb: Side, bend?: number): Point[] {
  if (horizontal(sa) && horizontal(sb)) {
    const mx = bend ?? (p0[0] + p3[0]) / 2;
    return [p0, [mx, p0[1]], [mx, p3[1]], p3];
  }
  if (!horizontal(sa) && !horizontal(sb)) {
    const my = bend ?? (p0[1] + p3[1]) / 2;
    return [p0, [p0[0], my], [p3[0], my], p3];
  }
  return horizontal(sa) ? [p0, [p3[0], p0[1]], p3] : [p0, [p0[0], p3[1]], p3];
}

/** Aynı doğrultudaki ve çakışan ara noktaları temizler. */
function simplify(pts: Point[]): Point[] {
  const out: Point[] = [];
  for (const p of pts) {
    const q = out[out.length - 1];
    if (q && Math.abs(q[0] - p[0]) < 0.5 && Math.abs(q[1] - p[1]) < 0.5) continue;
    out.push(p);
  }
  return out.filter((p, i) => {
    if (i === 0 || i === out.length - 1) return true;
    const a = out[i - 1];
    const c = out[i + 1];
    return !((Math.abs(a[0] - p[0]) < 0.5 && Math.abs(p[0] - c[0]) < 0.5) || (Math.abs(a[1] - p[1]) < 0.5 && Math.abs(p[1] - c[1]) < 0.5));
  });
}

/** Köşeleri yay ile yumuşatılmış kırık çizgi. */
function roundedPath(pts: Point[], r: number) {
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [px, py] = pts[i - 1];
    const [cx, cy] = pts[i];
    const [nx, ny] = pts[i + 1];
    const l1 = Math.hypot(cx - px, cy - py);
    const l2 = Math.hypot(nx - cx, ny - cy);
    const rr = Math.min(r, l1 / 2, l2 / 2);
    const a: Point = [cx - ((cx - px) / l1) * rr, cy - ((cy - py) / l1) * rr];
    const b: Point = [cx + ((nx - cx) / l2) * rr, cy + ((ny - cy) / l2) * rr];
    d += ` L${a[0]},${a[1]} Q${cx},${cy} ${b[0]},${b[1]}`;
  }
  const last = pts[pts.length - 1];
  return `${d} L${last[0]},${last[1]}`;
}

/** Kırık çizgi üzerinde, uzunluğun t oranındaki nokta. */
function pointAlong(pts: Point[], t: number): Point {
  const segs = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  let target = segs.reduce((a, b) => a + b, 0) * t;
  for (let i = 0; i < segs.length; i++) {
    if (target <= segs[i] || i === segs.length - 1) {
      const k = segs[i] ? target / segs[i] : 0;
      return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k];
    }
    target -= segs[i];
  }
  return pts[0];
}

function cubicAt(p0: Point, p1: Point, p2: Point, p3: Point, t: number): Point {
  const m = 1 - t;
  return [
    m ** 3 * p0[0] + 3 * m ** 2 * t * p1[0] + 3 * m * t ** 2 * p2[0] + t ** 3 * p3[0],
    m ** 3 * p0[1] + 3 * m ** 2 * t * p1[1] + 3 * m * t ** 2 * p2[1] + t ** 3 * p3[1],
  ];
}

export interface EdgeGeometry {
  /** SVG yol tanımı */
  d: string;
  /** Etiket konumu */
  label: Point;
}

/** Bir hattın tam geometrisi: kenar seçimi, boşluk, yol ve etiket konumu. */
export function edgeGeometry(a: FlowNode, b: FlowNode, e: FlowEdge): EdgeGeometry {
  const [sa0, sb0] = autoSides(a, b);
  const sa = e.fromSide ?? sa0;
  const sb = e.toSide ?? sb0;
  const gapStart = e.both ? EDGE_STYLE.gap : 1;
  const gapEnd = e.noArrow ? 1 : EDGE_STYLE.gap;
  const p0 = push(anchor(a, sa, e.fromOffset), sa, gapStart);
  const p3 = push(anchor(b, sb, e.toOffset), sb, gapEnd);
  const t = e.labelAt ?? 0.5;

  if (e.orth) {
    const pts = simplify(orthPoints(p0, sa, p3, sb, e.bend));
    return { d: roundedPath(pts, EDGE_STYLE.radius), label: pointAlong(pts, t) };
  }

  // Düz hizalı uçlar: düz çizgi
  if ((horizontal(sa) && Math.abs(p0[1] - p3[1]) < 1) || (!horizontal(sa) && Math.abs(p0[0] - p3[0]) < 1)) {
    return { d: `M${p0[0]},${p0[1]} L${p3[0]},${p3[1]}`, label: pointAlong([p0, p3], t) };
  }

  const dist = Math.hypot(p3[0] - p0[0], p3[1] - p0[1]);
  const k = Math.max(36, dist * 0.42);
  const p1 = push(p0, sa, k);
  const p2 = push(p3, sb, k);
  return {
    d: `M${p0[0]},${p0[1]} C${p1[0]},${p1[1]} ${p2[0]},${p2[1]} ${p3[0]},${p3[1]}`,
    label: cubicAt(p0, p1, p2, p3, t),
  };
}
