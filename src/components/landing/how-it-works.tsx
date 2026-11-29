"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";
import { IconCentang, IconGembok } from "@/components/icons/satuara-icons";
import { Reveal } from "@/components/motion/reveal";
import { SectionLabel } from "@/components/shared/bits";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const LANGKAH = [
  { title: "Pilih konselor", desc: "Pilih fakultas dan konselor yang membuatmu nyaman." },
  { title: "Isi bertahap", desc: "Isi laporan bertahap. Bisa disimpan sebagai draf." },
  { title: "Diterima & divalidasi", desc: "Konselor pilihanmu menerima laporan. Validasi dan tindak lanjut dilakukan unit resmi kampus." },
  { title: "Pantau & chat", desc: "Pantau tahapnya dan chat langsung dengan konselormu." },
];

const AUTO_MS = 4200;
const PAUSE_AFTER_INTERACTION_MS = 9000;

/** Bagian "Cara Kerja" yang interaktif: klik/hover langkah → pratinjau di kanan ikut berubah. */
export function HowItWorks() {
  const [active, setActive] = useState(0);
  const [inView, setInView] = useState(false);
  const [pausedUntil, setPausedUntil] = useState(0);
  const [tick, setTick] = useState(0); // memicu ulang animasi bilah progres
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setInView(!!e?.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Putar otomatis selama terlihat & tidak sedang dipakai pengguna.
  useEffect(() => {
    if (!inView) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const wait = Math.max(0, pausedUntil - Date.now());
    const t = setTimeout(() => {
      setActive((a) => (a + 1) % LANGKAH.length);
      setTick((n) => n + 1);
    }, wait + AUTO_MS);
    return () => clearTimeout(t);
  }, [inView, active, pausedUntil]);

  const choose = (i: number) => {
    setActive(i);
    setTick((n) => n + 1);
    setPausedUntil(Date.now() + PAUSE_AFTER_INTERACTION_MS);
  };

  const autoplaying = inView && pausedUntil <= Date.now();

  return (
    <section ref={ref} id="cara-kerja" className="container-page grid scroll-mt-28 items-center gap-10 py-12 md:py-16 lg:grid-cols-2 lg:gap-6">
      <div className="flex flex-col gap-8">
        <Reveal className="flex flex-col gap-3">
          <h2 className="text-[28px] leading-9 font-bold text-ink md:text-h1">Cara Kerja</h2>
          <p className="text-ink-soft">Empat langkah, kamu yang mengatur kecepatannya. Klik tiap langkah untuk melihat pratinjaunya.</p>
        </Reveal>

        <div role="tablist" aria-label="Langkah cara kerja" aria-orientation="vertical" className="flex flex-col gap-2">
          {LANGKAH.map((l, i) => {
            const on = i === active;
            const done = i < active;
            return (
              <Reveal key={l.title} index={i} variant="left">
                <button
                  type="button"
                  role="tab"
                  id={`ck-tab-${i}`}
                  aria-selected={on}
                  aria-controls="ck-panel"
                  onClick={() => choose(i)}
                  onKeyDown={(e) => {
                    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                      e.preventDefault();
                      const n = (i + (e.key === "ArrowDown" ? 1 : LANGKAH.length - 1)) % LANGKAH.length;
                      choose(n);
                      document.getElementById(`ck-tab-${n}`)?.focus();
                    }
                  }}
                  className={cn(
                    "group relative flex w-full cursor-pointer items-center gap-4 overflow-hidden rounded-2xl border p-4 text-left transition-all duration-300 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/30",
                    on ? "card-brand shadow-soft" : "border-transparent hover:bg-ice-blue/50",
                  )}
                >
                  <span
                    className={cn(
                      "flex size-10 shrink-0 items-center justify-center rounded-full text-h3 font-semibold transition-all duration-300",
                      on ? "scale-110 bg-primary text-white" : done ? "bg-success-bg text-success" : "bg-soft-purple text-on-soft group-hover:scale-105",
                    )}
                  >
                    {done ? <Check className="size-5" strokeWidth={3} /> : i + 1}
                  </span>
                  <span className="flex flex-col">
                    <span className={cn("font-semibold transition-colors", on ? "text-on-soft" : "text-ink")}>{l.title}</span>
                    <span className="text-ink-soft">{l.desc}</span>
                  </span>
                  {on && (
                    <span aria-hidden className="absolute inset-x-0 bottom-0 h-0.5 bg-purple-tint">
                      <span
                        key={tick}
                        className={cn("block h-full origin-left bg-primary", autoplaying ? "ck-progress" : "scale-x-100")}
                        style={{ animationDuration: `${AUTO_MS}ms` }}
                      />
                    </span>
                  )}
                </button>
              </Reveal>
            );
          })}
        </div>

        <Reveal index={4}>
          <Button asChild variant="outline" className="w-fit">
            <Link href="/panduan">Lihat panduan lengkap</Link>
          </Button>
        </Reveal>
      </div>

      <Reveal variant="right" index={1}>
        <div className="relative mx-auto w-full max-w-[588px] sm:aspect-[588/600]">
          <Image src="/illustrations/status-decor.svg" alt="" fill unoptimized className="hidden animate-float-slow object-contain sm:block" />
          {/* Posisi kartu mengikuti desain: x 84, y 60, lebar 420 dari bingkai 588x600 */}
          <div
            id="ck-panel"
            role="tabpanel"
            aria-labelledby={`ck-tab-${active}`}
            aria-live="polite"
            className="card-brand flex min-h-[420px] flex-col rounded-2xl p-6 shadow-soft transition-shadow duration-300 hover:shadow-card sm:absolute sm:top-[10%] sm:left-[14.29%] sm:w-[71.43%] sm:p-8"
          >
            <div key={active} className="flex flex-1 animate-fade-up flex-col gap-5">
              {active === 0 && <PaneKonselor />}
              {active === 1 && <PaneDraf />}
              {active === 2 && <PaneStatus />}
              {active === 3 && <PaneChat />}
            </div>
            <div className="mt-5 flex justify-center gap-1.5" aria-hidden>
              {LANGKAH.map((_, i) => (
                <span key={i} className={cn("h-1.5 rounded-full transition-all duration-300", i === active ? "w-6 bg-primary" : "w-1.5 bg-soft-purple")} />
              ))}
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

function PaneHeader({ title, sub }: { title: string; sub: string }) {
  return (
    <div className="flex flex-col gap-1">
      <p className="text-h3 font-semibold text-ink">{title}</p>
      <p className="text-small text-ink-soft">{sub}</p>
    </div>
  );
}

function PaneKonselor() {
  const list = [
    { i: "DA", n: "Dewi A.", u: "ULKT FILKOM", slot: "2 slot tersisa", on: true },
    { i: "SW", n: "Sari W.", u: "ULTKSP", slot: "2 slot tersisa", on: false },
    { i: "YP", n: "Yoga P.", u: "ULTKSP", slot: "Kuota penuh", on: false, full: true },
  ];
  return (
    <>
      <PaneHeader title="Pilih konselor" sub="Fakultas Ilmu Komputer · contoh simulasi" />
      <div className="flex flex-col gap-3">
        {list.map((c, i) => (
          <div
            key={c.n}
            style={{ "--i": i } as React.CSSProperties}
            className={cn(
              "stagger flex animate-slide-in-right items-center gap-3 rounded-xl border p-3",
              c.on ? "border-primary bg-purple-tint" : "border-line",
              c.full && "bg-[#f6f6f9] dark:bg-white/5 opacity-70",
            )}
          >
            <span className="flex size-10 items-center justify-center rounded-full bg-soft-purple font-semibold text-on-soft">{c.i}</span>
            <span className="flex-1">
              <span className="block font-semibold text-ink">{c.n}</span>
              <span className="text-small text-ink-soft">{c.u}</span>
            </span>
            <Badge variant={c.full ? "menunggu" : "selesai"}>{c.slot}</Badge>
            {c.on && (
              <span className="flex size-6 animate-pop items-center justify-center rounded-full bg-primary text-white [animation-delay:400ms]">
                <Check className="size-3.5" strokeWidth={3} />
              </span>
            )}
          </div>
        ))}
      </div>
    </>
  );
}

function PaneDraf() {
  return (
    <>
      <PaneHeader title="Kejadian" sub="Langkah 2 dari 5 · jawab sebisamu" />
      <div className="flex gap-1.5">
        {[0, 1, 2, 3, 4].map((i) => (
          <span key={i} className={cn("h-1.5 flex-1 rounded-full", i < 2 ? "origin-left animate-grow-x bg-primary" : "bg-purple-tint")} />
        ))}
      </div>
      <div className="flex flex-col gap-3">
        {["Di mana kejadiannya?", "Kegiatan apa yang sedang berlangsung?"].map((q, i) => (
          <div key={q} className="stagger flex animate-fade-up flex-col gap-1.5" style={{ "--i": i + 1 } as React.CSSProperties}>
            <span className="text-small font-semibold text-ink">{q}</span>
            <span className="h-10 rounded-lg border border-line bg-page px-3 py-2">
              <span className="block h-full w-2/3 rounded bg-shimmer" />
            </span>
          </div>
        ))}
      </div>
      <p className="mt-auto flex animate-fade-in items-center gap-2 rounded-xl bg-success-bg px-3 py-2 text-small text-success [animation-delay:600ms]">
        <IconCentang className="w-3 shrink-0" /> Draf tersimpan otomatis
      </p>
    </>
  );
}

function PaneStatus() {
  const tahap = [
    { t: "Diterima", state: "done", desc: "Konselor pilihanmu menerima laporan." },
    { t: "Divalidasi", state: "current", desc: "Unit resmi kampus sedang memvalidasi." },
    { t: "Ditindaklanjuti", state: "todo", desc: "Menunggu tahap sebelumnya." },
    { t: "Selesai", state: "todo" },
  ] as const;
  return (
    <>
      <PaneHeader title="Status Laporan" sub="Tiket SIM-0427 · contoh simulasi" />
      <ol className="flex flex-col">
        {tahap.map((s, i) => (
          <li key={s.t} className="stagger flex animate-fade-up gap-4" style={{ "--i": i } as React.CSSProperties}>
            <div className="flex w-8 flex-col items-center gap-1">
              {s.state === "done" ? (
                <span className="flex size-8 items-center justify-center rounded-full bg-success-bg text-success">
                  <IconCentang className="w-3.5" />
                </span>
              ) : s.state === "current" ? (
                <span className="flex size-8 animate-pulse-ring items-center justify-center rounded-full border-4 border-soft-purple bg-primary">
                  <span className="size-2 rounded-full bg-white" />
                </span>
              ) : (
                <span className="size-8 rounded-full border border-line-strong bg-surface" />
              )}
              {i < tahap.length - 1 && <span className={s.state === "done" ? "w-0.5 flex-1 origin-top animate-grow-y bg-success/40" : "w-0.5 flex-1 bg-line"} />}
            </div>
            <div className={i < tahap.length - 1 ? "flex flex-col gap-1 pt-1 pb-3" : "pt-1"}>
              <div className="flex flex-wrap items-center gap-2">
                <span className={s.state === "todo" ? "font-semibold text-ink-soft" : "font-semibold text-ink"}>{s.t}</span>
                {s.state === "done" && <Badge variant="selesai">Selesai</Badge>}
                {s.state === "current" && <Badge variant="ungu">Sedang diproses</Badge>}
              </div>
              {"desc" in s && <p className="text-small text-ink-soft">{s.desc}</p>}
            </div>
          </li>
        ))}
      </ol>
    </>
  );
}

function PaneChat() {
  return (
    <>
      <PaneHeader title="Dewi Anggraini" sub="ULKT FILKOM · konselor pilihanmu" />
      <p className="flex items-center gap-2 rounded-xl bg-ice-blue px-3 py-2 text-small text-info">
        <IconGembok className="size-4 shrink-0" /> Pesan terenkripsi
      </p>
      <div className="flex flex-col gap-3">
        <div className="max-w-[85%] animate-slide-in-left rounded-2xl border border-line bg-surface px-4 py-2.5 text-small text-ink">
          Halo, kamu bisa bercerita sesuai kenyamananmu, tidak perlu terburu-buru.
        </div>
        <div className="max-w-[85%] animate-slide-in-right self-end rounded-2xl bg-soft-purple px-4 py-2.5 text-small text-ink [animation-delay:500ms]">
          Terima kasih, Kak. Kapan ada jadwal konseling?
        </div>
        <div className="flex w-fit animate-fade-in items-center gap-1 rounded-2xl border border-line bg-surface px-4 py-3 [animation-delay:1100ms]">
          {[0, 1, 2].map((i) => (
            <span key={i} className="size-1.5 animate-typing rounded-full bg-on-soft" style={{ animationDelay: `${i * 150}ms` }} />
          ))}
        </div>
      </div>
    </>
  );
}
