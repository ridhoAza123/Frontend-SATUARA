import { api } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import type { CounselorSettings, ScheduleSlot, ScheduleWeek, SlotUpdate } from "@/lib/api/types";
import { config } from "@/lib/config";
import { addDays, fromYmd, jamLabel, labelHariPanjang } from "@/lib/date";
import { db, delay, nowIso, persist } from "@/lib/mock/store";
import { addAudit, kdb, kpersist } from "@/lib/mock/konselor-store";

/** Jam slot dari pengaturan: mulai startHour, lewati istirahat 12.00, sebanyak kuota & sebelum endHour. */
export function slotTimes(s: Pick<CounselorSettings, "startHour" | "endHour" | "dailyQuota">): string[] {
  const out: string[] = [];
  for (let h = s.startHour; h < s.endHour && out.length < s.dailyQuota; h++) {
    if (h === 12) continue;
    out.push(`${String(h).padStart(2, "0")}:00`);
  }
  return out;
}

function mockWeek(weekStart: string): ScheduleWeek {
  const { settings, slots } = kdb();
  const times = slotTimes(settings);
  const days = [0, 1, 2, 3, 4]
    .map((i) => addDays(weekStart, i))
    .filter((date) => settings.workDays.includes(fromYmd(date).getDay()))
    .map((date) => {
      // Slot yang sudah terisi tetap tampil walau jam layanan diubah.
      const extra = Object.keys(slots)
        .filter((k) => k.startsWith(`${date}T`) && slots[k]!.status !== "tersedia")
        .map((k) => k.slice(11));
      const all = [...new Set([...times, ...extra])].sort();
      const list: ScheduleSlot[] = all.map((time) => {
        const id = `${date}T${time}`;
        const st = slots[id];
        return { id, date, time, status: st?.status ?? "tersedia", caseCode: st?.caseCode ?? null, mode: st?.mode ?? null, note: st?.note ?? null };
      });
      return { date, quota: settings.dailyQuota, slots: list };
    });
  return { weekStart, days };
}

/** Jadwal sesi konseling konselor yang login. */
export const scheduleService = {
  async week(weekStart: string): Promise<ScheduleWeek> {
    if (config.useMock) return delay(mockWeek(weekStart), 200);
    return api.get<ScheduleWeek>(endpoints.counselor.schedule, { query: { weekStart } });
  },

  async updateSlot(id: string, update: SlotUpdate): Promise<ScheduleSlot> {
    if (config.useMock) {
      const k = kdb();
      if (update.status === "tersedia") delete k.slots[id];
      else k.slots[id] = { status: update.status, caseCode: update.caseCode ?? null, mode: update.mode ?? null, note: update.note ?? null };

      const [date, time] = id.split("T") as [string, string];
      const when = `${labelHariPanjang(date)} pukul ${jamLabel(time)}`;
      const label =
        update.status === "terisi"
          ? `Menjadwalkan sesi ${when}`
          : update.status === "ditutup"
            ? `Menutup slot ${when}`
            : update.status === "selesai"
              ? `Menandai sesi selesai ${when}`
              : `Membuka slot ${when}`;
      addAudit(label, update.caseCode ?? null);

      // Simulasi: pelapor menerima info jadwal di chat tiketnya.
      if (update.status === "terisi" && update.caseCode) {
        const c = db().cases.find((x) => x.code === update.caseCode);
        if (c) {
          db().messages.push({
            id: `m-${Date.now()}-jadwal`,
            conversationId: c.conversationId,
            sender: "konselor",
            body: `Sesi konseling dijadwalkan: ${when} (${update.mode ?? "daring"}). Kabari aku kalau waktunya perlu diubah ya.`,
            sentAt: nowIso(),
            unread: true,
          });
          persist();
        }
      }
      kpersist();
      return delay({ id, date, time, status: update.status, caseCode: update.caseCode ?? null, mode: update.mode ?? null, note: update.note ?? null }, 250);
    }
    return api.put<ScheduleSlot>(endpoints.counselor.slot(id), update);
  },
};
