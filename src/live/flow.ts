import flow from "@/data/flow.json";

export interface Person {
  id: string;
  name: string;
  short: string;
  role: string;
}
/** Bir konuşmacının ardışık slaytları (0 tabanlı, uçlar dâhil). */
export interface Block {
  person: Person;
  title: string;
  first: number;
  last: number;
  seconds: number;
}

export const people: Person[] = flow.people;
export const slideInfo = flow.slides;
export const blocks: Block[] = flow.blocks.map((b) => ({
  person: people.find((p) => p.id === b.person)!,
  title: b.title,
  first: b.first - 1,
  last: b.last - 1,
  seconds: flow.slides.slice(b.first - 1, b.last).reduce((a, s) => a + s.seconds, 0),
}));

export const blockAt = (index: number) => blocks.find((b) => index >= b.first && index <= b.last) ?? blocks[0];

/** Planlanan süre: slaydın başına kadar geçmesi gereken saniye. */
export const plannedUntil = (index: number) => flow.slides.slice(0, index).reduce((a, s) => a + s.seconds, 0);
export const plannedTotal = plannedUntil(flow.slides.length);

/** Projenin değerlendirme başlıklarının karşılığı olan slaytlar (0 tabanlı). */
export const criteria: { key: string; ranges: [number, number][] }[] = [
  { key: "data", ranges: [[3, 14]] },
  { key: "model", ranges: [[15, 18]] },
  { key: "sim", ranges: [[19, 43]] },
  { key: "scen", ranges: [[44, 47]] },
  { key: "report", ranges: [[0, 2], [48, 51]] },
];

export function clock(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  return `${h ? `${h}:` : ""}${String(m).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

/** "yaklaşık 2 dk" / "45 sn" */
export const roughly = (seconds: number) => (seconds < 60 ? `${Math.max(5, Math.round(seconds / 5) * 5)} sn` : `${Math.round(seconds / 60)} dk`);

/** Plana göre fark (saniye): artı geride, eksi önde. Slaydın kendi süresi içindeyken 0. */
export function driftAt(index: number, elapsed: number) {
  const from = plannedUntil(index);
  const to = from + slideInfo[index].seconds;
  return elapsed > to ? elapsed - to : elapsed < from ? elapsed - from : 0;
}
export const driftText = (d: number) => (Math.abs(d) < 45 ? "Plana uygun" : d > 0 ? `Planın ${clock(d * 1000)} gerisinde` : `Planın ${clock(-d * 1000)} önünde`);
