import { config } from "@/lib/config";

/**
 * Aturan domain login: hanya email yang domainnya SAMA PERSIS dengan salah satu
 * domain resmi UB (default `ub.ac.id` & `student.ub.ac.id`), untuk SEMUA peran
 * termasuk admin. Selain itu ditolak, termasuk subdomain lain (`filkom.ub.ac.id`)
 * dan domain mirip (`ub.ac.id.evil.com`, `fakeub.ac.id`).
 *
 * Sama dengan validator.HasExactEmailDomain di backend. Frontend memakai ini untuk
 * validasi formulir & pesan; backend Go tetap menyaring ulang setelah callback OAuth.
 */
export function emailDomain(email: string): string {
  const at = email.trim().lastIndexOf("@");
  return at === -1 ? "" : email.trim().slice(at + 1).toLowerCase();
}

export function isAllowedEmail(email: string, domains: readonly string[] = config.allowedEmailDomains): boolean {
  const e = email.trim();
  const at = e.lastIndexOf("@");
  if (at <= 0 || e.indexOf("@") !== at) return false;
  if (!/^[a-z0-9._%+-]+$/i.test(e.slice(0, at))) return false;
  return domains.includes(emailDomain(e));
}

/** Teks bantuan, mis. "@ub.ac.id atau @student.ub.ac.id". */
export const allowedDomainHint = config.allowedEmailDomains.map((d) => `@${d}`).join(" atau ");
