import { NextResponse, type NextRequest } from "next/server";
import { isTeacher, isTeam } from "@/server/auth";

/**
 * Oturumu olmayan isteği giriş sayfasına yönlendirir: ekip ekranları ekip kodu,
 * hoca ekranı (HOCA_KODU varsa) hoca kodu ister. Hoca oturumu ekip ekranlarını açmaz.
 */
export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname.startsWith("/hoca") ? isTeacher(req.cookies) : isTeam(req.cookies)) {
    const res = NextResponse.next();
    // Oturum kapandıktan sonra "geri" tuşu eski sayfayı önbellekten göstermesin
    res.headers.set("Cache-Control", "private, no-store");
    return res;
  }
  const url = req.nextUrl.clone();
  url.pathname = "/";
  url.search = `?sonra=${encodeURIComponent(pathname)}`;
  return NextResponse.redirect(url);
}

export const config = { matcher: ["/perde", "/presenter", "/konusmaci/:path*", "/hoca"] };
