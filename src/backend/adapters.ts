/**
 * Adapter: mengubah response backend Go (sudah camelCase, lihat http.ts)
 * menjadi tipe frontend di src/lib/api/types.ts.
 *
 * Kenapa perlu? Response Go tidak selalu persis seperti yang UI harapkan:
 *   - slice kosong (nil) dikirim sebagai `null`, padahal UI butuh `[]`
 *   - field opsional bisa hilang (`omitempty`)
 *   - angka bisa terkirim sebagai string, waktu sebagai Unix timestamp
 *   - nilai enum baru/asing harus jatuh ke nilai aman agar UI tidak rusak
 *   - list bisa dibungkus { items: [...] } untuk paginasi
 * Komponen UI cukup percaya pada tipe di types.ts; semua penyesuaian ada di sini.
 */

import type {
  ActivityLog,
  AuditEntry,
  CaseStage,
  CaseSummary,
  ChatMessage,
  Conversation,
  Counselor,
  CounselorAccount,
  CounselorAccountStatus,
  CounselorSettings,
  EvidenceFile,
  Faculty,
  IncidentInput,
  ReportDraft,
  ReportStep,
  Role,
  ScheduleDay,
  ScheduleSlot,
  ScheduleWeek,
  SenderRole,
  SessionMode,
  SessionUser,
  SlotStatus,
  StageEvent,
  SubmitReportResult,
  TicketDetail,
  TicketEvidence,
  TicketRow,
  TicketSummary,
  Urgency,
  WitnessInput,
  WitnessLinkStatus,
  WitnessSignInfo,
  WitnessStatus,
} from "@/lib/api/types";
import { isPlainObject } from "./transform";
import { expandNextJsTemplate } from "next/dist/build/swc/generated-native";

type Raw = Record<string, unknown>;

/* ---------- Pembaca nilai primitif ---------- */

export const obj = (v: unknown): Raw => (isPlainObject(v) ? v : {});

export function str(v: unknown, fallback = ""): string {
  if (typeof v === "string") return v;
  if (typeof v === "number" || typeof v === "bigint") return String(v);
  return fallback;
}

export function strOrNull(v: unknown): string | null {
  const s = str(v);
  return s === "" ? null : s;
}

export function num(v: unknown, fallback = 0): number {
  const n = typeof v === "string" ? Number(v) : v;
  return typeof n === "number" && Number.isFinite(n) ? n : fallback;
}

export function bool(v: unknown, fallback = false): boolean {
  if (typeof v === "boolean") return v;
  if (v === "true" || v === 1) return true;
  if (v === "false" || v === 0) return false;
  return fallback;
}

/** Waktu → string ISO. Menerima RFC 3339 (time.Time Go) atau Unix detik/milidetik. */
export function iso(v: unknown, fallback = ""): string {
  if (typeof v === "number" && Number.isFinite(v)) return new Date(v < 1e12 ? v * 1000 : v).toISOString();
  if (typeof v === "string" && v) {
    // time.Time nol di Go ("0001-01-01T00:00:00Z") = tidak ada nilai.
    if (v.startsWith("0001-01-01")) return fallback;
    return v;
  }
  return fallback;
}

export const isoOrNull = (v: unknown): string | null => iso(v) || null;

/** Nilai enum; nilai asing jatuh ke fallback agar UI tetap aman. */
export function oneOf<T extends string>(v: unknown, allowed: readonly T[], fallback: T): T {
  return allowed.includes(v as T) ? (v as T) : fallback;
}

function oneOfOrNull<T extends string>(v: unknown, allowed: readonly T[]): T | null {
  return allowed.includes(v as T) ? (v as T) : null;
}

/** List → selalu array. Menerima `null`, array, atau { items | results | rows | list: [...] }. */
export function list<T>(v: unknown, map: (item: unknown) => T): T[] {
  if (Array.isArray(v)) return v.map(map);
  if (isPlainObject(v)) {
    for (const key of ["items", "results", "rows", "list", "data"]) {
      if (Array.isArray(v[key])) return (v[key] as unknown[]).map(map);
    }
  }
  return [];
}

/* ---------- Enum ---------- */

const ROLES: Role[] = ["mahasiswa", "konselor", "admin"];
const URGENCIES: Urgency[] = ["mendesak", "tidak_mendesak"];
const STEPS: ReportStep[] = ["konselor", "kejadian", "bukti", "saksi", "tinjau"];
const STAGES: CaseStage[] = ["diterima", "divalidasi", "ditindaklanjuti", "selesai"];
const SENDERS: SenderRole[] = ["pelapor", "konselor"];
const LINK_STATUS: WitnessLinkStatus[] = ["aktif", "kedaluwarsa", "terpakai"];
const MODES: SessionMode[] = ["daring", "luring"];
const SLOT_STATUS: SlotStatus[] = ["tersedia", "terisi", "ditutup", "selesai"];
const ACCOUNT_STATUS: CounselorAccountStatus[] = ["aktif", "diundang", "nonaktif"];

/* ---------- Sesi & direktori ---------- */

export function toCounselor(v: unknown): Counselor {
  const r = obj(v);
  return {
    id: str(r.id),
    name: str(r.name),
    unit: str(r.unit),
    facultyId: str(r.facultyId),
    slotsLeftToday: Math.max(0, num(r.slotsLeftToday)),
  };
}

export function toSessionUser(v: unknown): SessionUser | null {
  const r = obj(v);
  const role = oneOfOrNull(r.role, ROLES);
  if (!r.id || !role) return null;
  return {
    id: str(r.id),
    role,
    initials: str(r.initials, "?").slice(0, 3).toUpperCase(),
    counselor: isPlainObject(r.counselor) ? toCounselor(r.counselor) : undefined,
  };
}

export function toFaculty(v: unknown): Faculty {
  const r = obj(v);
  return { id: str(r.id), name: str(r.name), availableCounselors: num(r.availableCounselors) };
}

/* ---------- Draf laporan ---------- */

function toIncident(v: unknown): IncidentInput {
  const r = obj(v);
  return {
    location: str(r.location),
    activity: str(r.activity),
    story: str(r.story),
    urgency: oneOfOrNull(r.urgency, URGENCIES),
  };
}

export function toEvidenceFile(v: unknown): EvidenceFile {
  const r = obj(v);
  return {
    id: str(r.id),
    slot: num(r.slot, 1),
    fileName: str(r.fileName, "berkas"),
    size: num(r.size),
    mimeType: str(r.mimeType, "application/octet-stream"),
    uploadedAt: iso(r.uploadedAt),
  };
}

function toWitnessInput(v: unknown): WitnessInput {
  const r = obj(v);
  return { name: str(r.name), email: str(r.email) };
}

export function toReportDraft(v: unknown): ReportDraft | null {
  if (!isPlainObject(v) || !v.id) return null;
  return {
    id: str(v.id),
    facultyId: strOrNull(v.facultyId),
    counselorId: strOrNull(v.counselorId),
    incident: toIncident(v.incident),
    evidence: list(v.evidence, toEvidenceFile).sort((a, b) => a.slot - b.slot),
    witnesses: list(v.witnesses, toWitnessInput),
    witnessConsent: bool(v.witnessConsent),
    lastStep: oneOf(v.lastStep, STEPS, "konselor"),
    updatedAt: iso(v.updatedAt),
  };
}

export function toSubmitResult(v: unknown): SubmitReportResult {
  const r = obj(v);
  return { caseCode: str(r.caseCode ?? r.code) };
}

/* ---------- Kasus ---------- */

function toStageEvent(v: unknown): StageEvent {
  const r = obj(v);
  return { stage: oneOf(r.stage, STAGES, "diterima"), at: iso(r.at) };
}

function toWitnessStatus(v: unknown, i: number): WitnessStatus {
  const r = obj(v);
  return {
    slot: num(r.slot, i + 1),
    maskedEmail: str(r.maskedEmail),
    signed: bool(r.signed),
    signedAt: isoOrNull(r.signedAt),
  };
}

const witnessList = (v: unknown) => (Array.isArray(v) ? v.map(toWitnessStatus) : []);

export function toCaseSummary(v: unknown): CaseSummary {
  const r = obj(v);
  return {
    code: str(r.code),
    stage: oneOf(r.stage, STAGES, "diterima"),
    urgency: oneOf(r.urgency, URGENCIES, "tidak_mendesak"),
    counselor: toCounselor(r.counselor),
    createdAt: iso(r.createdAt),
    updatedAt: iso(r.updatedAt, iso(r.createdAt)),
    deadline: isoOrNull(r.deadline),
    stageHistory: list(r.stageHistory, toStageEvent),
    witnesses: witnessList(r.witnesses),
    conversationId: str(r.conversationId),
  };
}

/* ---------- Konselor: tiket ---------- */

export function toTicketRow(v: unknown): TicketRow {
  const r = obj(v);
  return {
    code: str(r.code),
    stage: oneOf(r.stage, STAGES, "diterima"),
    urgency: oneOf(r.urgency, URGENCIES, "tidak_mendesak"),
    createdAt: iso(r.createdAt),
    updatedAt: iso(r.updatedAt, iso(r.createdAt)),
    deadline: isoOrNull(r.deadline),
    nearDeadline: bool(r.nearDeadline),
    witnessesSigned: num(r.witnessesSigned),
    witnessesTotal: num(r.witnessesTotal),
    unreadMessages: num(r.unreadMessages),
  };
}

export function toTicketSummary(v: unknown): TicketSummary {
  const r = obj(v);
  return { urgent: num(r.urgent), awaitingValidation: num(r.awaitingValidation), nearDeadline: num(r.nearDeadline) };
}

function toActivity(v: unknown): ActivityLog {
  const r = obj(v);
  return { id: str(r.id), label: str(r.label), at: iso(r.at), by: strOrNull(r.by), isStageChange: bool(r.isStageChange) };
}

function toTicketEvidence(v: unknown): TicketEvidence {
  const r = obj(v);
  return { id: str(r.id), fileName: str(r.fileName, "berkas"), url: strOrNull(r.url) };
}

export function toTicketDetail(v: unknown): TicketDetail {
  const r = obj(v);
  const inc = obj(r.incident);
  return {
    ...toTicketRow(r),
    incident: { location: str(inc.location), activity: str(inc.activity), story: str(inc.story) },
    evidence: list(r.evidence, toTicketEvidence),
    witnesses: witnessList(r.witnesses),
    activity: list(r.activity, toActivity),
    conversationId: str(r.conversationId),
  };
}

/* ---------- Chat ---------- */

export function toConversation(v: unknown): Conversation {
  const r = obj(v);
  const last = isPlainObject(r.lastMessage) ? r.lastMessage : null;
  return {
    id: str(r.id),
    kind: r.kind === "tanpa_laporan" || (!r.kind && !r.caseCode) ? "tanpa_laporan" : "tiket",
    caseCode: strOrNull(r.caseCode),
    counselor: toCounselor(r.counselor),
    lastMessage: last ? { body: str(last.body), sender: oneOf(last.sender, SENDERS, "konselor"), sentAt: iso(last.sentAt) } : null,
    unread: num(r.unread),
  };
}

export function toChatMessage(v: unknown): ChatMessage {
  const r = obj(v);
  return {
    id: str(r.id),
    conversationId: str(r.conversationId),
    sender: oneOf(r.sender, SENDERS, "konselor"),
    body: str(r.body),
    sentAt: iso(r.sentAt ?? r.createdAt),
    unread: bool(r.unread),
  };
}

/** Pesan diurutkan naik (lama → baru) seperti yang diharapkan panel chat. */
export const toChatMessages = (v: unknown) => list(v, toChatMessage).sort((a, b) => a.sentAt.localeCompare(b.sentAt));

/* ---------- Saksi ---------- */

export function toWitnessSignInfo(v: unknown): WitnessSignInfo {
  const r = obj(v);
  return { status: oneOf(r.status, LINK_STATUS, "kedaluwarsa"), expiresAt: isoOrNull(r.expiresAt) };
}

/* ---------- Jadwal ---------- */

export function toScheduleSlot(v: unknown): ScheduleSlot {
  const r = obj(v);
  const id = str(r.id);
  const [idDate = "", idTime = ""] = id.split("T");
  return {
    id,
    date: str(r.date, idDate),
    time: str(r.time, idTime).slice(0, 5),
    status: oneOf(r.status, SLOT_STATUS, "tersedia"),
    caseCode: strOrNull(r.caseCode),
    mode: oneOfOrNull(r.mode, MODES),
    note: strOrNull(r.note),
  };
}

function toScheduleDay(v: unknown): ScheduleDay {
  const r = obj(v);
  return {
    date: str(r.date),
    quota: num(r.quota),
    slots: list(r.slots, toScheduleSlot).sort((a, b) => a.time.localeCompare(b.time)),
  };
}

export function toScheduleWeek(v: unknown): ScheduleWeek {
  const r = obj(v);
  return { weekStart: str(r.weekStart), days: list(r.days, toScheduleDay).sort((a, b) => a.date.localeCompare(b.date)) };
}

/* ---------- Pengaturan ---------- */

export function toCounselorSettings(v: unknown): CounselorSettings {
  const r = obj(v);
  const n = obj(r.notify);
  return {
    accepting: bool(r.accepting, true),
    dailyQuota: num(r.dailyQuota, 5),
    workDays: list(r.workDays, (d) => num(d)).filter((d) => d >= 1 && d <= 7),
    startHour: num(r.startHour, 9),
    endHour: num(r.endHour, 16),
    modes: list(r.modes, (m) => oneOfOrNull(m, MODES)).filter((m): m is SessionMode => m !== null),
    offlineLocation: str(r.offlineLocation),
    greeting: str(r.greeting),
    notify: {
      newReport: bool(n.newReport, true),
      urgent: bool(n.urgent, true),
      newMessage: bool(n.newMessage, true),
      dailyDigest: bool(n.dailyDigest),
    },
  };
}

export function toAuditEntry(v: unknown): AuditEntry {
  const r = obj(v);
  return { id: str(r.id), action: str(r.action), target: strOrNull(r.target), at: iso(r.at ?? r.createdAt), device: strOrNull(r.device) };
}

/* ---------- Admin ---------- */

export function toCounselorAccount(v: unknown): CounselorAccount {
  const r = obj(v);
  return {
    id: str(r.id),
    name: str(r.name),
    email: str(r.email),
    unit: str(r.unit),
    facultyId: str(r.facultyId, "*"),
    dailyQuota: num(r.dailyQuota, 5),
    status: oneOf(r.status, ACCOUNT_STATUS, "aktif"),
    createdAt: iso(r.createdAt),
  };
}