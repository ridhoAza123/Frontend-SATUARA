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
  wsUrl: process.env.NEXT_PUBLIC_WS_URL ?? "",
  sessionCookie: process.env.NEXT_PUBLIC_SESSION_COOKIE ?? "satuara_session",
  demoMode: process.env.NEXT_PUBLIC_DEMO_MODE !== "false",
  /** Interval polling chat (ms) bila WebSocket belum tersedia. */
  chatPollMs: 5000,
} as const;
