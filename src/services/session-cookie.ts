import { config } from "@/lib/config";
import type { Role } from "@/lib/api/types";

/**
 * Hanya untuk MODE SIMULASI. Pada backend sungguhan, cookie sesi di-set oleh
 * Go sebagai httpOnly setelah login OAuth, sehingga JavaScript tidak bisa
 * membacanya (dan memang tidak perlu).
 */
const ROLE_COOKIE = "satuara_demo_role";

function setCookie(name: string, value: string, maxAgeSec: number) {
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${maxAgeSec}; samesite=lax`;
}

function getCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const m = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return m ? decodeURIComponent(m[1]!) : null;
}

export function setMockSession(role: Role) {
  setCookie(config.sessionCookie, `mock-${role}`, 60 * 60 * 8);
  setCookie(ROLE_COOKIE, role, 60 * 60 * 8);
}

export function clearMockSession() {
  setCookie(config.sessionCookie, "", 0);
  setCookie(ROLE_COOKIE, "", 0);
}

export function getMockRole(): Role | null {
  const r = getCookie(ROLE_COOKIE);
  return r === "mahasiswa" || r === "konselor" || r === "admin" ? r : null;
}
