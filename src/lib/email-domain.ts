import { config } from "@/lib/config";

/**
 * Aturan domain login OAuth: hanya email `…@ub.ac.id` atau subdomainnya
 * (`…@student.ub.ac.id`, `…@filkom.ub.ac.id`). Domain mirip seperti
 * `ub.ac.id.evil.com` atau `fakeub.ac.id` ditolak.
 *
 * Frontend memakai ini untuk validasi formulir & pesan; backend Go tetap
 * wajib menyaring ulang setelah callback OAuth (klaim `email` + `email_verified`).
 */
export function emailDomain(email: string): string {
  const at = email.trim().lastIndexOf("@");
  return at === -1 ? "" : email.trim().slice(at + 1).toLowerCase();
}

export function isAllowedEmail(email: string, domain = config.allowedEmailDomain): boolean {
  const local = email.trim().slice(0, email.trim().lastIndexOf("@"));
  if (!/^[a-z0-9._%+-]+$/i.test(local)) return false;
  const d = emailDomain(email);
  return d === domain || d.endsWith(`.${domain}`);
}

/** Contoh domain untuk teks bantuan, mis. "@ub.ac.id atau @student.ub.ac.id". */
export const allowedDomainHint = `@${config.allowedEmailDomain} atau @student.${config.allowedEmailDomain}`;
