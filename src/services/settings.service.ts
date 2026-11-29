import { api } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import type { AuditEntry, CounselorSettings } from "@/lib/api/types";
import { config } from "@/lib/config";
import { delay } from "@/lib/mock/store";
import { addAudit, kdb, kpersist } from "@/lib/mock/konselor-store";

/** Pengaturan konselor & log akses (PRD N1: setiap akses tercatat). */
export const settingsService = {
  async get(): Promise<CounselorSettings> {
    if (config.useMock) return delay(kdb().settings, 150);
    return api.get<CounselorSettings>(endpoints.counselor.settings);
  },

  async update(next: CounselorSettings): Promise<CounselorSettings> {
    if (next.dailyQuota < 1 || next.dailyQuota > 8) throw new Error("Kuota harian harus antara 1 dan 8 sesi.");
    if (next.endHour <= next.startHour) throw new Error("Jam selesai harus setelah jam mulai.");
    if (!next.modes.length) throw new Error("Pilih minimal satu mode sesi.");
    if (!next.workDays.length) throw new Error("Pilih minimal satu hari layanan.");
    if (config.useMock) {
      const k = kdb();
      if (k.settings.accepting !== next.accepting) addAudit(next.accepting ? "Membuka penerimaan laporan baru" : "Menjeda penerimaan laporan baru");
      if (k.settings.dailyQuota !== next.dailyQuota) addAudit(`Mengubah kuota harian menjadi ${next.dailyQuota} sesi`);
      addAudit("Menyimpan pengaturan");
      k.settings = structuredClone(next);
      kpersist();
      return delay(k.settings, 350);
    }
    return api.put<CounselorSettings>(endpoints.counselor.settings, next);
  },

  async audit(): Promise<AuditEntry[]> {
    if (config.useMock) return delay(kdb().audit, 150);
    return api.get<AuditEntry[]>(endpoints.counselor.audit);
  },

  async revokeOtherSessions(): Promise<void> {
    if (config.useMock) {
      addAudit("Mengeluarkan sesi di perangkat lain");
      kpersist();
      return delay(undefined, 500);
    }
    await api.post(endpoints.counselor.revokeSessions);
  },
};
