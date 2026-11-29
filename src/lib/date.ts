/** Utilitas tanggal lokal (WIB di perangkat pengguna) untuk jadwal. */

export const HARI_PENDEK = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
export const HARI = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const BULAN = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

export function toYmd(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function fromYmd(s: string): Date {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y!, (m ?? 1) - 1, d ?? 1);
}

export function addDays(ymd: string, n: number): string {
  const d = fromYmd(ymd);
  d.setDate(d.getDate() + n);
  return toYmd(d);
}

/** Senin dari minggu yang memuat tanggal ini. */
export function mondayOf(d: Date): string {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const dow = x.getDay() || 7; // Minggu = 7
  x.setDate(x.getDate() - (dow - 1));
  return toYmd(x);
}

/** Minggu kerja "aktif": bila akhir pekan, pakai minggu depan. */
export function activeWeekStart(now = new Date()): string {
  const dow = now.getDay();
  const base = mondayOf(now);
  return dow === 0 || dow === 6 ? addDays(base, 7) : base;
}

/** "Sen, 30 Nov" */
export function labelHari(ymd: string): string {
  const d = fromYmd(ymd);
  return `${HARI_PENDEK[d.getDay()]}, ${d.getDate()} ${BULAN[d.getMonth()]}`;
}

/** "Kamis, 3 Des 2026" */
export function labelHariPanjang(ymd: string): string {
  const d = fromYmd(ymd);
  return `${HARI[d.getDay()]}, ${d.getDate()} ${BULAN[d.getMonth()]} ${d.getFullYear()}`;
}

/** "30 Nov – 4 Des 2026" */
export function labelRentang(startYmd: string, endYmd: string): string {
  const a = fromYmd(startYmd);
  const b = fromYmd(endYmd);
  const sameMonth = a.getMonth() === b.getMonth();
  return `${a.getDate()}${sameMonth ? "" : ` ${BULAN[a.getMonth()]}`} – ${b.getDate()} ${BULAN[b.getMonth()]} ${b.getFullYear()}`;
}

export function jamLabel(hhmm: string) {
  return hhmm.replace(":", ".");
}
