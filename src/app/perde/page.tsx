import type { Metadata } from "next";
import { Deck } from "@/components/deck/Deck";

export const metadata: Metadata = { title: "Perde · Fahrettin Altay İskelesi" };

export default function StagePage() {
  return <Deck />;
}
