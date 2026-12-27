/** Aynı tarayıcının diğer sekmelerine ekip oturumunun kapandığını bildirir. */
const CHANNEL = "sunum-oturum";

export function announceTeamLogout() {
  const ch = new BroadcastChannel(CHANNEL);
  ch.postMessage("kapandi");
  ch.close();
}

/** Ekip ekranları oturum kapanınca hemen giriş sayfasına döner; açık kalan metin görünmez. */
export function onTeamLogout(fn: () => void) {
  const ch = new BroadcastChannel(CHANNEL);
  ch.onmessage = fn;
  return () => ch.close();
}

export async function postSession(body: { code: string } | { action: "handover" | "logout" }): Promise<{ role?: "team" | "teacher"; error?: string }> {
  try {
    const r = await fetch("/api/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const res = (await r.json()) as { role?: "team" | "teacher"; error?: string };
    if (r.ok && res.role !== "team") announceTeamLogout();
    return r.ok ? res : { error: res.error ?? "Giriş yapılamadı." };
  } catch {
    return { error: "Sunucuya ulaşılamadı. İnternet bağlantısını kontrol edin." };
  }
}
