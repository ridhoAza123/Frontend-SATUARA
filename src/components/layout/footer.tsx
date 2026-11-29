import Link from "next/link";
import { Logo } from "./logo";
import { PUBLIC_NAV, TEAM_EMAIL } from "@/lib/constants";

/** Footer bergaya brand board: pita Soft Purple → Ice Blue dengan tagline SATUARA. */
export function Footer() {
  return (
    <footer className="relative mt-8 overflow-hidden">
      {/* Pita makna brand */}
      <div className="container-page">
        <div className="bg-brand-wash relative grid items-center gap-6 overflow-hidden rounded-3xl px-8 py-10 md:grid-cols-[1fr_auto_1fr] md:px-12">
          <span aria-hidden className="pointer-events-none absolute -top-20 -left-16 size-64 rounded-full bg-soft-purple/70 blur-3xl" />
          <span aria-hidden className="pointer-events-none absolute -right-16 -bottom-24 size-72 rounded-full bg-shield/80 blur-3xl" />
          <div className="relative flex flex-col gap-2">
            <p className="text-h3 font-bold text-navy">Satu Pintu, Setiap Suara Berarti.</p>
            <p className="max-w-[460px] text-ink-soft">
              Simbol keberanian, kepedulian, dan perlindungan: ruang aman agar setiap orang bisa bersuara, didengar, dan dilindungi.
            </p>
          </div>
          <span aria-hidden className="relative hidden h-20 w-px bg-navy/20 md:block" />
          <div className="relative flex flex-col items-start md:items-end">
            {/* Sinar "cahaya harapan" dari logo */}
            <svg aria-hidden viewBox="0 0 40 32" className="mb-1 h-7 w-9 text-sky md:mr-2">
              <path d="M8 22 4 6M18 20l6-14M26 26l10-6" stroke="currentColor" strokeWidth="5" strokeLinecap="round" fill="none" />
            </svg>
            <blockquote className="text-h3 font-medium text-[#283d6f] dark:text-navy italic md:text-right md:text-h2">
              &ldquo;Setiap Suara Berarti,
              <br />
              Dan Setiap Orang Berhak Bersuara.&rdquo;
            </blockquote>
            <svg aria-hidden viewBox="0 0 220 14" className="mt-2 h-3 w-52 text-sky md:mr-6">
              <path d="M4 10C60 2 150 2 216 8" stroke="currentColor" strokeWidth="4" strokeLinecap="round" fill="none" />
            </svg>
          </div>
        </div>
      </div>

      <div className="container-page flex flex-col gap-8 pt-12 pb-8">
        <div className="flex flex-col justify-between gap-10 md:flex-row">
          <div className="flex max-w-[384px] flex-col gap-3">
            <Logo href={null} />
            <p className="text-ink-soft">Ruang aman untuk bercerita dan melapor, langsung ke konselor unit resmi pilihanmu.</p>
            <div className="mt-1 flex gap-2" aria-label="Palet SATUARA">
              <span title="Soft Purple #DDD6FE · empati & dukungan" className="size-6 rounded-lg border border-line bg-soft-purple" />
              <span title="Ice Blue #E0F2FE · rasa aman & kepercayaan" className="size-6 rounded-lg border border-line bg-ice-blue" />
              <span title="Biru harapan #B6DAFD" className="size-6 rounded-lg border border-line bg-sky" />
              <span title="Navy #34405C" className="size-6 rounded-lg bg-navy" />
            </div>
          </div>
          <div className="flex gap-16">
            <div className="flex flex-col gap-3">
              <p className="font-semibold text-navy">Tautan</p>
              {PUBLIC_NAV.map((l) => (
                <Link key={l.href} href={l.href} className="text-ink-soft transition-colors hover:text-on-soft">
                  {l.label}
                </Link>
              ))}
            </div>
            <div className="flex flex-col gap-3">
              <p className="font-semibold text-navy">Kontak Tim</p>
              <span className="text-ink-soft">{TEAM_EMAIL}</span>
              <span className="text-ink-soft">Malang</span>
            </div>
          </div>
        </div>
        <div className="brand-hairline h-px" />
        <p className="text-small text-ink-soft">© 2026 SATUARA · Prototipe lomba STACK 2026 · Bukan layanan resmi Universitas Brawijaya.</p>
      </div>
    </footer>
  );
}
