"use client";

import clsx from "clsx";
import { AlertTriangle, CheckCircle2, Clock4, Eye, Layers, Ruler, Sun, Users } from "lucide-react";
import { ClosingVideo } from "@/components/deck/ClosingVideo";
import { DengexClip } from "@/components/deck/DengexClip";
import type { SlideDef } from "@/components/deck/types";
import { CiBars } from "@/components/diagrams/charts";
import { Reveal, SlideShell } from "@/components/ui/SlideShell";
import { num, ped, project, scenarioMeaning, sec, SYS_COLOR, SYS_TEXT, veh, type SystemData } from "@/data/project";

const err = (v: number, obs: number) => ((v - obs) / obs) * 100;
const fmtErr = (e: number) => `${e > 0 ? "+" : ""}${num(e, 1)}%`;

function methods(s: SystemData) {
  return [
    { label: "Gözlenen", wq: s.observed.wq, w: s.observed.w, half: undefined as number | undefined, obs: true },
    { label: "Model 1 · M/M/1", wq: s.mm1.Wq, w: s.mm1.W, half: undefined },
    { label: `Model 2 · M/M/1/${s.K}`, wq: s.mm1k.Wq, w: s.mm1k.W, half: undefined },
    { label: "3a · üstel, uzun", wq: s.sim["3a"].wq, w: s.sim["3a"].w, half: s.sim["3a"].half },
    { label: "3b · veri, uzun", wq: s.sim["3b"].wq, w: s.sim["3b"].w, half: s.sim["3b"].half },
    { label: "3c · veri, kısa", wq: s.sim["3c"].wq, w: s.sim["3c"].w, half: s.sim["3c"].half },
  ];
}

function ResultsTable({ s, k }: { s: SystemData; k: "ped" | "veh" }) {
  const rows = methods(s);
  const best = rows.slice(1).reduce((b, r) => (Math.abs(err(r.wq, s.observed.wq)) < Math.abs(err(b.wq, s.observed.wq)) ? r : b), rows[1]);
  return (
    <div className="card h-full overflow-hidden rounded-3xl">
      <p className="px-8 pt-6 font-display text-[28px] font-semibold" style={{ color: SYS_TEXT[k] }}>{s.name}</p>
      <table className="data-table mt-3 w-full text-left">
        <thead>
          <tr className="text-[15px]">
            <th className="px-8 py-3.5">Yöntem</th>
            <th className="px-5 py-3.5 text-right">Wq (s)</th>
            <th className="px-5 py-3.5 text-right">W (s)</th>
            <th className="px-8 py-3.5 text-right">Wq hatası</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => {
            const e = err(r.wq, s.observed.wq);
            return (
              <tr key={r.label} className={clsx("text-[20px]", r.obs && "text-amber-800", r === best && "bg-emerald-500/[0.12]")}>
                <td className="px-8 py-[13px]">{r.label}</td>
                <td className="px-5 py-[13px] text-right font-mono">
                  {num(r.wq)}
                  {r.half !== undefined && <span className="text-[15px] text-haze"> ±{num(r.half, 1)}</span>}
                </td>
                <td className="px-5 py-[13px] text-right font-mono">{num(r.w)}</td>
                <td className={clsx("px-8 py-[13px] text-right font-mono", r.obs ? "text-haze" : r === best ? "text-emerald-800" : "text-haze")}>{r.obs ? "—" : fmtErr(e)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export const resultsTable: SlideDef = {
  id: "sonuclar",
  title: "Sonuçlar: tüm yöntemler",
  section: "Sonuçlar",
  render: () => (
    <SlideShell section="Sonuçlar" title={<>Gözlenen bekleme ile <span className="text-gradient">beş tahmin</span></>} lead="± : 30 tekrardan %95 güven aralığı yarı genişliği · hata = (tahmin − gözlenen) / gözlenen · yeşil: gözleme en yakın">
      <div className="grid h-full grid-cols-2 gap-6">
        <Reveal><ResultsTable s={ped} k="ped" /></Reveal>
        <Reveal delay={0.12}><ResultsTable s={veh} k="veh" /></Reveal>
      </div>
    </SlideShell>
  ),
};

export const resultsChart: SlideDef = {
  id: "sonuclar-grafik",
  title: "Sonuçlar: bekleme süreleri",
  section: "Sonuçlar",
  render: () => (
    <SlideShell section="Sonuçlar" title="Kuyrukta bekleme Wq: yöntem karşılaştırması" lead="Turuncu kesikli çizgi: sahada gözlenen ortalama bekleme.">
      <div className="grid h-full grid-cols-2 gap-6">
        {([
          [ped, "ped", 240],
          [veh, "veh", 24],
        ] as const).map(([s, k, max], i) => (
          <Reveal key={k} delay={i * 0.12}>
            <div className="card flex h-full flex-col rounded-3xl p-8">
              <p className="mb-10 font-display text-[28px] font-semibold" style={{ color: SYS_TEXT[k] }}>{s.name}</p>
              <CiBars
                max={max}
                width={770}
                reference={{ value: s.observed.wq, label: `gözlenen ${num(s.observed.wq)} s` }}
                rows={methods(s).slice(1).map((r, j) => ({ label: r.label, value: r.wq, half: r.half, color: j < 2 ? "#2563eb" : SYS_COLOR[k] }))}
              />
            </div>
          </Reveal>
        ))}
      </div>
    </SlideShell>
  ),
};

export const verification: SlideDef = {
  id: "dogrulama",
  title: "Doğrulama ve geçerlilik",
  section: "Doğrulama",
  render: () => (
    <SlideShell section="Doğrulama" title={<>Kod doğru mu? <span className="text-gradient">Model gerçekçi mi?</span></>} lead="Doğrulama: benzetim analitik formülle aynı varsayımda aynı sonucu veriyor mu? Geçerlilik: tahminler gözleme ne kadar yakın?">
      <div className="grid h-full grid-cols-2 gap-6">
        <Reveal>
          <div className="card-active flex h-full flex-col rounded-3xl p-9">
            <p className="flex items-center gap-3 font-display text-[30px] font-semibold"><CheckCircle2 className="text-emerald-800" size={32} /> Doğrulama · 3a ↔ Model 1</p>
            <div className="mt-8 grid flex-1 grid-cols-2 gap-5">
              {([
                [ped, "ped"],
                [veh, "veh"],
              ] as const).map(([s, k]) => {
                const inside = Math.abs(s.sim["3a"].wq - s.mm1.Wq) <= s.sim["3a"].half;
                return (
                  <div key={k} className="flex flex-col justify-between rounded-2xl bg-veil/[0.05] p-6">
                    <p className="font-display text-[24px] font-semibold" style={{ color: SYS_TEXT[k] }}>{s.name}</p>
                    <div className="space-y-2 font-mono text-[21px]">
                      <p className="flex justify-between"><span className="text-haze">3a</span>{num(s.sim["3a"].wq)} ±{num(s.sim["3a"].half, 1)}</p>
                      <p className="flex justify-between"><span className="text-haze">M/M/1</span>{num(s.mm1.Wq)}</p>
                      <p className="flex justify-between"><span className="text-haze">fark</span>{num(Math.abs(s.sim["3a"].wq - s.mm1.Wq), 2)} s</p>
                    </div>
                    <p className={clsx("rounded-xl px-4 py-2 text-center text-[19px] font-semibold", inside ? "bg-emerald-400/15 text-emerald-800" : "bg-amber-400/15 text-amber-800")}>
                      {inside ? "Analitik değer GA içinde" : "GA'nın hemen dışında"}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </Reveal>
        <Reveal delay={0.12}>
          <div className="card flex h-full flex-col rounded-3xl p-9">
            <p className="flex items-center gap-3 font-display text-[30px] font-semibold"><Eye className="text-amber-800" size={32} /> Geçerlilik · gözleme yakınlık</p>
            <div className="mt-8 flex flex-1 flex-col justify-around gap-4">
              {([
                [ped, "ped"],
                [veh, "veh"],
              ] as const).map(([s, k]) =>
                methods(s)
                  .slice(1)
                  .map((r) => ({ ...r, e: Math.abs(err(r.wq, s.observed.wq)) }))
                  .sort((a, b) => a.e - b.e)
                  .slice(0, 2)
                  .map((r, j) => (
                    <div key={`${k}${r.label}`} className="flex items-center justify-between rounded-2xl bg-veil/[0.05] px-6 py-4 text-[21px]">
                      <span><span style={{ color: SYS_TEXT[k] }}>{s.name}</span> · {j + 1}. {r.label}</span>
                      <span className="font-mono">{fmtErr(err(r.wq, s.observed.wq))}</span>
                    </div>
                  )),
              )}
              <p className="text-[19px] leading-snug text-haze">
                Uzun dönem yöntemler kararlı durumu ölçer; 21 dakikalık gözlem ise boş kuyrukla başlayan geçiş dönemidir. Bu yüzden kısa dönem ve K sınırlı yaklaşımlar gözleme daha yakın.
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </SlideShell>
  ),
};

export const scenarioDefs: SlideDef = {
  id: "senaryolar",
  title: "Senaryo tanımları",
  section: "Senaryolar",
  render: () => (
    <SlideShell section="Senaryolar" title={<>Mevcut sistem + <span className="text-gradient">üç alternatif</span></>} lead="Gerçek veriyle benzetim · 30 tekrar · her senaryo aynı rassal sayılarla (ortak rassal sayılar)">
      <div className="grid h-full grid-cols-4 gap-5">
        {ped.scenarios.map((sc, i) => {
          const m = scenarioMeaning[i];
          return (
            <Reveal key={sc.label} delay={i * 0.08}>
              <div className={clsx("flex h-full flex-col rounded-3xl p-8", i === 0 ? "card-active" : "card")}>
                <span className="font-display text-[64px] font-semibold text-gradient">S{i}</span>
                <p className="mt-2 font-display text-[28px] font-semibold leading-tight">{m.name}</p>
                <p className="mt-3 text-[19px] leading-snug text-haze">{m.change} · {m.meaning}</p>
                <div className="mt-auto space-y-2.5 border-t border-veil/15 pt-5 font-mono text-[18px]">
                  <p className="flex justify-between"><span className="text-haze">talep ×</span>{num(sc.demand, 1)}</p>
                  <p className="flex justify-between"><span className="text-haze">hizmet ×</span>{num(sc.speed, 1)}</p>
                  <p className="flex justify-between"><span className="text-haze">nokta</span>{sc.servers}</p>
                  <p className="flex justify-between"><span className="text-sky">ρ yaya</span>{num(ped.scenarios[i].rho, 3)}</p>
                  <p className="flex justify-between"><span className="text-lilac">ρ araç</span>{num(veh.scenarios[i].rho, 3)}</p>
                </div>
              </div>
            </Reveal>
          );
        })}
      </div>
    </SlideShell>
  ),
};

function ScenarioSlide({ s, k, max }: { s: SystemData; k: "ped" | "veh"; max: number }) {
  return (
    <div className="grid h-full grid-cols-[1fr_1fr] gap-6">
      <Reveal>
        <div className="card flex h-full flex-col rounded-3xl p-8">
          <p className="mb-8 text-[19px] text-haze">Uzun dönem Wq (s) · %95 GA</p>
          <CiBars
            max={max}
            width={780}
            rows={s.scenarios.map((sc, i) => ({
              label: `S${i} · ${scenarioMeaning[i].name}`,
              value: sc.wq_long[0],
              half: sc.wq_long[1],
              color: sc.unstable ? "#be123c" : i === 0 ? "#2563eb" : SYS_COLOR[k],
            }))}
          />
          {s.scenarios.some((x) => x.unstable) && (
            <p className="mt-auto flex items-center gap-3 rounded-xl bg-rose-400/10 px-5 py-3 text-[18px] text-rose-700">
              <AlertTriangle size={22} /> S3: ρ ≥ 1, kuyruk sürekli büyüyor. Çubuk ölçek dışında (›).
            </p>
          )}
        </div>
      </Reveal>
      <Reveal delay={0.12}>
        <div className="card h-full overflow-hidden rounded-3xl">
          <table className="data-table w-full text-left">
            <thead>
              <tr className="text-[15px]">
                <th className="px-7 py-4">Senaryo</th>
                <th className="px-4 py-4 text-right">ρ</th>
                <th className="px-4 py-4 text-right">Wq uzun</th>
                <th className="px-4 py-4 text-right">Wq kısa</th>
                <th className="px-7 py-4 text-right">Değişim</th>
              </tr>
            </thead>
            <tbody>
              {s.scenarios.map((sc, i) => (
                <tr key={sc.label} className={clsx("text-[20px]", sc.unstable && "text-rose-700")}>
                  <td className="px-7 py-[22px]">S{i}</td>
                  <td className="px-4 py-[22px] text-right font-mono">{num(sc.rho, 3)}</td>
                  <td className="px-4 py-[22px] text-right font-mono">{num(sc.wq_long[0])}<span className="text-[14px] text-haze"> ±{num(sc.wq_long[1], 1)}</span></td>
                  <td className="px-4 py-[22px] text-right font-mono">{num(sc.wq_short[0])}<span className="text-[14px] text-haze"> ±{num(sc.wq_short[1], 1)}</span></td>
                  <td className={clsx("px-7 py-[22px] text-right font-mono", sc.change < 0 ? "text-emerald-800" : sc.change > 0 ? "text-rose-700" : "text-haze")}>
                    {i === 0 ? "—" : `${sc.change > 0 ? "+" : ""}${num(sc.change, 1)}%`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="px-7 py-5 text-[17px] leading-snug text-haze">
            Uzun: {s.scenarios.length && "10 000"} müşteri · Kısa: gözlemdeki {s.n_arrivals} müşteri · Değişim uzun dönem Wq üzerinden, S0’a göre.
          </p>
        </div>
      </Reveal>
    </div>
  );
}

export const scenariosPed: SlideDef = {
  id: "senaryo-yaya",
  title: "Senaryolar: yaya",
  section: "Senaryolar",
  render: () => (
    <SlideShell section="Senaryolar" title={<>Yaya: <span className="text-gradient">küçük iyileştirme, büyük kazanç</span></>} lead={`ρ = ${num(ped.rho, 3)} sınıra çok yakın: hizmet süresini %20 kısaltmak beklemeyi %${num(-ped.scenarios[1].change, 0)} azaltıyor; %20 talep artışı sistemi kararsız yapıyor.`}>
      <ScenarioSlide s={ped} k="ped" max={260} />
    </SlideShell>
  ),
};

export const scenariosVeh: SlideDef = {
  id: "senaryo-arac",
  title: "Senaryolar: araç",
  section: "Senaryolar",
  render: () => (
    <SlideShell section="Senaryolar" title={<>Araç: <span className="text-gradient">sistem zaten rahat</span></>} lead={`ρ = ${num(veh.rho, 3)}. Tüm senaryolarda bekleme 11 s'nin altında; %20 talep artışında bile sistem kararlı.`}>
      <ScenarioSlide s={veh} k="veh" max={12} />
    </SlideShell>
  ),
};

export const costBenefit: SlideDef = {
  id: "maliyet-fayda",
  title: "Maliyet–fayda",
  section: "Değerlendirme",
  render: () => {
    const rows = ([
      [ped, "ped"],
      [veh, "veh"],
    ] as const).flatMap(([s, k]) =>
      [1, 2].map((i) => {
        const d = s.scenarios[0].wq_long[0] - s.scenarios[i].wq_long[0];
        const perHour = s.lambda * 3600;
        return { k, s, i, d, perHour, saved: (perHour * d) / 60 };
      }),
    );
    const max = Math.max(...rows.map((r) => r.saved));
    return (
      <SlideShell section="Değerlendirme" title={<>Saatte kazanılan <span className="text-gradient">toplam bekleme</span></>} lead="Kazanç = λ (müşteri/saat) × ΔWq (S0'a göre). Düşük maliyetli S1 ile yatırım gerektiren S2 karşılaştırılır.">
        <div className="card flex h-full flex-col justify-center gap-7 rounded-3xl px-12">
          {rows.map((r, j) => (
            <Reveal key={`${r.k}${r.i}`} delay={j * 0.08}>
              <div className="grid grid-cols-[360px_1fr_330px] items-center gap-8">
                <div>
                  <p className="text-[24px]"><span style={{ color: SYS_TEXT[r.k] }}>{r.s.name}</span> · S{r.i}</p>
                  <p className="text-[17px] text-haze">{scenarioMeaning[r.i].name}</p>
                </div>
                <div className="h-[40px] rounded-xl bg-veil/[0.05]">
                  <div className="h-full rounded-xl" style={{ width: `${Math.max(0.6, (r.saved / max) * 100)}%`, background: SYS_COLOR[r.k] }} />
                </div>
                <p className="text-right font-mono text-[21px]">
                  <span className="text-[30px] font-semibold">{num(r.saved, 1)}</span> dk/saat
                  <span className="block text-[15px] text-haze">{num(r.perHour, 0)}/saat × {num(r.d, 1)} s</span>
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </SlideShell>
    );
  },
};

export const limitations: SlideDef = {
  id: "sinirliliklar",
  title: "Sınırlılıklar",
  section: "Değerlendirme",
  render: () => (
    <SlideShell section="Değerlendirme" title="Sınırlılıklar" lead="Sonuçları yorumlarken dikkate alınması gerekenler.">
      <div className="grid h-full grid-cols-3 grid-rows-2 gap-5">
        {[
          { icon: Clock4, t: "Kısa gözlem", d: `Tek gün, ≈ ${Math.round(ped.span / 60)} dk: küçük örneklem, geniş güven aralıkları.` },
          { icon: Users, t: "Grup gelişleri", d: "Yaya 63–91 tek grup olarak kaydedildi; dağılım uydurmadan çıkarıldı." },
          { icon: Ruler, t: "Ölçüm hatası", d: "Elle zaman ölçümü: kayıt başına 1–2 s hata payı." },
          { icon: Layers, t: "Kapasite K", d: "K = 10 / 5 bekleme alanından gözle tahmin edildi." },
          { icon: Sun, t: "Kararlı durum varsayımı", d: "Uzun dönem modeller kararlı durumu ölçer; gözlem boş kuyrukla başlayan geçiş dönemi." },
          { icon: AlertTriangle, t: "Dağılım varsayımı", d: "Yaya gelişleri ve araç hizmeti üstel değil, diğer ikisinde testler ayrışıyor; M/M/1 yaklaşık." },
        ].map((c, i) => (
          <Reveal key={c.t} delay={i * 0.06}>
            <div className="card flex h-full flex-col rounded-3xl p-8">
              <c.icon size={34} className="text-azure" strokeWidth={1.6} />
              <p className="mt-auto font-display text-[27px] font-semibold">{c.t}</p>
              <p className="mt-2 text-[20px] leading-snug text-haze">{c.d}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </SlideShell>
  ),
};

export const conclusion: SlideDef = {
  id: "sonuc",
  title: "Sonuç ve öneriler",
  section: "Sonuç",
  render: () => (
    <SlideShell section="Sonuç" title={<>Sonuç ve <span className="text-gradient">öneriler</span></>}>
      <div className="grid h-full grid-cols-[1fr_1fr_0.9fr] gap-6">
        <Reveal>
          <div className="card-active flex h-full flex-col rounded-3xl p-9">
            <p className="font-display text-[32px] font-semibold text-sky">Yaya girişi</p>
            <p className="mt-2 font-mono text-[20px] text-haze">ρ = {num(ped.rho, 3)} · kapasite sınırında</p>
            <div className="mt-auto space-y-5 text-[22px] leading-snug">
              <p><span className="font-semibold">Normal saatler → S1.</span> Hızlı kontrol ile Wq %{num(-ped.scenarios[1].change, 0)} azalır; düşük maliyet.</p>
              <p><span className="font-semibold">Yoğun saatler → S2.</span> İkinci turnike; %20 talep artışında kuyruk kontrolsüz büyür (ρ = {num(ped.scenarios[3].rho, 2)}).</p>
            </div>
          </div>
        </Reveal>
        <Reveal delay={0.1}>
          <div className="card flex h-full flex-col rounded-3xl p-9">
            <p className="font-display text-[32px] font-semibold text-lilac">Araç girişi</p>
            <p className="mt-2 font-mono text-[20px] text-haze">ρ = {num(veh.rho, 3)} · rahat</p>
            <div className="mt-auto space-y-5 text-[22px] leading-snug">
              <p><span className="font-semibold">Mevcut düzen (S0) yeterli.</span> Ortalama bekleme {sec(veh.scenarios[0].wq_long[0])}.</p>
              <p>%20 talep artışında bile bekleme {sec(veh.scenarios[3].wq_long[0])}; ikinci kapı yatırımı gerekmez.</p>
            </div>
          </div>
        </Reveal>
        <Reveal delay={0.2}>
          <div className="card flex h-full flex-col rounded-3xl p-9">
            <p className="font-display text-[32px] font-semibold">Yöntemsel ders</p>
            <ul className="mt-auto space-y-4 text-[20px] leading-snug text-haze">
              <li>Üstel varsayım K-S ve ki-kare ile kontrol edilmeli.</li>
              <li>Gerçek veriyle benzetim ve kapasite sınırı (Model 2) gözleme en yakın sonucu verdi.</li>
              <li>3a ↔ M/M/1 uyumu benzetim kodunu doğruladı.</li>
            </ul>
          </div>
        </Reveal>
      </div>
    </SlideShell>
  ),
};

/** Kaynakçadaki dengeX bloğunun ayrıntıları. */
const DENGEX_DETAILS: [string, string][] = [
  ["Sunum motoru", "Power Swift Presentation Motor"],
  ["Alınan tasarımlar", "Slayt düzeni, kartlar, diyagram ve grafik görünümleri, kod anlatımı, sunucu ekranı"],
];

export const references: SlideDef = {
  id: "kaynakca",
  title: "Kaynakça",
  section: "Kaynakça",
  render: () => (
    <SlideShell section="Kaynakça" title="Kaynakça">
      <div className="grid h-full grid-cols-[1.15fr_1fr] gap-6">
        <div className="flex flex-col gap-5">
          <Reveal>
            <div className="card rounded-3xl p-8">
              <p className="mb-4 font-mono text-[15px] uppercase tracking-[0.25em] text-azure">Proje kaynakları</p>
              <ol className="space-y-3 text-[20px] leading-snug">
                <li>Ercan, D., Housseini, H., Çiçek, M. F. ({project.date}). <i>Queuing Analysis of Pedestrian and Vehicle Flows at Fahrettin Altay Ferry Station</i>. {project.course}, {project.university}.</li>
                <li>Saha gözlem veri seti: <span className="font-mono text-sky">OR 3 veri.xlsx</span> (15.12.2026, 16:16–16:41).</li>
                <li>Benzetim programı: <span className="font-mono text-sky">queue_project.py</span> (rapor Ek B).</li>
              </ol>
            </div>
          </Reveal>
          <Reveal delay={0.08} className="flex-1">
            <div className="card h-full rounded-3xl p-8">
              <p className="mb-4 font-mono text-[15px] uppercase tracking-[0.25em] text-azure">Yöntem kaynakları</p>
              <ol className="space-y-3 text-[20px] leading-snug">
                <li>Winston, W. L. <i>Operations Research: Applications and Algorithms</i>. Kuyruk teorisi, Kendall–Lee gösterimi.</li>
                <li>Law, A. M. <i>Simulation Modeling and Analysis</i>. Ters dönüşüm, bağımsız tekrarlar, güven aralığı.</li>
                <li>Park, S. K., Miller, K. W. (1988). Random number generators: good ones are hard to find. <i>Communications of the ACM</i>, 31(10).</li>
              </ol>
            </div>
          </Reveal>
        </div>
        <Reveal delay={0.16}>
          <div className="card-active flex h-full flex-col overflow-hidden rounded-3xl">
            <DengexClip name="dengex-blok" width={1440} height={554} className="border-b border-veil/15" />
            <div className="flex flex-1 flex-col px-10 pb-8 pt-7">
              <p className="font-display text-[31px] font-semibold leading-tight">
                Tüm arayüz tasarımları <span className="text-gradient">dengeX kütüphanesinden</span> alınmıştır.
              </p>
              <dl className="mt-auto text-[20px] leading-snug">
                {DENGEX_DETAILS.map(([k, v]) => (
                  <div key={k} className="grid grid-cols-[170px_1fr] gap-5 border-t border-veil/15 py-[11px]">
                    <dt className="text-haze">{k}</dt>
                    <dd className="font-medium">{v}</dd>
                  </div>
                ))}
                <div className="grid grid-cols-[170px_1fr] gap-5 border-t border-veil/15 pt-[13px]">
                  <dt className="text-haze">Kaynak</dt>
                  <dd className="font-display text-[26px] font-semibold leading-none text-azure">dengex.com.tr</dd>
                </div>
              </dl>
            </div>
          </div>
        </Reveal>
      </div>
    </SlideShell>
  ),
};

export const thanks: SlideDef = {
  id: "tesekkurler",
  title: "Teşekkürler",
  section: "Kapanış",
  steps: 1,
  render: ({ step }) => (
    <>
      <SlideShell section="Kapanış" title={<>Teşekkürler. <span className="text-gradient">Sorular?</span></>} lead={`${project.title}`}>
        <div className="flex h-full items-end justify-between">
          <Reveal>
            <div className="space-y-3 text-[24px]">
              {project.team.map((n) => (
                <p key={n} className="font-display font-semibold">{n}</p>
              ))}
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="text-right text-[20px] text-haze">
              <p>{project.course}</p>
              <p>{project.instructor}</p>
              <p>{project.university}</p>
            </div>
          </Reveal>
        </div>
      </SlideShell>
      <ClosingVideo active={step >= 1} />
    </>
  ),
};
