"use client";

import { MonitorUp, Projector } from "lucide-react";
import { useState } from "react";
import { fullscreenOn, listScreens, openWindow, useExtended, type ScreenInfo } from "@/live/screens";

type Found = Awaited<ReturnType<typeof listScreens>>;

const describe = (s: ScreenInfo, i: number, current: ScreenInfo) =>
  `${s.label || `Ekran ${i + 1}`}, ${s.width}×${s.height}${s === current ? " (bu ekran)" : ""}`;

/** Perde: sunumu seçilen ekranda (projektörde) tam ekran yapar. İkinci ekran bağlı değilse görünmez. */
export function ProjectorButton() {
  const extended = useExtended();
  const [open, setOpen] = useState(false);
  const [found, setFound] = useState<Found>(null);
  const [failed, setFailed] = useState(false);
  if (!extended) return null;

  const toggle = async () => {
    if (open) return setOpen(false);
    setFailed(false);
    setFound(await listScreens());
    setOpen(true);
  };
  const pick = (s: ScreenInfo) =>
    fullscreenOn(s).then(
      () => setOpen(false),
      () => setFailed(true),
    );

  return (
    <span className="relative">
      <button onClick={toggle} title="Projektörde tam ekran" aria-label="Projektörde tam ekran" aria-expanded={open} className="flex h-9 w-9 items-center justify-center rounded-xl text-haze transition hover:bg-veil/12 hover:text-mist">
        <Projector size={16} />
      </button>
      {open && (
        <span className="absolute bottom-12 right-0 block w-80 rounded-2xl border border-veil/20 bg-white p-4 text-[15px] shadow-lg">
          {found && !failed ? (
            <>
              <span className="block font-semibold">Sunum hangi ekranda açılsın?</span>
              {found.screens.map((s, i) => (
                <button key={i} onClick={() => pick(s)} className="mt-2 block min-h-11 w-full rounded-xl bg-veil/[0.07] px-3 py-2 text-left hover:bg-veil/[0.14]">
                  {describe(s, i, found.current)}
                </button>
              ))}
            </>
          ) : (
            <span className="block leading-snug">Bu pencereyi projektörün ekranına sürükleyin, sonra F tuşuna basın.</span>
          )}
        </span>
      )}
    </span>
  );
}

/** Konuşmacı: metni büyük puntoyla ayrı pencerede açar. Projektöre düşmesin diye ekranı kullanıcı seçer. */
export function PrompterLauncher({ url }: { url: string }) {
  const extended = useExtended();
  const [found, setFound] = useState<Found>(null);

  const start = async () => {
    if (!extended) return openWindow(url);
    const f = await listScreens();
    if (f && f.screens.length > 1) setFound(f);
    else openWindow(url);
  };

  return (
    <div className="mb-4">
      <button onClick={start} className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-veil/[0.08] text-[16px] font-medium hover:bg-veil/[0.14]">
        <MonitorUp size={19} aria-hidden /> Harici ekranda aç
      </button>
      {found && (
        <div className="mt-3 text-[15px]">
          <p>Metin hangi ekranda açılsın? Projektörü seçersen metni herkes görür.</p>
          {found.screens.map((s, i) => (
            <button
              key={i}
              onClick={() => {
                openWindow(url, s);
                setFound(null);
              }}
              className="mt-2 block min-h-11 w-full rounded-xl border border-veil/25 px-3 py-2 text-left hover:bg-veil/[0.06]"
            >
              {describe(s, i, found.current)}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
