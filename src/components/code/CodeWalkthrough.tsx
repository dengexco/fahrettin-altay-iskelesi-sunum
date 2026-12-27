"use client";

import clsx from "clsx";
import { motion } from "framer-motion";
import { FileCode2 } from "lucide-react";
import { Fragment, type ReactNode } from "react";
import code from "@/data/code.json";

export interface WalkStep {
  /** Vurgulanacak ilk satırda geçen metin */
  from: string;
  /** Vurgulanacak son satırda geçen metin (yoksa tek satır) */
  to?: string;
  title: string;
  body: ReactNode;
}

const KW = new Set([
  "def", "return", "for", "in", "if", "else", "elif", "while", "break", "import", "from", "as", "with",
  "not", "and", "or", "is", "None", "True", "False", "lambda", "class", "global", "continue", "pass",
]);
const BUILTIN = new Set(["range", "len", "max", "min", "sum", "float", "int", "open", "print", "sorted", "zip", "abs", "enumerate"]);

/** Basit Python sözdizimi renklendirici. */
function highlight(line: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /(#.*$)|(f?"(?:[^"\\]|\\.)*"|f?'(?:[^'\\]|\\.)*')|(\b\d+(?:\.\d+)?\b)|([A-Za-z_][A-Za-z0-9_]*)|(\s+)|(.)/g;
  let m: RegExpExecArray | null;
  let prev = "";
  let k = 0;
  while ((m = re.exec(line))) {
    const [tok, comment, str, numb, ident] = m;
    let cls = "";
    if (comment) cls = "text-haze/85 italic";
    else if (str) cls = "text-emerald-800";
    else if (numb) cls = "text-amber-800";
    else if (ident) {
      if (KW.has(ident)) cls = "text-lilac";
      else if (prev === "def") cls = "text-sky font-semibold";
      else if (BUILTIN.has(ident)) cls = "text-azure";
      else if (/^[A-Z][A-Z0-9_]+$/.test(ident)) cls = "text-amber-800";
      else if (line[re.lastIndex] === "(") cls = "text-sky";
    }
    out.push(cls ? <span key={k++} className={cls}>{tok}</span> : <Fragment key={k++}>{tok}</Fragment>);
    if (ident) prev = ident;
  }
  return out;
}

const ALL: string[] = code.lines;

function locate(text: string, fromIdx = 0) {
  return ALL.findIndex((l, i) => i >= fromIdx && l.includes(text));
}

/**
 * Ekibin programından bir bölümü (satır aralığı) gösterir ve adım adım ilgili
 * satırları vurgulayarak açıklar. Satır numaraları gerçek dosyanınkilerdir.
 */
export function CodeWalkthrough({
  from,
  to,
  steps,
  step,
  fontSize = 17,
  codeWidth = 1100,
}: {
  /** Gösterilecek ilk satırda geçen metin */
  from: string;
  /** Gösterilecek son satırda geçen metin */
  to: string;
  steps: WalkStep[];
  step: number;
  fontSize?: number;
  /** Kod panelinin genişliği (px) */
  codeWidth?: number;
}) {
  const first = Math.max(0, locate(from));
  const lastFound = locate(to, first);
  const last = lastFound < 0 ? ALL.length - 1 : lastFound;
  const lines = ALL.slice(first, last + 1);

  const ranges = steps.map((s) => {
    const a = lines.findIndex((l) => l.includes(s.from));
    if (a < 0) return [-1, -1] as const;
    const b = s.to ? lines.findIndex((l, i) => i >= a && l.includes(s.to!)) : a;
    return [a, b < 0 ? a : b] as const;
  });
  const active = Math.min(step, steps.length - 1);
  const [ha, hb] = ranges[active] ?? [-1, -1];
  const lineH = Math.round(fontSize * 1.55);

  return (
    <div className="grid h-full gap-7" style={{ gridTemplateColumns: `${codeWidth}px 1fr` }}>
      <div className="code-panel relative flex min-h-0 flex-col overflow-hidden rounded-2xl">
        <div className="flex items-center justify-between border-b border-veil/15 px-6 py-3">
          <div className="flex items-center gap-3 font-mono text-[15px] text-haze">
            <span className="flex gap-1.5">
              <span className="h-3 w-3 rounded-full bg-veil/25" />
              <span className="h-3 w-3 rounded-full bg-veil/25" />
              <span className="h-3 w-3 rounded-full bg-veil/25" />
            </span>
            <FileCode2 size={16} className="ml-2 text-azure" />
            {code.file}
          </div>
          <span className="font-mono text-[14px] text-haze/85">
            satır {first + 1}–{last + 1}
          </span>
        </div>
        <div className="relative min-h-0 flex-1 overflow-hidden py-4">
          {ha >= 0 && (
            <motion.div
              className="absolute inset-x-0 border-l-[3px] border-azure bg-azure/[0.1]"
              initial={false}
              animate={{ top: 16 + ha * lineH, height: (hb - ha + 1) * lineH }}
              transition={{ type: "spring", stiffness: 260, damping: 30 }}
            />
          )}
          <pre className="relative font-mono" style={{ fontSize, lineHeight: `${lineH}px` }}>
            {lines.map((l, i) => {
              const on = ha < 0 || (i >= ha && i <= hb);
              return (
                <div key={i} className={clsx("flex transition-opacity duration-300", on ? "opacity-100" : "opacity-55")}>
                  <span className="w-[60px] shrink-0 select-none pr-5 text-right text-haze/70">{first + i + 1}</span>
                  <span className="whitespace-pre text-mist/95">{highlight(l)}</span>
                </div>
              );
            })}
          </pre>
        </div>
      </div>

      <div className="flex min-h-0 flex-col gap-2.5">
        {steps.map((s, i) => (
          <motion.div
            key={i}
            animate={{ opacity: i === active ? 1 : i < active ? 0.6 : 0.35 }}
            className={clsx("rounded-2xl px-6 py-3.5", i === active ? "card-active" : "card")}
          >
            <p className="flex items-baseline gap-3">
              <span className="font-mono text-[14px] text-azure">{String(i + 1).padStart(2, "0")}</span>
              <span className="font-display text-[21px] font-semibold leading-tight">{s.title}</span>
            </p>
            {i === active && <div className="mt-2 text-[17.5px] leading-snug text-haze">{s.body}</div>}
          </motion.div>
        ))}
      </div>
    </div>
  );
}
