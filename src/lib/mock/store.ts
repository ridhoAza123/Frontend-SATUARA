/**
 * Penyimpanan data SIMULASI untuk mode prototipe (NEXT_PUBLIC_USE_MOCK=true).
 *
 * Data disimpan di sessionStorage, jadi hilang saat tab ditutup dan tidak
 * pernah dikirim ke mana pun. Semua nama & kasus di sini fiktif.
 * Saat backend Go siap, file ini tidak lagi dipakai.
 */
import type {
  CaseStage,
  ChatMessage,
  Conversation,
  Counselor,
  Faculty,
  ReportDraft,
  Role,
  TicketDetail,
  WitnessLinkStatus,
} from "@/lib/api/types";

const KEY = "satuara_mock_v1";

export interface MockCase extends Omit<TicketDetail, "nearDeadline" | "witnessesSigned" | "witnessesTotal" | "unreadMessages"> {
  counselorId: string;
  ownerIsDemoStudent: boolean;
  stageHistory: { stage: CaseStage; at: string }[];
}

export interface MockDb {
  role: Role | null;
  faculties: Faculty[];
  counselors: Counselor[];
  draft: ReportDraft | null;
  cases: MockCase[];
  conversations: (Omit<Conversation, "lastMessage" | "unread" | "counselor"> & { counselorId: string })[];
  messages: ChatMessage[];
  witnessTokens: Record<string, WitnessLinkStatus>;
  seq: number;
  /** Data akun konselor yang dikelola admin (email, kuota, status). Opsional agar sesi lama tetap terbaca. */
  counselorMeta?: Record<string, { email: string; dailyQuota: number; status: "aktif" | "diundang" | "nonaktif"; createdAt: string }>;
}

function at(day: number, h: number, m: number, month = 11) {
  // Tanggal simulasi tahun 2026, zona WIB (+07:00)
  return `2026-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}T${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:00+07:00`;
}

function todayAt(h: number, m: number) {
  const d = new Date();
  d.setHours(h, m, 0, 0);
  return d.toISOString();
}

const FAKULTAS: [string, string][] = [
  ["filkom", "Fakultas Ilmu Komputer"],
  ["ft", "Fakultas Teknik"],
  ["feb", "Fakultas Ekonomi dan Bisnis"],
  ["fh", "Fakultas Hukum"],
  ["fisip", "Fakultas Ilmu Sosial dan Ilmu Politik"],
  ["fk", "Fakultas Kedokteran"],
  ["fp", "Fakultas Pertanian"],
  ["fib", "Fakultas Ilmu Budaya"],
];

const NAMA_SIMULASI: [string, string][] = [
  ["Rina Kusuma", "Andi Wijaya"],
  ["Maya Lestari", "Fajar Nugroho"],
  ["Laras Putri", "Hendra Saputra"],
  ["Nadia Rahma", "Teguh Prasetyo"],
  ["Citra Ayu", "Bayu Firmansyah"],
  ["Intan Permata", "Rizky Ramadhan"],
  ["Wulan Sari", "Galih Pratama"],
];

function seed(): MockDb {
  const counselors: Counselor[] = [
    { id: "k-dewi", name: "Dewi Anggraini", unit: "ULKT FILKOM", facultyId: "filkom", slotsLeftToday: 2 },
    { id: "k-bima", name: "Bima Santoso", unit: "ULKT FILKOM", facultyId: "filkom", slotsLeftToday: 2 },
  ];
  FAKULTAS.slice(1).forEach(([id], i) => {
    const [a, b] = NAMA_SIMULASI[i]!;
    const unit = `ULKT ${id.toUpperCase()}`;
    counselors.push({ id: `k-${id}-1`, name: a, unit, facultyId: id, slotsLeftToday: 2 });
    counselors.push({ id: `k-${id}-2`, name: b, unit, facultyId: id, slotsLeftToday: 2 });
  });
  // Konselor ULTKSP (tingkat universitas) tersedia untuk semua fakultas.
  counselors.push({ id: "k-sari", name: "Sari Wulandari", unit: "ULTKSP", facultyId: "*", slotsLeftToday: 2 });
  counselors.push({ id: "k-yoga", name: "Yoga Pratama", unit: "ULTKSP", facultyId: "*", slotsLeftToday: 0 });

  const faculties: Faculty[] = FAKULTAS.map(([id, name]) => ({
    id,
    name,
    availableCounselors: counselors.filter((c) => (c.facultyId === id || c.facultyId === "*") && c.slotsLeftToday > 0).length,
  }));

  const baseCase = (
    code: string,
    stage: CaseStage,
    urgency: "mendesak" | "tidak_mendesak",
    created: string,
    updated: string,
    deadline: string,
    signed: boolean[],
    owner = false,
  ): MockCase => ({
    code,
    stage,
    urgency,
    createdAt: created,
    updatedAt: updated,
    deadline,
    counselorId: "k-dewi",
    ownerIsDemoStudent: owner,
    incident: {
      location: "Gedung F, lantai 3",
      activity: "Rapat kepanitiaan, kegiatan resmi kampus",
      story:
        "Saat rapat kepanitiaan, pelapor mengalami perlakuan dari seorang anggota panitia yang membuatnya tidak nyaman dan ragu untuk hadir di rapat berikutnya. Pelapor ingin mendapat pendampingan dan mengetahui pilihan langkah selanjutnya.",
    },
    evidence: [
      { id: `${code}-e1`, fileName: "bukti-1.png", url: null },
      { id: `${code}-e2`, fileName: "bukti-2.pdf", url: null },
      { id: `${code}-e3`, fileName: "bukti-3.jpg", url: null },
    ],
    witnesses: ["a***@contoh.com", "r***@contoh.com", "m***@contoh.com"].map((maskedEmail, i) => ({
      slot: i + 1,
      maskedEmail,
      signed: signed[i] ?? false,
      signedAt: signed[i] ? updated : null,
    })),
    activity: [],
    conversationId: `conv-${code.toLowerCase()}`,
    stageHistory: [{ stage: "diterima", at: updated }],
  });

  const sat12 = baseCase("SAT-0012", "diterima", "mendesak", at(28, 10, 2), at(28, 13, 40), at(12, 0, 0, 12), [true, true, false], true);
  sat12.activity = [
    { id: "a3", label: "Tahap: Diterima", at: at(28, 13, 40), by: "DA", isStageChange: true },
    { id: "a2", label: "Ditandai mendesak oleh pelapor", at: at(28, 10, 5) },
    { id: "a1", label: "Laporan masuk", at: at(28, 10, 2) },
  ];

  const mk = (c: MockCase, stage: CaseStage) => {
    c.stage = stage;
    c.stageHistory = [{ stage: "diterima", at: c.createdAt }];
    if (stage !== "diterima") c.stageHistory.push({ stage: "divalidasi", at: c.updatedAt });
    if (stage === "ditindaklanjuti") c.stageHistory.push({ stage: "ditindaklanjuti", at: c.updatedAt });
    c.activity = [
      { id: "a2", label: `Tahap: ${stage[0]!.toUpperCase()}${stage.slice(1)}`, at: c.updatedAt, by: "DA", isStageChange: true },
      { id: "a1", label: "Laporan masuk", at: c.createdAt },
    ];
    return c;
  };

  const cases: MockCase[] = [
    sat12,
    mk(baseCase("SAT-0011", "divalidasi", "tidak_mendesak", at(20, 9, 0), at(27, 11, 0), at(2, 0, 0, 12), [true, true, true]), "divalidasi"),
    mk(baseCase("SAT-0009", "divalidasi", "tidak_mendesak", at(19, 9, 0), at(26, 15, 0), at(10, 0, 0, 12), [true, false, false]), "divalidasi"),
    mk(baseCase("SAT-0008", "divalidasi", "tidak_mendesak", at(18, 9, 0), at(25, 10, 0), at(9, 0, 0, 12), [true, true, true]), "divalidasi"),
    mk(baseCase("SAT-0005", "ditindaklanjuti", "tidak_mendesak", at(14, 9, 0), at(21, 14, 0), at(15, 0, 0, 12), [true, true, true]), "ditindaklanjuti"),
  ];

  const conversations: MockDb["conversations"] = [
    { id: "conv-listening", kind: "tanpa_laporan", caseCode: null, counselorId: "k-sari" },
    ...cases.map((c) => ({ id: c.conversationId, kind: "tiket" as const, caseCode: c.code, counselorId: c.counselorId })),
  ];

  const m = (id: string, conversationId: string, sender: "pelapor" | "konselor", body: string, sentAt: string, unread = false): ChatMessage => ({
    id,
    conversationId,
    sender,
    body,
    sentAt,
    unread,
  });

  const messages: ChatMessage[] = [
    m("l1", "conv-listening", "konselor", "Halo, aku Sari dari ULTKSP. Di sini kamu tidak perlu membuat laporan. Kamu boleh bercerita sedikit demi sedikit.", todayAt(10, 15)),
    m("l2", "conv-listening", "pelapor", "Terima kasih. Aku belum tahu harus mulai dari mana.", todayAt(10, 18)),
    m("l3", "conv-listening", "konselor", "Tidak apa-apa. Kamu bisa mulai dari apa yang kamu rasakan hari ini. Aku di sini untuk mendengarkan, tanpa menghakimi.", todayAt(10, 20)),
    m("l4", "conv-listening", "pelapor", "Hari ini aku cuma ingin ada yang mendengarkan dulu.", todayAt(10, 24)),
    m("s1", "conv-sat-0012", "konselor", "Halo, terima kasih sudah menghubungi. Kamu bisa bercerita sesuai kenyamananmu, tidak perlu terburu-buru.", at(28, 14, 12)),
    m("s2", "conv-sat-0012", "pelapor", "Terima kasih, Kak. Aku ingin konseling langsung. Kapan ada jadwal yang kosong?", at(28, 14, 20)),
    m("s3", "conv-sat-0012", "konselor", "Minggu ini ada slot Rabu pukul 10.00 atau Kamis pukul 13.00. Mana yang lebih nyaman untukmu?", at(28, 14, 31)),
    m("s4", "conv-sat-0012", "pelapor", "Kamis pukul 13.00 bisa. Apakah sesinya bisa daring?", at(28, 14, 35), true),
    m("n1", "conv-sat-0009", "pelapor", "Kak, aku sudah menambahkan satu bukti lagi.", at(26, 15, 10), true),
    m("n2", "conv-sat-0009", "pelapor", "Apakah ada yang perlu aku siapkan lagi?", at(26, 15, 12), true),
  ];

  const draft: ReportDraft = {
    id: "draft-1",
    facultyId: "filkom",
    counselorId: "k-dewi",
    incident: { location: "", activity: "", story: "", urgency: null },
    evidence: [],
    witnesses: [],
    witnessConsent: false,
    lastStep: "kejadian",
    updatedAt: at(28, 2, 10),
  };

  return {
    role: null,
    faculties,
    counselors,
    draft,
    cases,
    conversations,
    messages,
    witnessTokens: { contoh: "aktif", kedaluwarsa: "kedaluwarsa", terpakai: "terpakai" },
    seq: 12,
  };
}

let memory: MockDb | null = null;

export function db(): MockDb {
  if (memory) return memory;
  if (typeof window !== "undefined") {
    try {
      const raw = window.sessionStorage.getItem(KEY);
      if (raw) {
        memory = JSON.parse(raw) as MockDb;
        return memory;
      }
    } catch {
      /* abaikan */
    }
  }
  memory = seed();
  return memory;
}

export function persist() {
  if (typeof window === "undefined" || !memory) return;
  try {
    window.sessionStorage.setItem(KEY, JSON.stringify(memory));
  } catch {
    /* abaikan */
  }
}

export function resetMock() {
  memory = seed();
  persist();
}

/** Simulasi jeda jaringan. */
export function delay<T>(value: T, ms = 250): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(structuredClone(value)), ms));
}

export function nowIso() {
  return new Date().toISOString();
}
