"use client";

import { motion } from "framer-motion";
import { toneText } from "@/components/diagrams/flow/tones";
import { histogram } from "@/lib/queue";

const EASE = [0.22, 1, 0.36, 1] as const;
/** Çizgi veya çubuk üstüne gelen etiketler için kart renginde kontur */
const HALO = { paintOrder: "stroke", stroke: "#f7f9fd", strokeWidth: 5, strokeLinejoin: "round" } as const;

/** Histogram + üstel dağılım yoğunluk eğrisi. */
export function HistogramChart({
  data,
  rate,
  bins = 12,
  width = 760,
  height = 380,
  color = "#2563eb",
  unit = "dk",
  show = true,
}: {
  data: number[];
  rate: number;
  bins?: number;
  width?: number;
  height?: number;
  color?: string;
  unit?: string;
  show?: boolean;
}) {
  const pad = { l: 56, r: 16, t: 16, b: 48 };
  const max = Math.ceil(Math.max(...data));
  const h = histogram(data, bins, max);
  const bw = max / bins;
  // Göreli frekans yoğunluğu (alan = 1) – eğri ile aynı ölçekte
  const dens = h.map((b) => b.count / (data.length * bw));
  const yMax = Math.max(...dens, rate) * 1.1;
  const iw = width - pad.l - pad.r;
  const ih = height - pad.t - pad.b;
  const sx = (x: number) => pad.l + (x / max) * iw;
  const sy = (y: number) => pad.t + ih - (y / yMax) * ih;
  const curve = Array.from({ length: 80 }, (_, i) => {
    const x = (i / 79) * max;
    return `${i ? "L" : "M"}${sx(x)},${sy(rate * Math.exp(-rate * x))}`;
  }).join(" ");
  const ticks = Array.from({ length: 5 }, (_, i) => (max / 4) * i);

  return (
    <svg width={width} height={height} className="overflow-visible">
      {[0.25, 0.5, 0.75, 1].map((f) => (
        <line key={f} x1={pad.l} x2={width - pad.r} y1={sy(yMax * f)} y2={sy(yMax * f)} stroke="rgba(27,59,122,0.12)" />
      ))}
      {h.map((b, i) => (
        <motion.rect
          key={i}
          x={sx(b.x0) + 2}
          width={Math.max(0, sx(b.x1) - sx(b.x0) - 4)}
          rx={4}
          fill={color}
          fillOpacity={0.55}
          initial={{ y: sy(0), height: 0 }}
          animate={show ? { y: sy(dens[i]), height: sy(0) - sy(dens[i]) } : { y: sy(0), height: 0 }}
          transition={{ duration: 0.7, delay: i * 0.03, ease: EASE }}
        />
      ))}
      <motion.path
        d={curve}
        fill="none"
        stroke="#0d1f3f"
        strokeWidth={2.5}
        initial={{ pathLength: 0 }}
        animate={{ pathLength: show ? 1 : 0 }}
        transition={{ duration: 1.1, delay: 0.4, ease: EASE }}
      />
      <line x1={pad.l} x2={width - pad.r} y1={sy(0)} y2={sy(0)} stroke="rgba(27,59,122,0.4)" />
      {ticks.map((t) => (
        <text key={t} x={sx(t)} y={height - 16} textAnchor="middle" className="fill-haze font-mono text-[14px]">
          {max >= 20 ? Math.round(t) : t.toFixed(1)}
        </text>
      ))}
      <text x={width - pad.r} y={height - 16} textAnchor="end" className="fill-haze/85 font-mono text-[13px]" dy={-20}>
        {unit}
      </text>
      <text x={pad.l - 12} y={sy(yMax)} textAnchor="end" className="fill-haze/85 font-mono text-[13px]">
        f(x)
      </text>
    </svg>
  );
}

/** Gruplu çubuk grafik – senaryo karşılaştırması. */
export function GroupedBars({
  groups,
  series,
  width = 1100,
  height = 420,
  format = (v: number) => v.toFixed(2),
}: {
  groups: { label: string; values: number[] }[];
  series: { label: string; color: string }[];
  width?: number;
  height?: number;
  format?: (v: number) => string;
}) {
  const pad = { l: 24, r: 24, t: 40, b: 56 };
  const iw = width - pad.l - pad.r;
  const ih = height - pad.t - pad.b;
  const gw = iw / groups.length;
  const bw = Math.min(90, (gw * 0.7) / series.length);
  return (
    <svg width={width} height={height} className="overflow-visible">
      {groups.map((g, gi) => {
        const max = Math.max(...g.values.filter(Number.isFinite)) * 1.15 || 1;
        const gx = pad.l + gi * gw + (gw - bw * series.length) / 2;
        return (
          <g key={g.label}>
            {g.values.map((v, si) => {
              const hgt = Number.isFinite(v) ? (v / max) * ih : ih;
              const x = gx + si * bw;
              return (
                <g key={si}>
                  <motion.rect
                    x={x + 4}
                    width={bw - 8}
                    rx={8}
                    fill={series[si].color}
                    initial={{ y: pad.t + ih, height: 0 }}
                    animate={{ y: pad.t + ih - hgt, height: hgt }}
                    transition={{ duration: 0.8, delay: 0.15 * si + 0.1 * gi, ease: EASE }}
                  />
                  <motion.text
                    x={x + bw / 2}
                    y={pad.t + ih - hgt - 12}
                    textAnchor="middle"
                    className="fill-mist font-mono text-[17px]"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.6 + 0.15 * si + 0.1 * gi }}
                  >
                    {Number.isFinite(v) ? format(v) : "∞"}
                  </motion.text>
                </g>
              );
            })}
            <text x={pad.l + gi * gw + gw / 2} y={height - 14} textAnchor="middle" className="fill-haze font-display text-[22px]">
              {g.label}
            </text>
          </g>
        );
      })}
      <line x1={pad.l} x2={width - pad.r} y1={pad.t + ih} y2={pad.t + ih} stroke="rgba(27,59,122,0.4)" />
    </svg>
  );
}

/** Ters dönüşüm yöntemi: U ~ U(0,1) → X = F⁻¹(U), üstel CDF üzerinde. */
export function InverseTransformChart({
  rate,
  samples,
  step,
  width = 820,
  height = 520,
}: {
  rate: number;
  samples: number[];
  step: number;
  width?: number;
  height?: number;
}) {
  const pad = { l: 70, r: 30, t: 20, b: 60 };
  const xMax = 5 / rate;
  const iw = width - pad.l - pad.r;
  const ih = height - pad.t - pad.b;
  const sx = (x: number) => pad.l + (x / xMax) * iw;
  const sy = (y: number) => pad.t + ih - y * ih;
  const cdf = Array.from({ length: 120 }, (_, i) => {
    const x = (i / 119) * xMax;
    return `${i ? "L" : "M"}${sx(x)},${sy(1 - Math.exp(-rate * x))}`;
  }).join(" ");
  const colors = ["#0891b2", "#7a1fa2", "#b45309"];
  return (
    <svg width={width} height={height} className="overflow-visible">
      {[0, 0.25, 0.5, 0.75, 1].map((u) => (
        <g key={u}>
          <line x1={pad.l} x2={width - pad.r} y1={sy(u)} y2={sy(u)} stroke="rgba(27,59,122,0.12)" />
          <text x={pad.l - 14} y={sy(u) + 5} textAnchor="end" className="fill-haze font-mono text-[14px]">
            {u.toFixed(2)}
          </text>
        </g>
      ))}
      <line x1={pad.l} x2={pad.l} y1={pad.t} y2={sy(0)} stroke="rgba(27,59,122,0.4)" />
      <line x1={pad.l} x2={width - pad.r} y1={sy(0)} y2={sy(0)} stroke="rgba(27,59,122,0.4)" />
      <motion.path
        d={cdf}
        fill="none"
        stroke="#2563eb"
        strokeWidth={3.5}
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.2, ease: EASE }}
      />
      <text x={sx(xMax * 0.72)} y={sy(0.99) - 14} className="fill-azure font-mono text-[18px]">
        F(x) = 1 − e^(−x/m)
      </text>
      {samples.map((u, i) => {
        const x = -Math.log(1 - u) / rate;
        const show = step >= i + 1;
        const c = colors[i % colors.length];
        return (
          <motion.g
            key={i}
            initial={{ opacity: 0 }}
            animate={{ opacity: show ? 1 : 0 }}
            transition={{ duration: 0.4 }}
          >
            <circle cx={pad.l} cy={sy(u)} r={7} fill={c} />
            <motion.path
              d={`M${pad.l},${sy(u)} L${sx(x)},${sy(u)} L${sx(x)},${sy(0)}`}
              fill="none"
              stroke={c}
              strokeWidth={2.2}
              strokeDasharray="6 7"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: show ? 1 : 0 }}
              transition={{ duration: 0.9, ease: EASE }}
            />
            <circle cx={sx(x)} cy={sy(0)} r={7} fill={c} />
            <text x={pad.l + 14} y={sy(u) - 10} className="font-mono text-[15px]" fill={toneText(c)} style={HALO}>
              U = {u.toFixed(2)}
            </text>
            <text x={sx(x)} y={sy(0) + 30} textAnchor="middle" className="font-mono text-[15px]" fill={toneText(c)} style={HALO}>
              x = {x.toFixed(2)}
            </text>
          </motion.g>
        );
      })}
    </svg>
  );
}

/** Tekrar sayısına göre ortalama ve güven aralığının daralması. */
export function ReplicationChart({
  values,
  target,
  width = 900,
  height = 420,
}: {
  values: number[];
  target?: number;
  width?: number;
  height?: number;
}) {
  const pad = { l: 64, r: 24, t: 20, b: 52 };
  const n = values.length;
  const running = values.map((_, i) => {
    const xs = values.slice(0, i + 1);
    const m = xs.reduce((a, b) => a + b, 0) / xs.length;
    const s = xs.length > 1 ? Math.sqrt(xs.reduce((a, b) => a + (b - m) ** 2, 0) / (xs.length - 1)) : 0;
    const hw = xs.length > 1 ? (2.045 * s) / Math.sqrt(xs.length) : 0;
    return { m, hw };
  });
  const all = running.flatMap((r) => [r.m - r.hw, r.m + r.hw]).concat(target ?? []);
  const pool = n > 2 ? all.slice(2) : all;
  let lo = Math.min(...pool) * 0.9;
  let hi = Math.max(...pool) * 1.1;
  if (!(hi - lo > 1e-9)) {
    lo -= 1;
    hi += 1;
  }
  const iw = width - pad.l - pad.r;
  const ih = height - pad.t - pad.b;
  const sx = (i: number) => pad.l + (i / (n - 1)) * iw;
  const sy = (v: number) => pad.t + ih - ((v - lo) / (hi - lo)) * ih;
  const band =
    running.slice(1).map((r, i) => `${i ? "L" : "M"}${sx(i + 1)},${sy(r.m + r.hw)}`).join(" ") +
    " " +
    running
      .slice(1)
      .map((r, i) => [sx(i + 1), sy(r.m - r.hw)])
      .reverse()
      .map(([x, y]) => `L${x},${y}`)
      .join(" ") +
    " Z";
  const line = running.map((r, i) => `${i ? "L" : "M"}${sx(i)},${sy(r.m)}`).join(" ");
  return (
    <svg width={width} height={height} className="overflow-visible">
      <motion.path d={band} fill="rgba(37,99,235,0.14)" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6, duration: 0.8 }} />
      {target !== undefined && (
        <g>
          <line x1={pad.l} x2={width - pad.r} y1={sy(target)} y2={sy(target)} stroke="#7a1fa2" strokeDasharray="8 8" strokeWidth={2} />
          <text x={width - pad.r} y={sy(target) - 10} textAnchor="end" className="fill-lilac font-mono text-[15px]" style={HALO}>
            analitik Wq
          </text>
        </g>
      )}
      <motion.path d={line} fill="none" stroke="#0891b2" strokeWidth={3} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.4, ease: EASE }} />
      <line x1={pad.l} x2={width - pad.r} y1={pad.t + ih} y2={pad.t + ih} stroke="rgba(27,59,122,0.4)" />
      {[lo, (lo + hi) / 2, hi].map((v, k) => (
        <g key={`y${k}`}>
          <line x1={pad.l} x2={width - pad.r} y1={sy(v)} y2={sy(v)} stroke="rgba(27,59,122,0.12)" />
          <text x={pad.l - 10} y={sy(v) + 5} textAnchor="end" className="fill-haze font-mono text-[13px]">
            {v >= 100 ? Math.round(v) : v.toFixed(1)}
          </text>
        </g>
      ))}
      {[1, Math.round(n / 3), Math.round((2 * n) / 3), n].map((t) => (
        <text key={t} x={sx(t - 1)} y={height - 18} textAnchor="middle" className="fill-haze font-mono text-[14px]">
          {t}
        </text>
      ))}
      <text x={pad.l + iw / 2} y={height + 6} textAnchor="middle" className="fill-haze/85 font-mono text-[13px]">
        tekrar sayısı (n)
      </text>
    </svg>
  );
}

/** Ampirik dağılım (ECDF) ile üstel CDF karşılaştırması; K-S D değerinin konumu işaretlenir. */
export function EcdfChart({
  data,
  color,
  width = 560,
  height = 300,
}: {
  data: number[];
  color: string;
  width?: number;
  height?: number;
}) {
  const s = [...data].sort((a, b) => a - b);
  const n = s.length;
  const m = s.reduce((a, b) => a + b, 0) / n;
  const pad = { l: 44, r: 12, t: 12, b: 34 };
  const xMax = Math.ceil(s[n - 1] / 10) * 10;
  const iw = width - pad.l - pad.r;
  const ih = height - pad.t - pad.b;
  const sx = (x: number) => pad.l + (x / xMax) * iw;
  const sy = (y: number) => pad.t + ih - y * ih;
  // D noktası (ekibin ks_test() ile aynı tanım)
  let D = 0;
  let at = 0;
  s.forEach((v, i) => {
    const F = 1 - Math.exp(-v / m);
    const d = Math.max(Math.abs((i + 1) / n - F), Math.abs(F - i / n));
    if (d > D) {
      D = d;
      at = i;
    }
  });
  const ecdf = s.map((v, i) => `${i ? "L" : "M"}${sx(v)},${sy(i / n)} L${sx(v)},${sy((i + 1) / n)}`).join(" ");
  const cdf = Array.from({ length: 90 }, (_, i) => {
    const x = (i / 89) * xMax;
    return `${i ? "L" : "M"}${sx(x)},${sy(1 - Math.exp(-x / m))}`;
  }).join(" ");
  const dx = s[at];
  const F = 1 - Math.exp(-dx / m);
  const e1 = Math.abs((at + 1) / n - F) >= Math.abs(F - at / n) ? (at + 1) / n : at / n;
  return (
    <svg width={width} height={height} className="overflow-visible">
      {[0, 0.5, 1].map((y) => (
        <g key={y}>
          <line x1={pad.l} x2={width - pad.r} y1={sy(y)} y2={sy(y)} stroke="rgba(27,59,122,0.12)" />
          <text x={pad.l - 10} y={sy(y) + 5} textAnchor="end" className="fill-haze font-mono text-[13px]">
            {y}
          </text>
        </g>
      ))}
      <motion.path d={cdf} fill="none" stroke="#0d1f3f" strokeWidth={2} strokeDasharray="6 6" initial={{ opacity: 0 }} animate={{ opacity: 0.8 }} transition={{ duration: 0.6 }} />
      <motion.path d={ecdf} fill="none" stroke={color} strokeWidth={2.6} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.1, ease: EASE }} />
      <line x1={sx(dx)} x2={sx(dx)} y1={sy(F)} y2={sy(e1)} stroke="#b45309" strokeWidth={3} />
      <circle cx={sx(dx)} cy={sy(F)} r={4} fill="#b45309" />
      <circle cx={sx(dx)} cy={sy(e1)} r={4} fill="#b45309" />
      <text x={sx(dx) + 10} y={(sy(F) + sy(e1)) / 2 + 5} className="fill-amber-800 font-mono text-[15px]" style={HALO}>
        D
      </text>
      {[0, xMax / 2, xMax].map((t) => (
        <text key={t} x={sx(t)} y={height - 10} textAnchor="middle" className="fill-haze font-mono text-[13px]">
          {Math.round(t)} s
        </text>
      ))}
    </svg>
  );
}

/** Yatay kutu grafiği (min, Q1, medyan, Q3, maks + ortalama). */
export function BoxPlotRow({
  stats,
  max,
  color,
  width = 900,
  height = 70,
}: {
  stats: { min: number; q1: number; median: number; q3: number; max: number; mean: number };
  max: number;
  color: string;
  width?: number;
  height?: number;
}) {
  const sx = (x: number) => (x / max) * width;
  const cy = height / 2;
  return (
    <svg width={width} height={height} className="overflow-visible">
      <line x1={sx(stats.min)} x2={sx(stats.max)} y1={cy} y2={cy} stroke={color} strokeOpacity={0.6} strokeWidth={2} />
      <line x1={sx(stats.min)} x2={sx(stats.min)} y1={cy - 12} y2={cy + 12} stroke={color} strokeWidth={2} />
      <line x1={sx(stats.max)} x2={sx(stats.max)} y1={cy - 12} y2={cy + 12} stroke={color} strokeWidth={2} />
      <motion.rect
        y={cy - 22}
        height={44}
        rx={8}
        fill={color}
        fillOpacity={0.28}
        stroke={color}
        strokeWidth={2}
        initial={{ x: sx(stats.median), width: 0 }}
        animate={{ x: sx(stats.q1), width: Math.max(2, sx(stats.q3) - sx(stats.q1)) }}
        transition={{ duration: 0.8, ease: EASE }}
      />
      <line x1={sx(stats.median)} x2={sx(stats.median)} y1={cy - 22} y2={cy + 22} stroke="#0d1f3f" strokeWidth={3} />
      <path d={`M${sx(stats.mean)},${cy - 7} l7,7 l-7,7 l-7,-7 z`} fill="#b45309" />
    </svg>
  );
}

/** Yatay çubuklar + %95 güven aralığı bıyıkları (yöntem karşılaştırması). */
export function CiBars({
  rows,
  max,
  width = 760,
  unit = "s",
  reference,
}: {
  rows: { label: string; value: number; half?: number; color: string; note?: string }[];
  max: number;
  width?: number;
  unit?: string;
  reference?: { value: number; label: string };
}) {
  const labelW = 250;
  // Sağda değer etiketi (± dahil) için yer bırakılır
  const barW = width - labelW - 180;
  const rowH = 52;
  const sx = (v: number) => labelW + Math.min(v / max, 1) * barW;
  const h = rows.length * rowH;
  return (
    <svg width={width} height={h + 8} className="overflow-visible">
      {reference && (
        <g>
          <line x1={sx(reference.value)} x2={sx(reference.value)} y1={-6} y2={h} stroke="#b45309" strokeDasharray="5 6" strokeWidth={2} />
          <text x={sx(reference.value)} y={-14} textAnchor="middle" className="fill-amber-800 font-mono text-[13px]">
            {reference.label}
          </text>
        </g>
      )}
      {rows.map((r, i) => {
        const y = i * rowH + 10;
        const over = r.value > max;
        return (
          <g key={r.label}>
            <text x={0} y={y + 22} className="fill-mist text-[17px]">
              {r.label}
            </text>
            <motion.rect
              x={labelW}
              y={y + 4}
              height={28}
              rx={6}
              fill={r.color}
              initial={{ width: 0 }}
              animate={{ width: sx(r.value) - labelW }}
              transition={{ duration: 0.8, delay: i * 0.08, ease: EASE }}
            />
            {r.half !== undefined && r.half > 0 && !over && (
              <g stroke="#0d1f3f" strokeWidth={2}>
                <line x1={sx(r.value - r.half)} x2={sx(r.value + r.half)} y1={y + 18} y2={y + 18} />
                <line x1={sx(r.value - r.half)} x2={sx(r.value - r.half)} y1={y + 10} y2={y + 26} />
                <line x1={sx(r.value + r.half)} x2={sx(r.value + r.half)} y1={y + 10} y2={y + 26} />
              </g>
            )}
            <text x={Math.min(sx(r.value + (over ? 0 : (r.half ?? 0))), labelW + barW) + 14} y={y + 24} className="fill-mist font-mono text-[16px]" style={HALO}>
              {r.value.toLocaleString("tr-TR", { maximumFractionDigits: 2, minimumFractionDigits: 2 })}
              {r.half !== undefined ? ` ±${r.half.toLocaleString("tr-TR", { maximumFractionDigits: 1, minimumFractionDigits: 1 })}` : ""} {unit}
              {over ? " ›" : ""}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/** Ayrık (ampirik) ters dönüşüm: ⌊U·n⌋+1. sıradaki gözlem seçilir. */
export function EmpiricalInverseChart({
  values,
  us,
  step,
  width = 820,
  height = 470,
  color = "#7a1fa2",
}: {
  values: number[];
  us: number[];
  step: number;
  width?: number;
  height?: number;
  color?: string;
}) {
  const n = values.length;
  const pad = { l: 60, r: 20, t: 16, b: 50 };
  const iw = width - pad.l - pad.r;
  const ih = height - pad.t - pad.b;
  const yMax = Math.ceil(Math.max(...values) / 10) * 10;
  const bw = iw / n;
  const sx = (u: number) => pad.l + u * iw;
  const sy = (v: number) => pad.t + ih - (v / yMax) * ih;
  const colors = ["#0891b2", "#b45309", "#2563eb"];
  return (
    <svg width={width} height={height} className="overflow-visible">
      {[0, yMax / 2, yMax].map((v) => (
        <g key={v}>
          <line x1={pad.l} x2={width - pad.r} y1={sy(v)} y2={sy(v)} stroke="rgba(27,59,122,0.12)" />
          <text x={pad.l - 10} y={sy(v) + 5} textAnchor="end" className="fill-haze font-mono text-[13px]">
            {v} s
          </text>
        </g>
      ))}
      {values.map((v, i) => (
        <rect key={i} x={pad.l + i * bw + 0.5} y={sy(v)} width={Math.max(1, bw - 1)} height={sy(0) - sy(v)} fill={color} fillOpacity={0.35} />
      ))}
      {us.map((u, k) => {
        const idx = Math.floor(u * n);
        const show = step >= k + 1;
        const c = colors[k % colors.length];
        return (
          <motion.g key={k} initial={{ opacity: 0 }} animate={{ opacity: show ? 1 : 0 }}>
            <rect x={pad.l + idx * bw} y={sy(values[idx])} width={Math.max(2, bw)} height={sy(0) - sy(values[idx])} fill={c} />
            <line x1={sx(u)} x2={sx(u)} y1={sy(0) + 30} y2={sy(values[idx])} stroke={c} strokeDasharray="5 6" strokeWidth={2} />
            <text x={sx(u)} y={sy(0) + 46} textAnchor="middle" className="font-mono text-[14px]" fill={toneText(c)} style={HALO}>
              U={u.toFixed(3)}
            </text>
            <text x={pad.l + idx * bw + bw / 2} y={sy(values[idx]) - 10} textAnchor="middle" className="font-mono text-[14px]" fill={toneText(c)} style={HALO}>
              #{idx + 1} → {values[idx]} s
            </text>
          </motion.g>
        );
      })}
      <line x1={pad.l} x2={width - pad.r} y1={sy(0)} y2={sy(0)} stroke="rgba(27,59,122,0.4)" />
    </svg>
  );
}

/** Gözlem zaman çizelgesi: geliş anı (x) ve gözlenen kuyrukta bekleme (y). */
export function TimelineChart({
  records,
  color,
  width = 820,
  height = 300,
  label,
}: {
  records: { arrival: number | null; wq: number | null }[];
  color: string;
  width?: number;
  height?: number;
  label: string;
}) {
  const pad = { l: 56, r: 16, t: 26, b: 40 };
  const pts = records.filter((r) => r.arrival !== null) as { arrival: number; wq: number | null }[];
  const xMax = Math.ceil(Math.max(...pts.map((p) => p.arrival)) / 60) * 60;
  const yMax = Math.max(30, Math.ceil(Math.max(...pts.map((p) => p.wq ?? 0)) / 30) * 30);
  const iw = width - pad.l - pad.r;
  const ih = height - pad.t - pad.b;
  const sx = (x: number) => pad.l + (x / xMax) * iw;
  const sy = (y: number) => pad.t + ih - (y / yMax) * ih;
  return (
    <svg width={width} height={height} className="overflow-visible">
      <text x={pad.l} y={12} className="fill-haze text-[15px]">
        {label}
      </text>
      {[0, yMax / 2, yMax].map((v) => (
        <g key={v}>
          <line x1={pad.l} x2={width - pad.r} y1={sy(v)} y2={sy(v)} stroke="rgba(27,59,122,0.12)" />
          <text x={pad.l - 10} y={sy(v) + 5} textAnchor="end" className="fill-haze font-mono text-[13px]">
            {Math.round(v)}
          </text>
        </g>
      ))}
      {pts.map((p, i) => (
        <line key={`t${i}`} x1={sx(p.arrival)} x2={sx(p.arrival)} y1={sy(0)} y2={sy(0) + 8} stroke={color} strokeOpacity={0.7} />
      ))}
      {pts.map((p, i) =>
        p.wq === null ? null : (
          <motion.line
            key={i}
            x1={sx(p.arrival)}
            x2={sx(p.arrival)}
            y1={sy(0)}
            stroke={color}
            strokeWidth={5}
            strokeLinecap="round"
            initial={{ y2: sy(0) }}
            animate={{ y2: sy(Math.min(p.wq, yMax)) }}
            transition={{ duration: 0.6, delay: i * 0.012, ease: EASE }}
          />
        ),
      )}
      {Array.from({ length: xMax / 60 + 1 }, (_, m) => m)
        .filter((m) => m % 5 === 0)
        .map((m) => (
          <text key={m} x={sx(m * 60)} y={height - 8} textAnchor="middle" className="fill-haze font-mono text-[13px]">
            {m}. dk
          </text>
        ))}
    </svg>
  );
}
