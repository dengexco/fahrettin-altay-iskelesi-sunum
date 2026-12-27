"use client";

import clsx from "clsx";
import type { ReactNode } from "react";
import type { Question } from "@/live/types";

/** Bağlantı noktası + metin */
export function Dot({ on, children }: { on: boolean; children: ReactNode }) {
  return (
    <span className="flex items-center gap-1.5 whitespace-nowrap">
      <span className={clsx("h-2 w-2 shrink-0 rounded-full", on ? "bg-emerald-600" : "bg-amber-600")} />
      {children}
    </span>
  );
}

/** Bekleyenler önce, kendi içinde eskiden yeniye */
export const sortQuestions = (qs: Question[]) => [...qs].sort((a, b) => Number(a.answered) - Number(b.answered) || a.at - b.at);
