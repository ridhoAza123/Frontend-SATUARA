"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

/**
 * Bumper (intro singkat) saat landing page dibuka.
 *
 * - Diputar sekali per muat-halaman penuh (refresh / buka tab baru).
 *   Navigasi internal kembali ke "/" tidak memutarnya lagi.
 * - Bisa dilewati: tombol "Lewati", klik di mana saja, atau Enter/Spasi/Esc.
 * - Animasi hero di belakangnya ditahan sampai bumper mulai terangkat
 *   (lihat aturan `html:has([data-bumper="on"])` di globals.css).
 * - Pengguna dengan "reduce motion" hanya melihat versi sangat singkat.
 */
let playedThisLoad = false;

const DURATION_MS = 2900;
const EXIT_MS = 750;

type Phase = "on" | "leaving" | "done";

export function LandingBumper() {
  const isLanding = usePathname() === "/";
  const [phase, setPhase] = useState<Phase>(() => (playedThisLoad || !isLanding ? "done" : "on"));

  const skip = useCallback(() => setPhase((p) => (p === "on" ? "leaving" : p)), []);

  // Jalankan timer utama + kunci scroll selama bumper tampil.
  useEffect(() => {
    if (phase !== "on") return;
    playedThisLoad = true;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    // Kunci scroll; ganti lebar scrollbar dengan padding agar halaman tidak bergeser.
    const body = document.body;
    const prev = { overflow: body.style.overflow, paddingRight: body.style.paddingRight };
    const gap = window.innerWidth - document.documentElement.clientWidth;
    body.style.overflow = "hidden";
    if (gap > 0) body.style.paddingRight = `${gap}px`;
    window.scrollTo(0, 0);
    const t = setTimeout(skip, reduce ? 700 : DURATION_MS);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        skip();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", onKey);
      body.style.overflow = prev.overflow;
      body.style.paddingRight = prev.paddingRight;
    };
  }, [phase, skip]);

  // Setelah tirai terangkat, lepas dari DOM.
  useEffect(() => {
    if (phase !== "leaving") return;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const t = setTimeout(() => setPhase("done"), reduce ? 150 : EXIT_MS);
    return () => clearTimeout(t);
  }, [phase]);

  if (phase === "done") return null;

  return (
    <div
      data-bumper={phase}
      role="dialog"
      aria-modal="true"
      aria-label="Selamat datang di SATUARA"
      onClick={skip}
      className="bumper fixed inset-0 z-[100] flex cursor-pointer flex-col items-center justify-center overflow-hidden bg-page px-6"
    >
      {/* Latar: gumpalan warna lembut */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <span className="absolute -top-32 -left-24 size-[460px] animate-blob rounded-full bg-soft-purple/70 blur-3xl" />
        <span className="absolute -right-24 -bottom-32 size-[420px] animate-blob rounded-full bg-ice-blue blur-3xl [animation-delay:-7s]" />
        <span className="absolute top-1/3 right-1/4 size-[220px] animate-blob rounded-full bg-lavender/40 blur-3xl [animation-delay:-12s]" />
      </div>

      <button
        type="button"
        autoFocus
        onClick={(e) => {
          e.stopPropagation();
          skip();
        }}
        className="bumper-fade absolute top-5 right-5 z-10 cursor-pointer rounded-full border border-line bg-surface/80 px-4 py-2 text-small font-semibold text-on-soft backdrop-blur-sm transition-colors hover:bg-purple-tint focus-visible:ring-[3px] focus-visible:ring-ring/40 focus-visible:outline-none [animation-delay:600ms]"
      >
        Lewati
      </button>

      <div className="relative flex flex-col items-center gap-5 text-center">
        {/* Perisai + riak suara */}
        <div className="relative grid size-44 place-items-center md:size-52">
          <span aria-hidden className="bumper-glow absolute inset-6 rounded-full bg-soft-purple blur-2xl" />
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              aria-hidden
              className="bumper-ring absolute inset-0 rounded-full border-2 border-primary/40"
              style={{ animationDelay: `${300 + i * 380}ms` }}
            />
          ))}
          <Image src="/brand/logo-mark.png" alt="" width={242} height={229} priority className="bumper-pop relative h-28 w-auto md:h-32" />
        </div>

        <Image
          src="/brand/logo-wordmark.png"
          alt="SATUARA"
          width={544}
          height={87}
          priority
          className="bumper-wipe h-10 w-auto [animation-delay:650ms] md:h-14"
        />

        <p className="bumper-rise text-h3 font-semibold text-ink [animation-delay:1150ms] md:text-h2">Satu Pintu, Setiap Suara Berarti.</p>
        <p className="bumper-rise max-w-[360px] text-small text-ink-soft [animation-delay:1400ms]">
          Every Voice Matters, Every Person Deserves Protection.
        </p>
      </div>

      <div className="bumper-fade absolute bottom-10 flex flex-col items-center gap-3 [animation-delay:400ms]">
        <div className="h-1 w-48 overflow-hidden rounded-full bg-purple-tint">
          <span className="bumper-progress block h-full w-full origin-left rounded-full bg-primary" style={{ animationDuration: `${DURATION_MS - 300}ms` }} />
        </div>
        <span className="text-caption font-medium text-ink-soft">Menyiapkan ruang amanmu…</span>
      </div>
    </div>
  );
}
