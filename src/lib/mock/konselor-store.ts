/**
 * Data SIMULASI untuk Jadwal & Pengaturan konselor (sessionStorage).
 * Tidak dipakai saat NEXT_PUBLIC_USE_MOCK=false.
 */
import type { AuditEntry, CounselorSettings, SessionMode, SlotStatus } from "@/lib/api/types";
import { activeWeekStart, addDays } from "@/lib/date";

const KEY = "satuara_mock_konselor_v1";

export interface StoredSlot {
  status: SlotStatus;
  caseCode?: string | null;
  mode?: SessionMode | null;
  note?: string | null;
}

export interface KonselorDb {
  settings: CounselorSettings;
  /** Hanya slot yang bukan "tersedia" yang disimpan. key = `${date}T${time}` */
  slots: Record<string, StoredSlot>;
  audit: AuditEntry[];
}

export const DEFAULT_SETTINGS: CounselorSettings = {
  accepting: true,
  dailyQuota: 5,
  workDays: [1, 2, 3, 4, 5],
  startHour: 9,
  endHour: 16,
  modes: ["daring", "luring"],
  offlineLocation: "Ruang Konseling ULKT, Gedung F lantai 2",
  greeting: "Halo, aku Dewi dari ULKT FILKOM. Terima kasih sudah mempercayakan ceritamu. Kamu bisa bercerita sesuai kenyamananmu, tidak perlu terburu-buru.",
  notify: { newReport: true, urgent: true, newMessage: true, dailyDigest: false },
};

function seed(): KonselorDb {
  const w = activeWeekStart();
  const now = Date.now();
  const ago = (min: number) => new Date(now - min * 60_000).toISOString();
  return {
    settings: structuredClone(DEFAULT_SETTINGS),
    slots: {
      [`${w}T10:00`]: { status: "terisi", caseCode: "SAT-0009", mode: "luring", note: "Sesi lanjutan" },
      [`${addDays(w, 1)}T13:00`]: { status: "terisi", caseCode: "SAT-0011", mode: "daring", note: null },
      [`${addDays(w, 2)}T14:00`]: { status: "ditutup", note: "Rapat unit" },
      [`${addDays(w, 3)}T13:00`]: { status: "terisi", caseCode: "SAT-0012", mode: "daring", note: "Disepakati lewat chat" },
      [`${addDays(w, 4)}T09:00`]: { status: "terisi", caseCode: "SAT-0005", mode: "luring", note: null },
      [`${addDays(w, -7)}T10:00`]: { status: "selesai", caseCode: "SAT-0008", mode: "daring", note: null },
    },
    audit: [
      { id: "au3", action: "Membuka detail tiket", target: "SAT-0012", at: ago(14), device: "Chrome · Windows" },
      { id: "au2", action: "Mengubah tahap menjadi Divalidasi", target: "SAT-0011", at: ago(60 * 26), device: "Chrome · Windows" },
      { id: "au1", action: "Masuk dengan akun Google UB", target: null, at: ago(60 * 27), device: "Chrome · Windows" },
    ],
  };
}

let memory: KonselorDb | null = null;

export function kdb(): KonselorDb {
  if (memory) return memory;
  if (typeof window !== "undefined") {
    try {
      const raw = window.sessionStorage.getItem(KEY);
      if (raw) return (memory = JSON.parse(raw) as KonselorDb);
    } catch {
      /* abaikan */
    }
  }
  return (memory = seed());
}

export function kpersist() {
  if (typeof window === "undefined" || !memory) return;
  try {
    window.sessionStorage.setItem(KEY, JSON.stringify(memory));
  } catch {
    /* abaikan */
  }
}

export function addAudit(action: string, target?: string | null) {
  const d = kdb();
  d.audit.unshift({ id: `au-${Date.now()}`, action, target: target ?? null, at: new Date().toISOString(), device: "Browser ini" });
  d.audit = d.audit.slice(0, 30);
}

/** Sisa slot hari ini untuk konselor demo (Dewi), mengikuti Pengaturan & Jadwal. */
export function demoCounselorSlotsToday(): number {
  const { settings, slots } = kdb();
  if (!settings.accepting) return 0;
  const d = new Date();
  const today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const used = Object.entries(slots).filter(([k, v]) => k.startsWith(`${today}T`) && v.status !== "tersedia").length;
  return Math.max(0, settings.dailyQuota - used);
}
