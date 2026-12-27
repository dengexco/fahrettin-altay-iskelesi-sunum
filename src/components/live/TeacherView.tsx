"use client";

import clsx from "clsx";
import { ChevronLeft, ChevronRight, Expand } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import { AnimatedSlide } from "@/components/deck/AnimatedSlide";
import type { SlideDef } from "@/components/deck/types";
import { num, ped, project, veh, weights } from "@/data/project";
import type { LiveClient } from "@/live/client";
import { blockAt, blocks, clock, criteria, roughly, slideInfo } from "@/live/flow";
import { SharedProvider, useLive, useServerNow } from "@/live/hooks";
import type { Question } from "@/live/types";
import { slides } from "@/slides";
import { Dot, sortQuestions } from "./parts";

/** Kaydırıcı ve düğmeleri olan slaytlar: hoca bunları kendi ekranında deneyebilir */
const INTERACTIVE = new Set(["hesaplayici", "tekrarlanabilirlik", "canli-deney"]);

/** Kendi hızında gezerken slaydın bütün adımları açık gelir; son slaytta kapanış videosu oynatılmaz. */
const fullStep = (s: SlideDef) => (s.id === "tesekkurler" ? 0 : (s.steps ?? 0));

/** `preview`: ekipten biri kendi oturumuyla bakıyor; hocanın cihazı sanılmasın diye uyarı gösterilir. */
export function TeacherView({ preview = false }: { preview?: boolean }) {
  const { client, view } = useLive("teacher");
  const now = useServerNow(view.offset);
  /** null: perdeyi izler. Sayı: hocanın kendi açtığı slayt. */
  const [own, setOwn] = useState<number | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  if (view.denied || !view.state)
    return (
      <main className="mx-auto max-w-2xl px-5 py-12">
        <h1 className="font-display text-[30px] font-bold leading-tight">{project.title}</h1>
        <p className="mt-4 text-[18px] text-haze">Sunuma bağlanıyor…</p>
      </main>
    );

  const st = view.state;
  const index = own ?? st.index;
  const slide = slides[index];
  const step = own === null ? st.step : fullStep(slide);
  const speaking = blockAt(st.index);
  const following = blocks[blocks.indexOf(speaking) + 1];
  const last = slides.length - 1;
  const browse = (i: number) => setOwn(Math.min(last, Math.max(0, i)));
  const stage = <AnimatedSlide slide={slide} step={step} index={index} total={slides.length} direction={1} />;

  return (
    <div className="h-dvh overflow-y-auto bg-white">
      {preview && (
        <p className="bg-amber-100 px-5 py-2.5 text-center text-[16px] text-amber-950">
          Önizleme: bu cihazda ekip oturumu açık. Cihazı hocaya vermeden önce{" "}
          <a href="/hoca" className="font-semibold underline">
            oturumu kapatın
          </a>
          .
        </p>
      )}
      <header className="border-b border-veil/15">
        <div className="mx-auto flex max-w-[1680px] flex-wrap items-center justify-between gap-x-8 gap-y-2 px-5 py-4">
          <h1 className="font-display text-[20px] font-bold leading-tight">{project.title}</h1>
          <p className="flex items-center gap-5 text-[16px] tabular-nums text-haze">
            <Dot on={view.connected}>{view.connected ? "Canlı" : "Yeniden bağlanıyor"}</Dot>
            <span>{st.startedAt && now ? clock(now - st.startedAt) : "Henüz başlamadı"}</span>
            <span>
              Slayt {st.index + 1} / {slides.length}
            </span>
          </p>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1680px] gap-x-10 gap-y-8 px-5 py-6 lg:grid-cols-[minmax(0,1fr)_400px]">
        <main className="min-w-0">
          <div ref={stageRef} className="aspect-video overflow-hidden rounded-xl bg-white ring-1 ring-veil/20">
            {own === null ? (
              <div className="h-full" inert>
                <SharedProvider client={client}>{stage}</SharedProvider>
              </div>
            ) : (
              <div className="h-full">{stage}</div>
            )}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2 text-[16px]">
            <button onClick={() => browse(index - 1)} disabled={index === 0} aria-label="Önceki slayda bak" className={tool}>
              <ChevronLeft size={20} />
            </button>
            <button onClick={() => browse(index + 1)} disabled={index === last} aria-label="Sonraki slayda bak" className={tool}>
              <ChevronRight size={20} />
            </button>
            <button onClick={() => void stageRef.current?.requestFullscreen?.().catch(() => {})} aria-label="Slaydı tam ekran yap" className={tool}>
              <Expand size={18} />
            </button>
            {own === null ? (
              <p className="ml-1 text-haze">
                Perdeyi izliyorsunuz.
                {INTERACTIVE.has(slide.id) && (
                  <button onClick={() => browse(index)} className="ml-2 min-h-11 font-semibold text-azure underline">
                    Bu slaydı kendim deneyeyim
                  </button>
                )}
              </p>
            ) : (
              <p className="ml-1 text-haze">
                {index + 1}. slayta bakıyorsunuz, perde etkilenmez.
                <button onClick={() => setOwn(null)} className="ml-2 min-h-11 font-semibold text-azure underline">
                  Canlı slayda dön
                </button>
              </p>
            )}
          </div>

          <Timeline live={st.index} shown={index} onPick={browse} />
          <KeyResults />
        </main>

        <aside className="min-w-0 space-y-8">
          <section>
            <p className="text-[16px] text-haze">{st.startedAt ? "Şu an anlatan" : "Sunumu açacak"}</p>
            <h2 className="font-display text-[26px] font-bold leading-tight">{speaking.person.name}</h2>
            <p className="mt-1 text-[16px] text-haze">
              {speaking.title}
              {following && `. Sonra ${following.person.name}, ${following.title.toLocaleLowerCase("tr-TR")}`}
            </p>
          </section>

          <section className="border-t border-veil/15 pt-5">
            <h2 className="font-display text-[20px] font-bold leading-tight">
              {index + 1}. {slideInfo[index].title}
            </h2>
            <p className="mt-2 text-[18px] leading-relaxed">{slideInfo[index].summary}</p>
          </section>

          <Ask client={client} index={index} questions={st.questions} connected={view.connected} />
          <Criteria index={index} onPick={browse} />
        </aside>
      </div>
    </div>
  );
}

const tool = "flex h-11 w-11 items-center justify-center rounded-xl bg-veil/[0.08] hover:bg-veil/[0.14] disabled:opacity-40";

/** Sunumun bölümleri: genişlik plana göre süre, dolu kısım gelinen yer. */
function Timeline({ live, shown, onPick }: { live: number; shown: number; onPick: (i: number) => void }) {
  return (
    <nav aria-label="Sunumun bölümleri" className="mt-6 grid gap-2 sm:flex sm:items-start">
      {blocks.map((b) => {
        const done = live > b.last ? 1 : live < b.first ? 0 : (live - b.first + 1) / (b.last - b.first + 1);
        const here = shown >= b.first && shown <= b.last;
        return (
          <button key={b.first} onClick={() => onPick(b.first)} style={{ flexGrow: b.seconds, flexBasis: 0 }} className="min-w-0 text-left sm:min-w-[104px]">
            <span className="block h-1.5 overflow-hidden rounded-full bg-veil/12">
              <span className="block h-full bg-azure transition-[width] duration-500" style={{ width: `${done * 100}%` }} />
            </span>
            <span className={clsx("mt-2 block text-[15px] leading-tight", here ? "font-semibold text-mist" : "text-haze")}>{b.title}</span>
            <span className="mt-0.5 block text-[14px] text-haze">
              {b.person.short}, {roughly(b.seconds)}
            </span>
          </button>
        );
      })}
    </nav>
  );
}

const RESULT_ROWS: { label: string; get: (s: typeof ped) => string }[] = [
  { label: "Kullanım oranı ρ", get: (s) => num(s.rho, 3) },
  { label: "Gözlenen bekleme", get: (s) => `${num(s.observed.wq, 1)} s` },
  { label: "M/M/1", get: (s) => `${num(s.mm1.Wq, 1)} s` },
  { label: "M/M/1/K", get: (s) => `${num(s.mm1k.Wq, 1)} s` },
  { label: "Benzetim, üstel girdi, uzun dönem", get: (s) => `${num(s.sim["3a"].wq, 1)} ± ${num(s.sim["3a"].half, 1)} s` },
  { label: "Benzetim, gerçek veri, uzun dönem", get: (s) => `${num(s.sim["3b"].wq, 1)} ± ${num(s.sim["3b"].half, 1)} s` },
  { label: "Benzetim, gerçek veri, sahadaki kadar müşteri", get: (s) => `${num(s.sim["3c"].wq, 1)} ± ${num(s.sim["3c"].half, 1)} s` },
];

function KeyResults() {
  return (
    <section className="mt-9 border-t border-veil/15 pt-5">
      <h2 className="font-display text-[20px] font-bold">Kuyrukta ortalama bekleme (Wq)</h2>
      <table className="mt-3 w-full text-[16px]">
        <thead>
          <tr className="text-left text-haze">
            <th className="py-2 font-medium">Yöntem</th>
            <th className="py-2 text-right font-medium">Yaya</th>
            <th className="py-2 text-right font-medium">Araç</th>
          </tr>
        </thead>
        <tbody>
          {RESULT_ROWS.map((r) => (
            <tr key={r.label} className="border-t border-veil/12">
              <td className="py-2.5 pr-3">{r.label}</td>
              <td className="whitespace-nowrap py-2.5 pl-3 text-right tabular-nums">{r.get(ped)}</td>
              <td className="whitespace-nowrap py-2.5 pl-3 text-right tabular-nums">{r.get(veh)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

function Criteria({ index, onPick }: { index: number; onPick: (i: number) => void }) {
  return (
    <section className="border-t border-veil/15 pt-5">
      <h2 className="font-display text-[20px] font-bold">Değerlendirme başlıkları nerede?</h2>
      <ul className="mt-2">
        {criteria.map((c) => {
          const w = weights.find((x) => x.key === c.key)!;
          const here = c.ranges.some(([a, b]) => index >= a && index <= b);
          return (
            <li key={c.key} className="border-b border-veil/12 py-3">
              <p className={clsx("flex justify-between gap-3 text-[16px] leading-snug", here && "font-semibold")}>
                <span>{w.label}</span>
                <span className="tabular-nums">%{w.pct}</span>
              </p>
              <p className="flex flex-wrap gap-x-4 text-[15px]">
                {c.ranges.map(([a, b]) => (
                  <button key={a} onClick={() => onPick(a)} className="min-h-9 text-azure underline">
                    Slayt {a + 1}–{b + 1}
                  </button>
                ))}
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function Ask({ client, index, questions, connected }: { client: LiveClient; index: number; questions: Question[]; connected: boolean }) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    setBusy(true);
    const err = await client.send({ type: "ask", text, index });
    setBusy(false);
    setError(err);
    if (!err) setText("");
  };

  return (
    <section className="border-t border-veil/15 pt-5">
      <form onSubmit={submit}>
        <label htmlFor="question" className="font-display text-[20px] font-bold">
          Soru bırakın
        </label>
        <p id="question-help" className="mt-1 text-[16px] leading-snug text-haze">
          Konuşmacıların ekranına düşer, perdede görünmez. {index + 1}. slaytla birlikte iletilir.
        </p>
        <textarea
          id="question"
          aria-describedby="question-help"
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={500}
          rows={3}
          className="mt-3 block w-full resize-y rounded-xl border border-veil/30 p-3 text-[17px] leading-snug outline-none focus-visible:border-azure focus-visible:ring-2 focus-visible:ring-azure/40"
        />
        <button disabled={busy || !connected || !text.trim()} className="mt-2 h-12 rounded-xl bg-azure px-6 text-[17px] font-semibold text-white disabled:opacity-45">
          {busy ? "Gönderiliyor…" : "Gönder"}
        </button>
        {error && (
          <p role="alert" className="mt-2 text-[16px] text-rose-700">
            {error}
          </p>
        )}
      </form>
      {questions.length > 0 && (
        <ul className="mt-5">
          {sortQuestions(questions).map((q) => (
            <li key={q.id} className="border-t border-veil/12 py-3 text-[16px] leading-snug">
              <p className="whitespace-pre-line break-words">{q.text}</p>
              <p className="mt-1 text-[15px] text-haze">
                {q.index + 1}. slayt, {q.answered ? <span className="font-medium text-emerald-800">cevaplandı</span> : `${blockAt(q.index).person.short} cevaplayacak`}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
