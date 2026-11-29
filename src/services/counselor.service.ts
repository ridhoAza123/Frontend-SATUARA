import { api } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import type { CaseStage, TicketDetail, TicketRow, TicketSummary } from "@/lib/api/types";
import { config } from "@/lib/config";
import { db, delay, nowIso, persist, type MockCase } from "@/lib/mock/store";

const NEAR_DEADLINE_DAYS = 5;
const STAGE_LABEL: Record<CaseStage, string> = {
  diterima: "Diterima",
  divalidasi: "Divalidasi",
  ditindaklanjuti: "Ditindaklanjuti",
  selesai: "Selesai",
};

/** "Hari ini" versi simulasi supaya data contoh tetap konsisten. */
function mockToday() {
  return new Date("2026-11-28T12:00:00+07:00").getTime();
}

function toRow(c: MockCase): TicketRow {
  const unread = db().messages.filter((m) => m.conversationId === c.conversationId && m.unread && m.sender === "pelapor").length;
  const days = c.deadline ? (new Date(c.deadline).getTime() - mockToday()) / 864e5 : Infinity;
  return {
    code: c.code,
    stage: c.stage,
    urgency: c.urgency,
    createdAt: c.createdAt,
    updatedAt: c.updatedAt,
    deadline: c.deadline,
    nearDeadline: c.stage !== "selesai" && days <= NEAR_DEADLINE_DAYS,
    witnessesSigned: c.witnesses.filter((w) => w.signed).length,
    witnessesTotal: c.witnesses.length,
    unreadMessages: unread,
  };
}

/** Urutan dasbor: mendesak dulu, lalu yang paling dekat batas waktu. */
function sortTickets(a: TicketRow, b: TicketRow) {
  if (a.urgency !== b.urgency) return a.urgency === "mendesak" ? -1 : 1;
  if (a.stage === "selesai" && b.stage !== "selesai") return 1;
  if (b.stage === "selesai" && a.stage !== "selesai") return -1;
  return b.updatedAt.localeCompare(a.updatedAt);
}

/** Tampilan konselor: hanya tiket yang dipilih pelapor kepadanya. */
export const counselorService = {
  async summary(): Promise<TicketSummary> {
    if (config.useMock) {
      const rows = db().cases.filter((c) => c.counselorId === "k-dewi").map(toRow);
      return delay({
        urgent: rows.filter((r) => r.urgency === "mendesak" && r.stage !== "selesai").length,
        awaitingValidation: rows.filter((r) => r.stage === "divalidasi").length,
        nearDeadline: rows.filter((r) => r.nearDeadline).length,
      });
    }
    return api.get<TicketSummary>(endpoints.counselor.summary);
  },

  async tickets(stage?: CaseStage): Promise<TicketRow[]> {
    if (config.useMock) {
      const rows = db()
        .cases.filter((c) => c.counselorId === "k-dewi")
        .map(toRow)
        .filter((r) => !stage || r.stage === stage)
        .sort(sortTickets);
      return delay(rows);
    }
    return api.get<TicketRow[]>(endpoints.counselor.tickets, { query: { stage } });
  },

  async ticket(code: string): Promise<TicketDetail | null> {
    if (config.useMock) {
      const c = db().cases.find((x) => x.code === code && x.counselorId === "k-dewi");
      if (!c) return delay(null);
      const { counselorId: _c, ownerIsDemoStudent: _o, stageHistory: _s, ...rest } = c;
      return delay({ ...rest, ...toRow(c) });
    }
    return api.get<TicketDetail>(endpoints.counselor.ticket(code));
  },

  async updateStage(code: string, stage: CaseStage): Promise<TicketDetail> {
    if (config.useMock) {
      const c = db().cases.find((x) => x.code === code);
      if (!c) throw new Error("Tiket tidak ditemukan.");
      if (c.stage !== stage) {
        const now = nowIso();
        c.stage = stage;
        c.updatedAt = now;
        c.stageHistory = c.stageHistory.filter((h) => h.stage !== stage);
        c.stageHistory.push({ stage, at: now });
        c.activity.unshift({ id: `a-${Date.now()}`, label: `Tahap: ${STAGE_LABEL[stage]}`, at: now, by: "DA", isStageChange: true });
        persist();
      }
      return (await counselorService.ticket(code))!;
    }
    return api.patch<TicketDetail>(endpoints.counselor.stage(code), { stage });
  },
};
