import type { DeckPosition } from "@/components/deck/types";
import type { Command, LiveState, Role } from "./types";

export interface LiveView {
  connected: boolean;
  /** Oturum düştü: yeniden giriş gerekir. */
  denied: boolean;
  /** Yerel (henüz onaylanmamış) değişiklikler uygulanmış durum; ilk bağlantıya kadar null. */
  state: LiveState | null;
  /** Sunucu saati − cihaz saati (ms). */
  offset: number;
}

type Shared = Record<string, unknown>;
type Pending = { pos: DeckPosition | null; shared: Shared };

const STALE_MS = 25_000;
export const EMPTY_VIEW: LiveView = { connected: false, denied: false, state: null, offset: 0 };

/**
 * Bir ekranın canlı bağlantısı. Durumu sunucudan dinler, konum değişikliklerini sırayla
 * gönderir. Kendi değişikliği onaylanana kadar gelen eski konumlar uygulanmaz, böylece
 * hızlı tıklamalarda slayt geri zıplamaz.
 */
export class LiveClient {
  private es: EventSource | null = null;
  private listeners = new Set<() => void>();
  private server: LiveState | null = null;
  private queued: Pending = { pos: null, shared: {} };
  private flying: Pending | null = null;
  private lastMessage = 0;
  private watchdog?: ReturnType<typeof setInterval>;
  private retry?: ReturnType<typeof setTimeout>;
  private view: LiveView = EMPTY_VIEW;

  /** Perde, bağlantı yokken de ilerler ve bağlanınca konumunu sunucuya yazar. */
  private readonly keepOffline: boolean;

  constructor(
    private readonly role: Role,
    private readonly person?: string,
  ) {
    this.keepOffline = role === "stage";
  }

  subscribe = (fn: () => void) => {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  };
  getView = () => this.view;

  open() {
    this.connect();
    this.watchdog = setInterval(() => {
      if (Date.now() - this.lastMessage > STALE_MS) this.connect();
    }, 5000);
    document.addEventListener("visibilitychange", this.wake);
    window.addEventListener("online", this.connect);
    return () => {
      clearInterval(this.watchdog);
      clearTimeout(this.retry);
      document.removeEventListener("visibilitychange", this.wake);
      window.removeEventListener("online", this.connect);
      this.es?.close();
      this.es = null;
    };
  }

  /** Telefon kilitten dönünce akış ölmüş olabilir. */
  private wake = () => {
    if (document.visibilityState === "visible" && (!this.view.connected || Date.now() - this.lastMessage > 12_000)) this.connect();
  };

  private connect = () => {
    clearTimeout(this.retry);
    this.es?.close();
    this.lastMessage = Date.now();
    const q = new URLSearchParams({ role: this.role, ...(this.person ? { person: this.person } : {}) });
    const es = new EventSource(`/api/live/stream?${q}`);
    this.es = es;
    es.onmessage = (e: MessageEvent<string>) => {
      this.lastMessage = Date.now();
      this.emit({ connected: true, denied: false });
      this.receive(JSON.parse(e.data) as LiveState);
    };
    es.addEventListener("ping", () => (this.lastMessage = Date.now()));
    es.onerror = () => {
      this.emit({ connected: false });
      // Kalıcı hata (401, 502): tarayıcı kendiliğinden yeniden denemez
      if (es.readyState === EventSource.CLOSED && this.es === es) this.retry = setTimeout(this.connect, 2500);
    };
  };

  private receive(s: LiveState) {
    if (this.server && this.server.boot === s.boot && s.rev < this.server.rev) return;
    this.server = s;
    this.emit({ offset: s.now - Date.now() });
    if (this.queued.pos || Object.keys(this.queued.shared).length) void this.flush();
  }

  private emit(patch: Partial<LiveView> = {}) {
    let state: LiveState | null = this.server;
    if (state) {
      for (const p of [this.flying, this.queued]) {
        if (!p) continue;
        const moved: boolean = p.pos !== null && p.pos.index !== state.index;
        const extra = Object.keys(p.shared).length > 0;
        if (p.pos || extra) state = { ...state, ...(p.pos ?? {}), shared: { ...(moved ? {} : state.shared), ...p.shared } };
      }
    }
    this.view = { ...this.view, ...patch, state };
    for (const fn of this.listeners) fn();
  }

  move(pos: DeckPosition) {
    if (this.view.state && pos.index !== this.view.state.index) this.queued.shared = {};
    this.queued = { ...this.queued, pos };
    this.emit();
    void this.flush();
  }

  share(key: string, value: unknown) {
    this.queued = { ...this.queued, shared: { ...this.queued.shared, [key]: value } };
    this.emit();
    void this.flush();
  }

  private async flush() {
    if (this.flying) return;
    while (this.queued.pos || Object.keys(this.queued.shared).length) {
      const cur = this.queued;
      const at = cur.pos ?? this.view.state;
      if (!at) return;
      this.flying = cur;
      this.queued = { pos: null, shared: {} };
      const res = await this.post({ type: "sync", index: at.index, step: at.step, shared: cur.shared });
      this.flying = null;
      if (res.ok) {
        this.receive(res.state);
        // Kaydırıcı sürüklenirken istekler seyrekleşsin
        if (!cur.pos) await new Promise((r) => setTimeout(r, 80));
        continue;
      }
      if (this.keepOffline) this.queued = { pos: this.queued.pos ?? cur.pos, shared: { ...cur.shared, ...this.queued.shared } };
      else this.queued = { pos: null, shared: {} };
      this.emit();
      return;
    }
    this.emit();
  }

  private async post(cmd: Command): Promise<{ ok: true; state: LiveState } | { ok: false; error: string }> {
    try {
      const r = await fetch("/api/live", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(cmd),
        signal: AbortSignal.timeout(6000),
      });
      const body = (await r.json()) as LiveState & { error?: string };
      if (r.ok) return { ok: true, state: body };
      if (r.status === 401) this.emit({ denied: true });
      return { ok: false, error: body.error ?? "İşlem yapılamadı" };
    } catch {
      return { ok: false, error: "Bağlantı yok. İnternet gelince yeniden deneyin." };
    }
  }

  /** Konum dışındaki komutlar. Başarılıysa null, değilse hata metni döner. */
  async send(cmd: Exclude<Command, { type: "sync" }>): Promise<string | null> {
    const res = await this.post(cmd);
    if (!res.ok) return res.error;
    this.receive(res.state);
    return null;
  }
}
