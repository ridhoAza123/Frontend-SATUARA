/**
 * Dipertahankan agar import lama tetap berfungsi.
 * Implementasi pengirim request kini ada di src/backend/ (lihat src/backend/index.ts).
 */
export { ApiError, apiUrl, pesanError, request as apiFetch, type Query, type RequestOptions } from "@/backend/http";
