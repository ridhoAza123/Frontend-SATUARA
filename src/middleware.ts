import { NextResponse, type NextRequest } from "next/server";

/**
 * Halaman kasus tidak bisa dibuka tanpa login (PRD F3).
 * Middleware hanya mengecek keberadaan cookie sesi; validasi sesungguhnya
 * (tanda tangan, kedaluwarsa, peran) tetap dilakukan backend Go di setiap
 * request API.
 */
const SESSION_COOKIE = process.env.NEXT_PUBLIC_SESSION_COOKIE ?? "satuara_session";
const PROTECTED = ["/beranda", "/lapor", "/kasus", "/chat", "/konselor", "/admin"];

export function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  const needsAuth = PROTECTED.some((p) => pathname === p || pathname.startsWith(`${p}/`));
  if (!needsAuth) return NextResponse.next();

  const session = req.cookies.get(SESSION_COOKIE)?.value;
  if (session) {
    const res = NextResponse.next();
    // Jangan simpan halaman sensitif di cache browser/proxy.
    res.headers.set("Cache-Control", "no-store");
    return res;
  }

  const url = req.nextUrl.clone();
  url.pathname = "/login";
  url.search = `?next=${encodeURIComponent(pathname + search)}`;
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/beranda/:path*", "/lapor/:path*", "/kasus/:path*", "/chat/:path*", "/konselor/:path*", "/admin/:path*"],
};
