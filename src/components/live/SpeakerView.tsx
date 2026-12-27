"use client";

import clsx from "clsx";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { SlideView } from "@/components/deck/SlideView";
import { Stage } from "@/components/deck/Stage";
import type { DeckPosition } from "@/components/deck/types";
import { useDeck } from "@/components/deck/useDeck";
import type { LiveClient, LiveView } from "@/live/client";
import { blockAt, blocks, clock, driftAt, driftText, plannedUntil, roughly, slideInfo, type Block, type Person } from "@/live/flow";
import { SharedProvider, useLive, useServerNow } from "@/live/hooks";
import { SCALES, setReading, useReading } from "@/live/reading";
import { cueAt, spokenStep, type Glossary, type Part, type SlideScript } from "@/live/script";
import type { Question } from "@/live/types";
import { useWakeLock } from "@/live/wakeLock";
import { slides } from "@/slides";
import { Dot, sortQuestions } from "./parts";
import { PrompterLauncher } from "./ScreenPicker";

type Tab = "live" | "text" | "questions";

const wideQuery = "(min-width: 1024px)";
const useWide = () =>
  useSyncExternalStore(
    (fn) => {
      const m = window.matchMedia(wideQuery);
      m.addEventListener("change", fn);
      return () => m.removeEventListener("change", fn);
    },
    () => window.matchMedia(wideQuery).matches,
    () => false,
  );

export function SpeakerView({ person, script, glossary }: { person: Person; script: SlideScript[]; glossary: Glossary }) {
  const { client, view } = useLive("speaker", person.id);
  const { pos, next, prev, go, total } = useDeck(slides, { syncHash: false, live: client });
  const now = useServerNow(view.offset);
  const [tab, setTab] = useState<Tab>("live");
  /** Sırası olmayan konuşmacı kontrolü bilerek alır; izin o bölüm için geçerlidir. */
  const [takenFor, setTakenFor] = useState<Block | null>(null);
  const { scale } = useReading();
  useWakeLock();

  const block = blockAt(pos.index);
  const mine = block.person.id === person.id;
  const control = view.connected && (mine || takenFor === block);

  useEffect(() => {
    if (!control) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && e.target.closest("input, textarea")) return;
      if (["ArrowRight", "PageDown"].includes(e.key)) next();
      else if (["ArrowLeft", "PageUp"].includes(e.key)) prev();
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [control, next, prev]);

  if (view.denied)
    return (
      <p className="speaker h-dvh p-6 text-[18px]">
        Oturum kapandı.{" "}
        <a href={`/?sonra=/konusmaci/${person.id}`} className="font-semibold text-azure underline">
          Yeniden giriş yap
        </a>
      </p>
    );
  if (!view.state) return <p className="speaker h-dvh p-6 text-[18px]">Sunuma bağlanıyor…</p>;

  const st = view.state;
  const reading = { "--k": scale } as CSSProperties;
  const open = st.questions.filter((q) => !q.answered).length;
  const tabs: [Tab, string][] = [
    ["live", "Canlı"],
    ["text", "Metnim"],
    ["questions", open ? `Sorular (${open})` : "Sorular"],
  ];

  return (
    <div className="speaker flex h-dvh flex-col" style={reading}>
      <header className="shrink-0 bg-band text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 pt-3 text-[15px]">
          <span className="font-display text-[24px] font-extrabold leading-tight tracking-tight">{person.short}</span>
          <span className="flex gap-3">
            {view.connected ? (
              <>
                <Dot on={st.presence.stage > 0}>{st.presence.stage ? "Perde" : "Perde yok"}</Dot>
                <Dot on={st.presence.teacher > 0}>{st.presence.teacher ? "Hoca" : "Hoca yok"}</Dot>
              </>
            ) : (
              <Dot on={false}>Bağlantı koptu, yeniden deneniyor</Dot>
            )}
          </span>
        </div>
        <div role="tablist" className="mx-auto mt-1 flex max-w-6xl px-2">
          {tabs.map(([k, label]) => (
            <button
              key={k}
              role="tab"
              aria-selected={tab === k}
              onClick={() => setTab(k)}
              className={clsx("min-h-12 flex-1 border-b-4 font-display text-[16px] font-bold", tab === k ? "border-[#ffb066]" : "border-transparent text-white/85")}
            >
              {label}
            </button>
          ))}
        </div>
        <Turn person={person} block={block} mine={mine} index={pos.index} />
      </header>

      <main className="min-h-0 flex-1 overflow-y-auto">
        {tab === "live" && <Live key={pos.index} pos={pos} script={script} person={person} mine={mine} view={view} now={now} client={client} total={total} onQuestions={() => setTab("questions")} />}
        {tab === "text" && <MyText person={person} script={script} glossary={glossary} client={client} />}
        {tab === "questions" && <Questions questions={st.questions} person={person} script={script} client={client} canShow={control} onShow={(i) => go(i)} />}
      </main>

      <footer className="shrink-0 border-t border-veil/25 pb-[env(safe-area-inset-bottom)]">
        <div className="mx-auto flex max-w-6xl gap-2 p-3">
          {mine || takenFor === block ? (
            <>
              <button onClick={prev} disabled={!control} aria-label="Geri" className="flex h-14 w-20 shrink-0 items-center justify-center rounded-xl bg-tint disabled:opacity-40">
                <ChevronLeft />
              </button>
              <button onClick={next} disabled={!control || (pos.index === total - 1 && pos.step >= (slides[pos.index].steps ?? 0))} className="flex h-14 min-w-0 flex-1 items-center justify-center gap-1 rounded-xl bg-band px-3 text-[17px] font-semibold text-white disabled:opacity-40">
                <span className="truncate">{nextLabel(pos, script)}</span>
                <ChevronRight className="shrink-0" />
              </button>
            </>
          ) : (
            <button onClick={() => setTakenFor(block)} className="h-14 flex-1 rounded-xl bg-tint text-[16px] font-medium">
              Perdeyi ben ilerleteyim
            </button>
          )}
        </div>
      </footer>
    </div>
  );
}

/** İleri düğmesi ne yapacağını söyler. */
function nextLabel(pos: DeckPosition, script: SlideScript[]) {
  const max = slides[pos.index].steps ?? 0;
  if (pos.step < max) {
    const cue = cueAt(script[pos.index].parts, pos.step);
    return cue ? cue.text : "İleri";
  }
  const n = slideInfo[pos.index + 1];
  return n ? `${pos.index + 2}. slayt: ${n.title}` : "Sunum bitti";
}

/** Sıra kimde, bana ne kadar var? */
function Turn({ person, block, mine, index }: { person: Person; block: Block; mine: boolean; index: number }) {
  const upcoming = blocks.find((b) => b.person.id === person.id && b.first > index);
  if (mine) {
    const left = block.last - index;
    const after = blocks[blocks.indexOf(block) + 1];
    return (
      <p className="bg-emerald-700 px-4 py-2.5 text-center text-[17px] font-semibold text-white">
        Sıra sende{left ? ` · bölümünde ${left} slayt daha var` : after ? ` · bu slayttan sonra ${after.person.short} konuşacak` : " · son slayt"}
      </p>
    );
  }
  if (!upcoming) return <p className="bg-tint px-4 py-2.5 text-center text-[17px]">{block.person.short} anlatıyor. Senin bölümlerin bitti.</p>;
  const slidesLeft = upcoming.first - index;
  if (slidesLeft === 1)
    return <p className="bg-cue px-4 py-2.5 text-center text-[17px] font-semibold text-cueink">Hazırlan, bir sonraki slayt senin</p>;
  return (
    <p className="bg-tint px-4 py-2.5 text-center text-[17px]">
      {block.person.short} anlatıyor. Sana {slidesLeft} slayt var, yaklaşık {roughly(plannedUntil(upcoming.first) - plannedUntil(index))}
    </p>
  );
}

function Live({ pos, script, person, mine, view, now, client, total, onQuestions }: { pos: DeckPosition; script: SlideScript[]; person: Person; mine: boolean; view: LiveView; now: number; client: LiveClient; total: number; onQuestions: () => void }) {
  const wide = useWide();
  const [preview, setPreview] = useState(false);
  const st = view.state!;
  const cur = script[pos.index];
  const upcoming = blocks.find((b) => b.person.id === person.id && b.first > pos.index);
  const pending = st.questions.filter((q) => !q.answered);
  const nextIndex = pos.index + 1;
  const nextBlock = nextIndex < total ? blockAt(nextIndex) : null;

  const stage = (
    <div className="on-paper aspect-video overflow-hidden rounded-lg" inert>
      <SharedProvider client={client}>
        <Stage>
          <SlideView slide={slides[pos.index]} step={pos.step} index={pos.index} total={total} thumbnail />
        </Stage>
      </SharedProvider>
    </div>
  );

  return (
    <div className="mx-auto grid max-w-6xl gap-x-10 px-5 py-5 lg:grid-cols-[minmax(0,1fr)_400px]">
      <div className="min-w-0">
        {pending.length > 0 && (
          <button onClick={onQuestions} className="mb-4 block w-full rounded-xl bg-cue px-4 py-3 text-left text-[17px] text-cueink">
            <b>Hocadan soru:</b> {pending[pending.length - 1].text}
          </button>
        )}
        <Pace st={st} pos={pos} seconds={cur.seconds} now={now} client={client} />
        <SlideHeading as="h1" slide={cur} className="mt-5" />
        {mine ? (
          <>
            <ScriptText slide={cur} step={pos.step} />
            <Prepared qa={cur.qa} />
            <ReadingControls className="mt-8" />
          </>
        ) : (
          <>
            <p className="mt-3 text-[18px] leading-relaxed text-haze">{slideInfo[pos.index].summary}</p>
            {upcoming && (
              <section className="mt-8 border-t border-veil/25 pt-5">
                <h2 className="text-[17px] font-semibold text-azure">Senin sıradaki slaydın</h2>
                <SlideHeading as="p" slide={script[upcoming.first]} className="mt-3" />
                <ScriptText slide={script[upcoming.first]} step={null} />
                <Prepared qa={script[upcoming.first].qa} />
                <ReadingControls className="mt-8" />
              </section>
            )}
          </>
        )}
      </div>

      <aside className="mt-8 min-w-0 lg:mt-0">
        {wide && <PrompterLauncher url={`/konusmaci/${person.id}/ekran`} />}
        {!wide && (
          <button onClick={() => setPreview((v) => !v)} aria-expanded={preview} className="mb-3 min-h-11 text-[16px] font-semibold text-azure underline">
            {preview ? "Slaydı gizle" : "Perdedeki slaydı göster"}
          </button>
        )}
        {(wide || preview) && stage}
        {nextBlock && (
          <div className="mt-5 border-t border-veil/25 pt-4">
            <h2 className="text-[15px] text-haze">{nextBlock.person.id === blockAt(pos.index).person.id ? "Sonraki slayt" : `Sonraki slayt, ${nextBlock.person.short} anlatacak`}</h2>
            <p className="mt-0.5 font-display text-[19px] font-semibold">
              {nextIndex + 1}. {slideInfo[nextIndex].title}
            </p>
            <p className="mt-1 text-[16px] leading-snug text-haze">{slideInfo[nextIndex].summary}</p>
          </div>
        )}
      </aside>
    </div>
  );
}

/** Süre: toplam, slayt ve plana göre durum. Başlamadıysa başlatma düğmesi. */
function Pace({ st, pos, seconds, now, client }: { st: NonNullable<LiveView["state"]>; pos: DeckPosition; seconds: number; now: number; client: LiveClient }) {
  const [error, setError] = useState<string | null>(null);
  if (st.startedAt === null)
    return (
      <div>
        <button onClick={async () => setError(await client.send({ type: "start" }))} className="h-12 w-full rounded-xl bg-emerald-700 text-[17px] font-semibold text-white">
          Süreyi başlat
        </button>
        <p className="mt-2 text-[15px] text-haze">{error ?? "Basmazsan 2. slayda geçilince kendiliğinden başlar."}</p>
      </div>
    );
  if (!now) return <div className="h-11" />;
  const elapsed = (now - st.startedAt) / 1000;
  const onSlide = Math.max(0, (now - st.slideAt) / 1000);
  const drift = driftAt(pos.index, elapsed);
  return (
    <div className="text-[15px] tabular-nums text-haze">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <span className="text-[22px] font-semibold text-mist">{clock(elapsed * 1000)}</span>
        <span className={clsx(drift > 60 && "font-semibold text-cueink")}>
          {driftText(drift)}
        </span>
        <span>
          Bu slayt {clock(onSlide * 1000)} / {clock(seconds * 1000)}
        </span>
      </div>
      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-veil/12">
        <div className={clsx("h-full rounded-full", onSlide > seconds * 1.25 ? "bg-amber-600" : "bg-azure")} style={{ width: `${Math.min(100, (onSlide / seconds) * 100)}%` }} />
      </div>
    </div>
  );
}

/**
 * Konuşma metni. `step` verilirse o an okunacak bölüm öne çıkar ve ekranda ortalanır;
 * null ise (hazırlık) metin düz gösterilir.
 */
function ScriptText({ slide, step }: { slide: SlideScript; step: number | null }) {
  const { short } = useReading();
  const parts: Part[] = slide.parts;
  const active = step === null ? null : spokenStep(parts, step);
  const nextCue = step === null ? undefined : cueAt(parts, step);
  const first = parts.findIndex((p) => p.kind !== "click" && p.step === active);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (active) ref.current?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [active]);

  if (short)
    return (
      <div className="mt-4 space-y-4">
        <p className="text-[calc(20px*var(--k,1))] leading-[1.52]">{slideInfo[slide.no - 1].summary}</p>
        {nextCue && <Cue text={nextCue.text} times={nextCue.step + nextCue.count - step!} state="next" />}
      </div>
    );

  return (
    <div className="mt-4 space-y-4">
      {parts.map((p, i) => {
        if (p.kind === "click") {
          const done = step !== null && step >= p.step + p.count;
          const isNext = p === nextCue;
          const left = isNext && step !== null ? p.step + p.count - step : p.count;
          return <Cue key={i} text={p.text} times={left} state={isNext || step === null ? "next" : done ? "done" : "later"} />;
        }
        const state = active === null ? "plain" : p.step === active ? "now" : p.step < active ? "past" : "later";
        return (
          <div key={i} ref={i === first ? ref : undefined} className={clsx("transition-opacity", state === "past" && "opacity-45")}>
            {p.kind === "do" ? (
              <p className="rounded-[9px] border border-cueink/40 px-3.5 py-2.5 text-[calc(17px*var(--k,1))] leading-snug text-cueink">
                <b>Perde bilgisayarında:</b> {p.text}
              </p>
            ) : (
              <p className={clsx("leading-[1.55]", state === "now" ? "text-[calc(22px*var(--k,1))]" : state === "plain" ? "text-[calc(20px*var(--k,1))]" : "text-[calc(18px*var(--k,1))] text-haze")}>{p.text}</p>
            )}
          </div>
        );
      })}
    </div>
  );
}

function Prepared({ qa }: { qa: SlideScript["qa"] }) {
  if (!qa.length) return null;
  return (
    <section className="mt-6 rounded-xl bg-tint px-4 pb-1.5 pt-3">
      <h2 className="text-[15px] font-semibold text-azure">Sorulursa</h2>
      <Answers qa={qa} />
    </section>
  );
}

function Answers({ qa }: { qa: SlideScript["qa"] }) {
  return qa.map((x) => (
    <details key={x.q} className="border-veil/25 text-[calc(17px*var(--k,1))] [&+details]:border-t">
      <summary className="min-h-11 cursor-pointer py-2.5 font-semibold leading-snug">{x.q}</summary>
      <p className="pb-3 leading-relaxed">{x.a}</p>
    </details>
  ));
}

/** Turuncu kutu: burada perde ilerletilir. */
function Cue({ text, times, state }: { text: string; times: number; state: "next" | "later" | "done" }) {
  return (
    <p className={clsx("rounded-[9px] px-3.5 py-2 text-[calc(16px*var(--k,1))] leading-snug", state === "next" ? "bg-cue text-cueink" : "bg-tint text-haze", state === "done" && "opacity-45")}>
      <b>{times > 1 ? `${times} kez ilerlet` : "İlerlet"}</b> {text}
    </p>
  );
}

/** Mavi karede slayt numarası, yanında başlık ve süre */
function SlideHeading({ slide, as: Tag, className }: { slide: SlideScript; as: "h1" | "p"; className?: string }) {
  const clicks = slides[slide.no - 1].steps ?? 0;
  return (
    <div className={clsx("flex items-center gap-3.5", className)}>
      <Badge no={slide.no} />
      <div className="min-w-0">
        <Tag className="font-display text-[23px] font-extrabold leading-tight">{slideInfo[slide.no - 1].title}</Tag>
        <p className="text-[15px] text-haze">
          yaklaşık {roughly(slide.seconds)}
          {clicks > 0 && ` · ${clicks} tıklama`}
        </p>
      </div>
    </div>
  );
}

function Badge({ no }: { no: number }) {
  return <span className="min-w-[58px] shrink-0 rounded-[10px] bg-band px-2 py-1.5 text-center font-display text-[27px] font-extrabold leading-[1.1] tabular-nums text-white">{no}</span>;
}

function ReadingControls({ className }: { className?: string }) {
  const { scale, short } = useReading();
  const i = SCALES.indexOf(scale);
  const button = "min-h-[46px] min-w-[50px] px-4 font-semibold disabled:opacity-35 aria-pressed:bg-band aria-pressed:text-white";
  return (
    <div className={clsx("flex flex-wrap gap-2.5 text-[17px]", className)}>
      <div className="flex overflow-hidden rounded-[10px] border border-veil/40">
        <button aria-pressed={!short} onClick={() => setReading({ short: false })} className={button}>
          Tam metin
        </button>
        <button aria-pressed={short} onClick={() => setReading({ short: true })} className={button}>
          Kısa
        </button>
      </div>
      <div className="flex overflow-hidden rounded-[10px] border border-veil/40">
        <button aria-label="Yazıyı küçült" disabled={i <= 0} onClick={() => setReading({ scale: SCALES[i - 1] })} className={button}>
          A−
        </button>
        <button aria-label="Yazıyı büyüt" disabled={i >= SCALES.length - 1} onClick={() => setReading({ scale: SCALES[i + 1] })} className={button}>
          A+
        </button>
      </div>
    </div>
  );
}

function MyText({ person, script, glossary, client }: { person: Person; script: SlideScript[]; glossary: Glossary; client: LiveClient }) {
  return (
    <div className="mx-auto max-w-3xl px-5 py-6">
      <ReadingControls className="mb-7" />
      <details className="border-b border-veil/25 pb-4 text-[17px]">
        <summary className="cursor-pointer font-display text-[20px] font-bold">Önce bunları bil</summary>
        <dl className="mt-3 space-y-3">
          {glossary.map((g) => (
            <div key={g.term}>
              <dt className="font-semibold">{g.term}</dt>
              <dd className="leading-relaxed text-haze">{g.text}</dd>
            </div>
          ))}
        </dl>
      </details>
      {blocks
        .filter((b) => b.person.id === person.id)
        .map((b) => (
          <section key={b.first} className="mt-7">
            <h2 className="font-display text-[26px] font-extrabold leading-tight">{b.title}</h2>
            <p className="text-[16px] text-haze">
              Slayt {b.first + 1}–{b.last + 1}, yaklaşık {roughly(b.seconds)}
            </p>
            <div className="mt-2">
              {script.slice(b.first, b.last + 1).map((s) => (
                <details key={s.no} className="border-t border-veil/25 py-4">
                  <summary className="cursor-pointer list-none [&::-webkit-details-marker]:hidden">
                    <SlideHeading as="p" slide={s} />
                  </summary>
                  <ScriptText slide={s} step={null} />
                  <Prepared qa={s.qa} />
                </details>
              ))}
            </div>
          </section>
        ))}
      <Reset client={client} />
    </div>
  );
}

function Reset({ client }: { client: LiveClient }) {
  const [asking, setAsking] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  return (
    <section className="mt-10 border-t border-veil/25 pt-5 text-[16px]">
      <h2 className="font-semibold">Provayı sıfırla</h2>
      <p className="mt-1 text-haze">Perde 1. slayda döner, süre sıfırlanır ve hocanın gönderdiği bütün sorular silinir.</p>
      {asking ? (
        <div className="mt-3 flex gap-2">
          <button
            onClick={async () => {
              setNote((await client.send({ type: "reset" })) ?? "Sıfırlandı.");
              setAsking(false);
            }}
            className="h-12 rounded-xl bg-rose-700 px-5 font-semibold text-white"
          >
            Evet, sıfırla
          </button>
          <button onClick={() => setAsking(false)} className="h-12 rounded-xl bg-tint px-5">
            Vazgeç
          </button>
        </div>
      ) : (
        <button onClick={() => setAsking(true)} className="mt-3 h-12 rounded-xl bg-tint px-5 font-medium">
          Sıfırla
        </button>
      )}
      {note && <p className="mt-2 text-haze">{note}</p>}
    </section>
  );
}

function Questions({ questions, person, script, client, canShow, onShow }: { questions: Question[]; person: Person; script: SlideScript[]; client: LiveClient; canShow: boolean; onShow: (index: number) => void }) {
  const [error, setError] = useState<string | null>(null);
  const asked = pick(script, (x) => x.asked === true);
  const rest = pick(script, (x) => !x.asked);
  const own = rest.filter((s) => blockAt(s.no - 1).person.id === person.id);
  const others = rest.filter((s) => blockAt(s.no - 1).person.id !== person.id);
  return (
    <div className="mx-auto max-w-3xl px-5 py-6">
      <h2 className="font-display text-[24px] font-extrabold leading-tight">Hocadan gelen</h2>
      {!questions.length && <p className="mt-1 text-[17px] text-haze">Henüz soru yok. Gelince burada ve Canlı sekmesinde görünür.</p>}
      {error && <p role="alert" className="mt-3 text-[16px] text-rose-300">{error}</p>}
      <ul>
        {sortQuestions(questions).map((q) => {
          const owner = blockAt(q.index).person;
          return (
            <li key={q.id} className={clsx("border-b border-veil/25 py-5", q.answered && "opacity-55")}>
              <p className="whitespace-pre-line break-words text-[20px] leading-snug">{q.text}</p>
              <p className="mt-2 text-[15px] text-haze">
                {q.index + 1}. slayt, {slideInfo[q.index].title}. {owner.id === person.id ? <b className="text-azure">Sen cevapla</b> : `${owner.short} cevaplar`}
              </p>
              {!q.answered && owner.id === person.id && <Prepared qa={script[q.index].qa} />}
              <div className="mt-3 flex flex-wrap gap-2 text-[16px] font-medium">
                <button onClick={async () => setError(await client.send({ type: "answered", id: q.id, answered: !q.answered }))} className="min-h-11 rounded-xl bg-tint px-4">
                  {q.answered ? "Yeniden aç" : "Cevaplandı"}
                </button>
                {!q.answered && canShow && (
                  <button onClick={() => onShow(q.index)} className="min-h-11 rounded-xl bg-tint px-4">
                    Slaydı perdede aç
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      <h2 className="mt-9 font-display text-[24px] font-extrabold leading-tight">Önce bunlara hazırlan</h2>
      <p className="mt-1 text-[17px] text-haze">Öncelikli {asked.reduce((n, s) => n + s.qa.length, 0)} soru. Yanında slaydı ve cevaplayacak kişi yazıyor.</p>
      <PreparedList slides={asked} withName />

      <h2 className="mt-9 font-display text-[24px] font-extrabold leading-tight">Hocanın sorabileceği diğer sorular</h2>
      <p className="mt-1 text-[17px] text-haze">Önce senin slaytların. Soruya dokununca cevabı açılır.</p>
      <PreparedList slides={own} />
      {others.length > 0 && (
        <details className="mt-6">
          <summary className="min-h-11 cursor-pointer py-2 text-[18px] font-semibold text-azure">Diğer konuşmacıların soruları ({others.reduce((n, s) => n + s.qa.length, 0)})</summary>
          <PreparedList slides={others} withName />
        </details>
      )}
    </div>
  );
}

/** Koşula uyan soruları olan slaytlar, yalnızca o sorularla */
const pick = (script: SlideScript[], keep: (x: SlideScript["qa"][number]) => boolean) => script.map((s) => ({ ...s, qa: s.qa.filter(keep) })).filter((s) => s.qa.length > 0);

function PreparedList({ slides: list, withName = false }: { slides: SlideScript[]; withName?: boolean }) {
  return (
    <ul className="mt-4 space-y-3">
      {list.map((s) => (
        <li key={s.no} className="rounded-xl bg-tint px-4 pb-1.5 pt-3.5">
          <div className="flex items-center gap-3">
            <span className="min-w-[42px] rounded-lg bg-band px-2 py-0.5 text-center font-display text-[18px] font-extrabold tabular-nums text-white">{s.no}</span>
            <p className="min-w-0 text-[15px] font-semibold text-azure">
              {slideInfo[s.no - 1].title}
              {withName && `, ${blockAt(s.no - 1).person.short}`}
            </p>
          </div>
          <div className="mt-1">
            <Answers qa={s.qa} />
          </div>
        </li>
      ))}
    </ul>
  );
}
