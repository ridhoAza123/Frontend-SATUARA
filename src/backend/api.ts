/**
 * Satu fungsi per endpoint backend Go.
 * Setiap fungsi: kirim request (http.ts) → sesuaikan response (adapters.ts)
 * → kembalikan tipe frontend (src/lib/api/types.ts).
 *
 * Path endpoint diambil dari src/lib/api/endpoints.ts; kontrak lengkap di
 * docs/API_CONTRACT.md.
 */

import { endpoints as ep } from "@/lib/api/endpoints";
import type {
  CaseStage,
  CounselorAccountStatus,
  CounselorSettings,
  DraftUpdate,
  NewCounselorInput,
  SlotUpdate,
  WitnessSignPayload,
} from "@/lib/api/types";
import * as a from "./adapters";
import { apiUrl, http, orNull } from "./http";

/** Upload bisa lama di jaringan kampus/seluler. */
const UPLOAD_TIMEOUT_MS = 60_000;

export const backendApi = {
  auth: {
    /** URL untuk diarahkan browser (bukan fetch): backend redirect ke halaman login OAuth. */
    oauthLoginUrl: (next: string) => apiUrl(ep.auth.oauthLogin, { next }),
    /** null = belum login / sesi berakhir (tanpa redirect otomatis). */
    me: async () => a.toSessionUser(await http.get(ep.auth.me, { skipAuthRedirect: true, retries: 1 })),
    logout: async () => void (await http.post(ep.auth.logout)),
    revokeOtherSessions: async () => void (await http.post(ep.counselor.revokeSessions)),
  },

  faculties: {
    list: async () => a.list(await http.get(ep.faculties.list), a.toFaculty),
    counselors: async (facultyId: string) => a.list(await http.get(ep.faculties.counselors(facultyId)), a.toCounselor),
  },

  counselors: {
    detail: (id: string) => orNull(http.get(ep.counselors.detail(id)).then(a.toCounselor)),
  },

  reports: {
    getDraft: async () => a.toReportDraft(await http.get(ep.reports.draft)),
    saveDraft: async (update: DraftUpdate) => {
      const draft = a.toReportDraft(await http.put(ep.reports.draft, update));
      if (!draft) throw new Error("Draf tidak tersimpan. Coba lagi.");
      return draft;
    },
    discardDraft: async () => void (await http.delete(ep.reports.draft)),
    uploadEvidence: async (slot: number, file: File) => {
      const form = new FormData();
      form.append("slot", String(slot));
      form.append("file", file);
      return a.toEvidenceFile(await http.post(ep.reports.evidence, form, { timeoutMs: UPLOAD_TIMEOUT_MS }));
    },
    deleteEvidence: async (id: string) => void (await http.delete(ep.reports.evidenceItem(id))),
    submit: async (payload: { honestyStatement: boolean }) => a.toSubmitResult(await http.post(ep.reports.submit, payload)),
  },

  cases: {
    list: async () => a.list(await http.get(ep.cases.list), a.toCaseSummary),
    detail: (code: string) => orNull(http.get(ep.cases.detail(code)).then(a.toCaseSummary)),
  },

  chat: {
    conversations: async () => a.list(await http.get(ep.chat.conversations), a.toConversation),
    startListening: async () => a.toConversation(await http.post(ep.chat.startListening)),
    /** `after` (ISO) untuk polling; polling tidak di-retry agar tidak menumpuk. */
    messages: async (conversationId: string, after?: string) =>
      a.toChatMessages(await http.get(ep.chat.messages(conversationId), { query: { after }, retries: after ? 0 : 2 })),
    send: async (conversationId: string, body: string) => a.toChatMessage(await http.post(ep.chat.messages(conversationId), { body })),
    markRead: async (conversationId: string) => void (await http.post(ep.chat.read(conversationId))),
  },

  witness: {
    check: async (token: string) => a.toWitnessSignInfo(await http.get(ep.witness.sign(token))),
    sign: async (token: string, payload: WitnessSignPayload) => void (await http.post(ep.witness.sign(token), payload)),
  },

  counselor: {
    summary: async () => a.toTicketSummary(await http.get(ep.counselor.summary)),
    tickets: async (stage?: CaseStage) => a.list(await http.get(ep.counselor.tickets, { query: { stage } }), a.toTicketRow),
    ticket: (code: string) => orNull(http.get(ep.counselor.ticket(code)).then(a.toTicketDetail)),
    updateStage: async (code: string, stage: CaseStage) => a.toTicketDetail(await http.patch(ep.counselor.stage(code), { stage })),

    schedule: async (weekStart: string) => a.toScheduleWeek(await http.get(ep.counselor.schedule, { query: { weekStart } })),
    updateSlot: async (id: string, update: SlotUpdate) => a.toScheduleSlot(await http.put(ep.counselor.slot(id), update)),

    settings: async () => a.toCounselorSettings(await http.get(ep.counselor.settings)),
    saveSettings: async (next: CounselorSettings) => a.toCounselorSettings(await http.put(ep.counselor.settings, next)),
    auditLog: async () => a.list(await http.get(ep.counselor.audit), a.toAuditEntry),
  },

  admin: {
    counselors: async () => a.list(await http.get(ep.admin.counselors), a.toCounselorAccount),
    createCounselor: async (input: NewCounselorInput) => a.toCounselorAccount(await http.post(ep.admin.counselors, input)),
    setCounselorStatus: async (id: string, status: Exclude<CounselorAccountStatus, "diundang">) =>
      a.toCounselorAccount(await http.patch(ep.admin.counselor(id), { status })),
  },
};

export type BackendApi = typeof backendApi;
