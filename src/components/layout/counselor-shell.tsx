"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, Inbox, Loader2, LogOut, Settings2, type LucideIcon } from "lucide-react";
import { LoadingBlock } from "@/components/shared/bits";
import { Button } from "@/components/ui/button";
import { useApi } from "@/hooks/use-api";
import { useSession } from "@/hooks/use-session";
import { COUNSELOR_NAV } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { counselorService } from "@/services";
import { DemoRoleSwitch, PrototypeBadge } from "./demo-floating";
import { Logo } from "./logo";
import { FloatingHeader, glass } from "./navbars";
import { ProfileMenu, ProfileSummary, useLogout } from "./profile-menu";
import { ThemeToggle } from "./theme-toggle";

const ICONS: Record<(typeof COUNSELOR_NAV)[number]["href"], LucideIcon> = {
  "/konselor": Inbox,
  "/konselor/jadwal": CalendarDays,
  "/konselor/pengaturan": Settings2,
};

/** Badge angka kecil (jumlah tiket mendesak). */
function CountBadge({ n, className }: { n: number; className?: string }) {
  if (n <= 0) return null;
  return (
    <span
      className={cn(
        "inline-flex h-5 min-w-5 animate-pop items-center justify-center rounded-full bg-emergency px-1.5 text-caption font-bold text-white ring-2 ring-surface",
        className,
      )}
    >
      {n > 9 ? "9+" : n}
      <span className="sr-only"> tiket mendesak</span>
    </span>
  );
}

export function CounselorShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, loading } = useSession();
  const { logout, busy } = useLogout("/login");
  const isCounselor = user?.role === "konselor";

  // Hanya diminta bila memang konselor (hindari 401 → redirect untuk peran lain). Diperbarui tiap pindah halaman.
  const summary = useApi(() => (isCounselor ? counselorService.summary() : Promise.resolve(null)), [isCounselor, pathname]);
  const urgent = summary.data?.urgent ?? 0;

  const isActive = (href: string) => (href === "/konselor" ? pathname === "/konselor" || pathname.startsWith("/konselor/tiket") : pathname.startsWith(href));

  return (
    <div className="relative isolate min-h-dvh bg-page lg:flex">
      {/* Latar lembut agar efek kaca terlihat */}
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <span className="absolute -top-32 -left-32 size-[420px] animate-blob rounded-full bg-soft-purple/45 blur-3xl" />
        <span className="absolute top-1/3 -right-40 size-[380px] animate-blob rounded-full bg-ice-blue/80 blur-3xl [animation-delay:-7s]" />
        <span className="absolute -bottom-40 left-1/4 size-[360px] animate-blob rounded-full bg-lavender/25 blur-3xl [animation-delay:-13s]" />
      </div>

      {/* ===== Desktop: sidebar kaca melayang ===== */}
      <aside className="sticky top-0 hidden h-dvh w-[288px] shrink-0 p-4 lg:block">
        <div className={cn("flex h-full flex-col gap-6 rounded-3xl border p-5", glass.raised)}>
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <Logo href="/konselor" />
              <ThemeToggle />
            </div>
            <span className="w-fit rounded-full bg-purple-tint px-3 py-1 text-caption font-semibold tracking-wide text-on-soft uppercase">
              Dasbor konselor
            </span>
          </div>

          <nav aria-label="Menu konselor" className="flex flex-col gap-1.5">
            {COUNSELOR_NAV.map((it) => {
              const Icon = ICONS[it.href];
              const on = isActive(it.href);
              return (
                <Link
                  key={it.href}
                  href={it.href}
                  aria-current={on ? "page" : undefined}
                  className={cn(
                    "group flex items-center gap-3 rounded-2xl px-3 py-2.5 font-semibold transition-all duration-300",
                    on
                      ? "bg-gradient-to-r from-primary to-[#8b7cf0] text-white shadow-[0_8px_20px_rgb(109_91_208/0.3)]"
                      : "text-ink-soft hover:translate-x-1 hover:bg-surface/80 hover:text-ink",
                  )}
                >
                  <span
                    className={cn(
                      "flex size-9 items-center justify-center rounded-xl transition-colors duration-300",
                      on ? "bg-white/20" : "bg-purple-tint text-on-soft group-hover:bg-soft-purple",
                    )}
                  >
                    <Icon className="size-5" />
                  </span>
                  <span className="flex-1">{it.label}</span>
                  {it.href === "/konselor" && <CountBadge n={urgent} />}
                </Link>
              );
            })}
          </nav>

          {user?.counselor && (
            <div className="mt-auto flex flex-col gap-3">
              <div className="bg-brand-wash flex flex-col gap-3 rounded-2xl border border-white/60 p-4 dark:border-line">
                <ProfileSummary user={user} />
                <div className="flex items-end justify-between rounded-xl bg-surface/70 px-3 py-2">
                  <span className="text-small text-ink-soft">Kuota hari ini</span>
                  <span className="text-h3 font-bold text-on-soft">
                    {user.counselor.slotsLeftToday}
                    <span className="ml-1 text-small font-semibold text-ink-soft">slot</span>
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={logout}
                disabled={busy}
                className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-emergency/20 px-3 py-2.5 font-semibold text-emergency transition-colors hover:bg-emergency-bg disabled:opacity-60"
              >
                {busy ? <Loader2 className="size-5 animate-spin" /> : <LogOut className="size-5" />} Keluar akun
              </button>
            </div>
          )}
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* ===== Ponsel/tablet: header kapsul ===== */}
        <FloatingHeader className="lg:hidden">
          <div className="flex min-w-0 items-center gap-3">
            <Logo href="/konselor" className="h-9" />
            <span className="hidden rounded-full bg-purple-tint px-2.5 py-0.5 text-caption font-semibold text-on-soft sm:inline">Konselor</span>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <ProfileMenu />
          </div>
        </FloatingHeader>

        <main className="min-w-0 flex-1 px-4 pt-6 pb-36 md:px-8 lg:px-10 lg:pt-8 lg:pb-16">
          {loading ? (
            <LoadingBlock />
          ) : !isCounselor ? (
            <div className="mx-auto flex max-w-[560px] flex-col items-start gap-4 rounded-2xl border border-line bg-surface p-8">
              <h1 className="text-h2 font-semibold text-ink">Halaman khusus konselor</h1>
              <p className="text-ink-soft">Akunmu tidak memiliki akses ke dasbor konselor. Konselor hanya dapat melihat tiket yang dipilih pelapor kepadanya.</p>
              <Button asChild>
                <Link href="/beranda">Kembali ke Beranda</Link>
              </Button>
            </div>
          ) : (
            children
          )}
        </main>
      </div>

      {/* ===== Ponsel/tablet: tab bar kaca di bawah (mudah dijangkau jempol) ===== */}
      {isCounselor && (
        <nav
          aria-label="Menu konselor"
          className={cn(
            "fixed inset-x-3 bottom-[max(12px,env(safe-area-inset-bottom))] z-40 mx-auto max-w-[480px] rounded-full border p-1.5 lg:hidden",
            glass.raised,
          )}
        >
          <ul className="grid grid-cols-3 gap-1">
            {COUNSELOR_NAV.map((it) => {
              const Icon = ICONS[it.href];
              const on = isActive(it.href);
              return (
                <li key={it.href}>
                  <Link
                    href={it.href}
                    aria-current={on ? "page" : undefined}
                    className={cn(
                      "relative flex h-14 flex-col items-center justify-center gap-0.5 rounded-full text-caption font-semibold transition-all duration-300 active:scale-95",
                      on ? "bg-gradient-to-r from-primary to-[#8b7cf0] text-white shadow-[0_6px_16px_rgb(109_91_208/0.35)]" : "text-ink-soft hover:bg-purple-tint/70",
                    )}
                  >
                    <span className="relative">
                      <Icon className={cn("size-5 transition-transform duration-300", on && "-translate-y-px scale-110")} />
                      {it.href === "/konselor" && <CountBadge n={urgent} className="absolute -top-2 -right-3.5 h-4 min-w-4 px-1 text-[10px]" />}
                    </span>
                    {it.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}

      {/* Elemen demo dinaikkan di ponsel agar tidak menutupi tab bar */}
      <PrototypeBadge className="bottom-[92px] sm:bottom-[92px] lg:bottom-4" />
      <DemoRoleSwitch to="mahasiswa" className="right-4 bottom-[140px] left-auto lg:bottom-16" />
    </div>
  );
}
