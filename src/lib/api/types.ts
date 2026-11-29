/**
 * Tipe data domain SATUARA.
 *
 * Tipe ini adalah KONTRAK dengan backend Go. Nama field memakai camelCase;
 * di Go cukup beri tag json yang sama, contoh:
 *   type Counselor struct {
 *     ID   string `json:"id"`
 *     Name string `json:"name"`
 *   }
 * Rincian endpoint ada di docs/API_CONTRACT.md.
 */

export type Role = "mahasiswa" | "konselor" | "admin";

export interface SessionUser {
  id: string;
  role: Role;
  /** Inisial yang ditampilkan di avatar (bukan nama lengkap, demi privasi). */
  initials: string;
  /** Hanya untuk role konselor. */
  counselor?: Counselor;
}

export interface Faculty {
  id: string;
  name: string;
  availableCounselors: number;
}

export type CounselorUnit = "ULKT FILKOM" | "ULTKSP" | (string & {});

export interface Counselor {
  id: string;
  name: string;
  unit: CounselorUnit;
  facultyId: string;
  /** Sisa slot hari ini (kuota ~5 sesi/hari). 0 = penuh. */
  slotsLeftToday: number;
}

/* ---------- Laporan (draf) ---------- */

export type Urgency = "mendesak" | "tidak_mendesak";

export interface IncidentInput {
  location: string;
  activity: string;
  story: string;
  urgency: Urgency | null;
}

export interface EvidenceFile {
  id: string;
  /** Slot 1-3 */
  slot: number;
  fileName: string;
  size: number;
  mimeType: string;
  uploadedAt: string;
}

export interface WitnessInput {
  name: string;
  email: string;
}

export type ReportStep = "konselor" | "kejadian" | "bukti" | "saksi" | "tinjau";

export interface ReportDraft {
  id: string;
  facultyId: string | null;
  counselorId: string | null;
  incident: IncidentInput;
  evidence: EvidenceFile[];
  witnesses: WitnessInput[];
  /** Pelapor setuju link dikirim ke saksi setelah laporan terkirim. */
  witnessConsent: boolean;
  lastStep: ReportStep;
  updatedAt: string;
}

export type DraftUpdate = Partial<Omit<ReportDraft, "id" | "evidence" | "updatedAt">>;

export interface SubmitReportResult {
  caseCode: string;
}

/* ---------- Kasus ---------- */

export type CaseStage = "diterima" | "divalidasi" | "ditindaklanjuti" | "selesai";

export const CASE_STAGES: CaseStage[] = ["diterima", "divalidasi", "ditindaklanjuti", "selesai"];

export interface StageEvent {
  stage: CaseStage;
  at: string;
}

export interface WitnessStatus {
  slot: number;
  maskedEmail: string;
  signed: boolean;
  signedAt?: string | null;
}

/** Tampilan kasus untuk mahasiswa pelapor. */
export interface CaseSummary {
  code: string;
  stage: CaseStage;
  urgency: Urgency;
  counselor: Counselor;
  createdAt: string;
  updatedAt: string;
  deadline: string | null;
  stageHistory: StageEvent[];
  witnesses: WitnessStatus[];
  conversationId: string;
}

/* ---------- Konselor ---------- */

export interface TicketRow {
  code: string;
  stage: CaseStage;
  urgency: Urgency;
  createdAt: string;
  updatedAt: string;
  deadline: string | null;
  nearDeadline: boolean;
  witnessesSigned: number;
  witnessesTotal: number;
  unreadMessages: number;
}

export interface TicketSummary {
  urgent: number;
  awaitingValidation: number;
  nearDeadline: number;
}

export interface ActivityLog {
  id: string;
  label: string;
  at: string;
  by?: string | null;
  /** Aktivitas perubahan tahap (ditandai garis ungu di desain). */
  isStageChange?: boolean;
}

export interface TicketEvidence {
  id: string;
  fileName: string;
  /** URL sementara (signed) dari backend untuk melihat file. */
  url: string | null;
}

export interface TicketDetail extends TicketRow {
  incident: Omit<IncidentInput, "urgency">;
  evidence: TicketEvidence[];
  witnesses: WitnessStatus[];
  activity: ActivityLog[];
  conversationId: string;
}

/* ---------- Chat ---------- */

export type ConversationKind = "tiket" | "tanpa_laporan";
export type SenderRole = "pelapor" | "konselor";

export interface Conversation {
  id: string;
  kind: ConversationKind;
  caseCode: string | null;
  counselor: Counselor;
  lastMessage: { body: string; sender: SenderRole; sentAt: string } | null;
  unread: number;
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  sender: SenderRole;
  body: string;
  sentAt: string;
  /** Belum dibaca oleh penerima. */
  unread?: boolean;
}

/* ---------- Saksi ---------- */

export type WitnessLinkStatus = "aktif" | "kedaluwarsa" | "terpakai";

export interface WitnessSignInfo {
  status: WitnessLinkStatus;
  expiresAt: string | null;
}

export interface WitnessSignPayload {
  fullName: string;
  /** PNG data URL dari kanvas tanda tangan. */
  signature: string;
  consentToContact: boolean;
}

/* ---------- Umum ---------- */

export interface ApiErrorBody {
  code: string;
  message: string;
  fields?: Record<string, string>;
}

/* ---------- Jadwal konselor ---------- */

export type SessionMode = "daring" | "luring";
export type SlotStatus = "tersedia" | "terisi" | "ditutup" | "selesai";

export interface ScheduleSlot {
  /** `${date}T${time}`, mis. "2026-12-03T13:00" */
  id: string;
  /** YYYY-MM-DD (zona WIB) */
  date: string;
  /** HH:MM */
  time: string;
  status: SlotStatus;
  caseCode?: string | null;
  mode?: SessionMode | null;
  note?: string | null;
}

export interface ScheduleDay {
  date: string;
  quota: number;
  slots: ScheduleSlot[];
}

export interface ScheduleWeek {
  /** Senin, YYYY-MM-DD */
  weekStart: string;
  days: ScheduleDay[];
}

export interface SlotUpdate {
  status: SlotStatus;
  caseCode?: string | null;
  mode?: SessionMode | null;
  note?: string | null;
}

/* ---------- Pengaturan konselor ---------- */

export interface CounselorSettings {
  /** false = tidak tampil sebagai pilihan untuk laporan baru */
  accepting: boolean;
  /** Kuota sesi per hari (PRD: ~5) */
  dailyQuota: number;
  /** 1 = Senin … 5 = Jumat */
  workDays: number[];
  startHour: number;
  endHour: number;
  modes: SessionMode[];
  offlineLocation: string;
  /** Sapaan pembuka otomatis di chat tiket baru */
  greeting: string;
  notify: { newReport: boolean; urgent: boolean; newMessage: boolean; dailyDigest: boolean };
}

export interface AuditEntry {
  id: string;
  action: string;
  target?: string | null;
  at: string;
  device?: string | null;
}

/* ---------- Admin: kelola akun konselor ---------- */

/** diundang = akun dibuat, konselor belum pernah login; nonaktif = tidak bisa login & tidak tampil ke pelapor. */
export type CounselorAccountStatus = "aktif" | "diundang" | "nonaktif";

export interface CounselorAccount {
  id: string;
  name: string;
  /** Email resmi UB (…@ub.ac.id / subdomain); dipakai untuk login OAuth. */
  email: string;
  unit: CounselorUnit;
  /** "*" = ULTKSP (tingkat universitas, tersedia untuk semua fakultas). */
  facultyId: string;
  dailyQuota: number;
  status: CounselorAccountStatus;
  createdAt: string;
}

export interface NewCounselorInput {
  name: string;
  email: string;
  facultyId: string;
  dailyQuota: number;
}
