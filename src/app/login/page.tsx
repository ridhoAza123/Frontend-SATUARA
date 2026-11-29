"use client";

import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { DemoRoleSwitch, PrototypeBadge } from "@/components/layout/demo-floating";
import { EmergencyStrip } from "@/components/layout/emergency-strip";
import { Logo } from "@/components/layout/logo";
import { BackLink } from "@/components/shared/bits";
import { PrivacyNote } from "@/components/shared/privacy-note";
import { Button } from "@/components/ui/button";
import { useSession } from "@/hooks/use-session";
import { config } from "@/lib/config";
import { authService } from "@/services";

/** Hanya izinkan redirect internal (cegah open redirect). */
function safeNext(raw: string | null, fallback: string) {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) return fallback;
  return raw;
}

function LoginCard() {
  const params = useSearchParams();
  const router = useRouter();
  const { user, loading } = useSession();
  const [busy, setBusy] = useState(false);
  const next = safeNext(params.get("next"), "/beranda");

  useEffect(() => {
    if (loading || !user) return;
    router.replace(user.role === "konselor" ? "/konselor" : user.role === "admin" ? "/admin" : next);
  }, [loading, user, next, router]);

  return (
    <div className="relative z-10 flex w-full max-w-[480px] animate-scale-in flex-col gap-6 rounded-2xl border border-line bg-surface/90 p-8 shadow-card backdrop-blur-sm md:p-12">
      <Logo href="/" />
      <h1 className="text-h2 font-semibold text-ink">Masuk ke SATUARA</h1>
      <PrivacyNote>Email login disimpan dalam bentuk tersamar. Tim pengembang tidak bisa menghubungkan identitasmu dengan laporan.</PrivacyNote>
      <Button
        className="w-full"
        disabled={busy}
        onClick={() => {
          setBusy(true);
          authService.startSsoLogin(next);
        }}
      >
        {busy && <Loader2 className="size-5 animate-spin" />}
        Masuk dengan akun UB (SSO)
      </Button>
      {config.useMock && (
        <div className="flex flex-col gap-1">
          <p className="text-caption font-medium text-ink-soft">Simulasi: login sungguhan belum tersambung.</p>
          <button
            type="button"
            onClick={() => authService.demoLoginAs("admin", "/admin")}
            className="w-fit cursor-pointer text-caption font-semibold text-on-soft underline-offset-2 hover:underline"
          >
            Masuk sebagai admin (simulasi)
          </button>
        </div>
      )}
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden bg-page">
      <Image src="/illustrations/login-bg.svg" alt="" fill priority unoptimized className="pointer-events-none animate-fade-in object-cover" />
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <span className="absolute top-1/4 left-[10%] size-[300px] animate-blob rounded-full bg-soft-purple/40 blur-3xl" />
        <span className="absolute right-[8%] bottom-1/4 size-[260px] animate-blob rounded-full bg-ice-blue/70 blur-3xl [animation-delay:-8s]" />
      </div>
      <div className="relative z-10">
        <EmergencyStrip />
        <div className="container-page flex h-[72px] items-center">
          <BackLink href="/">Kembali ke Beranda</BackLink>
        </div>
      </div>
      <main className="flex flex-1 items-center justify-center px-4 pt-8 pb-24">
        <Suspense fallback={<Loader2 className="size-6 animate-spin text-ink-soft" />}>
          <LoginCard />
        </Suspense>
      </main>
      <PrototypeBadge />
      <DemoRoleSwitch to="konselor" />
    </div>
  );
}
