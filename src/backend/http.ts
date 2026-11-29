import { config } from "@/lib/config";
import { camelizeDeep, isPlainObject, snakifyDeep, toCamelKey, toSnakeKey } from "./transform";

/**
 * Pengirim request ke backend Go.
 *
 * Alur satu request:
 *   1. Susun URL  {API_BASE_URL}/api/v1/<path>?<query>
 *   2. Body/query diubah ke gaya field backend (camelCase / snake_case, lihat config.apiCase)
 *   3. Kirim dengan cookie sesi, batas waktu, dan retry untuk GET yang gagal sementara
 *   4. Response: buka envelope {data}/{result}, ubah semua field ke camelCase
 *   5. Error: berbagai bentuk error Go diseragamkan menjadi ApiError
 *
 * Hasil langkah 4 masih "mentah" (unknown). Penyesuaian bentuk ke tipe frontend
 * dilakukan oleh adapters.ts.
 */

/* ---------- Error ---------- */

export interface ApiErrorBody {
  code: string;
  message: string;
  fields?: Record<string, string>;
}

export class ApiError extends Error {
  status: number;
  code: string;
  fields?: Record<string, string>;

  constructor(status: number, body: Partial<ApiErrorBody>) {
    super(body.message || defaultMessage(status));
    this.name = "ApiError";
    this.status = status;
    this.code = body.code || codeFromStatus(status);
    this.fields = body.fields;
  }

  get isNotFound() {
    return this.status === 404;
  }
  get isUnauthorized() {
    return this.status === 401;
  }
  /** 0 = tidak sampai ke server (offline / timeout / CORS). */
  get isNetwork() {
    return this.status === 0;
  }
}

/** Pesan error ramah pengguna. */
export function pesanError(err: unknown): string {
  if (err instanceof ApiError) return err.message;
  if (err instanceof Error) return err.message;
  return "Terjadi kesalahan. Coba lagi sebentar lagi.";
}

function codeFromStatus(status: number): string {
  const map: Record<number, string> = {
    0: "network_error",
    400: "bad_request",
    401: "unauthorized",
    403: "forbidden",
    404: "not_found",
    408: "timeout",
    409: "conflict",
    410: "gone",
    413: "file_too_large",
    422: "validation_failed",
    429: "too_many_requests",
  };
  return map[status] ?? (status >= 500 ? "server_error" : "http_error");
}

function defaultMessage(status: number): string {
  if (status === 0) return "Tidak dapat terhubung ke server. Periksa koneksi internetmu.";
  if (status === 401) return "Sesi berakhir. Silakan masuk kembali.";
  if (status === 403) return "Kamu tidak memiliki akses untuk tindakan ini.";
  if (status === 404) return "Data tidak ditemukan.";
  if (status === 408) return "Server terlalu lama merespons. Coba lagi.";
  if (status === 409) return "Data bentrok dengan data yang sudah ada.";
  if (status === 410) return "Tautan ini sudah tidak berlaku.";
  if (status === 413) return "Ukuran file terlalu besar.";
  if (status === 422) return "Periksa kembali isian yang ditandai.";
  if (status === 429) return "Terlalu banyak permintaan. Tunggu sebentar lalu coba lagi.";
  if (status >= 500) return "Terjadi kesalahan di server. Coba lagi sebentar lagi.";
  return `Permintaan gagal (${status}).`;
}

/**
 * Seragamkan bentuk error dari Go. Yang dikenali:
 *   { "error": { "code", "message", "fields" } }      ← kontrak utama
 *   { "error": "pesan" }  /  { "message": "pesan" }  /  { "code", "message" }
 *   { "errors": { "email": "..." } }  /  { "errors": [{ "field": "email", "message": "..." }] }
 *   teks biasa (mis. http.Error di Go)
 */
export function toApiError(status: number, body: unknown, rawText?: string): ApiError {
  const b = isPlainObject(body) ? body : {};
  const inner = isPlainObject(b.error) ? b.error : b;
  const message =
    pickString(inner.message) ?? pickString(b.error) ?? pickString(inner.detail) ?? pickString(inner.title) ?? (rawText && rawText.length < 200 ? rawText.trim() : undefined);
  const code = pickString(inner.code) ?? pickString(inner.type);
  const fields = normalizeFields(inner.fields ?? inner.errors ?? b.errors);
  return new ApiError(status, { code, message: message || undefined, fields });
}

function pickString(v: unknown): string | undefined {
  return typeof v === "string" && v.trim() ? v : undefined;
}

function normalizeFields(v: unknown): Record<string, string> | undefined {
  const out: Record<string, string> = {};
  if (Array.isArray(v)) {
    for (const item of v) {
      if (!isPlainObject(item)) continue;
      const field = pickString(item.field) ?? pickString(item.name) ?? pickString(item.path);
      const msg = pickString(item.message) ?? pickString(item.msg);
      if (field && msg) out[toCamelKey(field)] = msg;
    }
  } else if (isPlainObject(v)) {
    for (const [k, msg] of Object.entries(v)) {
      const text = Array.isArray(msg) ? pickString(msg[0]) : pickString(msg);
      if (text) out[toCamelKey(k)] = text;
    }
  }
  return Object.keys(out).length ? out : undefined;
}

/* ---------- URL ---------- */

export type Query = Record<string, string | number | boolean | undefined | null>;

export function apiUrl(path: string, query?: Query): string {
  const base = `${config.apiBaseUrl}${config.apiPrefix}${path.startsWith("/") ? path : `/${path}`}`;
  if (!query) return base;
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(query)) {
    if (v !== undefined && v !== null && v !== "") qs.set(config.apiCase === "snake" ? toSnakeKey(k) : k, String(v));
  }
  const s = qs.toString();
  return s ? `${base}?${s}` : base;
}

/* ---------- Request ---------- */

export interface RequestOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  query?: Query;
  /** Objek → JSON; FormData → multipart apa adanya. */
  body?: unknown;
  headers?: Record<string, string>;
  /** Batas waktu (ms). Default config.apiTimeoutMs. */
  timeoutMs?: number;
  /** Jumlah percobaan ulang untuk kegagalan sementara. Default: GET = 2, lainnya = 0. */
  retries?: number;
  /** Jangan alihkan ke /login saat 401 (mis. cek sesi). */
  skipAuthRedirect?: boolean;
  signal?: AbortSignal;
}

const RETRYABLE = new Set([0, 408, 429, 502, 503, 504]);
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function request(path: string, opts: RequestOptions = {}): Promise<unknown> {
  const method = opts.method ?? "GET";
  const retries = opts.retries ?? (method === "GET" ? 2 : 0);
  for (let attempt = 0; ; attempt++) {
    try {
      return await send(path, method, opts);
    } catch (err) {
      const retryable = err instanceof ApiError && RETRYABLE.has(err.status) && !opts.signal?.aborted;
      if (!retryable || attempt >= retries) throw err;
      await sleep(400 * 2 ** attempt);
    }
  }
}

async function send(path: string, method: string, opts: RequestOptions): Promise<unknown> {
  const isForm = typeof FormData !== "undefined" && opts.body instanceof FormData;
  const body =
    opts.body === undefined ? undefined : isForm ? (opts.body as FormData) : JSON.stringify(config.apiCase === "snake" ? snakifyDeep(opts.body) : opts.body);

  const timeout = new AbortController();
  const timer = setTimeout(() => timeout.abort(), opts.timeoutMs ?? config.apiTimeoutMs);
  const onAbort = () => timeout.abort();
  opts.signal?.addEventListener("abort", onAbort);

  let res: Response;
  try {
    res = await fetch(apiUrl(path, opts.query), {
      method,
      credentials: "include",
      signal: timeout.signal,
      headers: {
        Accept: "application/json",
        ...(body !== undefined && !isForm ? { "Content-Type": "application/json" } : {}),
        ...opts.headers,
      },
      body,
    });
  } catch {
    if (opts.signal?.aborted) throw new ApiError(0, { code: "aborted", message: "Permintaan dibatalkan." });
    if (timeout.signal.aborted) throw new ApiError(408, {});
    throw new ApiError(0, {});
  } finally {
    clearTimeout(timer);
    opts.signal?.removeEventListener("abort", onAbort);
  }

  if (res.status === 204 || res.status === 205) return undefined;

  const text = await res.text();
  let json: unknown = undefined;
  if (text) {
    try {
      json = JSON.parse(text);
    } catch {
      json = undefined;
    }
  }

  if (!res.ok) {
    const err = toApiError(res.status, json === undefined ? undefined : camelizeDeep(json), json === undefined ? text : undefined);
    if (res.status === 401 && !opts.skipAuthRedirect && typeof window !== "undefined" && !path.startsWith("/auth/")) {
      window.location.href = `/login?next=${encodeURIComponent(window.location.pathname)}`;
    }
    throw err;
  }

  return unwrap(camelizeDeep(json));
}

/**
 * Buka envelope respons sukses. Go bisa mengirim objek langsung atau
 * dibungkus: { data }, { result }, { success, data }, { data, meta } (paginasi).
 */
function unwrap(json: unknown): unknown {
  if (!isPlainObject(json)) return json ?? null;
  for (const key of ["data", "result", "payload"] as const) {
    if (key in json) {
      const keys = Object.keys(json);
      const envelopeOnly = keys.every((k) => [key, "meta", "success", "status", "message", "pagination"].includes(k));
      if (envelopeOnly) return json[key] ?? null;
    }
  }
  return json;
}

/* ---------- Pintasan ---------- */

type Opts = Omit<RequestOptions, "method" | "body">;

export const http = {
  get: (path: string, opts?: Opts) => request(path, { ...opts, method: "GET" }),
  post: (path: string, body?: unknown, opts?: Opts) => request(path, { ...opts, method: "POST", body }),
  put: (path: string, body?: unknown, opts?: Opts) => request(path, { ...opts, method: "PUT", body }),
  patch: (path: string, body?: unknown, opts?: Opts) => request(path, { ...opts, method: "PATCH", body }),
  delete: (path: string, opts?: Opts) => request(path, { ...opts, method: "DELETE" }),
};

/** 404 → null (untuk halaman detail yang menampilkan "tidak ditemukan"). */
export async function orNull<T>(p: Promise<T>): Promise<T | null> {
  try {
    return await p;
  } catch (err) {
    if (err instanceof ApiError && err.isNotFound) return null;
    throw err;
  }
}
