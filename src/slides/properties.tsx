"use client";

import { toneText } from "@/components/diagrams/flow/tones";
import clsx from "clsx";
import { motion } from "framer-motion";
import type { SlideDef } from "@/components/deck/types";
import { BoxPlotRow, EcdfChart, HistogramChart, TimelineChart } from "@/components/diagrams/charts";
import { Reveal, SlideShell } from "@/components/ui/SlideShell";
import { num, ped, sec, SYS_COLOR, SYS_TEXT, veh, type SystemData } from "@/data/project";
import extra from "@/data/extra.json";

type Kind = "inter_arrival" | "service";

function StatGrid({ d }: { d: SystemData["describe"]["service"] }) {
  const items: [string, string][] = [
    ["n", String(d.n)],
    ["Ortalama", sec(d.mean)],
    ["Std. sapma", sec(d.std)],
    ["CV = s/x̄", num(d.cv)],
    ["Medyan", sec(d.median, 1)],
    ["Min – Maks", `${num(d.min, 1)} – ${num(d.max, 1)} s`],
  ];
  return (
    <div className="grid grid-cols-3 gap-2.5">
      {items.map(([k, v]) => (
        <div key={k} className="rounded-xl bg-veil/[0.05] px-4 py-2.5">
          <p className="text-[14px] text-haze">{k}</p>
          <p className="font-mono text-[19px]">{v}</p>
        </div>
      ))}
    </div>
  );
}

function PropertySlide({ kind }: { kind: Kind }) {
  const sys: [SystemData, "ped" | "veh"][] = [
    [ped, "ped"],
    [veh, "veh"],
  ];
  return (
    <div className="grid h-full grid-cols-2 gap-7">
      {sys.map(([s, key], i) => {
        const d = s.describe[kind];
        const data = s[kind];
        return (
          <Reveal key={key} delay={i * 0.12}>
            <div className="card flex h-full flex-col rounded-3xl p-7">
              <div className="mb-2 flex items-baseline justify-between">
                <p className="font-display text-[28px] font-semibold" style={{ color: SYS_TEXT[key] }}>
                  {s.name}
                </p>
                <p className="font-mono text-[18px] text-haze">
                  {kind === "inter_arrival" ? `λ = ${num(s.lambda * 60, 3)} /dk` : `μ = ${num(s.mu * 60, 3)} /dk`}
                </p>
              </div>
              <HistogramChart data={data} rate={1 / d.mean} color={SYS_COLOR[key]} bins={kind === "service" && key === "veh" ? 8 : 12} width={760} height={300} unit="s" />
              <div className="mt-auto pt-3">
                <StatGrid d={d} />
              </div>
            </div>
          </Reveal>
        );
      })}
    </div>
  );
}

export const interArrivalProps: SlideDef = {
  id: "gelis-ozellikleri",
  title: "Gelişler arası süre özellikleri",
  section: "Geliş süreci",
  render: () => (
    <SlideShell
      section="Geliş süreci"
      title={
        <>
          Gelişler arası süreler: <span className="text-gradient">ne kadar düzensiz?</span>
        </>
      }
      lead="Üstel dağılımda değişim katsayısı CV ≈ 1 olur. Yaya gelişleri daha değişken (gruplar hâlinde), araç gelişleri daha düzenli."
    >
      <PropertySlide kind="inter_arrival" />
    </SlideShell>
  ),
};

export const serviceProps: SlideDef = {
  id: "hizmet-ozellikleri",
  title: "Hizmet süresi özellikleri",
  section: "Hizmet süreci",
  render: () => (
    <SlideShell
      section="Hizmet süreci"
      title={
        <>
          Hizmet süreleri: yaya <span className="text-sky">değişken</span>, araç <span className="text-lilac">neredeyse sabit</span>
        </>
      }
      lead="Araç kapısında her kontrol 18–30 s sürüyor (CV ≈ 0,12). Bu düşük değişkenlik, üstel varsayımlı modellerin araçta neden yanıldığını açıklar."
    >
      <PropertySlide kind="service" />
    </SlideShell>
  ),
};

export const boxplots: SlideDef = {
  id: "dagilim-karsilastirma",
  title: "Dört dağılımın karşılaştırması",
  section: "Süre özellikleri",
  render: () => {
    const rows = [
      { label: "Yaya · gelişler arası", d: ped.describe.inter_arrival, c: SYS_COLOR.ped },
      { label: "Yaya · hizmet", d: ped.describe.service, c: SYS_COLOR.ped },
      { label: "Araç · gelişler arası", d: veh.describe.inter_arrival, c: SYS_COLOR.veh },
      { label: "Araç · hizmet", d: veh.describe.service, c: SYS_COLOR.veh },
    ];
    const max = Math.ceil(Math.max(...rows.map((r) => r.d.max)) / 20) * 20;
    return (
      <SlideShell section="Süre özellikleri" title="Dağılımlar yan yana" lead="Kutu: Q1–Q3 · lacivert çizgi: medyan · turuncu: ortalama · bıyıklar: min–maks (saniye)">
        <div className="card flex h-full flex-col justify-center gap-4 rounded-3xl px-12 py-8">
          {rows.map((r, i) => (
            <Reveal key={r.label} delay={i * 0.08}>
              <div className="grid grid-cols-[300px_1fr_260px] items-center gap-6">
                <p className="text-[21px]" style={{ color: toneText(r.c) }}>{r.label}</p>
                <BoxPlotRow stats={r.d} max={max} color={r.c} width={1000} height={74} />
                <p className="font-mono text-[17px] text-haze">
                  x̄ {num(r.d.mean, 1)} · Md {num(r.d.median, 1)} · CV {num(r.d.cv)}
                </p>
              </div>
            </Reveal>
          ))}
          <div className="grid grid-cols-[300px_1fr_260px] gap-6 font-mono text-[14px] text-haze">
            <span />
            <div className="flex justify-between" style={{ width: 1000 }}>
              {[0, 0.25, 0.5, 0.75, 1].map((f) => (
                <span key={f}>{Math.round(max * f)} s</span>
              ))}
            </div>
          </div>
        </div>
      </SlideShell>
    );
  },
};

export const timeline: SlideDef = {
  id: "gozlem-zaman-cizelgesi",
  title: "Gözlem boyunca bekleme",
  section: "Süre özellikleri",
  render: () => (
    <SlideShell section="Süre özellikleri" title="Kuyruk zamanla nasıl gelişti?" lead="Gözlem kuyruk neredeyse boşken başladı. Yaya tarafında bekleme gözlem süresince birikiyor.">
      <div className="grid h-full grid-rows-2 gap-5">
        {([
          [ped, "ped"],
          [veh, "veh"],
        ] as const).map(([s, k], i) => (
          <Reveal key={k} delay={i * 0.12}>
            <div className="card flex h-full items-center rounded-3xl px-8">
              <TimelineChart records={s.records} color={SYS_COLOR[k]} width={1628} height={290} label={`${s.name} · gözlenen kuyrukta bekleme Wq (s) — geliş anına göre`} />
            </div>
          </Reveal>
        ))}
      </div>
    </SlideShell>
  ),
};

/** analysis/kod/python/extra_tests.py çıktısı */
const chiTest = (sys: "ped" | "veh", kind: Kind) => extra[sys][kind === "service" ? "service" : "interarrival"];

const VERDICT = {
  accept: { label: "Üstel kabul edildi", tone: "bg-emerald-400/15 text-emerald-800" },
  reject: { label: "Üstel değil", tone: "bg-rose-400/15 text-rose-700" },
  split: { label: "Testler ayrışıyor", tone: "bg-amber-400/20 text-amber-900" },
};

export const ksTest: SlideDef = {
  id: "ks-testi",
  title: "K-S ve ki-kare testi",
  section: "Dağılım uyumu",
  render: () => {
    const cells: { s: SystemData; k: "ped" | "veh"; kind: Kind; t: string }[] = [
      { s: ped, k: "ped", kind: "inter_arrival", t: "Yaya · gelişler arası" },
      { s: ped, k: "ped", kind: "service", t: "Yaya · hizmet" },
      { s: veh, k: "veh", kind: "inter_arrival", t: "Araç · gelişler arası" },
      { s: veh, k: "veh", kind: "service", t: "Araç · hizmet" },
    ];
    return (
      <SlideShell
        section="Dağılım uyumu"
        title={
          <>
            H₀: veri <span className="text-gradient">üstel dağılıma uyar</span>
          </>
        }
        lead="α = 0,05 · K-S: en büyük fark D, kritik değer 1,36 / √n · ki-kare: eşit olasılıklı k sınıf, serbestlik derecesi k − 2"
      >
        <div className="grid h-full grid-cols-4 gap-5">
          {cells.map((c, i) => {
            const r = c.s.ks[c.kind];
            const x = chiTest(c.k, c.kind);
            const verdict = r.accepted === x.accept ? (x.accept ? "accept" : "reject") : "split";
            return (
              <Reveal key={c.t} delay={i * 0.08}>
                <div className={clsx("flex h-full flex-col rounded-3xl p-6", verdict === "reject" ? "card border-rose-500/45" : "card")}>
                  <p className="font-display text-[22px] font-semibold" style={{ color: SYS_TEXT[c.k] }}>{c.t}</p>
                  <div className="my-3">
                    <EcdfChart data={c.s[c.kind]} color={SYS_COLOR[c.k]} width={360} height={260} />
                  </div>
                  <table className="mt-auto w-full font-mono text-[19px]">
                    <thead className="font-sans text-[16px] text-haze">
                      <tr>
                        <th className="pb-1.5 text-left font-normal">Test</th>
                        <th className="pb-1.5 text-right font-normal">Değer</th>
                        <th className="pb-1.5 text-right font-normal">Kritik</th>
                        <th className="pb-1.5 text-right font-normal">H₀</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        { t: "K-S", v: num(r.D, 3), c: num(r.critical, 3), ok: r.accepted },
                        { t: "Ki-kare", v: num(x.chi2, 2), c: num(x.critical, 2), ok: x.accept },
                      ].map((row) => (
                        <tr key={row.t} className="border-t border-veil/15">
                          <td className="py-2 font-sans font-medium">{row.t}</td>
                          <td className="py-2 text-right">{row.v}</td>
                          <td className="py-2 text-right text-haze">{row.c}</td>
                          <td className={clsx("py-2 text-right font-sans font-semibold", row.ok ? "text-emerald-800" : "text-rose-700")}>{row.ok ? "kabul" : "ret"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <p className={clsx("mt-4 rounded-xl px-3 py-2.5 text-center text-[19px] font-semibold", VERDICT[verdict].tone)}>
                    {verdict === "split" ? (x.chi2 < x.critical * 1.05 ? "Sınırda, kesin değil" : "Testler ayrışıyor") : VERDICT[verdict].label}
                  </p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </SlideShell>
    );
  },
};

/** Üstel yoğunluk eğrisi; aynı ortalamalı farklı CV'leri görsel olarak kıyaslamak için. */
function ExpCurve({ mean, color, width = 520, height = 230 }: { mean: number; color: string; width?: number; height?: number }) {
  const xMax = mean * 4;
  const pad = { l: 8, r: 8, t: 12, b: 30 };
  const iw = width - pad.l - pad.r;
  const ih = height - pad.t - pad.b;
  const sx = (x: number) => pad.l + (x / xMax) * iw;
  const sy = (f: number) => pad.t + ih - f * mean * ih; // f(0)=1/m → üst kenar
  const pts = Array.from({ length: 80 }, (_, i) => {
    const x = (i / 79) * xMax;
    return [sx(x), sy(Math.exp(-x / mean) / mean)] as const;
  });
  const d = pts.map((p, i) => `${i ? "L" : "M"}${p[0]},${p[1]}`).join(" ");
  return (
    <svg width={width} height={height} className="overflow-visible">
      <path d={`${d} L${sx(xMax)},${sy(0)} L${sx(0)},${sy(0)} z`} fill={color} fillOpacity={0.12} />
      <path d={d} fill="none" stroke={color} strokeWidth={2.6} />
      <line x1={sx(mean)} x2={sx(mean)} y1={sy(0)} y2={sy(Math.exp(-1) / mean)} stroke="#b45309" strokeDasharray="5 6" strokeWidth={2} />
      <text x={sx(mean) + 8} y={sy(0) - 10} className="fill-amber-800 font-mono text-[14px]">m = 1/λ</text>
      <line x1={pad.l} x2={width - pad.r} y1={sy(0)} y2={sy(0)} stroke="rgba(27,59,122,0.4)" />
      {[0, 1, 2, 3, 4].map((k) => (
        <text key={k} x={sx(k * mean)} y={height - 8} textAnchor="middle" className="fill-haze font-mono text-[13px]">
          {k === 0 ? "0" : `${k}m`}
        </text>
      ))}
    </svg>
  );
}

export const exponential: SlideDef = {
  id: "ustel-dagilim",
  title: "Üstel dağılım neden önemli?",
  section: "Dağılım varsayımı",
  steps: 2,
  render: ({ step }) => {
    const rows = [
      { label: "Yaya · gelişler arası", d: ped.describe.inter_arrival, ks: ped.ks.inter_arrival, chi: chiTest("ped", "inter_arrival"), c: SYS_COLOR.ped },
      { label: "Yaya · hizmet", d: ped.describe.service, ks: ped.ks.service, chi: chiTest("ped", "service"), c: SYS_COLOR.ped },
      { label: "Araç · gelişler arası", d: veh.describe.inter_arrival, ks: veh.ks.inter_arrival, chi: chiTest("veh", "inter_arrival"), c: SYS_COLOR.veh },
      { label: "Araç · hizmet", d: veh.describe.service, ks: veh.ks.service, chi: chiTest("veh", "service"), c: SYS_COLOR.veh },
    ];
    const maxCv = 1.6;
    return (
      <SlideShell
        section="Dağılım varsayımı"
        title={
          <>
            M/M/1&apos;deki &ldquo;M&rdquo;: <span className="text-gradient">üstel dağılım</span>
          </>
        }
        lead="Analitik formüllerin dayandığı varsayım. Doğruysa kuyruk kapalı formüllerle çözülür; değilse sonuçlar yaklaşık kalır."
      >
        <div className="grid h-full grid-cols-[1fr_1fr] gap-6">
          <div className="grid grid-rows-[auto_1fr] gap-5">
            <Reveal>
              <div className="card flex items-center gap-8 rounded-3xl p-7">
                <ExpCurve mean={ped.describe.service.mean} color={SYS_COLOR.ped} width={420} height={210} />
                <div className="space-y-3 font-mono text-[21px]">
                  <p>f(x) = λ·e<sup>−λx</sup></p>
                  <p>F(x) = 1 − e<sup>−λx</sup></p>
                  <p>E[X] = σ = 1/λ</p>
                  <p className="text-gradient font-semibold">CV = σ / E[X] = 1</p>
                </div>
              </div>
            </Reveal>
            <div className="grid grid-cols-3 gap-4">
              {[
                { t: "Hafızasızlık", f: "P(X > s+t | X > s) = P(X > t)", d: "Kalan süre geçen süreden bağımsız: sistem durumu yalnızca içerideki müşteri sayısıyla tanımlanır." },
                { t: "Poisson gelişler", f: "N(t) ~ Poisson(λt)", d: "Üstel gelişler arası süre, birim zamanda Poisson sayıda geliş demektir." },
                { t: "Kolay üretim", f: "x = −m·ln(1 − U)", d: "Ters dönüşümle tek bir U(0,1) sayısından doğrudan üretilir (deney 3a)." },
              ].map((c, i) => (
                <Reveal key={c.t} delay={0.08 + i * 0.06}>
                  <div className="card flex h-full flex-col rounded-3xl p-6">
                    <p className="font-display text-[23px] font-semibold">{c.t}</p>
                    <p className="mt-3 rounded-lg bg-veil/[0.06] px-3 py-2 font-mono text-[15px] text-sky">{c.f}</p>
                    <p className="mt-auto pt-3 text-[17px] leading-snug text-haze">{c.d}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>

          <Reveal delay={0.1}>
            <div className="card flex h-full flex-col rounded-3xl p-8">
              <p className="font-display text-[26px] font-semibold">Verimiz bu varsayıma uyuyor mu?</p>
              <p className="mt-1 text-[18px] text-haze">Değişim katsayısı (CV) üstelde 1 olmalı · turuncu çizgi: CV = 1</p>
              <div className="relative mt-8 flex flex-1 flex-col justify-around">
                <div className="pointer-events-none absolute inset-y-0 border-l-2 border-dashed border-amber-600/70" style={{ left: `calc(250px + (100% - 250px - 130px) * ${1 / maxCv})` }} />
                {rows.map((r) => (
                  <div key={r.label} className="grid grid-cols-[250px_1fr_130px] items-center">
                    <span className="text-[19px]" style={{ color: toneText(r.c) }}>{r.label}</span>
                    <div className="h-[30px] rounded-md bg-veil/[0.05]">
                      <motion.div
                        className="h-full rounded-md"
                        style={{ background: r.c }}
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.min(r.d.cv / maxCv, 1) * 100}%` }}
                        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                      />
                    </div>
                    <span className={clsx("text-right font-mono text-[19px]", step >= 1 ? (r.ks.accepted === r.chi.accept ? (r.chi.accept ? "text-emerald-800" : "text-rose-700") : "text-amber-800") : "text-mist")}>
                      {num(r.d.cv)}
                      {step >= 1 && <span className="block font-sans text-[16px]">{r.ks.accepted === r.chi.accept ? (r.chi.accept ? "üstel" : "üstel değil") : "tartışmalı"}</span>}
                    </span>
                  </div>
                ))}
              </div>
              <motion.p
                className="mt-6 rounded-2xl bg-veil/[0.05] px-6 py-4 text-[18px] leading-snug"
                animate={{ opacity: step >= 2 ? 1 : 0 }}
              >
                Araç hizmeti neredeyse sabit (CV {num(veh.describe.service.cv)}): bekleme hizmet varyansıyla arttığı için M/M/1 aracı <span className="text-rose-700">abartır</span>. Yaya gelişleri gruplu (CV {num(ped.describe.inter_arrival.cv)}). Bu yüzden gerçek veriyle benzetim (3b, 3c) de yapıldı.
              </motion.p>
            </div>
          </Reveal>
        </div>
      </SlideShell>
    );
  },
};
