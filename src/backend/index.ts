/**
 * Lapisan backend frontend SATUARA: satu-satunya tempat yang berbicara
 * dengan backend Go.
 *
 *   api.ts        fungsi per endpoint (dipanggil oleh src/services/*)
 *   http.ts       pengirim request: URL, cookie, timeout, retry, envelope, error
 *   adapters.ts   penyesuaian response Go → tipe frontend
 *   transform.ts  konversi nama field (snake_case / PascalCase → camelCase)
 */
export { backendApi, type BackendApi } from "./api";
export { ApiError, apiUrl, http, orNull, pesanError, request, type ApiErrorBody, type Query, type RequestOptions } from "./http";
