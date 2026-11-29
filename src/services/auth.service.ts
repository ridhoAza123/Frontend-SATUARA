import { api, apiUrl } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import type { Role, SessionUser } from "@/lib/api/types";
import { config } from "@/lib/config";
import { db, delay } from "@/lib/mock/store";
import { demoCounselorSlotsToday } from "@/lib/mock/konselor-store";
import { clearMockSession, getMockRole, setMockSession } from "./session-cookie";

export const authService = {
  /**
   * Mulai login SSO UB. Backend Go menangani OAuth/CAS lalu redirect kembali
   * ke `next`. Email disimpan backend dalam bentuk hash (PRD F3/N1).
   */
  startSsoLogin(next = "/beranda") {
    if (config.useMock) {
      setMockSession("mahasiswa");
      window.location.href = next;
      return;
    }
    window.location.href = apiUrl(endpoints.auth.ssoLogin, { next });
  },

  /** Mode demo: masuk sebagai peran tertentu tanpa SSO. */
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
      return await api.get<SessionUser>(endpoints.auth.me);
    } catch {
      return null;
    }
  },

  async logout() {
    if (config.useMock) {
      clearMockSession();
      return;
    }
    await api.post(endpoints.auth.logout);
  },
};
