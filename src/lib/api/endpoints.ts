/**
 * Daftar endpoint backend Go (relatif terhadap {API_BASE_URL}/api/v1).
 * Satu tempat untuk mengubah path bila struktur router Go berbeda.
 */
export const endpoints = {
  auth: {
    /**
     * GET ?next=/beranda - backend redirect ke halaman persetujuan OAuth (Google).
     * Setelah callback (/auth/oauth/callback), backend menyaring email harus
     * …@ub.ac.id / subdomainnya, set cookie sesi, lalu redirect ke `next`.
     * Bila ditolak: redirect ke /login?error=<kode> (lihat app/login/page.tsx).
     */
    oauthLogin: "/auth/oauth/login",
    me: "/auth/me",
    logout: "/auth/logout",
  },
  faculties: {
    list: "/faculties",
    counselors: (facultyId: string) => `/faculties/${encodeURIComponent(facultyId)}/counselors`,
  },
  counselors: {
    detail: (id: string) => `/counselors/${encodeURIComponent(id)}`,
  },
  reports: {
    draft: "/reports/draft",
    evidence: "/reports/draft/evidence",
    evidenceItem: (id: string) => `/reports/draft/evidence/${encodeURIComponent(id)}`,
    submit: "/reports/draft/submit",
  },
  cases: {
    list: "/cases",
    detail: (code: string) => `/cases/${encodeURIComponent(code)}`,
  },
  chat: {
    conversations: "/conversations",
    /** POST - mulai percakapan tanpa laporan dengan unit ULTKSP */
    startListening: "/conversations/listening",
    messages: (conversationId: string) => `/conversations/${encodeURIComponent(conversationId)}/messages`,
    read: (conversationId: string) => `/conversations/${encodeURIComponent(conversationId)}/read`,
  },
  witness: {
    sign: (token: string) => `/witness/sign/${encodeURIComponent(token)}`,
  },
  counselor: {
    summary: "/counselor/tickets/summary",
    tickets: "/counselor/tickets",
    ticket: (code: string) => `/counselor/tickets/${encodeURIComponent(code)}`,
    stage: (code: string) => `/counselor/tickets/${encodeURIComponent(code)}/stage`,
    /** GET ?weekStart=YYYY-MM-DD */
    schedule: "/counselor/schedule",
    /** PUT - ubah status slot (tersedia/terisi/ditutup/selesai) */
    slot: (id: string) => `/counselor/schedule/slots/${encodeURIComponent(id)}`,
    settings: "/counselor/settings",
    audit: "/counselor/audit-log",
    /** POST - keluarkan semua sesi login lain */
    revokeSessions: "/auth/sessions/revoke-others",
  },
  admin: {
    /** GET daftar akun konselor · POST tambah akun konselor */
    counselors: "/admin/counselors",
    /** PATCH - ubah status akun (aktif/nonaktif) */
    counselor: (id: string) => `/admin/counselors/${encodeURIComponent(id)}`,
  },
} as const;
