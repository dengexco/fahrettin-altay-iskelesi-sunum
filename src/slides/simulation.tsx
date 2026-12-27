"use client";

import { BarChart3, Clock, Flag, Play, Repeat, Server, Shuffle, Timer, UserCheck } from "lucide-react";
import type { SlideDef } from "@/components/deck/types";
import { EmpiricalInverseChart, InverseTransformChart, ReplicationChart } from "@/components/diagrams/charts";
import { FlowCanvas, NodeCard } from "@/components/diagrams/FlowCanvas";
import { Reveal, SlideShell } from "@/components/ui/SlideShell";
import { num, ped, results, sec, settings, veh } from "@/data/project";
import extra from "@/data/extra.json";

const LCG = results.lcg;
const U = LCG.map((r) => r.u);

export const lcg: SlideDef = {
  id: "lcg",
  title: "Rassal sayı üretimi (LCG)",
  section: "Benzetim",
  render: () => (
    <SlideShell
      section="Benzetim"
      title={
        <>
          U(0,1): <span className="text-gradient">doğrusal eşlik üreteci</span>
        </>
      }
      lead="Şartname gereği önce [0,1] aralığında düzgün dağılımlı rassal sayılar üretilir."
    >
      <div className="grid h-full grid-cols-[1.1fr_1fr] gap-7">
        <Reveal>
          <div className="card flex h-full flex-col justify-center gap-8 rounded-3xl p-10">
            <p className="font-mono text-[34px] leading-relaxed">
              Z<sub>i</sub> = ({settings.multiplier} · Z<sub>i−1</sub>) mod (2³¹ − 1)
            </p>
            <p className="font-mono text-[34px] leading-relaxed">
              U<sub>i</sub> = Z<sub>i</sub> / (2³¹ − 1)
            </p>
            <div className="grid grid-cols-3 gap-4 font-mono text-[19px]">
              <div className="rounded-xl bg-veil/[0.05] px-5 py-3"><p className="text-haze">a</p>{settings.multiplier}</div>
              <div className="rounded-xl bg-veil/[0.05] px-5 py-3"><p className="text-haze">m</p>{settings.modulus.toLocaleString("tr-TR")}</div>
              <div className="rounded-xl bg-veil/[0.05] px-5 py-3"><p className="text-haze">Z₀ (tohum)</p>{settings.seed}</div>
            </div>
            <p className="text-[19px] text-haze">
              Ortak rassal sayılar: her sistem ve senaryo aynı tohumla başlar; farklar şanstan değil, yapılan değişiklikten gelir.
            </p>
          </div>
        </Reveal>
        <Reveal delay={0.12}>
          <div className="card h-full overflow-hidden rounded-3xl">
            <table className="data-table w-full text-left">
              <thead>
                <tr className="text-[16px]"><th className="px-9 py-5">i</th><th className="px-9 py-5">Zᵢ</th><th className="px-9 py-5">Uᵢ</th></tr>
              </thead>
              <tbody>
                {LCG.map((r, i) => (
                  <tr key={i} className="text-[30px]">
                    <td className="px-9 py-7 font-mono text-azure">{i + 1}</td>
                    <td className="px-9 py-7 font-mono">{r.z.toLocaleString("tr-TR")}</td>
                    <td className="px-9 py-7 font-mono font-semibold">{num(r.u, 4)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="px-9 py-6">
              <div className="relative h-3 rounded-full bg-veil/12">
                {U.map((u, i) => (
                  <span key={i} className="absolute top-1/2 h-6 w-6 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-ink-900 bg-sky" style={{ left: `${u * 100}%` }} />
                ))}
              </div>
              <div className="mt-3 flex justify-between font-mono text-[15px] text-haze"><span>0</span><span>1</span></div>
            </div>
          </div>
        </Reveal>
      </div>
    </SlideShell>
  ),
};

export const inverseExp: SlideDef = {
  id: "ters-donusum-ustel",
  title: "Ters dönüşüm: üstel dağılım",
  section: "Rassal değişken üretimi",
  steps: 3,
  render: ({ step }) => (
    <SlideShell section="Rassal değişken üretimi" title={<>Üstel: <span className="text-gradient">x = −m · ln(1 − U)</span></>} lead={`Örnek: yaya gelişler arası ortalama m = ${sec(ped.describe.inter_arrival.mean)}, U değerleri LCG'nin ilk üç sayısı.`}>
      <div className="grid h-full grid-cols-[860px_1fr] gap-8">
        <Reveal>
          <div className="card h-full rounded-3xl p-6">
            <InverseTransformChart rate={1 / ped.describe.inter_arrival.mean} samples={U} step={step} width={810} height={560} />
          </div>
        </Reveal>
        <div className="flex flex-col gap-5">
          <Reveal delay={0.1}>
            <div className="card rounded-3xl p-8">
              <p className="mb-5 font-mono text-[15px] uppercase tracking-[0.25em] text-azure">Türetme</p>
              <div className="space-y-3 font-mono text-[25px] leading-relaxed">
                <p>F(x) = 1 − e<sup>−x/m</sup> = U</p>
                <p>e<sup>−x/m</sup> = 1 − U</p>
                <p className="text-gradient font-semibold">x = −m · ln(1 − U)</p>
              </div>
            </div>
          </Reveal>
          <Reveal delay={0.2} className="flex-1">
            <div className="card h-full rounded-3xl p-8">
              <p className="mb-5 font-mono text-[15px] uppercase tracking-[0.25em] text-azure">Örnek hesap</p>
              <div className="space-y-3 font-mono text-[21px]">
                {U.map((u, i) => (
                  <p key={i} className={step >= i + 1 ? "opacity-100" : "opacity-55"}>
                    U={num(u, 4)} → x = −18,66·ln({num(1 - u, 4)}) = <span className="text-sky">{num(-ped.describe.inter_arrival.mean * Math.log(1 - u))} s</span>
                  </p>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </SlideShell>
  ),
};

export const inverseEmpirical: SlideDef = {
  id: "ters-donusum-ampirik",
  title: "Ters dönüşüm: gözlenen veri",
  section: "Rassal değişken üretimi",
  steps: 3,
  render: ({ step }) => (
    <SlideShell section="Rassal değişken üretimi" title={<>Ampirik: <span className="text-gradient">⌊U · n⌋ + 1. gözlem</span></>} lead={`Her gözlem 1/n olasılıkla seçilir. Örnek: araç hizmet süreleri (n = ${veh.n_services}).`}>
      <div className="grid h-full grid-cols-[860px_1fr] gap-8">
        <Reveal>
          <div className="card h-full rounded-3xl p-6">
            <EmpiricalInverseChart values={veh.service} us={U} step={step} width={810} height={560} />
          </div>
        </Reveal>
        <div className="flex flex-col gap-5">
          <Reveal delay={0.1}>
            <div className="card rounded-3xl p-8">
              <p className="mb-5 font-mono text-[15px] uppercase tracking-[0.25em] text-azure">Kural</p>
              <div className="space-y-3 font-mono text-[24px] leading-relaxed">
                <p>P(X = xᵢ) = 1/n</p>
                <p className="text-gradient font-semibold">sıra = ⌊U · n⌋ + 1</p>
              </div>
            </div>
          </Reveal>
          <Reveal delay={0.2} className="flex-1">
            <div className="card h-full rounded-3xl p-8">
              <p className="mb-5 font-mono text-[15px] uppercase tracking-[0.25em] text-azure">Örnek seçim</p>
              <div className="space-y-3 font-mono text-[21px]">
                {U.map((u, i) => {
                  const idx = Math.floor(u * veh.service.length);
                  return (
                    <p key={i} className={step >= i + 1 ? "opacity-100" : "opacity-55"}>
                      U={num(u, 4)} → ⌊{num(u * veh.service.length)}⌋+1 = <span className="text-lilac">#{idx + 1} → {veh.service[idx]} s</span>
                    </p>
                  );
                })}
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </SlideShell>
  ),
};

export const simLogic: SlideDef = {
  id: "benzetim-mantigi",
  title: "Benzetim mantığı",
  section: "Benzetim",
  steps: 3,
  render: ({ step }) => (
    <SlideShell section="Benzetim" title="Bir tekrarın içinde ne oluyor?" lead="Müşteriler geliş sırasıyla işlenir; her hizmet noktasının boşalacağı an tutulur ve sıradaki müşteri en erken boşalan noktaya gider.">
      <div className="flex h-full items-center justify-center">
        <FlowCanvas
          width={1690}
          height={560}
          step={step}
          groups={[{ id: "loop", x: 330, y: 4, w: 1050, h: 552, label: "her müşteri için (N kez)", at: 1 }]}
          nodes={[
            { id: "init", x: 0, y: 228, w: 260, h: 104, at: 0, content: <NodeCard icon={Play} title="Başlat" sub="free_at = [0]·s, toplamlar = 0" tone="sky" /> },
            { id: "ia", x: 370, y: 60, w: 300, h: 104, at: 1, content: <NodeCard icon={Shuffle} title="Geliş üret" sub="geliş += gelişler arası" tone="sky" /> },
            { id: "st", x: 370, y: 228, w: 300, h: 104, at: 1, content: <NodeCard icon={Timer} title="Hizmet süresi üret" sub="−m·ln(1−U) veya veriden" tone="lilac" /> },
            { id: "srv", x: 370, y: 416, w: 300, h: 104, at: 1, content: <NodeCard icon={Server} title="En erken boş nokta" sub="k = argmin(free_at)" /> },
            { id: "start", x: 740, y: 416, w: 300, h: 104, at: 2, content: <NodeCard icon={Clock} title="Başlangıç" sub="max(geliş, free_at[k])" core /> },
            { id: "wait", x: 740, y: 228, w: 300, h: 104, at: 2, content: <NodeCard icon={UserCheck} title="Bekleme & bitiş" sub="bekleme = başla − geliş" /> },
            { id: "acc", x: 740, y: 60, w: 300, h: 104, at: 2, content: <NodeCard icon={BarChart3} title="Topla" sub="Σ bekleme, Σ sistem" /> },
            { id: "end", x: 1440, y: 228, w: 250, h: 104, at: 3, content: <NodeCard icon={Flag} title="Wq, W" sub="toplam / N" tone="amber" /> },
          ]}
          edges={[
            { from: "init", to: "ia", at: 1, tone: "sky", fromSide: "r", toSide: "l" },
            { from: "ia", to: "st", at: 1, fromSide: "b", toSide: "t" },
            { from: "st", to: "srv", at: 1, fromSide: "b", toSide: "t" },
            { from: "srv", to: "start", at: 2 },
            { from: "start", to: "wait", at: 2, fromSide: "t", toSide: "b" },
            { from: "wait", to: "acc", at: 2, fromSide: "t", toSide: "b" },
            { from: "acc", to: "ia", at: 2, label: "sonraki müşteri", fromSide: "t", toSide: "t", orth: true, bend: 22, dashed: true, tone: "muted" },
            { from: "wait", to: "end", at: 3, label: "N bitti", tone: "amber", fromSide: "r", toSide: "l" },
          ]}
        />
      </div>
    </SlideShell>
  ),
};

export const experiments: SlideDef = {
  id: "deney-tasarimi",
  title: "Deney tasarımı",
  section: "Benzetim",
  render: () => (
    <SlideShell section="Benzetim" title={<>Üç deney × <span className="text-gradient">{settings.reps} bağımsız tekrar</span></>} lead={`%95 GA yarı genişliği = t(0,025; ${settings.reps - 1}) · s / √${settings.reps},  t = ${num(settings.t, 3)}`}>
      <div className="grid h-full grid-cols-3 grid-rows-[minmax(0,1fr)_auto] gap-6">
        {[
          { id: "3a", input: "Üstel dağılım", n: settings.long_run.toLocaleString("tr-TR"), p: "Doğrulama: Model 1 (M/M/1) ile karşılaştır", icon: Repeat },
          { id: "3b", input: "Gözlenen veri", n: settings.long_run.toLocaleString("tr-TR"), p: "Uzun dönem davranış", icon: Shuffle },
          { id: "3c", input: "Gözlenen veri", n: `${ped.n_arrivals} / ${veh.n_arrivals}`, p: "Gözlemle aynı koşullar (kısa dönem)", icon: Timer },
        ].map((e, i) => (
          <Reveal key={e.id} delay={i * 0.1}>
            <div className={i === 0 ? "card-active flex h-full flex-col rounded-3xl p-9" : "card flex h-full flex-col rounded-3xl p-9"}>
              <div className="flex items-center justify-between">
                <span className="font-display text-[60px] font-semibold text-gradient">{e.id}</span>
                <e.icon size={36} className="text-azure" strokeWidth={1.5} />
              </div>
              <div className="mt-auto space-y-4 text-[22px]">
                <p className="flex justify-between border-b border-veil/15 pb-3"><span className="text-haze">Girdi</span>{e.input}</p>
                <p className="flex justify-between border-b border-veil/15 pb-3"><span className="text-haze">Müşteri / tekrar</span><span className="font-mono">{e.n}</span></p>
                <p className="flex justify-between border-b border-veil/15 pb-3"><span className="text-haze">Tekrar</span><span className="font-mono">{settings.reps}</span></p>
                <p className="pt-1 text-[21px] leading-snug">{e.p}</p>
              </div>
            </div>
          </Reveal>
        ))}
        <Reveal delay={0.3} className="col-span-3">
          <div className="card grid grid-cols-[1.15fr_1fr_1fr_1fr] items-center gap-8 rounded-3xl px-9 py-6">
            <div>
              <p className="font-display text-[26px] font-semibold">Ek deneme: {extra.customers} × {extra.repeats}</p>
              <p className="mt-1 text-[18px] text-haze">Toplam {(extra.customers * extra.repeats).toLocaleString("tr-TR")} müşteri, ortalama Wq (s)</p>
            </div>
            {[
              { t: "Üstel girdi", a: extra.ped.exponential, b: extra.veh.exponential },
              { t: "Gözlenen veri", a: extra.ped.observedData, b: extra.veh.observedData },
            ].map((g) => (
              <div key={g.t} className="border-l border-veil/20 pl-8">
                <p className="text-[18px] text-haze">{g.t}</p>
                <p className="mt-1 text-[20px]">Yaya <span className="font-mono">{num(g.a.wq, 2)} ± {num(g.a.half, 2)}</span></p>
                <p className="text-[20px]">Araç <span className="font-mono">{num(g.b.wq, 2)} ± {num(g.b.half, 2)}</span></p>
              </div>
            ))}
            <div className="border-l border-veil/20 pl-8">
              <p className="text-[18px] text-haze">Üretilen sayılar üstel mi?</p>
              <p className="mt-1 text-[20px]">Geliş <span className="font-mono">{num(extra.ped.generated.interarrival.chi2, 2)}</span>, hizmet <span className="font-mono">{num(extra.ped.generated.service.chi2, 2)}</span></p>
              <p className="text-[20px]">Ki-kare kritik <span className="font-mono">{num(extra.ped.generated.service.critical, 2)}</span>: <b className="text-emerald-800">kabul</b></p>
            </div>
          </div>
        </Reveal>
      </div>
    </SlideShell>
  ),
};

export const replications: SlideDef = {
  id: "tekrarlar",
  title: "Tekrarlar ve güven aralığı",
  section: "Benzetim",
  render: () => (
    <SlideShell section="Benzetim" title={<>Benzetim <span className="text-gradient">analitik sonuca yakınsıyor</span></>} lead={`Deney 3a · yaya · ${settings.reps} tekrar × ${settings.long_run.toLocaleString("tr-TR")} müşteri`}>
      <div className="grid h-full grid-cols-[1fr_480px] gap-7">
        <Reveal>
          <div className="card flex h-full flex-col rounded-3xl p-8">
            <p className="mb-3 text-[19px] text-haze">Kümülatif ortalama Wq (s) ve %95 güven bandı</p>
            <ReplicationChart values={ped.reps_3a} target={ped.mm1.Wq} width={1080} height={470} />
          </div>
        </Reveal>
        <div className="flex flex-col gap-5">
          {[
            { k: "Benzetim (3a)", v: `${sec(ped.sim["3a"].wq)} ± ${num(ped.sim["3a"].half, 1)}` },
            { k: "Analitik (Model 1)", v: sec(ped.mm1.Wq) },
            { k: "Fark", v: `${num(Math.abs(ped.sim["3a"].wq - ped.mm1.Wq), 2)} s` },
            { k: "Sonuç", v: Math.abs(ped.sim["3a"].wq - ped.mm1.Wq) <= ped.sim["3a"].half ? "GA içinde ✓" : "GA dışında" },
          ].map((r, i) => (
            <Reveal key={r.k} delay={0.08 * i} className="flex-1">
              <div className="card flex h-full flex-col justify-center rounded-3xl px-8">
                <p className="text-[17px] text-haze">{r.k}</p>
                <p className="font-mono text-[30px]">{r.v}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </SlideShell>
  ),
};
