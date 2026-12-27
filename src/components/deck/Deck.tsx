"use client";

import clsx from "clsx";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  Expand,
  Keyboard,
  LayoutGrid,
  MonitorSpeaker,
  Shrink,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { LiveView } from "@/live/client";
import { SharedProvider, useLive } from "@/live/hooks";
import { useWakeLock } from "@/live/wakeLock";
import { slides } from "@/slides";
import { ProjectorButton } from "../live/ScreenPicker";
import { AnimatedSlide } from "./AnimatedSlide";
import { Overview } from "./Overview";
import { useDeck } from "./useDeck";

const SHORTCUTS: [string, string][] = [
  ["→ / Boşluk / PgDn", "Sonraki adım"],
  ["← / PgUp", "Önceki adım"],
  ["Home / End", "İlk / son slayt"],
  ["O / Esc", "Genel bakış"],
  ["F", "Tam ekran"],
  ["P", "Sunucu görünümü (notlar + süre)"],
  ["B", "Ekranı karart"],
  ["?", "Kısayollar"],
];

export function Deck() {
  const { client, view } = useLive("stage");
  const { pos, direction, next, prev, go, slide, total } = useDeck(slides, { syncHash: true, live: client });
  const [overview, setOverview] = useState(false);
  const [blackout, setBlackout] = useState(false);
  const [help, setHelp] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [uiVisible, setUiVisible] = useState(true);
  const idleTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const touchX = useRef<number | null>(null);
  useWakeLock();

  const toggleFullscreen = useCallback(() => {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen().catch(() => {});
  }, []);

  const openPresenter = useCallback(() => {
    window.open("/presenter", "dengex-presenter", "width=1400,height=860");
  }, []);

  useEffect(() => {
    const onFs = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFs);
    return () => document.removeEventListener("fullscreenchange", onFs);
  }, []);

  // Fare hareketsizken arayüzü gizle
  const poke = useCallback(() => {
    setUiVisible(true);
    clearTimeout(idleTimer.current);
    idleTimer.current = setTimeout(() => setUiVisible(false), 2600);
  }, []);
  useEffect(() => {
    idleTimer.current = setTimeout(() => setUiVisible(false), 2600);
    return () => clearTimeout(idleTimer.current);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key;
      // Sunum kumandasının "başlat" düğmesi F5 gönderir; sayfa yenilenip tam ekrandan çıkmasın
      if (k === "F5" && document.fullscreenElement) {
        e.preventDefault();
        return;
      }
      if (overview) {
        if (k === "Escape" || k === "o" || k === "O") setOverview(false);
        return;
      }
      if (blackout && k !== "b" && k !== "B") {
        setBlackout(false);
        return;
      }
      switch (k) {
        case "ArrowRight":
        case "ArrowDown":
        case "PageDown":
        case " ":
        case "Enter":
          e.preventDefault();
          next();
          break;
        case "ArrowLeft":
        case "ArrowUp":
        case "PageUp":
        case "Backspace":
          e.preventDefault();
          prev();
          break;
        case "Home":
          go(0);
          break;
        case "End":
          go(total - 1);
          break;
        case "o":
        case "O":
        case "Escape":
          if (help) setHelp(false);
          else setOverview(true);
          break;
        case "f":
        case "F":
          toggleFullscreen();
          break;
        case "p":
        case "P":
          openPresenter();
          break;
        case "b":
        case "B":
        case ".":
          setBlackout((v) => !v);
          break;
        case "?":
          setHelp((v) => !v);
          break;
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [overview, blackout, help, next, prev, go, total, toggleFullscreen, openPresenter]);

  const progress = (pos.index + ((pos.step + 1) / ((slide.steps ?? 0) + 1))) / total;

  return (
    <div
      className={clsx("fixed inset-0 select-none bg-ink-950", !uiVisible && "cursor-none")}
      onMouseMove={poke}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current == null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(dx) > 50) (dx < 0 ? next : prev)();
        touchX.current = null;
      }}
    >
      <SharedProvider client={client}>
        <AnimatedSlide slide={slide} step={pos.step} index={pos.index} total={total} direction={direction} />
      </SharedProvider>

      {/* İlerleme çubuğu */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 h-[3px] bg-veil/10">
        <motion.div
          className="bg-brand h-full origin-left"
          animate={{ scaleX: progress }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>

      {/* Kontroller */}
      <div
        className={clsx(
          "fixed bottom-5 right-5 flex items-center gap-1 rounded-2xl p-1.5 transition-opacity duration-300 glass",
          uiVisible ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      >
        <LiveBadge view={view} />
        <HudButton label="Önceki" onClick={prev}>
          <ChevronLeft size={18} />
        </HudButton>
        <span className="min-w-16 text-center font-mono text-xs tabular-nums text-haze">
          {String(pos.index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
        </span>
        <HudButton label="Sonraki" onClick={next}>
          <ChevronRight size={18} />
        </HudButton>
        <span className="mx-1 h-5 w-px bg-veil/12" />
        <HudButton label="Genel bakış (O)" onClick={() => setOverview(true)}>
          <LayoutGrid size={16} />
        </HudButton>
        <HudButton label="Sunucu görünümü (P)" onClick={openPresenter}>
          <MonitorSpeaker size={16} />
        </HudButton>
        <HudButton label="Kısayollar (?)" onClick={() => setHelp((v) => !v)}>
          <Keyboard size={16} />
        </HudButton>
        <ProjectorButton />
        <HudButton label="Tam ekran (F)" onClick={toggleFullscreen}>
          {fullscreen ? <Shrink size={16} /> : <Expand size={16} />}
        </HudButton>
      </div>

      <AnimatePresence>
        {help && (
          <motion.div
            className="glass fixed bottom-20 right-5 z-30 w-80 rounded-2xl p-5"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
          >
            <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.25em] text-azure">Kısayollar</p>
            <ul className="space-y-2 text-sm">
              {SHORTCUTS.map(([k, v]) => (
                <li key={k} className="flex justify-between gap-4">
                  <kbd className="font-mono text-xs text-mist">{k}</kbd>
                  <span className="text-right text-haze">{v}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {overview && (
          <Overview
            slides={slides}
            current={pos.index}
            onClose={() => setOverview(false)}
            onPick={(i) => {
              go(i);
              setOverview(false);
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {blackout && (
          <motion.div
            className="fixed inset-0 z-50 bg-black"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setBlackout(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function HudButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      title={label}
      aria-label={label}
      className="flex h-9 w-9 items-center justify-center rounded-xl text-haze transition hover:bg-veil/12 hover:text-mist"
    >
      {children}
    </button>
  );
}

/** Canlı bağlantının durumu; yalnızca fare oynayınca kontrollerle birlikte görünür. */
function LiveBadge({ view }: { view: LiveView }) {
  if (view.denied)
    return (
      <Link href="/?sonra=/perde" className="mx-2 text-xs font-medium text-rose-700 underline">
        Oturum kapandı, giriş yap
      </Link>
    );
  const p = view.state?.presence;
  const speakers = p ? Object.keys(p.speakers).length : 0;
  const text = view.connected ? `Canlı · ${speakers} konuşmacı · ${p?.teacher ? "hoca bağlı" : "hoca yok"}` : "Bağlantı yok, sunum yerelde sürüyor";
  return (
    <span className="mx-2 flex items-center gap-2 whitespace-nowrap text-xs text-haze">
      <span className={clsx("h-2 w-2 rounded-full", view.connected ? "bg-emerald-600" : "bg-amber-600")} />
      {text}
    </span>
  );
}
