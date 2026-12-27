"use client";

import clsx from "clsx";
import { Expand } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, type ReactNode } from "react";
import { SlideView } from "@/components/deck/SlideView";
import { Stage } from "@/components/deck/Stage";
import { useDeck } from "@/components/deck/useDeck";
import { blockAt, blocks, clock, driftAt, driftText, plannedUntil, roughly, slideInfo, type Person } from "@/live/flow";
import { SharedProvider, useLive, useServerNow } from "@/live/hooks";
import { cueAt, spokenStep, type SlideScript } from "@/live/script";
import { useWakeLock } from "@/live/wakeLock";
import { slides } from "@/slides";

const fullscreen = () => {
  if (document.fullscreenElement) void document.exitFullscreen();
  else void document.documentElement.requestFullscreen().catch(() => {});
};

/**
 * Konuşmacının yanındaki monitör için metin ekranı. Kim konuşuyorsa onun metnini
 * gösterir, bu yüzden tek monitör üç konuşmacıya yeter. Projektöre taşınmamalıdır: metni
 * herkes görür. Sunum kumandası bu pencere öndeyken de çalışır: ok tuşları perdeyi ilerletir.
 */
export function PrompterView({ person, script }: { person: Person; script: SlideScript[] }) {
  const { client, view } = useLive("speaker", person.id);
  const { pos, next, prev, total } = useDeck(slides, { syncHash: false, live: client });
  const now = useServerNow(view.offset);
  useWakeLock();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "f" || e.key === "F") return fullscreen();
      // Sunum kumandasının "başlat" düğmesi F5 gönderir; sayfa yenilenip tam ekrandan çıkmasın
      if (e.key === "F5" && document.fullscreenElement) return e.preventDefault();
      if (!view.connected) return;
      if (["ArrowRight", "ArrowDown", "PageDown", " ", "Enter"].includes(e.key)) next();
      else if (["ArrowLeft", "ArrowUp", "PageUp", "Backspace"].includes(e.key)) prev();
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [view.connected, next, prev]);

  if (view.denied) return <p className="speaker h-dvh p-10 text-[28px]">Oturum kapandı. Bu pencereyi kapatıp konuşmacı ekranından yeniden açın.</p>;
  if (!view.state) return <p className="speaker h-dvh p-10 text-[28px]">Sunuma bağlanıyor…</p>;

  const st = view.state;
  const { parts, seconds } = script[pos.index];
  const block = blockAt(pos.index);
  const mine = block.person.id === person.id;
  const spoken = spokenStep(parts, pos.step);
  const current = parts.filter((p) => p.kind !== "click" && p.step === spoken);
  const cue = cueAt(parts, pos.step);
  const clicks = cue ? cue.step + cue.count - pos.step : 0;

  // Bir sonraki okunacak bölüm: aynı slaytta ya da sonraki slaydın başında
  const laterStep = parts.find((p) => p.kind === "say" && p.step > spoken)?.step;
  const after = laterStep !== undefined ? parts.find((p) => p.kind === "say" && p.step === laterStep) : pos.index + 1 < total ? script[pos.index + 1].parts.find((p) => p.kind === "say") : undefined;
  const nextBlock = pos.index + 1 < total ? blockAt(pos.index + 1) : null;
  const handover = laterStep === undefined && nextBlock !== null && nextBlock !== block;

  const upcoming = blocks.find((b) => b.person.id === person.id && b.first > pos.index);
  const elapsed = st.startedAt && now ? (now - st.startedAt) / 1000 : null;
  const onSlide = now ? Math.max(0, (now - st.slideAt) / 1000) : 0;
  const drift = elapsed === null ? 0 : driftAt(pos.index, elapsed);
  const question = [...st.questions].reverse().find((q) => !q.answered);

  return (
    <div className="speaker flex h-dvh flex-col">
      <header className={clsx("flex shrink-0 items-center justify-between gap-8 px-[2.5vw] py-[1.6vh] text-[clamp(18px,2.9vh,40px)]", view.connected ? "bg-band text-white" : "bg-cue text-cueink")}>
        <p className="min-w-0 truncate font-display font-bold">
          {view.connected ? block.person.name : "Bağlantı koptu, yeniden deneniyor"}
          {view.connected && !mine && upcoming && (
            <span className="font-normal">
              {" "}
              · {person.short}, sana {upcoming.first - pos.index} slayt, yaklaşık {roughly(plannedUntil(upcoming.first) - plannedUntil(pos.index))}
            </span>
          )}
        </p>
        <p className="flex shrink-0 items-center gap-[2vw] tabular-nums">
          <span>{elapsed === null ? "Süre başlamadı" : `${clock(elapsed * 1000)} · ${driftText(drift)}`}</span>
          <button onClick={fullscreen} aria-label="Tam ekran (F)" title="Tam ekran (F)" className="rounded-lg p-2 hover:bg-white/15">
            <Expand />
          </button>
        </p>
      </header>

      <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)_27vw] gap-[2.5vw] px-[2.5vw] py-[2.5vh]">
        <main className="flex min-h-0 min-w-0 flex-col">
          <h1 className="flex shrink-0 items-center gap-[.6em] font-display text-[clamp(18px,3.2vh,46px)] font-extrabold">
            <span className="rounded-[.3em] bg-band px-[.5em] py-[.1em] tabular-nums text-white">{pos.index + 1}</span>
            {slideInfo[pos.index].title}
          </h1>
          <FitText signature={`${pos.index}.${pos.step}.${question?.id ?? ""}`}>
            {current.map((p) =>
              p.kind === "do" ? (
                <p key={p.text} className="mb-[.55em] rounded-[.3em] border border-cueink/40 px-[.6em] py-[.4em] text-[.8em] text-cueink">
                  <b>Perde bilgisayarında:</b> {p.text}
                </p>
              ) : (
                <p key={p.text} className="mb-[.55em]">
                  {p.text}
                </p>
              ),
            )}
            {cue && (
              <p className="rounded-[.3em] bg-cue px-[.6em] py-[.3em] text-[.85em] text-cueink">
                <b>{clicks > 1 ? `${clicks} kez ilerlet` : "İlerlet"}</b> {cue.text}
              </p>
            )}
          </FitText>
          <div className="shrink-0 border-t border-veil/20 pt-[1.6vh] text-[clamp(16px,2.6vh,36px)] leading-snug text-haze">
            {handover ? (
              <p className="font-semibold text-mist">Bu slayttan sonra {nextBlock.person.name} konuşacak.</p>
            ) : after ? (
              <p className="line-clamp-2">
                <b>Sonra:</b> {after.text}
              </p>
            ) : (
              <p>Sunumun son bölümü.</p>
            )}
          </div>
        </main>

        <aside className="flex min-h-0 min-w-0 flex-col gap-[2vh] text-[clamp(15px,2.3vh,32px)]">
          <div className="on-paper aspect-video shrink-0 overflow-hidden rounded-lg" inert>
            <SharedProvider client={client}>
              <Stage>
                <SlideView slide={slides[pos.index]} step={pos.step} index={pos.index} total={total} thumbnail />
              </Stage>
            </SharedProvider>
          </div>
          <div>
            <p className="tabular-nums text-haze">
              Bu slayt {clock(onSlide * 1000)} / {clock(seconds * 1000)}
            </p>
            <div className="mt-[.8vh] h-[1vh] overflow-hidden rounded-full bg-veil/12">
              <div className={clsx("h-full rounded-full", onSlide > seconds * 1.25 ? "bg-amber-600" : "bg-azure")} style={{ width: `${Math.min(100, (onSlide / seconds) * 100)}%` }} />
            </div>
          </div>
          {question && (
            <div className="min-h-0 overflow-hidden rounded-xl bg-cue p-[1.6vh] leading-snug text-cueink">
              <p className="font-bold">
                Hocadan soru, {question.index + 1}. slayt, {blockAt(question.index).person.short}
              </p>
              <p className="mt-[.6vh] line-clamp-6 break-words">{question.text}</p>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

/** Metni bulunduğu alana sığan en büyük puntoyla yazar. */
function FitText({ signature, children }: { signature: string; children: ReactNode }) {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const o = outer.current;
    const el = inner.current;
    if (!o || !el) return;
    const fit = () => {
      let lo = 16;
      let hi = Math.max(lo, Math.min(o.clientHeight * 0.13, o.clientWidth * 0.052));
      for (let i = 0; i < 9; i++) {
        const mid = (lo + hi) / 2;
        el.style.fontSize = `${mid}px`;
        if (el.scrollHeight <= o.clientHeight) lo = mid;
        else hi = mid;
      }
      el.style.fontSize = `${lo}px`;
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(o);
    return () => ro.disconnect();
  }, [signature]);

  return (
    <div ref={outer} className="my-[2vh] min-h-0 flex-1 overflow-hidden">
      <div ref={inner} className="leading-[1.38]">
        {children}
      </div>
    </div>
  );
}
