/**
 * Konversi nama field antara frontend (camelCase) dan backend Go.
 *
 * Go sering mengirim salah satu dari tiga gaya:
 *   - camelCase  : `json:"facultyId"`        → facultyId
 *   - snake_case : `json:"faculty_id"`       → facultyId
 *   - PascalCase : struct tanpa tag json     → FacultyID → facultyId
 * Semua diseragamkan ke camelCase sebelum masuk ke adapter.
 */

/** Pecah nama field jadi kata: "FacultyID" → ["Faculty","ID"], "faculty_id" → ["faculty","id"]. */
function words(key: string): string[] {
  return key.split(/[_\-\s]+/).flatMap((part) => part.match(/[A-Z]+(?![a-z])|[A-Z]?[a-z]+|\d+/g) ?? []);
}

export function toCamelKey(key: string): string {
  const w = words(key);
  if (w.length === 0) return key;
  return w.map((s, i) => (i === 0 ? s.toLowerCase() : s.charAt(0).toUpperCase() + s.slice(1).toLowerCase())).join("");
}

export function toSnakeKey(key: string): string {
  return words(key)
    .map((s) => s.toLowerCase())
    .join("_");
}

/** Hanya objek biasa ({...}) yang diubah; File, Blob, Date, FormData dibiarkan. */
export function isPlainObject(v: unknown): v is Record<string, unknown> {
  if (v === null || typeof v !== "object") return false;
  const proto = Object.getPrototypeOf(v);
  return proto === Object.prototype || proto === null;
}

/**
 * Ubah semua key objek secara rekursif.
 * `keepValuesOf`: key yang ISI-nya tidak diubah (mis. `fields` error tetap diubah,
 * tetapi map bebas seperti metadata bisa dikecualikan).
 */
export function mapKeysDeep(value: unknown, fn: (key: string) => string, keepValuesOf: ReadonlySet<string> = new Set()): unknown {
  if (Array.isArray(value)) return value.map((v) => mapKeysDeep(v, fn, keepValuesOf));
  if (!isPlainObject(value)) return value;
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(value)) {
    const nk = fn(k);
    out[nk] = keepValuesOf.has(nk) ? v : mapKeysDeep(v, fn, keepValuesOf);
  }
  return out;
}

export const camelizeDeep = (v: unknown) => mapKeysDeep(v, toCamelKey);
export const snakifyDeep = (v: unknown) => mapKeysDeep(v, toSnakeKey);
