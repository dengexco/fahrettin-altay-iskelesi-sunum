"use client";

import clsx from "clsx";
import { motion } from "framer-motion";
import { useMemo } from "react";
import type { SlideDef } from "@/components/deck/types";
import { Reveal, SlideShell } from "@/components/ui/SlideShell";
import { num, ped, sec, SYS_TEXT, veh } from "@/data/project";
import { mm1, mm1k } from "@/lib/queue";
import { useShared } from "@/live/hooks";

const KENDALL = [
  { sym: "M", name: "Geliş süreci", desc: "Gelişler arası süre üstel (Poisson gelişler)" },
  { sym: "M", name: "Hizmet süresi", desc: "Hizmet süresi üstel" },
  { sym: "1", name: "Hizmet noktası", desc: "Tek turnike / tek araç kapısı" },
  { sym: "FIFO", name: "Kuyruk disiplini", desc: "İlk gelen ilk hizmet alır (GD)" },
  { sym: "∞ | K", name: "Kapasite", desc: "Model 1: sınırsız · Model 2: K = 10 yaya, K = 5 araç" },
  { sym: "∞", name: "Kaynak nüfus", desc: "Sınırsız kabul edildi" },
];

export const kendall: SlideDef = {
  id: "kuyruk-modeli",
  title: "Kendall–Lee gösterimi",
  section: "Kuyruk modeli",
  steps: 6,
  render: ({ step }) => (
    <SlideShell section="Kuyruk modeli" title="(M / M / 1) : (FIFO / K / ∞)" lead="Gözlenen yapı: tek hizmet noktası, ilk gelen ilk hizmet alır. İki model kuruldu: sınırsız ve sınırlı kapasite.">
      <div className="flex h-full flex-col gap-8">
        <div className="grid grid-cols-2 gap-6">
          {[
            { t: "Model 1", k: "(M/M/1) : (FIFO/∞/∞)", d: "Sınırsız kapasite" },
            { t: "Model 2", k: "(M/M/1) : (FIFO/K/∞)", d: "K = 10 yaya · K = 5 araç (bekleme alanından tahmin)" },
          ].map((m, i) => (
            <Reveal key={m.t} delay={i * 0.1}>
              <div className="card-active rounded-3xl px-9 py-7">
                <p className="font-mono text-[17px] uppercase tracking-[0.2em] text-azure">{m.t}</p>
                <p className="mt-2 font-display text-[46px] font-semibold tracking-tight">{m.k}</p>
                <p className="mt-1 text-[20px] text-haze">{m.d}</p>
              </div>
            </Reveal>
          ))}
        </div>
        <div className="grid flex-1 grid-cols-6 gap-4">
          {KENDALL.map((k, i) => (
            <motion.div
              key={k.name}
              animate={{ opacity: step === 0 || step >= i + 1 ? 1 : 0.3, y: step === i + 1 ? -6 : 0 }}
              className={clsx("flex flex-col rounded-3xl p-6", step === i + 1 ? "card-active" : "card")}
            >
              <p className="font-display text-[44px] font-semibold text-gradient">{k.sym}</p>
              <p className="mt-auto font-display text-[22px] font-semibold">{k.name}</p>
              <p className="mt-2 text-[17px] leading-snug text-haze">{k.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </SlideShell>
  ),
};

function Formula({ children }: { children: React.ReactNode }) {
  return <span className="rounded-lg bg-veil/[0.06] px-3 py-1.5 font-mono text-[19px]">{children}</span>;
}

export const model1: SlideDef = {
  id: "model-1",
  title: "Model 1 – M/M/1 : GD/∞/∞",
  section: "Analitik çözüm",
  render: () => (
    <SlideShell section="Analitik çözüm" title="Model 1 · M/M/1 : GD/∞/∞" lead="Sınırsız kapasiteli tek hizmet noktalı kuyruk, kararlı durum (ρ < 1).">
      <div className="flex h-full flex-col gap-6">
        <Reveal>
          <div className="flex flex-wrap gap-3">
            <Formula>ρ = λ/μ</Formula>
            <Formula>P₀ = 1 − ρ</Formula>
            <Formula>L = ρ/(1 − ρ)</Formula>
            <Formula>Lq = ρ²/(1 − ρ)</Formula>
            <Formula>W = 1/(μ − λ)</Formula>
            <Formula>Wq = λ / [μ(μ − λ)]</Formula>
          </div>
        </Reveal>
        <div className="grid flex-1 grid-cols-2 gap-6">
          {([
            [ped, "ped"],
            [veh, "veh"],
          ] as const).map(([s, k], i) => (
            <Reveal key={k} delay={0.1 + i * 0.1}>
              <div className="card grid h-full grid-cols-3 grid-rows-[auto_1fr_1fr] gap-4 rounded-3xl p-7">
                <p className="col-span-3 font-display text-[28px] font-semibold" style={{ color: SYS_TEXT[k] }}>{s.name}</p>
                {[
                  ["ρ", num(s.mm1.rho, 3)],
                  ["P₀", num(s.mm1.P0, 3)],
                  ["L", num(s.mm1.L)],
                  ["Lq", num(s.mm1.Lq)],
                  ["W", sec(s.mm1.W)],
                  ["Wq", sec(s.mm1.Wq)],
                ].map(([a, b]) => (
                  <div key={a} className={clsx("flex flex-col justify-between rounded-2xl p-5", a === "Wq" ? "card-active" : "bg-veil/[0.05]")}>
                    <span className="font-display text-[26px] font-semibold text-azure">{a}</span>
                    <span className="font-display text-[40px] font-semibold leading-none">{b}</span>
                  </div>
                ))}
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </SlideShell>
  ),
};

export const model2: SlideDef = {
  id: "model-2",
  title: "Model 2 – M/M/1 : GD/K/∞",
  section: "Analitik çözüm",
  render: () => (
    <SlideShell section="Analitik çözüm" title="Model 2 · M/M/1 : GD/K/∞" lead="Bekleme alanı sınırlı: sistemde en fazla K müşteri. K = 10 yaya, K = 5 araç.">
      <div className="flex h-full flex-col gap-6">
        <Reveal>
          <div className="flex flex-wrap gap-3">
            <Formula>P₀ = (1 − ρ) / (1 − ρ^(K+1))</Formula>
            <Formula>Pₙ = P₀·ρⁿ</Formula>
            <Formula>λ_eff = λ(1 − P_K)</Formula>
            <Formula>L = Σ n·Pₙ</Formula>
            <Formula>Lq = L − (1 − P₀)</Formula>
            <Formula>W = L/λ_eff</Formula>
            <Formula>Wq = Lq/λ_eff</Formula>
          </div>
        </Reveal>
        <div className="grid flex-1 grid-cols-2 gap-6">
          {([
            [ped, "ped"],
            [veh, "veh"],
          ] as const).map(([s, k], i) => (
            <Reveal key={k} delay={0.1 + i * 0.1}>
              <div className="card grid h-full grid-cols-4 grid-rows-[auto_1fr_1fr] gap-4 rounded-3xl p-7">
                <p className="col-span-4 font-display text-[28px] font-semibold" style={{ color: SYS_TEXT[k] }}>
                  {s.name} <span className="font-mono text-[20px] text-haze">K = {s.K}</span>
                </p>
                {[
                  ["P₀", num(s.mm1k.P0, 3)],
                  ["P_K", num(s.mm1k.PK, 3)],
                  ["λ_eff", `${num(s.mm1k.lam_eff * 60, 3)}/dk`],
                  ["L", num(s.mm1k.L)],
                  ["Lq", num(s.mm1k.Lq)],
                  ["W", sec(s.mm1k.W)],
                  ["Wq", sec(s.mm1k.Wq)],
                  ["Gözlenen Wq", sec(s.observed.wq)],
                ].map(([a, b]) => (
                  <div key={a} className={clsx("flex flex-col justify-between rounded-2xl p-4", a === "Wq" ? "card-active" : a === "Gözlenen Wq" ? "border border-amber-600/40 bg-amber-400/[0.12]" : "bg-veil/[0.05]")}>
                    <span className={clsx("font-display text-[21px] font-semibold", a === "Gözlenen Wq" ? "text-amber-800" : "text-azure")}>{a}</span>
                    <span className="font-display text-[32px] font-semibold leading-none">{b}</span>
                  </div>
                ))}
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </SlideShell>
  ),
};

function Slider({ label, value, min, max, step, onChange, fmt }: { label: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void; fmt: (v: number) => string }) {
  return (
    <label className="block">
      <div className="mb-3 flex items-baseline justify-between">
        <span className="text-[21px] text-haze">{label}</span>
        <span className="font-mono text-[28px] text-mist">{fmt(value)}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        onKeyDown={(e) => e.stopPropagation()}
        className="h-2 w-full cursor-pointer appearance-none rounded-full bg-veil/12 accent-azure"
      />
    </label>
  );
}

/** Gözlemden tahmin edilen başlangıç değerleri (dakikada) */
const observed = (sys: "ped" | "veh") => {
  const s = sys === "ped" ? ped : veh;
  return { sys, lam: Number((s.lambda * 60).toFixed(2)), mu: Number((s.mu * 60).toFixed(2)), K: s.K };
};

function WhatIf() {
  const [st, setSt] = useShared("hesaplayici", observed("ped"));
  const { sys, lam, mu, K } = st;
  const base = sys === "ped" ? ped : veh;
  const a = useMemo(() => mm1(lam, mu), [lam, mu]);
  const b = useMemo(() => mm1k(lam, mu, K), [lam, mu, K]);
  const rhoColor = a.rho < 0.7 ? "#0891b2" : a.rho < 0.9 ? "#b45309" : "#be123c";
  return (
    <div className="grid h-full grid-cols-[1fr_1.3fr] gap-7" onMouseDown={(e) => e.stopPropagation()}>
      <div className="card flex flex-col justify-center gap-9 rounded-3xl p-9">
        <div className="flex gap-2">
          {(["ped", "veh"] as const).map((k) => (
            <button key={k} onClick={() => setSt(observed(k))} className={clsx("flex-1 rounded-xl py-2.5 text-[19px] font-medium", sys === k ? "bg-brand" : "bg-veil/[0.06] text-haze")}>
              {k === "ped" ? "Yaya" : "Araç"}
            </button>
          ))}
        </div>
        <Slider label="Geliş hızı λ (/dk)" value={lam} min={0.2} max={5} step={0.01} onChange={(v) => setSt({ ...st, lam: v })} fmt={(v) => v.toFixed(2)} />
        <Slider label="Hizmet hızı μ (/dk)" value={mu} min={0.5} max={6} step={0.01} onChange={(v) => setSt({ ...st, mu: v })} fmt={(v) => v.toFixed(2)} />
        <Slider label="Kapasite K (Model 2)" value={K} min={1} max={30} step={1} onChange={(v) => setSt({ ...st, K: v })} fmt={(v) => String(v)} />
        <p className="text-[16px] text-haze">Başlangıç: gözlemden tahmin edilen {base.name.toLowerCase()} değerleri.</p>
      </div>
      <div className="grid grid-cols-2 grid-rows-[1.1fr_1fr] gap-5">
        <div className="card col-span-2 flex items-center gap-10 rounded-3xl p-8">
          <div className="relative h-[170px] w-[170px] shrink-0">
            <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
              <circle cx="50" cy="50" r="42" fill="none" stroke="rgba(27,59,122,0.12)" strokeWidth="9" />
              <motion.circle cx="50" cy="50" r="42" fill="none" stroke={rhoColor} strokeWidth="9" strokeLinecap="round" animate={{ pathLength: Math.min(a.rho, 1) }} transition={{ type: "spring", stiffness: 120, damping: 20 }} />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-display text-[38px] font-semibold">{a.rho.toFixed(3)}</span>
              <span className="font-mono text-[15px] text-haze">ρ</span>
            </div>
          </div>
          <div>
            <p className="font-display text-[32px] font-semibold">{a.stable ? "Kararlı (ρ < 1)" : "Kararsız (ρ ≥ 1)"}</p>
            <p className="mt-2 text-[20px] text-haze">
              {a.stable ? "Model 1 kararlı durum çözümü var." : "Model 1'de kuyruk sınırsız büyür; Model 2 yine de K ile sınırlı sonuç verir."}
            </p>
          </div>
        </div>
        {[
          { t: "Model 1 · Wq", v: a.stable ? `${(a.Wq * 60).toFixed(1)} s` : "∞", d: `Lq = ${num(a.Lq)}` },
          { t: "Model 2 · Wq", v: `${(b.Wq * 60).toFixed(1)} s`, d: `P_K = ${num(b.PK, 3)} · Lq = ${num(b.Lq)}` },
        ].map((c) => (
          <div key={c.t} className="card flex flex-col justify-between rounded-3xl p-7">
            <span className="font-display text-[24px] font-semibold text-azure">{c.t}</span>
            <span className="font-display text-[54px] font-semibold leading-none">{c.v}</span>
            <span className="font-mono text-[17px] text-haze">{c.d}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export const whatIf: SlideDef = {
  id: "hesaplayici",
  title: "Etkileşimli M/M/1 ve M/M/1/K hesaplayıcı",
  section: "Duyarlılık",
  render: () => (
    <SlideShell
      section="Duyarlılık"
      title={
        <>
          ρ → 1 iken <span className="text-gradient">bekleme patlar</span>
        </>
      }
      lead="Kaydırıcılarla parametreleri canlı değiştirin; formüller ekibin mm1() ve mm1k() fonksiyonlarıyla aynıdır."
    >
      <WhatIf />
    </SlideShell>
  ),
};
