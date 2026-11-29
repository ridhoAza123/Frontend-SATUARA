import { api } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import type { DraftUpdate, EvidenceFile, ReportDraft, SubmitReportResult } from "@/lib/api/types";
import { config } from "@/lib/config";
import { db, delay, nowIso, persist } from "@/lib/mock/store";
import { samarkanEmail } from "@/lib/utils";

export const MAX_EVIDENCE = 3;
export const MAX_WITNESSES = 3;
export const ACCEPTED_EVIDENCE = ["image/jpeg", "image/png", "application/pdf"];
export const MAX_EVIDENCE_BYTES = 10 * 1024 * 1024;

function emptyDraft(): ReportDraft {
  return {
    id: `draft-${Date.now()}`,
    facultyId: null,
    counselorId: null,
    incident: { location: "", activity: "", story: "", urgency: null },
    evidence: [],
    witnesses: [],
    witnessConsent: false,
    lastStep: "konselor",
    updatedAt: nowIso(),
  };
}

/**
 * F8 - Laporan terpandu. Draf disimpan di server (terenkripsi oleh backend)
 * supaya pelapor tidak perlu mengulang cerita.
 */
export const reportService = {
  async getDraft(): Promise<ReportDraft | null> {
    if (config.useMock) return delay(db().draft, 100);
    return api.get<ReportDraft | null>(endpoints.reports.draft);
  },

  /** Buat/perbarui draf (upsert). */
  async saveDraft(update: DraftUpdate): Promise<ReportDraft> {
    if (config.useMock) {
      const d = db();
      d.draft = { ...(d.draft ?? emptyDraft()), ...update, updatedAt: nowIso() };
      persist();
      return delay(d.draft, 150);
    }
    return api.put<ReportDraft>(endpoints.reports.draft, update);
  },

  async discardDraft(): Promise<void> {
    if (config.useMock) {
      db().draft = null;
      persist();
      return delay(undefined, 100);
    }
    await api.delete(endpoints.reports.draft);
  },

  /** Unggah bukti ke slot 1-3 (multipart/form-data: slot, file). */
  async uploadEvidence(slot: number, file: File): Promise<EvidenceFile> {
    if (!ACCEPTED_EVIDENCE.includes(file.type)) throw new Error("Format file belum didukung. Gunakan JPG, PNG, atau PDF.");
    if (file.size > MAX_EVIDENCE_BYTES) throw new Error("Ukuran file maksimal 10 MB.");
    if (config.useMock) {
      const d = db();
      d.draft = d.draft ?? emptyDraft();
      const ev: EvidenceFile = {
        id: `ev-${Date.now()}`,
        slot,
        fileName: file.name,
        size: file.size,
        mimeType: file.type,
        uploadedAt: nowIso(),
      };
      d.draft.evidence = [...d.draft.evidence.filter((e) => e.slot !== slot), ev];
      d.draft.updatedAt = nowIso();
      persist();
      return delay(ev, 500);
    }
    const form = new FormData();
    form.set("slot", String(slot));
    form.set("file", file);
    return api.post<EvidenceFile>(endpoints.reports.evidence, form);
  },

  async deleteEvidence(id: string): Promise<void> {
    if (config.useMock) {
      const d = db();
      if (d.draft) d.draft.evidence = d.draft.evidence.filter((e) => e.id !== id);
      persist();
      return delay(undefined, 150);
    }
    await api.delete(endpoints.reports.evidenceItem(id));
  },

  /** Kirim draf menjadi tiket ke konselor terpilih. */
  async submit(payload: { honestyStatement: boolean }): Promise<SubmitReportResult> {
    if (config.useMock) {
      const d = db();
      const draft = d.draft;
      if (!draft?.counselorId) throw new Error("Pilih konselor terlebih dahulu.");
      d.seq += 1;
      const code = `SAT-${String(d.seq).padStart(4, "0")}`;
      const now = nowIso();
      const deadline = new Date(Date.now() + 14 * 864e5).toISOString();
      d.cases.unshift({
        code,
        stage: "diterima",
        urgency: draft.incident.urgency ?? "tidak_mendesak",
        createdAt: now,
        updatedAt: now,
        deadline,
        counselorId: draft.counselorId,
        ownerIsDemoStudent: true,
        incident: { location: draft.incident.location, activity: draft.incident.activity, story: draft.incident.story },
        evidence: draft.evidence.map((e) => ({ id: e.id, fileName: e.fileName, url: null })),
        witnesses: draft.witnesses
          .filter((w) => w.email.trim())
          .map((w, i) => ({ slot: i + 1, maskedEmail: samarkanEmail(w.email.trim()), signed: false, signedAt: null })),
        activity: [
          ...(draft.incident.urgency === "mendesak" ? [{ id: "a2", label: "Ditandai mendesak oleh pelapor", at: now }] : []),
          { id: "a1", label: "Laporan masuk", at: now },
        ],
        conversationId: `conv-${code.toLowerCase()}`,
        stageHistory: [{ stage: "diterima", at: now }],
      });
      d.conversations.push({ id: `conv-${code.toLowerCase()}`, kind: "tiket", caseCode: code, counselorId: draft.counselorId });
      d.draft = null;
      persist();
      void payload;
      return delay({ caseCode: code }, 600);
    }
    return api.post<SubmitReportResult>(endpoints.reports.submit, payload);
  },
};
