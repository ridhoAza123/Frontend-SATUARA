import { NextResponse, type NextRequest } from "next/server";

/**
 * Next.js Proxy (pengganti middleware.ts sejak Next 16). Berjalan di SERVER
 * (runtime Node.js), jadi env server-only seperti API_KEY tidak pernah
 * terkirim ke browser.
 *
 * 1. /api/*  → diteruskan ke backend Go (API_PROXY_TARGET) + header X-API-Key.
 *    Browser cukup memanggil /api/v1/... di domain frontend (tanpa CORS), dan
 *    cookie sesi httpOnly dari backend tersimpan di domain frontend.
 * 2. Halaman kasus tidak bisa dibuka tanpa login (PRD F3). Di sini hanya dicek
 *    keberadaan cookie sesi; validasi sesungguhnya (tanda tangan, kedaluwarsa,
 *    peran) tetap dilakukan backend Go di setiap request API.
 */

const SESSION_COOKIE = process.env.NEXT_PUBLIC_SESSION_COOKIE ?? "satuara_session";
const PROTECTED = ["/beranda", "/lapor", "/kasus", "/chat", "/konselor", "/admin"];
const API_KEY_HEADER = "X-API-Key";

/** Error dengan format kontrak API: { error: { code, message } }. */
function proxyError(status: number, code: string, message: string) {
  return NextResponse.json({ error: { code, message } }, { status, headers: { "Cache-Control": "no-store" } });
}

/**
 * Rute OAuth dibuka browser sebagai NAVIGASI halaman (bukan fetch). Bila proxy
 * belum siap, arahkan ke halaman login dengan kode yang sama seperti backend
 * (oauth_unavailable) daripada menampilkan JSON mentah.
 */
const OAUTH_NAV = /^\/api\/v\d+\/auth\/oauth\/(login|callback)$/;

function proxyApi(req: NextRequest) {
  const target = process.env.API_PROXY_TARGET;
  const apiKey = process.env.API_KEY;

  const unavailable = (logMsg: string) => {
    // Detail konfigurasi hanya di log server, bukan di respons ke browser.
    console.error(`[proxy] ${logMsg}`);
    if (OAUTH_NAV.test(req.nextUrl.pathname)) {
      const url = req.nextUrl.clone();
      url.pathname = "/login";
      url.search = "?error=oauth_unavailable";
      return NextResponse.redirect(url);
    }
    return proxyError(503, "api_proxy_not_configured", "Layanan sedang tidak tersedia. Coba lagi sebentar lagi.");
  };

  if (!target) return unavailable("API_PROXY_TARGET belum diatur.");
  if (!apiKey) return unavailable("API_KEY belum diatur (env server-only, tanpa NEXT_PUBLIC_).");

  let destination: URL;
  try {
    const { pathname, search } = req.nextUrl;
    destination = new URL(`${pathname}${search}`, target.endsWith("/") ? target : `${target}/`);
  } catch {
    return unavailable("API_PROXY_TARGET bukan URL yang valid.");
  }

  // Key dari browser (bila ada) selalu ditimpa dengan key rahasia server.
  const headers = new Headers(req.headers);
  headers.set(API_KEY_HEADER, apiKey);

  return NextResponse.rewrite(destination, { request: { headers } });
}

export function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl;

  if (pathname === "/api" || pathname.startsWith("/api/")) return proxyApi(req);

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
  matcher: [
    "/api/:path*",
    "/beranda/:path*",
    "/lapor/:path*",
    "/kasus/:path*",
    "/chat/:path*",
    "/konselor/:path*",
    "/admin/:path*",
  ],
};
