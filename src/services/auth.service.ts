import { backendApi } from "@/backend";
import type { Role, SessionUser } from "@/lib/api/types";
import { config } from "@/lib/config";
import { db, delay } from "@/lib/mock/store";
import { demoCounselorSlotsToday } from "@/lib/mock/konselor-store";
import { clearMockSession, getMockRole, setMockSession } from "./session-cookie";

export const authService = {
  /**
   * Mulai login OAuth (akun Google UB). Backend Go menangani alur OAuth,
   * menolak email di luar domain …ub.ac.id, lalu redirect kembali ke `next`
   * (atau ke /login?error=<kode> bila gagal). Email disimpan backend dalam
   * bentuk hash (PRD F3/N1).
   */
  startOAuthLogin(next = "/beranda") {
    if (config.useMock) {
      setMockSession("mahasiswa");
      window.location.href = next;
      return;
    }
    window.location.href = backendApi.auth.oauthLoginUrl(next);
  },

  /** Mode demo: masuk sebagai peran tertentu tanpa OAuth. */
  demoLoginAs(role: Role, next: string) {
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
