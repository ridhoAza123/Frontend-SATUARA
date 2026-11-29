/**
 * Konten statis. Kontak darurat WAJIB diganti dengan kontak yang sudah
 * diverifikasi sebelum dipakai publik (PRD bagian H & K).
 */
export const EMERGENCY_CONTACTS = ["[kontak darurat terverifikasi 1]", "[kontak darurat terverifikasi 2]"];
export const EMERGENCY_STRIP_CONTACT = "[kontak terverifikasi]";
export const TEAM_EMAIL = "[email tim]";

export const STUDENT_NAV = [
  { href: "/beranda", label: "Beranda" },
  { href: "/kasus", label: "Kasus Saya" },
  { href: "/chat", label: "Chat" },
  { href: "/panduan", label: "Panduan" },
] as const;

export const PUBLIC_NAV = [
  { href: "/", label: "Beranda" },
  { href: "/#cara-kerja", label: "Cara Kerja" },
  { href: "/panduan", label: "Panduan" },
  { href: "/#bantuan", label: "Bantuan" },
] as const;

export const COUNSELOR_NAV = [
  { href: "/konselor", label: "Tiket" },
  { href: "/konselor/jadwal", label: "Jadwal" },
  { href: "/konselor/pengaturan", label: "Pengaturan" },
] as const;
