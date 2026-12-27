"use client";

import { Calendar, Car, Clock3, CloudSun, FileSpreadsheet, Hourglass, LogIn, LogOut, MapPin, Timer, UserRound, Users } from "lucide-react";
import type { SlideDef } from "@/components/deck/types";
import { FlowCanvas, NodeCard } from "@/components/diagrams/FlowCanvas";
import { Reveal, SlideShell } from "@/components/ui/SlideShell";
import { mmss, num, observation, ped, photos, sec, veh } from "@/data/project";

/**
 * Kanıt fotoğrafı: kırpılmadan, gerçek en-boy oranıyla gösterilir.
 * Görsel bulunduğu kutuya sığacak en büyük boyuta ölçeklenir; açıklama altında yer alır.
 */
function Photo({ i, className, align = "center" }: { i: number; className?: string; align?: "start" | "center" | "end" }) {
  const p = photos[i];
  return (
    <figure className={`flex h-full min-h-0 flex-col gap-3 ${className ?? ""}`}>
      <div className={`flex min-h-0 flex-1 items-center ${align === "start" ? "justify-start" : align === "end" ? "justify-end" : "justify-center"}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={p.src}
          alt={p.caption}
          width={p.w}
          height={p.h}
          className="h-auto max-h-full w-auto max-w-full rounded-2xl border border-veil/15 object-contain"
          decoding="async"
        />
      </div>
      <figcaption className="flex items-baseline justify-between gap-4 px-1 text-[17px] leading-snug">
        <span className="text-mist">{p.caption}</span>
        <span className="shrink-0 font-mono text-[14px] text-amber-800">15.12.2026 · {p.time}</span>
      </figcaption>
    </figure>
  );
}

export const realSystem: SlideDef = {
  id: "gercek-sistem",
  title: "Gözlemlenen gerçek sistem",
  section: "Gerçek sistem",
  render: () => (
    <SlideShell
      section="Gerçek sistem"
      title={
        <>
          Fahrettin Altay İskelesi: <span className="text-gradient">iki bağımsız kuyruk</span>
        </>
      }
      lead={`${observation.place} · ${observation.route}`}
    >
      <div className="grid h-full grid-cols-[1.25fr_1fr] gap-7">
        <Reveal className="h-full">
          <Photo i={0} />
        </Reveal>
        <div className="flex flex-col gap-5">
          {[
            { icon: Users, t: "Yaya akışı", d: "Giriş turnikesi · tek hizmet noktası · FIFO", c: "text-sky", v: `${ped.n_arrivals} geliş` },
            { icon: Car, t: "Araç akışı", d: "Araç giriş kapısı · tek hizmet noktası · FIFO", c: "text-lilac", v: `${veh.n_arrivals} geliş` },
          ].map((s, i) => (
            <Reveal key={s.t} delay={0.1 + i * 0.08} className="flex-1">
              <div className="card flex h-full items-center gap-6 rounded-3xl px-8">
                <s.icon size={44} className={s.c} strokeWidth={1.5} />
                <div className="flex-1">
                  <p className="font-display text-[32px] font-semibold">{s.t}</p>
                  <p className="text-[19px] text-haze">{s.d}</p>
                </div>
                <span className="font-mono text-[20px] text-mist">{s.v}</span>
              </div>
            </Reveal>
          ))}
          <Reveal delay={0.26} className="flex-1">
            <div className="card flex h-full flex-col justify-center gap-3 rounded-3xl px-8 text-[19px]">
              <p className="flex items-center gap-3"><MapPin size={20} className="text-azure" /> {observation.place}</p>
              <p className="flex items-center gap-3"><Calendar size={20} className="text-azure" /> {observation.date} · {observation.window}</p>
              <p className="flex items-center gap-3"><CloudSun size={20} className="text-azure" /> {observation.weather}</p>
            </div>
          </Reveal>
        </div>
      </div>
    </SlideShell>
  ),
};

export const evidence: SlideDef = {
  id: "kanit",
  title: "Sahadan kanıt",
  section: "Veri toplama",
  render: () => (
    <SlideShell section="Veri toplama" title="Zaman damgalı saha fotoğrafları" lead="Tüm kareler gözlem günü ve saat aralığında çekildi.">
      <div className="flex h-full justify-center gap-6">
        <div className="flex h-full w-[620px] flex-col gap-5">
          <Reveal className="min-h-0 flex-1"><Photo i={1} /></Reveal>
          <Reveal delay={0.06} className="min-h-0 flex-1"><Photo i={4} /></Reveal>
        </div>
        <Reveal delay={0.12} className="h-full w-[400px]"><Photo i={2} /></Reveal>
        <Reveal delay={0.18} className="h-full w-[400px]"><Photo i={3} /></Reveal>
      </div>
    </SlideShell>
  ),
};

export const collection: SlideDef = {
  id: "veri-toplama",
  title: "Veri toplama yöntemi",
  section: "Veri toplama",
  render: () => (
    <SlideShell section="Veri toplama" title="Nasıl ölçtük?" lead={observation.method}>
      <div className="grid h-full grid-cols-[420px_1fr] grid-rows-[minmax(0,1fr)] gap-8">
        <Reveal className="h-full min-h-0"><Photo i={5} /></Reveal>
        <div className="grid grid-cols-2 grid-rows-3 gap-4">
          {[
            { icon: Calendar, k: "Tarih", v: observation.date },
            { icon: Clock3, k: "Saat aralığı", v: observation.window },
            { icon: Timer, k: "Yaya gözlem süresi", v: `≈ ${mmss(ped.span)} (dk:sn)` },
            { icon: Timer, k: "Araç gözlem süresi", v: `≈ ${mmss(veh.span)} (dk:sn)` },
            { icon: FileSpreadsheet, k: "Kayıt biçimi", v: "dk:sn → saniye (program içinde)" },
            { icon: CloudSun, k: "Hava", v: "Açık, ~10 °C, rüzgârlı" },
          ].map((r, i) => (
            <Reveal key={r.k} delay={0.05 * i}>
              <div className="card flex h-full items-center gap-5 rounded-2xl px-7">
                <r.icon size={28} className="shrink-0 text-azure" strokeWidth={1.6} />
                <div>
                  <p className="text-[16px] text-haze">{r.k}</p>
                  <p className="text-[22px] leading-snug">{r.v}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </SlideShell>
  ),
};

export const flowDiagram: SlideDef = {
  id: "akis-diyagrami",
  title: "Sistemin akış diyagramı",
  section: "Akış diyagramı",
  steps: 4,
  render: ({ step }) => (
    <SlideShell
      section="Akış diyagramı"
      title="Yaya ve araç için ortak süreç"
      lead="İki akış birbirinden bağımsız, tek hizmet noktalı ve FIFO kurallı kuyruk olarak çalışır."
    >
      <div className="flex h-full items-center justify-center">
        <FlowCanvas
          width={1690}
          height={540}
          step={step}
          nodes={[
            { id: "arr", x: 0, y: 200, w: 230, h: 100, at: 0, content: <NodeCard icon={LogIn} title="Geliş" sub="t₁ geliş kaydı" tone="sky" /> },
            {
              id: "dec",
              x: 300,
              y: 160,
              w: 290,
              h: 180,
              at: 1,
              shape: "diamond",
              content: <p className="font-display text-[22px] font-semibold leading-tight">Kapı<br />boş mu?</p>,
            },
            { id: "q", x: 670, y: 380, w: 280, h: 110, at: 1, content: <NodeCard icon={Hourglass} title="Kuyrukta bekle" sub="FIFO sırası" tone="amber" /> },
            { id: "srv", x: 1010, y: 194, w: 300, h: 112, at: 2, content: <NodeCard icon={UserRound} title="Hizmet (kontrol)" sub="t₂ hizmet başlangıcı" core /> },
            { id: "out", x: 1440, y: 200, w: 250, h: 100, at: 3, content: <NodeCard icon={LogOut} title="Ayrılış" sub="t₃ ayrılış kaydı" tone="lilac" /> },
            {
              id: "m",
              x: 300,
              y: 0,
              w: 1390,
              h: 84,
              at: 4,
              content: (
                <div className="card flex h-full items-center justify-around rounded-2xl font-mono text-[19px]">
                  <span><span className="text-sky">gelişler arası</span> = t₁(i) − t₁(i−1)</span>
                  <span><span className="text-amber-800">bekleme</span> Wq = t₃ − t₁ − hizmet</span>
                  <span><span className="text-lilac">sistemde</span> W = t₃ − t₁</span>
                </div>
              ),
            },
          ]}
          edges={[
            { from: "arr", to: "dec", at: 1, tone: "sky" },
            { from: "dec", to: "srv", at: 2, label: "Evet", fromSide: "r", toSide: "l" },
            { from: "dec", to: "q", at: 1, label: "Hayır", fromSide: "b", toSide: "l", tone: "amber", orth: true },
            { from: "q", to: "srv", at: 2, label: "önceki ayrılınca", fromSide: "r", toSide: "b", tone: "amber", orth: true },
            { from: "srv", to: "out", at: 3, tone: "lilac" },
          ]}
        />
      </div>
    </SlideShell>
  ),
};

export const dataSummary: SlideDef = {
  id: "veri-ozeti",
  title: "Veri seti özeti",
  section: "Veri seti",
  render: () => {
    const rows: [string, string, string][] = [
      ["Kullanılan geliş sayısı", String(ped.n_arrivals), String(veh.n_arrivals)],
      ["Kullanılan hizmet süresi", String(ped.n_services), String(veh.n_services)],
      ["Gözlem süresi", `≈ ${mmss(ped.span)}`, `≈ ${mmss(veh.span)}`],
      ["Ortalama gelişler arası 1/λ", `${sec(ped.describe.inter_arrival.mean)} (s.s. ${num(ped.describe.inter_arrival.std)})`, `${sec(veh.describe.inter_arrival.mean)} (s.s. ${num(veh.describe.inter_arrival.std)})`],
      ["Ortalama hizmet süresi 1/μ", `${sec(ped.describe.service.mean)} (s.s. ${num(ped.describe.service.std)})`, `${sec(veh.describe.service.mean)} (s.s. ${num(veh.describe.service.std)})`],
      ["Geliş hızı λ", `${num(ped.lambda * 60, 3)} /dk`, `${num(veh.lambda * 60, 3)} /dk`],
      ["Hizmet hızı μ", `${num(ped.mu * 60, 3)} /dk`, `${num(veh.mu * 60, 3)} /dk`],
      ["Kullanım oranı ρ = λ/μ", num(ped.rho, 3), num(veh.rho, 3)],
    ];
    return (
      <SlideShell section="Veri seti" title="Temizlenmiş veri setinin özeti" lead="Tüm değerler ekibin programının çıktısından alınmıştır (rapor Tablo 2.1).">
        <Reveal>
          <div className="card overflow-hidden rounded-3xl">
            <table className="data-table w-full text-left">
              <thead>
                <tr className="text-[16px]">
                  <th className="px-10 py-5">Ölçüt</th>
                  <th className="px-10 py-5 text-sky">Yaya</th>
                  <th className="px-10 py-5 text-lilac">Araç</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(([k, a, b], i) => (
                  <tr key={k} className={i === rows.length - 1 ? "text-[26px] font-semibold" : "text-[22px]"}>
                    <td className="px-10 py-[15px] text-haze">{k}</td>
                    <td className="px-10 py-[15px] font-mono">{a}</td>
                    <td className="px-10 py-[15px] font-mono">{b}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Reveal>
      </SlideShell>
    );
  },
};

export const cleaning: SlideDef = {
  id: "veri-temizleme",
  title: "Veri temizleme kararları",
  section: "Veri seti",
  render: () => {
    const rows = [
      ["Yaya 63–91", "29 kişi tek grup olarak kaydedildi (19:37–20:48)", "Dağılım uydurmadan çıkarıldı"],
      ["Yaya 7, 15, 35, 47", "Veri sayfasında bulunmuyor", "Kayıt yok"],
      ["Yaya 11", "Yaya 10'dan önce ayrıldı; hizmet süresi yok", "Hizmet ve bekleme ortalamasından çıkarıldı"],
      ["Yaya 22, 23", "Sistemde kalma 6–10 dk (aykırı değer)", "Aykırı olarak işaretlendi (programda Wq ortalamasına dahil)"],
      ["Araç 14", "00:00 başlangıç referansı", "Geliş olarak sayılmadı"],
    ];
    return (
      <SlideShell section="Veri seti" title="Ham veri değişmedi, kararlar belgelendi" lead="Ham Excel dosyası olduğu gibi korundu; temizleme kuralları dönüşüm adımında uygulanır.">
        <Reveal>
          <div className="card overflow-hidden rounded-3xl">
            <table className="data-table w-full text-left">
              <thead>
                <tr className="text-[16px]">
                  <th className="px-10 py-5">Kayıt</th>
                  <th className="px-10 py-5">Sorun</th>
                  <th className="px-10 py-5">Uygulama</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(([a, b, c]) => (
                  <tr key={a} className="text-[22px]">
                    <td className="px-10 py-6 font-mono text-azure">{a}</td>
                    <td className="px-10 py-6">{b}</td>
                    <td className="px-10 py-6 text-haze">{c}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Reveal>
      </SlideShell>
    );
  },
};
