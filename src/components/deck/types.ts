import type { ReactNode } from "react";

export interface SlideProps {
  /** Slayt içindeki adım (0 = ilk görünüm). Diyagramlar adım adım açılır. */
  step: number;
}

export interface SlideDef {
  id: string;
  title: string;
  /** Bölüm adı: üst etikette ve genel bakışta görünür. */
  section: string;
  /** Slaytın ilk görünümden sonra kaç ek adımı var. */
  steps?: number;
  render: (props: SlideProps) => ReactNode;
}

export interface DeckPosition {
  index: number;
  step: number;
}
