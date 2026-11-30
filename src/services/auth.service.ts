import { backendApi } from "@/backend";
import type { Role, SessionUser } from "@/lib/api/types";
import { config } from "@/lib/config";
import { db, delay } from "@/lib/mock/store";
import { demoCounselorSlotsToday } from "@/lib/mock/konselor-store";
import { clearMockSession, getMockRole, setMockSession } from "./session-cookie";

export const authService = {
  /**
   * Mulai login Google OAuth (selalu OAuth sungguhan, tidak pernah disimulasikan).
   *
   * Browser diarahkan ke GET /api/v1/auth/oauth/login?next=… (lewat proxy Next.js,
   * jadi cookie flow & sesi tersimpan di domain frontend). Backend Go yang:
   * memasang cookie flow (state/nonce/PKCE) → Google → callback → menyaring email
   * & MENENTUKAN PERAN → set cookie sesi httpOnly → redirect ke halaman sesuai peran,
   * atau ke /login?error=<kode> bila gagal.
   *
   * `next` hanya tujuan setelah login (mis. "/admin" bila pengguna datang dari panel
   * admin). Frontend tidak mengirim atau memilih peran.
   */
  startOAuthLogin(next = "/beranda") {
    window.location.assign(backendApi.auth.oauthLoginUrl(next));
  },

  /**
   * KHUSUS MODE SIMULASI (NEXT_PUBLIC_USE_MOCK=true, tanpa backend): pratinjau
   * tampilan per peran. Ditolak saat tersambung ke backend sungguhan, karena di
   * sana peran hanya ditentukan backend.
   */
  demoLoginAs(role: Role, next: string) {
    if (!config.useMock) throw new Error("Simulasi peran hanya tersedia di mode simulasi.");
    setMockSession(role);
    window.location.href = next;
  },

  async me(): Promise<SessionUser | null> {
    if (config.useMock) {
      const role = getMockRole();
      if (!role) return delay(null, 50);
      if (role === "konselor") {
        const base = db().counselors.find((c) => c.id === "k-dewi")!;
        const counselor = { ...base, slotsLeftToday: demoCounselorSlotsToday() };
        return delay({ id: "u-konselor", role, initials: "DA", counselor }, 50);
      }
      if (role === "admin") return delay({ id: "u-admin", role, initials: "AD" }, 50);
      return delay({ id: "u-mahasiswa", role, initials: "RA" }, 50);
    }
    // Sisa cookie simulasi (mis. dari mode mock sebelumnya) dibersihkan; cookie sesi
    // httpOnly milik backend tidak bisa (dan tidak akan) diubah oleh JavaScript.
    if (getMockRole()) clearMockSession();
    try {
      return await backendApi.auth.me();
    } catch {
      return null;
    }
  },

  async logout() {
    if (config.useMock) {
      clearMockSession();
      return;
    }
    await backendApi.auth.logout();
  },
};
