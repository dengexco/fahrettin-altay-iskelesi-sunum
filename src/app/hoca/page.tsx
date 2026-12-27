import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { HandOver } from "@/components/live/LoginForm";
import { TeacherView } from "@/components/live/TeacherView";
import { hasTeamSession, isTeacher } from "@/server/auth";

export const metadata: Metadata = { title: "Hoca ekranı · Fahrettin Altay İskelesi" };

export default function TeacherPage({ searchParams }: PageProps<"/hoca">) {
  return (
    <Suspense fallback={<p className="p-6 text-haze">Yükleniyor…</p>}>
      <Teacher searchParams={searchParams} />
    </Suspense>
  );
}

/** Hoca ekranı, ekip oturumu açık bir cihazda sormadan açılmaz. */
async function Teacher({ searchParams }: { searchParams: PageProps<"/hoca">["searchParams"] }) {
  const [jar, q] = await Promise.all([cookies(), searchParams]);
  if (!isTeacher(jar)) redirect("/?sonra=/hoca");
  const team = hasTeamSession(jar);
  if (team && q.onizleme !== "1") return <HandOver />;
  return <TeacherView preview={team} />;
}
