"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Loader2, LogOut } from "lucide-react";
import { LoadingBlock } from "@/components/shared/bits";
import { Button } from "@/components/ui/button";
import { useSession } from "@/hooks/use-session";
import { COUNSELOR_NAV } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { DemoRoleSwitch, PrototypeBadge } from "./demo-floating";
import { Logo } from "./logo";
import { ProfileMenu, ProfileSummary, useLogout } from "./profile-menu";

export function CounselorShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, loading } = useSession();

  const { logout, busy } = useLogout("/login");

  const isActive = (href: string) => (href === "/konselor" ? pathname === "/konselor" || pathname.startsWith("/konselor/tiket") : pathname.startsWith(href));

  return (
    <div className="flex min-h-dvh flex-col bg-page lg:flex-row">
      <aside className="flex shrink-0 flex-col justify-between gap-4 border-b border-line bg-gradient-to-b from-surface via-surface to-ice-blue/40 p-4 lg:sticky lg:top-0 lg:h-dvh lg:w-60 lg:border-r lg:border-b-0 lg:p-6">
        <div className="flex flex-col gap-4 lg:gap-8">
          <div className="flex items-center justify-between gap-3">
            <Logo href="/konselor" />
            {/* Ponsel/tablet: profil lewat menu avatar */}
            <ProfileMenu className="lg:hidden" />
          </div>
          <nav aria-label="Menu konselor" className="flex gap-1 overflow-x-auto lg:flex-col">
            {COUNSELOR_NAV.map((it) => (
              <Link
                key={it.href}
                href={it.href}
                aria-current={isActive(it.href) ? "page" : undefined}
                className={cn(
                  "rounded-xl px-4 py-3 whitespace-nowrap",
                  isActive(it.href) ? "bg-soft-purple font-semibold text-navy" : "text-ink-soft hover:bg-ice-blue/60 hover:text-ink",
                )}
              >
                {it.label}
              </Link>
            ))}
          </nav>
        </div>
        {user?.counselor && (
          <div className="hidden flex-col gap-3 border-t border-line pt-4 lg:flex">
            <ProfileSummary user={user} />
            <p className="rounded-xl bg-purple-tint px-3 py-2 text-small text-on-soft">
              Sisa kuota hari ini: <span className="font-semibold">{user.counselor.slotsLeftToday} slot</span>
            </p>
            <button
              type="button"
              onClick={logout}
              disabled={busy}
              className="flex cursor-pointer items-center gap-2 rounded-xl px-3 py-2 font-semibold text-emergency transition-colors hover:bg-emergency-bg disabled:opacity-60"
            >
              {busy ? <Loader2 className="size-5 animate-spin" /> : <LogOut className="size-5" />} Keluar akun
            </button>
          </div>
        )}
      </aside>

      <main className="min-w-0 flex-1 px-4 pt-8 pb-24 md:px-12 md:pt-10">
        {loading ? (
          <LoadingBlock />
        ) : user?.role !== "konselor" ? (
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
      <PrototypeBadge />
      <DemoRoleSwitch to="mahasiswa" className="right-4 bottom-16 left-auto" />
    </div>
  );
}
