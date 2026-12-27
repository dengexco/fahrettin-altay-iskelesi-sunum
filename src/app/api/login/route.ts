import { NextResponse, type NextRequest } from "next/server";
import { hasTeamSession, matchCode, MIN_CODE, misconfigured, safeNext, TEACHER_COOKIE, teacherCookie, TEAM_COOKIE } from "@/server/auth";
import { allow, clientIp } from "@/server/limit";

function sameOrigin(req: NextRequest) {
  try {
    return new URL(req.headers.get("origin") ?? "").host === req.headers.get("host");
  } catch {
    return false;
  }
}

/**
 * { code }               ekip ya da hoca koduyla giriş
 * { action: "handover" } ekip oturumunu kapatır, cihazı hoca ekranına bırakır
 * { action: "logout" }   bütün oturumları kapatır
 * Form gönderimi de kabul edilir (sayfa tam yüklenmeden basılırsa); yanıt yönlendirmedir.
 * Bir cihazda aynı anda yalnızca bir oturum türü bulunur: hoca girişi ekip oturumunu siler.
 */
export async function POST(req: NextRequest) {
  const type = req.headers.get("content-type") ?? "";
  const form = type.startsWith("application/x-www-form-urlencoded");
  if (!form && !type.startsWith("application/json")) return NextResponse.json({ error: "JSON bekleniyor" }, { status: 415 });
  if (form && !sameOrigin(req)) return NextResponse.json({ error: "Başka siteden gönderilemez" }, { status: 403 });
  const body = (form ? Object.fromEntries(await req.formData()) : await req.json().catch(() => null)) as { code?: unknown; action?: unknown; next?: unknown } | null;
  const next = form ? safeNext(body?.next) : null;
  const fail = (error: string, status: number) =>
    form ? new NextResponse(null, { status: 303, headers: { Location: `/?hata=1${next ? `&sonra=${encodeURIComponent(next)}` : ""}` } }) : NextResponse.json({ error }, { status });

  const secure = (req.headers.get("x-forwarded-proto") ?? req.nextUrl.protocol).startsWith("https");
  const options = { httpOnly: true, sameSite: "lax", secure, path: "/" } as const;
  const respond = (role: "team" | "teacher" | null, set: { cookie: string; value: string } | null) => {
    const res = form
      ? new NextResponse(null, { status: 303, headers: { Location: role === "teacher" ? "/hoca" : (next ?? "/") } })
      : NextResponse.json({ role }, { headers: { "Cache-Control": "no-store" } });
    for (const name of [TEAM_COOKIE, TEACHER_COOKIE])
      if (set?.cookie === name) res.cookies.set(name, set.value, { ...options, maxAge: 7 * 24 * 3600 });
      else res.cookies.set(name, "", { ...options, maxAge: 0 });
    return res;
  };

  if (body?.action === "logout") return respond(null, null);
  if (body?.action === "handover") {
    if (!hasTeamSession(req.cookies)) return fail("Ekip oturumu açık değil.", 401);
    return respond("teacher", teacherCookie());
  }

  // Okul ağında bütün cihazlar aynı IP adresinden görünür; sınır birkaç yanlış yazıma yer bırakır
  if (!allow(`login:${clientIp(req)}`, 20, 5 * 60_000) || !allow("login", 300, 5 * 60_000))
    return fail("Çok fazla deneme yapıldı. Beş dakika sonra yeniden deneyin.", 429);
  const match = typeof body?.code === "string" ? matchCode(body.code) : null;
  if (!match) {
    const error = misconfigured() ? `Sunucuda EKIP_KODU eksik, ${MIN_CODE} karakterden kısa ya da HOCA_KODU ile aynı.` : "Kod yanlış.";
    return fail(error, 401);
  }
  return respond(match.role, match);
}
