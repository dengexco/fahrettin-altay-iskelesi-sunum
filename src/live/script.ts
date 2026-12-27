/** Konuşma metninin tipleri. Metnin kendisi src/server/script.json içindedir ve yalnızca ekibe gönderilir. */
export type Part =
  | { kind: "say"; text: string; step: number }
  | { kind: "do"; text: string; step: number }
  | { kind: "click"; text: string; step: number; count: number };

export interface SlideScript {
  no: number;
  seconds: number;
  parts: Part[];
  /** `asked`: öncelikli soru; Sorular sekmesinde en üstte durur */
  qa: { q: string; a: string; asked?: boolean }[];
}
export type Glossary = { term: string; text: string }[];

/** `step` adımındayken bir sonraki ilerletmenin işareti */
export const cueAt = (parts: Part[], step: number) =>
  parts.find((p): p is Extract<Part, { kind: "click" }> => p.kind === "click" && step >= p.step && step < p.step + p.count);

/** `step` adımındayken okunan bölümün adımı (çok tıklamalı işaretlerde önceki bölüm sürer) */
export const spokenStep = (parts: Part[], step: number) => Math.max(...parts.filter((p) => p.kind !== "click" && p.step <= step).map((p) => p.step));
