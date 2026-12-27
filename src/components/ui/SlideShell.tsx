"use client";

import clsx from "clsx";
import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { useDeckEnv } from "@/components/deck/env";
import { project } from "@/data/project";
import { blockAt } from "@/live/flow";

/** Sade arka plan: düz beyaz ve çok hafif ızgara. */
export function Backdrop({ glow = "center" }: { glow?: "center" | "left" | "right" }) {
  const x = glow === "left" ? "15%" : glow === "right" ? "85%" : "50%";
  const mask = `radial-gradient(ellipse 80% 70% at ${x} 45%, #000 40%, transparent 100%)`;
  return (
    <div className="pointer-events-none absolute inset-0">
      <div className="absolute inset-0 bg-ink-900" />
      <div className="grid-bg absolute inset-0" style={{ maskImage: mask }} />
    </div>
  );
}

/** Sağ üstteki logo. Eksi kenar boşluğu, üst çubuğun yüksekliğini (33px) sabit tutar. */
export function Logo({ className }: { className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/dengex-power-swift.png"
      alt="DENGEX | Power Swift Presentation Motor"
      width={1340}
      height={128}
      className={clsx("-my-[5.5px] h-[44px] w-auto shrink-0", className)}
    />
  );
}

/** Sol üstteki ekip satırı. Slaytı anlatan kişi yeşil zeminle öne çıkar (projektörde solmaması için koyu ton). */
export function TeamLine({ className }: { className?: string }) {
  const { index } = useDeckEnv();
  const speaker = blockAt(index).person.name;
  return (
    <p className={clsx("flex items-center gap-3 text-[18px] text-haze", className)}>
      {project.team.map((m, i) => (
        <span key={m} className="flex items-center gap-3">
          {i > 0 && <span className="h-1 w-1 rounded-full bg-azure/60" />}
          <span
            aria-current={m === speaker || undefined}
            className={clsx(m === speaker ? "-my-[7px] rounded-full bg-emerald-700 px-[16px] py-[5px] font-semibold text-white" : "text-mist/90", m === speaker && i === 0 && "-ml-[16px]")}
          >
            {m}
          </span>
        </span>
      ))}
    </p>
  );
}

/** Standart slayt iskeleti: üst çubuk (ekip + logo), bölüm etiketi, başlık, içerik, alt bilgi. */
export function SlideShell({
  section,
  title,
  lead,
  children,
  glow,
  className,
}: {
  section: string;
  title: ReactNode;
  lead?: ReactNode;
  children?: ReactNode;
  glow?: "center" | "left" | "right";
  className?: string;
}) {
  const { index, total } = useDeckEnv();
  return (
    <div className="absolute inset-0 overflow-hidden">
      <Backdrop glow={glow} />
      <div className="relative flex h-full flex-col px-[112px] pb-[56px] pt-[48px]">
        <div className="flex items-center justify-between border-b border-veil/15 pb-6">
          <TeamLine />
          <Logo />
        </div>
        <header className="mt-9 max-w-[1500px]">
          <p className="mb-4 font-mono text-[16px] uppercase tracking-[0.3em] text-azure">
            <span className="text-haze/85">{String(index + 1).padStart(2, "0")}</span>
            <span className="mx-3 text-haze/50">/</span>
            {section}
          </p>
          <h2 className="font-display text-[56px] font-semibold leading-[1.06] tracking-[-0.02em]">{title}</h2>
          {lead && <p className="mt-4 max-w-[1350px] text-[23px] leading-snug text-haze">{lead}</p>}
        </header>
        <main className={clsx("relative mt-9 min-h-0 flex-1", className)}>{children}</main>
        <footer className="mt-6 flex items-center justify-between font-mono text-[14px] tracking-[0.18em] text-haze/85">
          <span className="uppercase">{project.course}</span>
          <span>
            {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
          </span>
        </footer>
      </div>
    </div>
  );
}

/** Adım tabanlı görünürlük ile yumuşak giriş. */
export function Reveal({
  show = true,
  delay = 0,
  children,
  className,
  y = 16,
}: {
  show?: boolean;
  delay?: number;
  children: ReactNode;
  className?: string;
  y?: number;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      animate={show ? { opacity: 1, y: 0 } : { opacity: 0, y }}
      transition={{ duration: 0.5, delay: show ? delay : 0, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={clsx("glass rounded-3xl p-8", className)}>{children}</div>;
}
