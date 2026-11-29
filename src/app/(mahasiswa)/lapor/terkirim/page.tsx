"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { CopyButton } from "@/components/shared/copy-button";
import { LoadingBlock, NumberCircle } from "@/components/shared/bits";
import { Button } from "@/components/ui/button";
import { useApi } from "@/hooks/use-api";
import { caseService } from "@/services";

function Terkirim() {
  const kode = useSearchParams().get("kode") ?? "";
  const kasus = useApi(() => (kode ? caseService.detail(kode) : Promise.resolve(null)), [kode]);
  const nama = kasus.data?.counselor.name ?? "Konselor pilihanmu";
  const langkah = [
    `${nama} menerima laporanmu dan bisa mulai mengobrol denganmu lewat chat.`,
    "Unit resmi kampus memvalidasi laporan. Perubahan tahap tampil di halaman status.",
    "Link tanda tangan dikirim ke saksi yang kamu isi, tanpa namamu dan tanpa isi laporan.",
  ];

  return (
    <div className="mx-auto flex w-full max-w-[640px] animate-scale-in flex-col items-center gap-6 rounded-2xl border border-line bg-surface p-6 text-center shadow-card md:p-12">
      <div className="relative">
        {/* Kilau perayaan yang lembut */}
        <span aria-hidden className="absolute inset-0 -z-0 animate-ping rounded-full bg-soft-purple/50 [animation-iteration-count:2]" />
        {[
          "top-0 -left-6 bg-lavender",
          "-top-3 right-0 bg-blue-deco",
          "bottom-2 -right-7 bg-primary/60",
          "bottom-0 -left-3 bg-soft-purple",
        ].map((pos, i) => (
          <span
            key={pos}
            aria-hidden
            className={`stagger absolute size-3 animate-pop rounded-full ${pos}`}
            style={{ "--i": i, "--base-delay": "450ms" } as React.CSSProperties}
          />
        ))}
        <Image src="/illustrations/sukses.svg" alt="" width={128} height={120} unoptimized className="relative animate-pop [animation-delay:150ms]" />
      </div>
      <h1 className="stagger animate-fade-up text-[28px] leading-9 font-bold text-ink md:text-h1" style={{ "--i": 2 } as React.CSSProperties}>
        Laporanmu sudah terkirim
      </h1>
      <div className="stagger flex animate-fade-up items-center gap-2 rounded-full bg-purple-tint px-4 py-2" style={{ "--i": 3 } as React.CSSProperties}>
        <span className="text-small text-ink-soft">Kode laporan</span>
        <span className="font-semibold text-on-soft">{kode || "-"}</span>
        {kode && <CopyButton value={kode} label="Salin kode laporan" className="-mr-2" />}
      </div>
      <div className="stagger flex w-full animate-fade-up flex-col gap-4 rounded-xl border border-line bg-page p-6 text-left" style={{ "--i": 4 } as React.CSSProperties}>
        <h2 className="text-h3 font-semibold text-ink">Langkah selanjutnya</h2>
        {kasus.loading ? (
          <LoadingBlock className="py-4" />
        ) : (
          <ol className="flex flex-col gap-4">
            {langkah.map((l, i) => (
              <li key={i} className="stagger flex animate-slide-in-left gap-3 text-ink" style={{ "--i": i, "--base-delay": "500ms" } as React.CSSProperties}>
                <NumberCircle n={i + 1} size={28} className="mt-0.5" />
                <span>{l}</span>
              </li>
            ))}
          </ol>
        )}
      </div>
      <div className="stagger flex animate-fade-up flex-col gap-4 sm:flex-row" style={{ "--i": 6 } as React.CSSProperties}>
        <Button asChild>
          <Link href={kode ? `/kasus/${kode}` : "/kasus"}>Lihat status</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href={kasus.data ? `/chat?c=${kasus.data.conversationId}` : "/chat"}>Buka chat</Link>
        </Button>
      </div>
      <p className="text-ink-soft">Kamu bisa menutup halaman ini. Laporanmu tetap tersimpan dan terenkripsi.</p>
    </div>
  );
}

export default function LaporanTerkirimPage() {
  return (
    <div className="container-page pt-12">
      <Suspense fallback={<LoadingBlock />}>
        <Terkirim />
      </Suspense>
    </div>
  );
}
