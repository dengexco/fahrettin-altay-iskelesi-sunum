import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Presenter } from "@/components/deck/Presenter";
import { isTeam } from "@/server/auth";
import notes from "@/server/notes.json";

export const metadata: Metadata = { title: "dengeX — Sunucu Görünümü" };

export default function PresenterPage() {
  return (
    <Suspense fallback={null}>
      <Notes />
    </Suspense>
  );
}

/** Notlar slayt dosyalarında durmaz; yalnızca ekip oturumu olan isteğe gönderilir. */
async function Notes() {
  if (!isTeam(await cookies())) redirect("/?sonra=/presenter");
  return <Presenter notes={notes} />;
}
