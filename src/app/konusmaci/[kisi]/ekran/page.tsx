import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { PrompterView } from "@/components/live/PrompterView";
import { people } from "@/live/flow";
import type { SlideScript } from "@/live/script";
import { isTeam } from "@/server/auth";
import script from "@/server/script.json";

export const metadata: Metadata = { title: "Konuşma metni · harici ekran" };

export const viewport: Viewport = { themeColor: "#1b3f9c" };

export default function PrompterPage({ params }: PageProps<"/konusmaci/[kisi]/ekran">) {
  return (
    <Suspense fallback={<p className="speaker h-dvh p-6">Yükleniyor…</p>}>
      <Prompter params={params} />
    </Suspense>
  );
}

async function Prompter({ params }: { params: PageProps<"/konusmaci/[kisi]/ekran">["params"] }) {
  const [{ kisi }, jar] = await Promise.all([params, cookies()]);
  const person = people.find((p) => p.id === kisi);
  if (!person) notFound();
  if (!isTeam(jar)) redirect(`/?sonra=/konusmaci/${person.id}/ekran`);
  return <PrompterView person={person} script={script.slides as SlideScript[]} />;
}
