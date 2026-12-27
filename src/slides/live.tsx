"use client";

import clsx from "clsx";
import { motion } from "framer-motion";
import { Check, Play, RotateCcw } from "lucide-react";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import type { SlideDef } from "@/components/deck/types";
import { ReplicationChart } from "@/components/diagrams/charts";
import { SlideShell } from "@/components/ui/SlideShell";
import { num, ped, SYS_TEXT, veh, type SystemData } from "@/data/project";
import { handSimulation, runCustom, runLikePython, type CustomConfig, type FullRun } from "@/lib/sim";
import { mm1 } from "@/lib/queue";
import { useShared } from "@/live/hooks";

type Key = "ped" | "veh";
const SYS: Record<Key, SystemData> = { ped, veh };

/** Tıklandıktan sonra odağı bırakan düğme: boşluk / ok tuşları slayt geçişine gider, düğmeyi tekrar tetiklemez. */
function Btn({ active, onClick, children, className, disabled }: { active?: boolean; onClick: () => void; children: ReactNode; className?: string; disabled?: boolean }) {
  return (
    <button
      disabled={disabled}
      onClick={(e) => {
        e.currentTarget.blur();
        onClick();
      }}
      className={clsx(
        "flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-[18px] font-medium transition-colors disabled:opacity-50",
        active ? "bg-brand text-white" : "bg-veil/[0.07] text-haze hover:bg-veil/[0.12]",
        className,
      )}
    >
      {children}
    </button>
  );
}

function SysToggle({ value, onChange }: { value: Key; onChange: (k: Key) => void }) {
  return (
    <div className="flex gap-2">
      {(["ped", "veh"] as const).map((k) => (
        <Btn key={k} active={value === k} onClick={() => onChange(k)} className="flex-1">
          {k === "ped" ? "Yaya" : "Araç"}
        </Btn>
      ))}
    </div>
  );
}

/* ───────────────────────── 1) Tekrarlanabilirlik: tarayıcı = Python ───────────────────────── */

function Reproduce() {
  // Ekranlar arasında yalnızca "çalıştır" isteği paylaşılır; hesap her ekranda ayrı yapılır, tohum aynı olduğu için sonuç aynıdır
  const [st, setSt] = useShared<{ sys: Key; asked: Partial<Record<Key, number>> }>("tekrar", { sys: "ped", asked: {} });
  const [runs, setRuns] = useState<Partial<Record<Key, { id: number; result: FullRun }>>>({});
  const sys = st.sys;
  const s = SYS[sys];
  const run = runs[sys]?.result;
  const asked = st.asked[sys];
  const busy = asked !== undefined && runs[sys]?.id !== asked;

  const setSys = (k: Key) => setSt({ ...st, sys: k });
  const start = () => setSt({ ...st, asked: { ...st.asked, [sys]: Date.now() } });

  useEffect(() => {
    if (!busy || asked === undefined) return;
    // Arayüz "çalışıyor" durumunu çizebilsin diye bir kare beklenir
    const t = setTimeout(() => {
      const result = runLikePython(s.inter_arrival, s.service, s.n_arrivals);
      setRuns((o) => ({ ...o, [sys]: { id: asked, result } }));
    }, 30);
    return () => clearTimeout(t);
  }, [busy, asked, sys, s]);

  const rows: { label: string; py: [number, number]; js?: [number, number] }[] = [
    { label: "3a · üstel, uzun", py: [s.sim["3a"].wq, s.sim["3a"].half], js: run && [run["3a"].wq, run["3a"].half] },
    { label: "3b · veri, uzun", py: [s.sim["3b"].wq, s.sim["3b"].half], js: run && [run["3b"].wq, run["3b"].half] },
    { label: "3c · veri, kısa", py: [s.sim["3c"].wq, s.sim["3c"].half], js: run && [run["3c"].wq, run["3c"].half] },
    ...s.scenarios.map((sc, i) => ({
      label: `S${i} · uzun dönem`,
      py: [sc.wq_long[0], sc.wq_long[1]] as [number, number],
      js: run && ([run.scenarios[i].long.wq, run.scenarios[i].long.half] as [number, number]),
    })),
  ];
  const same = (a: number, b: number) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b));
  const allSame = run && rows.every((r) => r.js && same(r.js[0], r.py[0]) && same(r.js[1], r.py[1]));

  return (
    <div className="grid h-full grid-cols-[420px_1fr] gap-6" onKeyDown={(e) => e.stopPropagation()}>
      <div className="card flex flex-col gap-6 rounded-3xl p-8">
        <SysToggle value={sys} onChange={setSys} />
        <div className="space-y-3 text-[18px] leading-snug text-haze">
          <p>Ekibin programı tarayıcıda, aynı sırayla çalışır:</p>
          <ol className="list-decimal space-y-1 pl-6">
            <li>reset_random() → Z₀ = 12345</li>
            <li>3a → 3b → 3c (30 × 10 000 / {s.n_arrivals})</li>
            <li>her senaryo: reset → uzun → kısa</li>
          </ol>
        </div>
        <Btn onClick={start} disabled={busy} active className="mt-auto py-4 text-[21px]">
          {busy ? "Çalışıyor…" : run ? <><RotateCcw size={20} /> Yeniden çalıştır</> : <><Play size={20} /> Çalıştır</>}
        </Btn>
        <div className="grid grid-cols-2 gap-3 font-mono text-[17px]">
          <div className="rounded-xl bg-veil/[0.05] px-4 py-3">
            <p className="text-[14px] text-haze">Süre</p>
            {run ? `${Math.round(run.ms)} ms` : "—"}
          </div>
          <div className="rounded-xl bg-veil/[0.05] px-4 py-3">
            <p className="text-[14px] text-haze">Üretilen U</p>
            {run ? run.uCount.toLocaleString("tr-TR") : "—"}
          </div>
        </div>
      </div>

      <div className="card flex flex-col overflow-hidden rounded-3xl">
        <table className="data-table w-full text-left">
          <thead>
            <tr className="text-[15px]">
              <th className="px-7 py-4">Deney</th>
              <th className="px-5 py-4 text-right">Python (Ek C)</th>
              <th className="px-5 py-4 text-right">Tarayıcı (şimdi)</th>
              <th className="px-7 py-4 text-center">Aynı mı?</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const ok = r.js && same(r.js[0], r.py[0]) && same(r.js[1], r.py[1]);
              return (
                <tr key={r.label} className="text-[20px]">
                  <td className="px-7 py-[13px]">{r.label}</td>
                  <td className="px-5 py-[13px] text-right font-mono">
                    {num(r.py[0])} <span className="text-[15px] text-haze">±{num(r.py[1], 1)}</span>
                  </td>
                  <td className="px-5 py-[13px] text-right font-mono" style={{ color: r.js ? SYS_TEXT[sys] : undefined }}>
                    {r.js ? (
                      <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                        {num(r.js[0])} <span className="text-[15px] text-haze">±{num(r.js[1], 1)}</span>
                      </motion.span>
                    ) : (
                      <span className="text-haze/85">—</span>
                    )}
                  </td>
                  <td className="px-7 py-[13px] text-center">{r.js ? ok ? <Check className="inline text-emerald-800" size={24} /> : <span className="text-rose-700">farklı</span> : ""}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <p className={clsx("mt-auto px-7 py-5 text-[19px]", allSame ? "text-emerald-800" : "text-haze")}>
          {allSame
            ? "Tüm değerler raporun Ek C'si ile birebir aynı: aynı tohum, aynı rassal sayılar, aynı sonuç."
            : "Python sonuçları raporun Ek C'sinden; tarayıcı sütunu düğmeye basınca hesaplanır."}
        </p>
      </div>
    </div>
  );
}

export const reproduce: SlideDef = {
  id: "tekrarlanabilirlik",
  title: "Canlı: tarayıcı = Python",
  section: "Canlı gösterim",
  render: () => (
    <SlideShell
      section="Canlı gösterim"
      title={
        <>
          Aynı tohum, aynı kod: <span className="text-gradient">aynı sonuç</span>
        </>
      }
      lead="Programımız şimdi tarayıcıda yeniden çalıştırılıyor ve raporun Ek C'sindeki Python çıktısıyla karşılaştırılıyor."
    >
      <Reproduce />
    </SlideShell>
  ),
};

/* ───────────────────────── 2) Serbest deney ───────────────────────── */

function Range({ label, value, min, max, step, onChange, fmt }: { label: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void; fmt: (v: number) => string }) {
  return (
    <label className="block">
      <div className="mb-2 flex items-baseline justify-between">
        <span className="text-[18px] text-haze">{label}</span>
        <span className="font-mono text-[22px]">{fmt(value)}</span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="h-2 w-full cursor-pointer appearance-none rounded-full bg-veil/12 accent-azure" />
    </label>
  );
}

const CUSTOMER_OPTIONS = [25, 58, 100, 1000, 10000];
const EXPERIMENT_START = {
  sys: "ped" as Key,
  cfg: { input: "data", demand: 1, speed: 1, servers: 1, customers: 10000, reps: 30, seed: 12345 } satisfies CustomConfig as CustomConfig,
  asked: null,
};

function Experiment() {
  const [st, setSt] = useShared<{ sys: Key; cfg: CustomConfig; asked: { id: number; cfg: CustomConfig } | null }>("deney", EXPERIMENT_START);
  const { sys, cfg, asked } = st;
  const [done, setDone] = useState<{ id: number; result: ReturnType<typeof runCustom> } | null>(null);
  const s = SYS[sys];
  const res = asked && done ? done.result : null;
  const set = (p: Partial<CustomConfig>) => setSt({ ...st, cfg: { ...cfg, ...p } });
  const run = () => setSt({ ...st, asked: { id: Date.now(), cfg } });

  useEffect(() => {
    if (!asked || done?.id === asked.id) return;
    const t = setTimeout(() => setDone({ id: asked.id, result: runCustom(s.inter_arrival, s.service, asked.cfg) }), 0);
    return () => clearTimeout(t);
  }, [asked, done, s]);
  const analytic = useMemo(() => {
    if (cfg.servers !== 1) return null;
    const r = mm1(s.lambda * cfg.demand, s.mu / cfg.speed);
    return r.stable ? r.Wq : null;
  }, [s, cfg.demand, cfg.speed, cfg.servers]);
  const rho = ((s.describe.service.mean / s.describe.inter_arrival.mean) * cfg.demand * cfg.speed) / cfg.servers;

  return (
    <div className="grid h-full grid-cols-[520px_1fr] gap-6" onKeyDown={(e) => e.stopPropagation()}>
      <div className="card flex flex-col gap-3.5 rounded-3xl px-7 py-6">
        <SysToggle value={sys} onChange={(k) => setSt({ ...st, sys: k, asked: null })} />
        <div className="flex gap-2">
          <Btn active={cfg.input === "data"} onClick={() => set({ input: "data" })} className="flex-1">Gözlenen veri</Btn>
          <Btn active={cfg.input === "exp"} onClick={() => set({ input: "exp" })} className="flex-1">Üstel</Btn>
        </div>
        <Range label="Talep çarpanı" value={cfg.demand} min={0.5} max={1.5} step={0.05} onChange={(v) => set({ demand: v })} fmt={(v) => `× ${v.toFixed(2)}`} />
        <Range label="Hizmet süresi çarpanı" value={cfg.speed} min={0.5} max={1.5} step={0.05} onChange={(v) => set({ speed: v })} fmt={(v) => `× ${v.toFixed(2)}`} />
        <div>
          <p className="mb-2 text-[18px] text-haze">Hizmet noktası</p>
          <div className="flex gap-2">
            {[1, 2, 3].map((n) => (
              <Btn key={n} active={cfg.servers === n} onClick={() => set({ servers: n })} className="flex-1">{n}</Btn>
            ))}
          </div>
        </div>
        <div>
          <p className="mb-2 text-[18px] text-haze">Müşteri / tekrar</p>
          <div className="flex gap-2">
            {CUSTOMER_OPTIONS.map((n) => (
              <Btn key={n} active={cfg.customers === n} onClick={() => set({ customers: n })} className="flex-1 px-2 text-[16px]">{n.toLocaleString("tr-TR")}</Btn>
            ))}
          </div>
        </div>
        <Range label="Tekrar sayısı" value={cfg.reps} min={5} max={100} step={5} onChange={(v) => set({ reps: v })} fmt={(v) => String(v)} />
        <Btn active onClick={run} className="mt-auto py-3 text-[20px]"><Play size={20} /> Benzetimi çalıştır</Btn>
      </div>

      <div className="grid grid-rows-[auto_1fr] gap-5">
        <div className="grid grid-cols-4 gap-4">
          {[
            { k: "ρ", v: num(rho, 3), warn: rho >= 1 },
            { k: "Wq (benzetim)", v: res ? `${num(res.wq, 1)} s` : "—" },
            { k: "%95 GA ±", v: res ? `${num(res.half, 1)} s` : "—" },
            { k: "M/M/1 Wq (formül)", v: analytic !== null ? `${num(analytic, 1)} s` : cfg.servers > 1 ? "çok nokta" : "∞" },
          ].map((c) => (
            <div key={c.k} className={clsx("rounded-2xl p-5", c.warn ? "border border-rose-500/45 bg-rose-400/10" : "card")}>
              <p className="text-[16px] text-haze">{c.k}</p>
              <p className="font-display text-[34px] font-semibold leading-tight">{c.v}</p>
            </div>
          ))}
        </div>
        <div className="card flex flex-col rounded-3xl p-7">
          {res ? (
            <>
              <p className="mb-3 text-[18px] text-haze">
                {cfg.reps} tekrarın kümülatif ortalaması ve %95 güven bandı · {res.uCount.toLocaleString("tr-TR")} rassal sayı · {Math.round(res.ms)} ms
                {rho >= 1 && <span className="text-rose-700"> · ρ ≥ 1: kuyruk sürekli büyür, sonuç müşteri sayısıyla artar</span>}
              </p>
              <ReplicationChart values={res.waits} target={analytic ?? undefined} width={1080} height={440} />
            </>
          ) : (
            <div className="flex h-full items-center justify-center text-[22px] text-haze">Parametreleri seçip “Benzetimi çalıştır”a basın.</div>
          )}
        </div>
      </div>
    </div>
  );
}

export const experiment: SlideDef = {
  id: "canli-deney",
  title: "Canlı: serbest deney",
  section: "Canlı gösterim",
  render: () => (
    <SlideShell section="Canlı gösterim" title={<>Kendi senaryonuzu <span className="text-gradient">şimdi deneyin</span></>} lead="Aynı program, istenen parametrelerle. Kesikli çizgi: aynı parametrelerle M/M/1 formülünün sonucu (tek hizmet noktası).">
      <Experiment />
    </SlideShell>
  ),
};

/* ───────────────────────── 3) Elle benzetim tablosu ───────────────────────── */

const HAND_N = 10;

function HandSim({ step }: { step: number }) {
  const [input, setInput] = useShared<"data" | "exp">("elle", "data");
  const rows = useMemo(() => handSimulation(ped.inter_arrival, ped.service, HAND_N, input), [input]);
  const shown = rows.slice(0, step);
  const tMax = Math.ceil(Math.max(...rows.map((r) => r.finish)) / 50) * 50;
  const gw = 590;
  const rh = 23;
  const sx = (t: number) => (t / tMax) * gw;
  const f = (x: number) => num(x, 2);

  return (
    <div className="grid h-full grid-cols-[1fr_700px] grid-rows-[minmax(0,1fr)] gap-6" onKeyDown={(e) => e.stopPropagation()}>
      <div className="card flex flex-col overflow-hidden rounded-3xl">
        <table className="data-table w-full text-left font-mono">
          <thead>
            <tr className="text-[14px]">
              <th className="px-4 py-3.5">i</th>
              <th className="px-3 py-3.5 text-right">U₁</th>
              <th className="px-3 py-3.5 text-right">gelişler arası</th>
              <th className="px-3 py-3.5 text-right">geliş</th>
              <th className="px-3 py-3.5 text-right">U₂</th>
              <th className="px-3 py-3.5 text-right">hizmet</th>
              <th className="px-3 py-3.5 text-right">başla</th>
              <th className="px-3 py-3.5 text-right text-amber-800">bekleme</th>
              <th className="px-4 py-3.5 text-right">bitiş</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((r, j) => (
              <motion.tr key={`${input}${r.i}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className={clsx("text-[17px]", j === step - 1 && "bg-azure/[0.08]")}>
                <td className="px-4 py-2 text-azure">{r.i}</td>
                <td className="px-3 py-2 text-right">{num(r.u1, 4)}</td>
                <td className="px-3 py-2 text-right text-sky">
                  {f(r.ia)}
                  {r.iaIdx !== null && <span className="text-[13px] text-haze"> #{r.iaIdx + 1}</span>}
                </td>
                <td className="px-3 py-2 text-right">{f(r.arrival)}</td>
                <td className="px-3 py-2 text-right">{num(r.u2, 4)}</td>
                <td className="px-3 py-2 text-right text-lilac">
                  {f(r.service)}
                  {r.svIdx !== null && <span className="text-[13px] text-haze"> #{r.svIdx + 1}</span>}
                </td>
                <td className="px-3 py-2 text-right">{f(r.start)}</td>
                <td className={clsx("px-3 py-2 text-right", r.wait > 0 ? "text-amber-800" : "text-haze")}>{f(r.wait)}</td>
                <td className="px-4 py-2 text-right">{f(r.finish)}</td>
              </motion.tr>
            ))}
          </tbody>
        </table>
        <div className="mt-auto flex items-center justify-between border-t border-veil/15 px-6 py-4 text-[18px]">
          <span className="text-haze">
            {step === 0 ? "Her tıklamada bir müşteri işlenir." : `Ortalama bekleme (ilk ${shown.length}): `}
            {step > 0 && <span className="font-mono text-amber-800">{num(shown.reduce((a, r) => a + r.wait, 0) / shown.length, 2)} s</span>}
          </span>
          <div className="flex gap-2">
            <Btn active={input === "data"} onClick={() => setInput("data")} className="text-[16px]">⌊U·n⌋ veri</Btn>
            <Btn active={input === "exp"} onClick={() => setInput("exp")} className="text-[16px]">−m·ln(1−U)</Btn>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-5">
        <div className="card rounded-3xl p-6">
          <p className="mb-3 font-mono text-[14px] uppercase tracking-[0.22em] text-azure">Son satırın hesabı</p>
          {step > 0 ? (
            (() => {
              const r = rows[step - 1];
              return (
                <div className="space-y-1.5 font-mono text-[18px] leading-normal">
                  <p>
                    <span className="text-sky">gelişler arası</span> ={" "}
                    {input === "data" ? `veri[⌊${num(r.u1, 4)}·${ped.inter_arrival.length}⌋] = #${r.iaIdx! + 1}` : `−${num(ped.describe.inter_arrival.mean)}·ln(1−${num(r.u1, 4)})`} = {f(r.ia)}
                  </p>
                  <p>geliş = {f(r.arrival - r.ia)} + {f(r.ia)} = {f(r.arrival)}</p>
                  <p>
                    <span className="text-lilac">hizmet</span> ={" "}
                    {input === "data" ? `veri[⌊${num(r.u2, 4)}·${ped.service.length}⌋] = #${r.svIdx! + 1}` : `−${num(ped.describe.service.mean)}·ln(1−${num(r.u2, 4)})`} = {f(r.service)}
                  </p>
                  <p>başla = max({f(r.arrival)}, {f(r.freeBefore)}) = {f(r.start)}</p>
                  <p><span className="text-amber-800">bekleme</span> = {f(r.start)} − {f(r.arrival)} = {f(r.wait)}</p>
                  <p>bitiş = {f(r.start)} + {f(r.service)} = {f(r.finish)}</p>
                </div>
              );
            })()
          ) : (
            <p className="text-[19px] text-haze">Tohum 12345 · ilk U değerleri LCG slaytındakilerle aynı (0,0966 · 0,8340 · …).</p>
          )}
        </div>
        <div className="card flex flex-1 flex-col rounded-3xl p-6">
          <p className="mb-3 text-[16px] text-haze">Zaman çizelgesi: <span className="text-amber-800">bekleme</span> · <span className="text-lilac">hizmet</span></p>
          <svg width={gw + 40} height={HAND_N * rh + 26} className="overflow-visible">
            {rows.map((r, j) => {
              const y = j * rh;
              const on = j < step;
              return (
                <g key={`${input}${r.i}`} opacity={on ? 1 : 0.12}>
                  <text x={0} y={y + 16} className="fill-haze font-mono text-[13px]">{r.i}</text>
                  <circle cx={30 + sx(r.arrival)} cy={y + 11} r={3.5} fill="#0891b2" />
                  {r.wait > 0 && <rect x={30 + sx(r.arrival)} y={y + 4} width={Math.max(1, sx(r.wait))} height={14} rx={3} fill="#b45309" fillOpacity={0.75} />}
                  <rect x={30 + sx(r.start)} y={y + 4} width={Math.max(1, sx(r.service))} height={14} rx={3} fill="#7a1fa2" />
                </g>
              );
            })}
            {[0, tMax / 2, tMax].map((t) => (
              <text key={t} x={30 + sx(t)} y={HAND_N * rh + 20} textAnchor="middle" className="fill-haze font-mono text-[13px]">{Math.round(t)} s</text>
            ))}
          </svg>
        </div>
      </div>
    </div>
  );
}

export const handSim: SlideDef = {
  id: "elle-benzetim",
  title: "Elle benzetim tablosu",
  section: "Benzetim",
  steps: HAND_N,
  render: ({ step }) => (
    <SlideShell section="Benzetim" title={<>Bir tekrarı <span className="text-gradient">elle izleyelim</span></>} lead="simulate_once(): yaya verisi, tek hizmet noktası, tohum 12345. Her tıklamada bir müşteri.">
      <HandSim step={step} />
    </SlideShell>
  ),
};
