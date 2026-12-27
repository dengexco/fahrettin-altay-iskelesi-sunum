"use client";

import { useState, type FormEvent } from "react";
import { postSession } from "@/live/session";

/** Sayfa tam yüklenmeden gönderilirse tarayıcı formu POST eder; kod hiçbir durumda adrese yazılmaz. */
export function LoginForm({ next, failed }: { next: string | null; failed: boolean }) {
  const [error, setError] = useState<string | null>(failed ? "Giriş yapılamadı. Kodu yeniden yazın." : null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const code = String(new FormData(e.currentTarget).get("code") ?? "");
    setBusy(true);
    const res = await postSession({ code });
    if (res.error) {
      setError(res.error);
      setBusy(false);
      return;
    }
    // Tam sayfa geçişi: önceki oturumdan önbellekte bir şey kalmaz
    window.location.replace(res.role === "teacher" ? "/hoca" : (next ?? "/"));
  };

  return (
    <form method="post" action="/api/login" onSubmit={submit} className="mt-10 max-w-md">
      {next && <input type="hidden" name="next" value={next} />}
      <label htmlFor="code" className="block text-[18px] font-semibold">
        Giriş kodu
      </label>
      <div className="mt-2 flex gap-2">
        <input
          id="code"
          name="code"
          type="password"
          required
          autoComplete="current-password"
          aria-describedby={error ? "code-error" : undefined}
          className="h-13 min-w-0 flex-1 rounded-xl border border-veil/30 px-4 text-[18px] outline-none focus-visible:border-azure focus-visible:ring-2 focus-visible:ring-azure/40"
        />
        <button disabled={busy} className="h-13 rounded-xl bg-azure px-7 text-[17px] font-semibold text-white disabled:opacity-60">
          {busy ? "Bakılıyor…" : "Gir"}
        </button>
      </div>
      {error && (
        <p id="code-error" role="alert" className="mt-3 text-[16px] text-rose-700">
          {error}
        </p>
      )}
    </form>
  );
}

export function LogoutButton() {
  const [error, setError] = useState<string | null>(null);
  return (
    <p className="mt-10 text-[16px] text-haze">
      <button
        onClick={async () => {
          const res = await postSession({ action: "logout" });
          if (res.error) setError(res.error);
          else window.location.replace("/");
        }}
        className="min-h-11 underline hover:text-mist"
      >
        Bu cihazda oturumu kapat
      </button>
      {error && <span role="alert"> {error}</span>}
    </p>
  );
}

/** Ekip oturumu açık bir cihaz hocaya verilmeden önce oturumu kapatır. */
export function HandOver() {
  const [error, setError] = useState<string | null>(null);
  return (
    <main className="h-full overflow-y-auto">
      <div className="mx-auto max-w-xl px-5 py-14">
        <h1 className="font-display text-[32px] font-bold leading-tight tracking-tight">Bu cihazı hoca mı kullanacak?</h1>
        <p className="mt-4 text-[18px] leading-relaxed">Bu cihazda ekip oturumu açık. Hocaya vermeden önce kapatın; kapandıktan sonra bu cihazdan konuşmacı ekranlarına ve perdeye girilemez.</p>
        <button
          onClick={async () => {
            const res = await postSession({ action: "handover" });
            if (res.error) setError(res.error);
            else window.location.replace("/hoca");
          }}
          className="mt-8 block h-14 w-full rounded-xl bg-azure text-[18px] font-semibold text-white"
        >
          Ekip oturumunu kapat ve hocaya ver
        </button>
        <a href="/hoca?onizleme=1" className="mt-3 flex h-14 items-center justify-center rounded-xl bg-veil/[0.08] text-[17px] font-medium">
          Yalnızca ben bakacağım
        </a>
        {error && (
          <p role="alert" className="mt-4 text-[16px] text-rose-700">
            {error}
          </p>
        )}
      </div>
    </main>
  );
}
