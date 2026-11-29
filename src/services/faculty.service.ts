import { api } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import type { Counselor, Faculty } from "@/lib/api/types";
import { config } from "@/lib/config";
import { db, delay } from "@/lib/mock/store";
import { demoCounselorSlotsToday } from "@/lib/mock/konselor-store";
import { isCounselorInactiveMock } from "./admin.service";

/** Mode simulasi: kuota konselor demo mengikuti halaman Pengaturan/Jadwal. */
function withLiveQuota(c: Counselor): Counselor {
  return c.id === "k-dewi" ? { ...c, slotsLeftToday: demoCounselorSlotsToday() } : c;
}

export const facultyService = {
  /** F6 - daftar fakultas */
  async list(): Promise<Faculty[]> {
    if (config.useMock) {
      const extra = demoCounselorSlotsToday() > 0 ? 0 : -1; // Dewi (FILKOM) sedang tidak tersedia
      return delay(db().faculties.map((f) => (f.id === "filkom" ? { ...f, availableCounselors: Math.max(0, f.availableCounselors + extra) } : f)));
    }
    return api.get<Faculty[]>(endpoints.faculties.list);
  },

  /** F7 - konselor yang tersedia untuk fakultas (termasuk ULTKSP) beserta kuota hari ini */
  async counselors(facultyId: string): Promise<Counselor[]> {
    if (config.useMock) {
      return delay(
        db()
          .counselors.filter((c) => (c.facultyId === facultyId || c.facultyId === "*") && !isCounselorInactiveMock(c.id))
          .map(withLiveQuota),
      );
    }
    return api.get<Counselor[]>(endpoints.faculties.counselors(facultyId));
  },

  async counselor(id: string): Promise<Counselor | null> {
    if (config.useMock) {
      const c = db().counselors.find((x) => x.id === id);
      return delay(c ? withLiveQuota(c) : null, 50);
    }
    return api.get<Counselor>(endpoints.counselors.detail(id));
  },
};
