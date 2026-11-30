"use client";

import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { AlertCircle, Loader2 } from "lucide-react";
import { DemoRoleSwitch, PrototypeBadge } from "@/components/layout/demo-floating";
import { EmergencyStrip } from "@/components/layout/emergency-strip";
import { Logo } from "@/components/layout/logo";
import { BackLink } from "@/components/shared/bits";
import { PrivacyNote } from "@/components/shared/privacy-note";
import { Button } from "@/components/ui/button";
import { useSession } from "@/hooks/use-session";
import { config } from "@/lib/config";
import { allowedDomainHint } from "@/lib/email-domain";
import { authService } from "@/services";

/**
 * Kode error dari backend lewat redirect /login?error=<kode> setelah alur OAuth
 * gagal (lihat errx/auth_errx.go di backend & docs/API_CONTRACT.md).
 * Kode yang tidak dikenal jatuh ke pesan umum.
 */
type LoginErrorInfo = { title: string; body: string };

const LOGIN_ERRORS: Record<string, LoginErrorInfo> = {
  // Login Google belum dikonfigurasi di server (GOOGLE_CLIENT_ID kosong / proxy belum diatur).
  oauth_unavailable: {
    title: "Login Google belum tersedia",
    body: "Login dengan Google belum dikonfigurasi di server. Hubungi tim pengelola SATUARA, lalu coba lagi nanti.",
  },
  // Kegagalan teknis saat menukar kode / memverifikasi token Google.
  oauth_failed: {
    title: "Login belum berhasil",
    body: "Terjadi kendala saat menghubungkan akun Google-mu. Coba lagi sebentar lagi.",
  },
  // Pengguna menutup / menolak izin di halaman Google.
  access_denied: {
    title: "Login dibatalkan",
    body: "Kamu menutup atau menolak izin login Google. Tidak apa-apa, coba lagi kapan pun kamu siap.",
  },
  session_expired: {
    title: "Waktu login habis",
    body: "Proses login terlalu lama atau dimulai dari perangkat/tab lain. Silakan coba lagi.",
  },
  domain_not_allowed: {
    title: "Email ini bukan akun UB",
    body: `SATUARA hanya bisa dimasuki dengan akun email resmi UB (${allowedDomainHint}), termasuk untuk admin. Pilih akun UB di jendela login Google, lalu coba lagi.`,
  },
  admin_not_registered: {
    title: "Email tidak terdaftar sebagai admin",
    body: "Akun Google ini tidak terdaftar sebagai admin SATUARA. Gunakan email admin yang sudah didaftarkan, atau hubungi pengelola sistem.",
  },
  email_not_verified: {
    title: "Email belum terverifikasi",
    body: "Google belum memverifikasi email akun ini. Gunakan akun email yang sudah aktif dan terverifikasi.",
  },
  account_inactive: {
    title: "Akun dinonaktifkan",
    body: "Akun konselor ini sedang tidak aktif. Hubungi admin unit layanan bila menurutmu ini keliru.",
  },
};
const LOGIN_ERROR_FALLBACK: LoginErrorInfo = { title: "Login belum berhasil", body: "Terjadi kendala saat masuk. Coba lagi sebentar lagi." };

/** Logo "G" Google (warna resmi), hanya dipakai bila penyedia OAuth = Google. */
function GoogleMark() {
  return (
    <svg aria-hidden viewBox="0 0 48 48" className="size-5 shrink-0 rounded-full bg-white p-0.5">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}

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
  const errorCode = params.get("error");
  const loginError = errorCode ? (LOGIN_ERRORS[errorCode] ?? LOGIN_ERROR_FALLBACK) : null;
  const provider = config.oauthProviderName;
  // Hanya penanda tujuan (datang dari panel admin); peran tetap ditentukan backend.
  const adminIntent = next === "/admin" || next.startsWith("/admin/");

  // Kembali dari halaman Google lewat tombol Back (bfcache) → aktifkan lagi tombolnya.
  useEffect(() => {
    const reset = (e: PageTransitionEvent) => e.persisted && setBusy(false);
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);

  // Peran berasal dari backend (/auth/me); halaman ini hanya mengarahkan sesuai peran itu.
  useEffect(() => {
    if (loading || !user) return;
    router.replace(user.role === "konselor" ? "/konselor" : user.role === "admin" ? "/admin" : next);
  }, [loading, user, next, router]);

  return (
    <div className="relative z-10 flex w-full max-w-[480px] animate-scale-in flex-col gap-6 rounded-2xl border border-line bg-surface/90 p-8 shadow-card backdrop-blur-sm md:p-12">
      <Logo href="/" />
      <h1 className="text-h2 font-semibold text-ink">Masuk ke SATUARA</h1>
      <PrivacyNote>Email login disimpan dalam bentuk tersamar. Tim pengembang tidak bisa menghubungkan identitasmu dengan laporan.</PrivacyNote>

      {loginError && (
        <div role="alert" className="flex animate-fade-in gap-3 rounded-xl border border-emergency/25 bg-emergency-bg p-4 text-small">
          <AlertCircle className="mt-0.5 size-5 shrink-0 text-emergency" />
          <div className="flex flex-col gap-1">
            <p className="font-semibold text-emergency">{loginError.title}</p>
            <p className="text-ink">{loginError.body}</p>
          </div>
        </div>
      )}

      <div className="flex flex-col gap-2">
        <Button
          className="w-full"
          disabled={busy}
          onClick={() => {
            setBusy(true);
            authService.startOAuthLogin(next);
          }}
        >
          {busy ? <Loader2 className="size-5 animate-spin" /> : provider.toLowerCase() === "google" && <GoogleMark />}
          Masuk dengan {provider}
        </Button>
        <p className="text-center text-caption text-ink-soft">
          {adminIntent
            ? `Admin masuk dengan akun Google UB (${allowedDomainHint}) yang sudah terdaftar sebagai admin.`
            : `Hanya akun email resmi UB (${allowedDomainHint}) yang bisa masuk.`}
        </p>
      </div>
      {config.useMock && (
        // Mode simulasi (tanpa backend): pratinjau tampilan per peran. Terpisah dari
        // tombol Google di atas, yang selalu menjalankan OAuth sungguhan.
        <div className="flex flex-col gap-1">
          <p className="text-caption font-medium text-ink-soft">Simulasi: backend belum tersambung, data & login di bawah ini fiktif.</p>
          <button
            type="button"
            onClick={() => authService.demoLoginAs("mahasiswa", next)}
            className="w-fit cursor-pointer text-caption font-semibold text-on-soft underline-offset-2 hover:underline"
          >
            Lihat sebagai mahasiswa (simulasi)
          </button>
          <button
            type="button"
            onClick={() => authService.demoLoginAs("admin", "/admin")}
            className="w-fit cursor-pointer text-caption font-semibold text-on-soft underline-offset-2 hover:underline"
          >
            Lihat sebagai admin (simulasi)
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
