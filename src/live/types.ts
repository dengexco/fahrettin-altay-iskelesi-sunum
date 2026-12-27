/** Canlı sunumun sunucuda tutulan ortak durumu. Bütün ekranlar bunu izler. */
export type Role = "stage" | "speaker" | "teacher";

export interface Question {
  id: string;
  text: string;
  /** Soru sorulurken ekranda olan slayt (0 tabanlı). */
  index: number;
  at: number;
  answered: boolean;
}

export interface Presence {
  stage: number;
  teacher: number;
  speakers: Record<string, number>;
}

export interface LiveState {
  /** Sunucu yeniden başlarsa değişir; rev yalnızca aynı boot içinde karşılaştırılır. */
  boot: string;
  rev: number;
  index: number;
  step: number;
  /** Sunumun başladığı an (sunucu saati) veya henüz başlamadıysa null. */
  startedAt: number | null;
  slideAt: number;
  /** Etkileşimli slaytların (hesaplayıcı, canlı deney) durumu; slayt değişince temizlenir. */
  shared: Record<string, unknown>;
  questions: Question[];
  presence: Presence;
  /** Mesajın gönderildiği sunucu saati. */
  now: number;
}

export type Command =
  | { type: "sync"; index: number; step: number; shared?: Record<string, unknown> }
  | { type: "start" }
  | { type: "reset" }
  | { type: "ask"; text: string; index: number }
  | { type: "answered"; id: string; answered: boolean };
