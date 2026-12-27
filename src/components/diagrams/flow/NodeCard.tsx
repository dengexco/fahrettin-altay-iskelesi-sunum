import clsx from "clsx";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { TONES } from "./tones";
import type { Tone } from "./types";

/** Diyagram düğümü için standart kart içeriği. */
export function NodeCard({
  icon: Icon,
  title,
  sub,
  eyebrow,
  core,
  tone = "azure",
  className,
  children,
}: {
  icon?: LucideIcon;
  title: ReactNode;
  sub?: ReactNode;
  eyebrow?: string;
  core?: boolean;
  tone?: Tone;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div className={clsx("flex h-full w-full items-center gap-4 rounded-2xl px-6", core ? "card-active" : "card", className)}>
      {Icon && (
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl" style={{ background: `${TONES[tone]}1f`, color: TONES[tone] }}>
          <Icon size={24} strokeWidth={1.8} />
        </div>
      )}
      <div className="min-w-0">
        {eyebrow && <p className="mb-1 font-mono text-[13px] uppercase tracking-[0.22em] text-haze/80">{eyebrow}</p>}
        <p className="font-display text-[22px] font-semibold leading-tight">{title}</p>
        {sub && <p className="mt-1 text-[16px] leading-snug text-haze">{sub}</p>}
        {children}
      </div>
    </div>
  );
}

/** Karar düğümü (eşkenar dörtgen). */
export function DiamondShape({ w, h, children }: { w: number; h: number; children: ReactNode }) {
  return (
    <div className="relative flex h-full w-full items-center justify-center">
      <svg className="absolute inset-0" viewBox={`0 0 ${w} ${h}`} width={w} height={h}>
        <polygon points={`${w / 2},2 ${w - 2},${h / 2} ${w / 2},${h - 2} 2,${h / 2}`} fill="#fffaf0" stroke={`${TONES.amber}b3`} strokeWidth={1.6} strokeLinejoin="round" />
      </svg>
      <div className="relative px-10 text-center">{children}</div>
    </div>
  );
}
