"use client";

import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { LoadingBlock } from "@/components/shared/bits";
import { Button } from "@/components/ui/button";
import { useSession } from "@/hooks/use-session";
import { DemoRoleSwitch, PrototypeBadge } from "./demo-floating";
import { Logo } from "./logo";
import { FloatingHeader } from "./navbars";
import { ProfileMenu } from "./profile-menu";
import { ThemeToggle } from "./theme-toggle";

/** Kerangka halaman admin: navbar kaca melayang + penjaga akses peran admin. */
export function AdminShell({ children }: { children: React.ReactNode }) {
  const { user, loading } = useSession();

  return (
    <div className="relative isolate min-h-dvh bg-page">
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <span className="absolute -top-32 -left-32 size-[420px] animate-blob rounded-full bg-soft-purple/45 blur-3xl" />
        <span className="absolute top-1/3 -right-40 size-[380px] animate-blob rounded-full bg-ice-blue/80 blur-3xl [animation-delay:-7s]" />
      </div>

      <FloatingHeader>
        <div className="flex min-w-0 items-center gap-3">
          <Logo href="/admin" className="h-9 sm:h-11" />
          <span className="inline-flex items-center gap-1 rounded-full bg-purple-tint px-2.5 py-0.5 text-caption font-semibold text-on-soft">
            <ShieldCheck className="size-3.5" /> Admin
          </span>
        </div>
        <div className="flex items-center gap-2 sm:gap-3">
          <ThemeToggle />
          {user?.role === "admin" && <ProfileMenu />}
        </div>
      </FloatingHeader>

      <main className="container-page pt-8 pb-28">
        {loading ? (
          <LoadingBlock />
        ) : user?.role !== "admin" ? (
          <div className="mx-auto flex max-w-[560px] flex-col items-start gap-4 rounded-2xl border border-line bg-surface p-8">
            <h1 className="text-h2 font-semibold text-ink">Halaman khusus admin</h1>
            <p className="text-ink-soft">Akunmu tidak memiliki akses untuk mengelola akun konselor.</p>
            <Button asChild>
              <Link href="/">Kembali ke Beranda</Link>
            </Button>
          </div>
        ) : (
          children
        )}
      </main>

      <PrototypeBadge />
      <DemoRoleSwitch to="mahasiswa" />
    </div>
  );
}
