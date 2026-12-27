import "server-only";
import { randomUUID } from "node:crypto";
import { readFileSync, renameSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import flow from "@/data/flow.json";
import type { Command, LiveState, Presence, Question, Role } from "@/live/types";

/**
 * Canlı durum tek süreçte, bellekte durur ve değişince diske yazılır; sunucu yeniden
 * başlarsa kaldığı slayttan devam eder. Bu yüzden uygulama tek kopya çalıştırılmalıdır.
 */
type Core = Omit<LiveState, "presence" | "now">;
interface Client {
  role: Role;
  person?: string;
  send: (data: string) => void;
}
interface Store {
  core: Core;
  clients: Set<Client>;
  saving?: ReturnType<typeof setTimeout>;
}

const FILE = process.env.SUNUM_DURUM_DOSYASI || path.join(tmpdir(), "dengex-sunum-durum.json");
const KEEP_MS = 12 * 3600_000;
const MAX_QUESTIONS = 100;
const MAX_SHARED = 4000;

const fresh = (): Core => ({ boot: randomUUID(), rev: 1, index: 0, step: 0, startedAt: null, slideAt: Date.now(), shared: {}, questions: [] });

function load(): Core {
  try {
    const { at, core } = JSON.parse(readFileSync(/*turbopackIgnore: true*/ FILE, "utf8")) as { at: number; core: Core };
    if (Date.now() - at < KEEP_MS && Number.isInteger(core.index) && Array.isArray(core.questions)) return { ...fresh(), ...core, boot: randomUUID() };
  } catch {
    // dosya yok ya da okunamıyor: baştan başla
  }
  return fresh();
}

// Yol işleyicileri ayrı paketlenebilir; ortak durum süreç genelinde tek olmalı.
const g = globalThis as typeof globalThis & { __sunumLive?: Store };
const store = (g.__sunumLive ??= { core: load(), clients: new Set() });

function save() {
  if (store.saving) return;
  store.saving = setTimeout(() => {
    store.saving = undefined;
    try {
      writeFileSync(/*turbopackIgnore: true*/ `${FILE}.tmp`, JSON.stringify({ at: Date.now(), core: store.core }), { mode: 0o600 });
      renameSync(/*turbopackIgnore: true*/ `${FILE}.tmp`, FILE);
    } catch (e) {
      console.error("Canlı durum diske yazılamadı:", e);
    }
  }, 300);
}

function presence(): Presence {
  const p: Presence = { stage: 0, teacher: 0, speakers: {} };
  for (const c of store.clients) {
    if (c.role === "speaker" && c.person) p.speakers[c.person] = (p.speakers[c.person] ?? 0) + 1;
    else if (c.role === "stage") p.stage++;
    else if (c.role === "teacher") p.teacher++;
  }
  return p;
}

export const snapshot = (): LiveState => ({ ...store.core, presence: presence(), now: Date.now() });

function publish() {
  const msg = JSON.stringify(snapshot());
  for (const c of store.clients) c.send(msg);
}

function update(patch: Partial<Core>) {
  store.core = { ...store.core, ...patch, rev: store.core.rev + 1 };
  save();
  publish();
}

export function join(client: Client) {
  store.clients.add(client);
  update({});
  return () => {
    if (store.clients.delete(client)) update({});
  };
}

const int = (v: unknown, max: number) => (typeof v === "number" && Number.isInteger(v) && v >= 0 && v <= max ? v : null);
const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

/** Komutu uygular; geçersizse hata metni döner. */
export function run(cmd: Command): string | null {
  const c = store.core;
  switch (cmd.type) {
    case "sync": {
      const index = int(cmd.index, flow.slides.length - 1);
      const step = int(cmd.step, 50);
      if (index === null || step === null) return "Geçersiz slayt";
      const moved = index !== c.index;
      const patch = isRecord(cmd.shared) ? cmd.shared : {};
      const shared = { ...(moved ? {} : c.shared), ...patch };
      if (JSON.stringify(shared).length > MAX_SHARED) return "Veri çok büyük";
      if (!moved && step === c.step && !Object.keys(patch).length) return null;
      const now = Date.now();
      update({
        index,
        step,
        shared,
        slideAt: moved ? now : c.slideAt,
        // Süre başlatılmadıysa ilk ilerlemede kendiliğinden başlar
        startedAt: c.startedAt ?? (index > 0 && c.index === 0 ? now : null),
      });
      return null;
    }
    case "start":
      update({ startedAt: Date.now(), slideAt: Date.now() });
      return null;
    case "reset":
      update({ index: 0, step: 0, startedAt: null, slideAt: Date.now(), shared: {}, questions: [] });
      return null;
    case "ask": {
      const text = typeof cmd.text === "string" ? cmd.text.trim().slice(0, 500) : "";
      const index = int(cmd.index, flow.slides.length - 1);
      if (!text || index === null) return "Soru boş olamaz";
      if (c.questions.length >= MAX_QUESTIONS) return "Soru sınırına ulaşıldı";
      const q: Question = { id: randomUUID(), text, index, at: Date.now(), answered: false };
      update({ questions: [...c.questions, q] });
      return null;
    }
    case "answered":
      if (!c.questions.some((q) => q.id === cmd.id)) return "Soru bulunamadı";
      update({ questions: c.questions.map((q) => (q.id === cmd.id ? { ...q, answered: Boolean(cmd.answered) } : q)) });
      return null;
    default:
      return "Bilinmeyen komut";
  }
}
