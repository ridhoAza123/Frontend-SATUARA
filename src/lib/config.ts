/**
 * Konfigurasi runtime frontend. Semua nilai dibaca dari environment
 * (lihat .env.example) supaya mudah dipindah dari mode simulasi ke backend Go.
 */
export const config = {
  /** true = pakai data simulasi di browser (tanpa backend). */
  useMock: process.env.NEXT_PUBLIC_USE_MOCK !== "false",
  /** URL dasar backend Go, mis. http://localhost:8080. Kosong = relatif (/api via proxy). */
  apiBaseUrl: (process.env.NEXT_PUBLIC_API_BASE_URL ?? "").replace(/\/$/, ""),
  /** Prefix versi API di backend Go. */
  apiPrefix: "/api/v1",
  /**
   * Gaya nama field yang DIKIRIM ke backend Go: "camel" (facultyId, default kontrak)
   * atau "snake" (faculty_id). Response selalu diterima dalam gaya apa pun.
   */
  apiCase: (process.env.NEXT_PUBLIC_API_CASE === "snake" ? "snake" : "camel") as "camel" | "snake",
  /** Batas waktu satu request (ms). */
  apiTimeoutMs: Number(process.env.NEXT_PUBLIC_API_TIMEOUT_MS) || 15000,
  /** Nama penyedia OAuth yang ditampilkan di tombol login, mis. "Google" atau "Microsoft". */
  oauthProviderName: process.env.NEXT_PUBLIC_OAUTH_PROVIDER_NAME || "Google",
  /**
   * Domain email yang boleh masuk, SAMA PERSIS (tanpa subdomain) dan berlaku untuk
   * SEMUA peran termasuk admin. Harus sama dengan ALLOWED_EMAIL_DOMAINS di backend.
   * Ini hanya untuk tampilan & validasi formulir; penyaringan sebenarnya di backend Go.
   */
  allowedEmailDomains: (process.env.NEXT_PUBLIC_ALLOWED_EMAIL_DOMAINS || "ub.ac.id,student.ub.ac.id")
    .split(",")
    .map((d) => d.trim().replace(/^[@.]+/, "").toLowerCase())
    .filter(Boolean),
  wsUrl: process.env.NEXT_PUBLIC_WS_URL ?? "",
  sessionCookie: process.env.NEXT_PUBLIC_SESSION_COOKIE ?? "satuara_session",
  demoMode: process.env.NEXT_PUBLIC_DEMO_MODE !== "false",
  /** Interval polling chat (ms) bila WebSocket belum tersedia. */
  chatPollMs: 5000,
} as const;
