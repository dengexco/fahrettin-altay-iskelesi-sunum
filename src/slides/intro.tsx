"use client";

import { motion } from "framer-motion";
import { BarChart3, Camera, Car, Code2, FileCheck2, GitCompareArrows, Network, Ship, Users } from "lucide-react";
import type { SlideDef } from "@/components/deck/types";
import { FlowCanvas, NodeCard } from "@/components/diagrams/FlowCanvas";
import { Backdrop, Logo, Reveal, SlideShell, TeamLine } from "@/components/ui/SlideShell";
import { observation, ped, project, veh, weights } from "@/data/project";

const WEIGHT_COLORS = ["#0891b2", "#2563eb", "#7a9df0", "#7a1fa2", "#94a3b8"];

export const cover: SlideDef = {
  id: "kapak",
  title: "Kapak",
  section: "Dönem projesi",
  render: () => (
    <div className="absolute inset-0 overflow-hidden">
      <Backdrop glow="right" />
      <div className="relative flex h-full flex-col px-[112px] pb-[80px] pt-[48px]">
        <div className="flex items-center justify-between border-b border-veil/15 pb-6">
          <TeamLine className="text-[20px]" />
          <Logo />
        </div>

        <div className="mt-auto grid grid-cols-[1fr_700px] items-end gap-16">
          <div>
            <Reveal>
              <p className="mb-7 font-mono text-[18px] uppercase tracking-[0.3em] text-azure">
                {project.course} · Dönem Projesi
              </p>
            </Reveal>
            <Reveal delay={0.08}>
              <h1 className="font-display text-[88px] font-semibold leading-[1.02] tracking-[-0.035em]">
                Fahrettin Altay İskelesi
                <br />
                <span className="text-gradient">yaya ve araç kuyrukları</span>
              </h1>
            </Reveal>
            <Reveal delay={0.16}>
              <p className="mt-8 max-w-[960px] text-[28px] leading-snug text-haze">
                Gözlem, analitik kuyruk modelleri (M/M/1, M/M/1/K), ters dönüşüm yöntemiyle benzetim ve senaryo analizi
              </p>
            </Reveal>
            <Reveal delay={0.24}>
              <div className="mt-12 flex flex-wrap gap-x-10 gap-y-2 text-[19px] text-haze">
                <span>{project.university}</span>
                <span>{project.instructor}</span>
                <span>{project.date}</span>
              </div>
            </Reveal>
          </div>
          <Reveal delay={0.3} className="pb-4">
            <HeroDiagram />
          </Reveal>
        </div>
      </div>
    </div>
  ),
};

function HeroDiagram() {
  return (
    <FlowCanvas
      width={700}
      height={470}
      nodes={[
        { id: "ped", x: 0, y: 40, w: 220, h: 96, content: <NodeCard icon={Users} title="Yaya" sub={`λ = ${(ped.lambda * 60).toFixed(2)} /dk`} tone="sky" /> },
        { id: "veh", x: 0, y: 330, w: 220, h: 96, content: <NodeCard icon={Car} title="Araç" sub={`λ = ${(veh.lambda * 60).toFixed(2)} /dk`} tone="lilac" /> },
        { id: "g1", x: 290, y: 40, w: 200, h: 96, content: <NodeCard title="Turnike" sub={`ρ = ${ped.rho.toFixed(3)}`} core /> },
        { id: "g2", x: 290, y: 330, w: 200, h: 96, content: <NodeCard title="Araç kapısı" sub={`ρ = ${veh.rho.toFixed(3)}`} core /> },
        { id: "ship", x: 510, y: 185, w: 190, h: 100, content: <NodeCard icon={Ship} title="Feribot" tone="azure" /> },
      ]}
      edges={[
        { from: "ped", to: "g1", tone: "sky" },
        { from: "veh", to: "g2", tone: "lilac" },
        { from: "g1", to: "ship", tone: "sky", fromSide: "r", toSide: "t" },
        { from: "g2", to: "ship", tone: "lilac", fromSide: "r", toSide: "b" },
      ]}
    />
  );
}

export const goals: SlideDef = {
  id: "amac",
  title: "Projenin amacı ve değerlendirme",
  section: "Amaç",
  render: () => (
    <SlideShell
      section="Amaç"
      title={
        <>
          Gözlemle, modelle, <span className="text-gradient">benzet ve iyileştir.</span>
        </>
      }
      lead="Geliş ve hizmet süreleri sahada ölçüldü; uygun kuyruk modeli kuruldu; Python ile benzetim yapıldı ve dört senaryo aynı ölçütlerle karşılaştırıldı."
    >
      <div className="flex h-full flex-col justify-end gap-9">
        <div className="flex h-[22px] w-full overflow-hidden rounded-full">
          {weights.map((w, i) => (
            <motion.div
              key={w.key}
              style={{ background: WEIGHT_COLORS[i] }}
              initial={{ width: 0 }}
              animate={{ width: `${w.pct}%` }}
              transition={{ duration: 0.9, delay: 0.1 * i, ease: [0.22, 1, 0.36, 1] }}
            />
          ))}
        </div>
        <div className="grid grid-cols-5 gap-5">
          {weights.map((w, i) => (
            <Reveal key={w.key} delay={0.1 * i + 0.3}>
              <div className="card h-full rounded-3xl p-7">
                <div className="mb-5 h-1.5 w-12 rounded-full" style={{ background: WEIGHT_COLORS[i] }} />
                <p className="font-display text-[60px] font-semibold leading-none tracking-tight">%{w.pct}</p>
                <p className="mt-4 text-[20px] leading-snug text-haze">{w.label}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </SlideShell>
  ),
};

export const roadmap: SlideDef = {
  id: "yol-haritasi",
  title: "Çalışma akışı",
  section: "Yöntem",
  steps: 5,
  render: ({ step }) => {
    const items = [
      { icon: Camera, t: "Gözlem", s: `${observation.window} · fotoğraf` },
      { icon: BarChart3, t: "Veri analizi", s: "Temizleme, K-S ve ki-kare" },
      { icon: Network, t: "Kuyruk modeli", s: "M/M/1 · M/M/1/K" },
      { icon: Code2, t: "Benzetim", s: "LCG + ters dönüşüm" },
      { icon: GitCompareArrows, t: "Senaryolar", s: "S0 · S1 · S2 · S3" },
      { icon: FileCheck2, t: "Rapor & sunum", s: "PDF + kod + veri" },
    ];
    const W = 1696;
    const nw = 248;
    const gap = (W - nw * 6) / 5;
    return (
      <SlideShell
        section="Yöntem"
        title="Gözlemden karara altı aşama"
        lead="Her aşamanın çıktısı bir sonrakinin girdisi. Benzetim, analitik sonuçla (Model 1) karşılaştırılarak doğrulandı."
      >
        <div className="flex h-full items-center">
          <FlowCanvas
            width={W}
            height={400}
            step={step}
            nodes={items.map((it, i) => ({
              id: `n${i}`,
              x: i * (nw + gap),
              y: i % 2 ? 220 : 30,
              w: nw,
              h: 150,
              at: i,
              content: (
                <div className="card flex h-full flex-col justify-between rounded-3xl p-6">
                  <div className="flex items-center justify-between">
                    <it.icon size={30} className="text-azure" strokeWidth={1.7} />
                    <span className="font-mono text-[15px] text-haze/85">{String(i + 1).padStart(2, "0")}</span>
                  </div>
                  <div>
                    <p className="font-display text-[26px] font-semibold">{it.t}</p>
                    <p className="text-[17px] text-haze">{it.s}</p>
                  </div>
                </div>
              ),
            }))}
            edges={items.slice(1).map((_, i) => ({
              from: `n${i}`,
              to: `n${i + 1}`,
              fromSide: "r" as const,
              toSide: "l" as const,
              at: i + 1,
            }))}
          />
        </div>
      </SlideShell>
    );
  },
};
