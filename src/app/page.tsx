import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Suspense } from "react";
import { LoginForm, LogoutButton } from "@/components/live/LoginForm";
import { project } from "@/data/project";
import { blocks, people, roughly } from "@/live/flow";
import { hasTeacherSession, hasTeamSession, isTeacher, isTeam, safeNext } from "@/server/auth";

export const metadata: Metadata = { title: "Sunum girişi · Fahrettin Altay İskelesi" };

export default function EntryPage({ searchParams }: PageProps<"/">) {
  return (
    <main className="h-full overflow-y-auto">
      <div className="mx-auto max-w-3xl px-5 py-10 sm:py-14">
        <h1 className="max-w-[22ch] text-balance font-display text-[32px] font-bold leading-[1.22] tracking-tight sm:text-[40px]">{project.title}</h1>
        <p className="mt-3 text-[17px] text-haze">
          {project.course}, {project.instructor}
        </p>
        <Suspense fallback={<p className="mt-10 text-haze">Yükleniyor…</p>}>
          <Entry searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}

/** Konuşmacı bölümleri yalnızca ekip oturumunda listelenir; hoca bunları görmez. */
async function Entry({ searchParams }: { searchParams: PageProps<"/">["searchParams"] }) {
  const [jar, q] = await Promise.all([cookies(), searchParams]);

  if (isTeam(jar)) return <TeamDoors session={hasTeamSession(jar)} />;
  if (hasTeacherSession(jar))
    return (
      <div className="mt-10">
        <Door href="/hoca" action="Sunumu izle" primary />
        <LogoutButton />
      </div>
    );
  return (
    <>
      <LoginForm next={safeNext(q.sonra)} failed={typeof q.hata === "string"} />
      {isTeacher(jar) && (
        <p className="mt-10 border-t border-veil/15 pt-6 text-[17px]">
          Sunumu izlemek için kod gerekmez.{" "}
          <a href="/hoca" className="font-semibold text-azure underline">
            Hoca ekranını aç
          </a>
        </p>
      )}
    </>
  );
}

function TeamDoors({ session }: { session: boolean }) {
  return (
    <>
      <Group title="Perde" device="Projektöre bağlı bilgisayar">
        <Row name="Sunum" detail="52 slayt. Projektörde tam ekran için sağ alttaki projektör düğmesi ya da F tuşu.">
          <Door href="/perde" action="Perdeyi aç" primary />
        </Row>
      </Group>

      <Group title="Konuşmacılar" device="Herkes kendi telefonunda">
        {people.map((p) => {
          const mine = blocks.filter((b) => b.person.id === p.id);
          return (
            <Row
              key={p.id}
              name={p.name}
              detail={`${mine.map((b) => `${b.title}: slayt ${b.first + 1}–${b.last + 1}`).join(". ")}. Toplam ${roughly(mine.reduce((a, b) => a + b.seconds, 0))}.`}
            >
              <Door href={`/konusmaci/${p.id}`} action="Ekranımı aç" label={`${p.name}: konuşmacı ekranını aç`} primary />
              <Door href={`/konusmaci/${p.id}/ekran`} action="Büyük metin" label={`${p.name}: metni harici ekranda büyük göster`} />
            </Row>
          );
        })}
      </Group>

      <Group title="Hoca" device="Hocanın bilgisayarı ya da tableti">
        <Row name={project.instructor} detail="Canlı slayt, kısa özet, sonuçlar ve soru gönderme. Hoca bu ekrandan konuşmacı bölümlerine geçemez.">
          <Door href="/hoca" action="Hoca ekranını aç" />
        </Row>
      </Group>
      {session && <LogoutButton />}
    </>
  );
}

function Group({ title, device, children }: { title: string; device: string; children: React.ReactNode }) {
  return (
    <section className="mt-11">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6">
        <h2 className="font-display text-[23px] font-bold">{title}</h2>
        <p className="text-[16px] text-haze">{device}</p>
      </div>
      <ul className="mt-3 border-b border-veil/20">{children}</ul>
    </section>
  );
}

function Row({ name, detail, children }: { name: string; detail: string; children: React.ReactNode }) {
  return (
    <li className="grid gap-x-8 gap-y-4 border-t border-veil/20 py-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
      <div>
        <h3 className="text-[19px] font-semibold">{name}</h3>
        <p className="mt-1 max-w-[46ch] text-[16px] leading-snug text-haze">{detail}</p>
      </div>
      <div className="flex flex-wrap gap-2 sm:flex-col">{children}</div>
    </li>
  );
}

function Door({ href, action, label, primary }: { href: string; action: string; label?: string; primary?: boolean }) {
  return (
    <a
      href={href}
      aria-label={label}
      className={`flex h-12 items-center justify-center rounded-xl px-6 text-[16px] font-semibold outline-none focus-visible:ring-2 focus-visible:ring-azure focus-visible:ring-offset-2 ${primary ? "bg-azure text-white hover:bg-[#1849ba]" : "bg-veil/[0.08] hover:bg-veil/[0.14]"}`}
    >
      {action}
    </a>
  );
}
