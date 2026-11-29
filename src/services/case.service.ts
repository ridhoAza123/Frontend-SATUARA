import { api } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import type { CaseSummary } from "@/lib/api/types";
import { config } from "@/lib/config";
import { db, delay, type MockCase } from "@/lib/mock/store";

function toSummary(c: MockCase): CaseSummary {
  const counselor = db().counselors.find((k) => k.id === c.counselorId)!;
  return {
    code: c.code,
    stage: c.stage,
    urgency: c.urgency,
    counselor,
    createdAt: c.createdAt,
    updatedAt: c.updatedAt,
    deadline: c.deadline,
    stageHistory: c.stageHistory,
    witnesses: c.witnesses,
    conversationId: c.conversationId,
  };
}

/** F11 - Tracker kasus (hanya kasus milik pelapor yang login). */
export const caseService = {
  async list(): Promise<CaseSummary[]> {
    if (config.useMock) return delay(db().cases.filter((c) => c.ownerIsDemoStudent).map(toSummary));
    return api.get<CaseSummary[]>(endpoints.cases.list);
  },

  async detail(code: string): Promise<CaseSummary | null> {
    if (config.useMock) {
      const c = db().cases.find((x) => x.code === code && x.ownerIsDemoStudent);
      return delay(c ? toSummary(c) : null);
    }
    return api.get<CaseSummary>(endpoints.cases.detail(code));
  },
};
