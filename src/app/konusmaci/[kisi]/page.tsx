import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { SpeakerView } from "@/components/live/SpeakerView";
import { people } from "@/live/flow";
import { isTeam } from "@/server/auth";
import script from "@/server/script.json";
import type { Glossary, SlideScript } from "@/live/script";

export const metadata: Metadata = { title: "Konuşmacı ekranı" };

export const viewport: Viewport = { themeColor: "#1b3f9c" };

export default function SpeakerPage({ params }: PageProps<"/konusmaci/[kisi]">) {
  return (
    <Suspense fallback={<p className="speaker h-dvh p-6">Yükleniyor…</p>}>
      <Speaker params={params} />
    </Suspense>
  );
}

/** Metin ve hazır cevaplar yalnızca ekip oturumu olan isteğe gönderilir. */
async function Speaker({ params }: { params: PageProps<"/konusmaci/[kisi]">["params"] }) {
  const [{ kisi }, jar] = await Promise.all([params, cookies()]);
  const person = people.find((p) => p.id === kisi);
  if (!person) notFound();
  // proxy.ts'e ek olarak burada da denetlenir
  if (!isTeam(jar)) redirect(`/?sonra=/konusmaci/${person.id}`);
  const glossary = (script.glossary as Record<string, Glossary>)[person.id] ?? [];
  return <SpeakerView person={person} script={script.slides as SlideScript[]} glossary={glossary} />;
}
