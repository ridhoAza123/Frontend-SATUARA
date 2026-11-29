import { api } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import type { WitnessSignInfo, WitnessSignPayload } from "@/lib/api/types";
import { config } from "@/lib/config";
import { db, delay, persist } from "@/lib/mock/store";

/**
 * F9 - Tanda tangan saksi lewat link email sekali pakai.
 * Halaman saksi tidak menampilkan nama pelapor maupun isi kasus.
 */
export const witnessService = {
  async check(token: string): Promise<WitnessSignInfo> {
    if (config.useMock) {
      const status = db().witnessTokens[token] ?? "aktif";
      return delay({ status, expiresAt: null });
    }
    return api.get<WitnessSignInfo>(endpoints.witness.sign(token));
  },

  async sign(token: string, payload: WitnessSignPayload): Promise<void> {
    if (!payload.fullName.trim()) throw new Error("Nama lengkap wajib diisi.");
    if (!payload.signature) throw new Error("Tanda tangan belum diisi.");
    if (config.useMock) {
      db().witnessTokens[token] = "terpakai";
      persist();
      return delay(undefined, 500);
    }
    await api.post(endpoints.witness.sign(token), payload);
  },
};
