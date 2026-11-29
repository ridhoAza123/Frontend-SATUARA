import { api, ApiError } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import type { CounselorAccount, CounselorAccountStatus, NewCounselorInput } from "@/lib/api/types";
import { config } from "@/lib/config";
import { db, delay, nowIso, persist } from "@/lib/mock/store";

/** Email staf UB (termasuk subdomain fakultas, mis. nama@filkom.ub.ac.id). */
export const UB_EMAIL = /^[a-z0-9._%+-]+@([a-z0-9-]+\.)*ub\.ac\.id$/i;

export const QUOTA_MIN = 1;
export const QUOTA_MAX = 8;

/** ULTKSP melayani semua fakultas; selain itu unit = ULKT fakultas. */
export function unitFor(facultyId: string) {
  return facultyId === "*" ? "ULTKSP" : `ULKT ${facultyId.toUpperCase()}`;
}

/** Validasi di sisi klien (backend Go tetap wajib memvalidasi ulang). */
export function validateNewCounselor(input: NewCounselorInput): Record<string, string> {
  const e: Record<string, string> = {};
  if (input.name.trim().length < 3) e.name = "Nama minimal 3 huruf.";
  if (!UB_EMAIL.test(input.email.trim())) e.email = "Gunakan email resmi UB (…@ub.ac.id).";
  if (!input.facultyId) e.facultyId = "Pilih unit penempatan.";
  if (!Number.isInteger(input.dailyQuota) || input.dailyQuota < QUOTA_MIN || input.dailyQuota > QUOTA_MAX)
    e.dailyQuota = `Kuota harian ${QUOTA_MIN}–${QUOTA_MAX} sesi.`;
  return e;
}

/* ---------- Mode simulasi ---------- */

function slugEmail(name: string) {
  return `${name.toLowerCase().replace(/[^a-z\s]/g, "").trim().replace(/\s+/g, ".")}@ub.ac.id`;
}

/** Lengkapi metadata akun untuk konselor bawaan simulasi. */
function meta() {
  const d = db();
  d.counselorMeta ??= {};
  for (const c of d.counselors) {
    d.counselorMeta[c.id] ??= { email: slugEmail(c.name), dailyQuota: 5, status: "aktif", createdAt: "2026-09-01T08:00:00+07:00" };
  }
  return d.counselorMeta;
}

function mockList(): CounselorAccount[] {
  const m = meta();
  return db()
    .counselors.map((c) => ({ id: c.id, name: c.name, unit: c.unit, facultyId: c.facultyId, ...m[c.id]! }))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/** Dipakai service lain di mode simulasi: konselor nonaktif tidak boleh tampil ke pelapor. */
export function isCounselorInactiveMock(id: string) {
  return db().counselorMeta?.[id]?.status === "nonaktif";
}

export const adminService = {
  async counselors(): Promise<CounselorAccount[]> {
    if (config.useMock) return delay(mockList());
    return api.get<CounselorAccount[]>(endpoints.admin.counselors);
  },

  /** Tambah akun konselor. Backend mengirim undangan ke email tersebut; status "diundang" sampai login SSO pertama. */
  async create(input: NewCounselorInput): Promise<CounselorAccount> {
    const clean = { ...input, name: input.name.trim().replace(/\s+/g, " "), email: input.email.trim().toLowerCase() };
    const fields = validateNewCounselor(clean);
    if (Object.keys(fields).length) throw new ApiError(422, { code: "validation_failed", message: "Periksa kembali data konselor.", fields });

    if (config.useMock) {
      const m = meta();
      if (Object.values(m).some((x) => x.email === clean.email)) {
        throw new ApiError(409, { code: "email_taken", message: "Email ini sudah terdaftar.", fields: { email: "Email ini sudah dipakai akun konselor lain." } });
      }
      const d = db();
      const id = `k-new-${++d.seq}`;
      d.counselors.push({ id, name: clean.name, unit: unitFor(clean.facultyId), facultyId: clean.facultyId, slotsLeftToday: clean.dailyQuota });
      m[id] = { email: clean.email, dailyQuota: clean.dailyQuota, status: "diundang", createdAt: nowIso() };
      persist();
      return delay(mockList().find((a) => a.id === id)!, 500);
    }
    return api.post<CounselorAccount>(endpoints.admin.counselors, clean);
  },

  async setStatus(id: string, status: Exclude<CounselorAccountStatus, "diundang">): Promise<CounselorAccount> {
    if (config.useMock) {
      const m = meta();
      const cur = m[id];
      if (!cur) throw new ApiError(404, { code: "not_found", message: "Akun konselor tidak ditemukan." });
      // Mengaktifkan kembali akun yang belum pernah login tetap berstatus "diundang".
      cur.status = status === "aktif" && cur.status === "diundang" ? "diundang" : status;
      persist();
      return delay(mockList().find((a) => a.id === id)!, 300);
    }
    return api.patch<CounselorAccount>(endpoints.admin.counselor(id), { status });
  },
};
