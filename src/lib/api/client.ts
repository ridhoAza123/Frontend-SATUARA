import { config } from "@/lib/config";
import type { ApiErrorBody } from "./types";

/**
 * HTTP client tipis untuk backend Go.
 *
 * - Selalu mengirim cookie (`credentials: "include"`) karena sesi SSO disimpan
 *   backend sebagai cookie httpOnly. Frontend TIDAK menyimpan token.
 * - Menerima respons mentah (`{...}`) maupun envelope (`{ data, error }`).
 * - Error dilempar sebagai `ApiError` agar mudah ditangani di UI.
 */

export class ApiError extends Error {
  status: number;
  code: string;
  fields?: Record<string, string>;

  constructor(status: number, body: Partial<ApiErrorBody>) {
    super(body.message || `Permintaan gagal (${status})`);
    this.name = "ApiError";
    this.status = status;
    this.code = body.code || "unknown_error";
    this.fields = body.fields;
  }
}

type Query = Record<string, string | number | boolean | undefined | null>;

export interface RequestOptions extends Omit<RequestInit, "body"> {
  query?: Query;
  /** Objek akan di-JSON-kan; FormData dikirim apa adanya (multipart). */
  body?: unknown;
}

export function apiUrl(path: string, query?: Query): string {
  const base = `${config.apiBaseUrl}${config.apiPrefix}${path.startsWith("/") ? path : `/${path}`}`;
  if (!query) return base;
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(query)) {
    if (v !== undefined && v !== null && v !== "") qs.set(k, String(v));
  }
  const s = qs.toString();
  return s ? `${base}?${s}` : base;
}

export async function apiFetch<T>(path: string, opts: RequestOptions = {}): Promise<T> {
  const { query, body, headers, ...rest } = opts;
  const isForm = typeof FormData !== "undefined" && body instanceof FormData;

  const res = await fetch(apiUrl(path, query), {
    credentials: "include",
    ...rest,
    headers: {
      Accept: "application/json",
      ...(body !== undefined && !isForm ? { "Content-Type": "application/json" } : {}),
      ...headers,
    },
    body: body === undefined ? undefined : isForm ? (body as FormData) : JSON.stringify(body),
  });

  if (res.status === 204) return undefined as T;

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
    const errBody =
      (json as { error?: ApiErrorBody })?.error ?? (json as ApiErrorBody | undefined) ?? { code: "http_error", message: res.statusText };
    if (res.status === 401 && typeof window !== "undefined" && !path.startsWith("/auth/")) {
      window.location.href = `/login?next=${encodeURIComponent(window.location.pathname)}`;
    }
    throw new ApiError(res.status, errBody);
  }

  if (json && typeof json === "object" && "data" in (json as Record<string, unknown>)) {
    return (json as { data: T }).data;
  }
  return json as T;
}

export const api = {
  get: <T>(path: string, opts?: RequestOptions) => apiFetch<T>(path, { ...opts, method: "GET" }),
  post: <T>(path: string, body?: unknown, opts?: RequestOptions) => apiFetch<T>(path, { ...opts, method: "POST", body }),
  put: <T>(path: string, body?: unknown, opts?: RequestOptions) => apiFetch<T>(path, { ...opts, method: "PUT", body }),
  patch: <T>(path: string, body?: unknown, opts?: RequestOptions) => apiFetch<T>(path, { ...opts, method: "PATCH", body }),
  delete: <T>(path: string, opts?: RequestOptions) => apiFetch<T>(path, { ...opts, method: "DELETE" }),
};

/** Pesan error ramah pengguna. */
export function pesanError(err: unknown): string {
  if (err instanceof ApiError) return err.message;
  if (err instanceof Error) return err.message;
  return "Terjadi kesalahan. Coba lagi sebentar lagi.";
}
