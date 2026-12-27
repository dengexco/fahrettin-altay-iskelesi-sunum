import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Erişim: ekip kodu (EKIP_KODU) perdeyi ve konuşmacı ekranlarını, isteğe bağlı
 * hoca kodu (HOCA_KODU) hoca ekranını açar. Kod çerezde değil, imzası çerezde durur;
 * kod değişince eski oturumlar geçersiz olur.
 */
export const TEAM_COOKIE = "sunum_ekip";
export const TEACHER_COOKIE = "sunum_hoca";
export const MIN_CODE = 8;

type Jar = { get(name: string): { value: string } | undefined };

const teamCode = () => process.env.EKIP_KODU?.trim() ?? "";
const teacherCode = () => process.env.HOCA_KODU?.trim() ?? "";
const production = () => process.env.NODE_ENV === "production";

export const sign = (code: string, who: string) => createHmac("sha256", code).update(`sunum:${who}`).digest("hex");

function equal(a: string, b: string) {
  const x = createHmac("sha256", "k").update(a).digest();
  const y = createHmac("sha256", "k").update(b).digest();
  return timingSafeEqual(x, y);
}

/** Yayındaki sunucuda ekip kodu yoksa, çok kısaysa ya da hoca koduyla aynıysa hiçbir ekip ekranı açılmaz. */
export const misconfigured = () => (teamCode() ? teamCode().length < MIN_CODE || teamCode() === teacherCode() : production());

export function isTeam(jar: Jar) {
  if (misconfigured()) return false;
  const code = teamCode();
  if (!code) return true; // yalnızca geliştirme ortamı
  const c = jar.get(TEAM_COOKIE)?.value;
  return Boolean(c && equal(c, sign(code, "team")));
}

/** Kodla girilmiş gerçek ekip oturumu (geliştirme ortamındaki açık erişim sayılmaz) */
export const hasTeamSession = (jar: Jar) => Boolean(teamCode()) && isTeam(jar);

/** Hoca koduyla girilmiş oturum */
export function hasTeacherSession(jar: Jar) {
  const c = jar.get(TEACHER_COOKIE)?.value;
  return Boolean(teacherCode() && c && equal(c, sign(teacherCode(), "teacher")));
}

export const teacherCookie = () => (teacherCode() ? { cookie: TEACHER_COOKIE, value: sign(teacherCode(), "teacher") } : null);

export function isTeacher(jar: Jar) {
  return !teacherCode() || isTeam(jar) || hasTeacherSession(jar);
}

/** Girişten sonra gidilebilecek adresler; başka siteye yönlendirme yapılamaz */
export const safeNext = (v: unknown) => (typeof v === "string" && /^\/(perde|presenter|hoca|konusmaci\/[a-z-]+(\/ekran)?)$/.test(v) ? v : null);

/** Girilen kod kime ait? */
export function matchCode(input: string): { cookie: string; value: string; role: "team" | "teacher" } | null {
  const code = input.trim();
  if (!code) return null;
  if (!misconfigured() && teamCode() && equal(code, teamCode()))
    return { cookie: TEAM_COOKIE, value: sign(teamCode(), "team"), role: "team" };
  if (teacherCode() && equal(code, teacherCode()))
    return { cookie: TEACHER_COOKIE, value: sign(teacherCode(), "teacher"), role: "teacher" };
  return null;
}
