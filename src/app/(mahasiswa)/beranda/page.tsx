"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { IconChat, IconPerisaiGembok } from "@/components/icons/satuara-icons";
import { CounselorChip, ErrorBlock, PageTitle, StageBadge } from "@/components/shared/bits";
import { REPORT_STEPS, stepIndex } from "@/components/shared/report-stepper";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { useApi } from "@/hooks/use-api";
import { formatTanggal } from "@/lib/utils";
import { caseService, chatService, reportService } from "@/services";

export default function BerandaPage() {
  const router = useRouter();
  const cases = useApi(() => caseService.list());
  const draft = useApi(() => reportService.getDraft());
  const [starting, setStarting] = useState(false);

  const startListening = async () => {
    setStarting(true);
    try {
      const conv = await chatService.startListening();
      router.push(`/chat?c=${conv.id}`);
    } finally {
      setStarting(false);
    }
  };

  const draftStep = draft.data ? stepIndex(draft.data.lastStep) + 1 : 0;

  return (
    <div className="container-page flex flex-col gap-12 pt-12">
      <PageTitle
        className="animate-fade-up"
        title={
          <>
            Halo, <span className="text-gradient-brand">kamu aman di sini.</span>
          </>
        }
        description="Pilih yang kamu butuhkan sekarang. Kamu bisa berubah pikiran kapan saja."
      />

      <div className="grid gap-6 md:grid-cols-2">
        <div
          className="hover-lift stagger group relative flex min-h-[296px] animate-fade-up flex-col justify-between gap-6 overflow-hidden rounded-2xl border border-transparent bg-ice-blue p-8"
          style={{ "--i": 1 } as React.CSSProperties}
        >
          <Image src="/illustrations/dekor-cahaya.svg" alt="" width={58} height={66} unoptimized className="absolute top-6 right-6 animate-float md:right-[30px]" />
          <div className="relative flex flex-col gap-4">
            <span className="hover-wiggle flex size-14 items-center justify-center rounded-full bg-surface text-on-soft transition-colors duration-300 group-hover:bg-primary group-hover:text-white">
              <IconChat className="size-6" />
            </span>
            <h2 className="text-h2 font-semibold text-ink">Aku ingin didengar dulu</h2>
            <p className="text-ink">Ngobrol dengan konselor unit tanpa membuat laporan.</p>
          </div>
          <Button variant="outline" className="relative w-fit" onClick={startListening} disabled={starting}>
            {starting && <Loader2 className="size-5 animate-spin" />} Mulai cerita
          </Button>
        </div>

        <div
          className="hover-lift stagger group relative flex min-h-[296px] animate-fade-up flex-col justify-between gap-6 overflow-hidden rounded-2xl border border-transparent bg-soft-purple p-8"
          style={{ "--i": 2 } as React.CSSProperties}
        >
          <Image
            src="/illustrations/dekor-perisai.svg"
            alt=""
            width={184}
            height={208}
            unoptimized
            className="absolute top-[120px] right-[-32px] hidden animate-float-slow transition-transform duration-500 group-hover:-rotate-6 sm:block lg:right-[-36px]"
          />
          <div className="relative flex flex-col gap-4">
            <span className="hover-wiggle flex size-14 items-center justify-center rounded-full bg-surface text-on-soft transition-colors duration-300 group-hover:bg-primary group-hover:text-white">
              <IconPerisaiGembok className="size-6" />
            </span>
            <h2 className="text-h2 font-semibold text-ink">Aku ingin melapor</h2>
            <p className="text-ink">Buat laporan ke konselor pilihanmu. Bisa disimpan sebagai draf.</p>
          </div>
          <Button asChild className="relative w-fit">
            <Link href="/lapor/persiapan">Buat laporan</Link>
          </Button>
        </div>
      </div>

      <section className="flex flex-col gap-4">
        <h2 className="text-h2 font-semibold text-ink">Kasus aktif</h2>
        {cases.error ? (
          <ErrorBlock message={cases.error} onRetry={cases.refetch} />
        ) : cases.loading ? (
          <Skeleton className="h-[102px]" />
        ) : !cases.data?.length ? (
          <p className="animate-fade-in rounded-2xl border border-dashed border-line bg-surface px-8 py-6 text-ink-soft">Belum ada laporan. Kamu bisa mulai kapan pun kamu siap.</p>
        ) : (
          cases.data.map((c, i) => (
            <div
              key={c.code}
              style={{ "--i": i } as React.CSSProperties}
              className="hover-lift stagger flex animate-fade-up flex-col gap-4 rounded-2xl border border-line bg-surface px-6 py-6 md:flex-row md:items-center md:gap-8 md:px-8"
            >
              <div className="flex flex-1 flex-col gap-1">
                <div className="flex items-center gap-3">
                  <span className="text-h3 font-semibold text-ink">{c.code}</span>
                  <StageBadge stage={c.stage} />
                </div>
                <p className="text-small text-ink-soft">Diperbarui {formatTanggal(c.updatedAt)}</p>
              </div>
              <div className="md:w-[260px]">
                <CounselorChip counselor={c.counselor} label="Konselor" inline />
              </div>
              <Button asChild variant="outline" className="w-fit">
                <Link href={`/kasus/${c.code}`}>Lihat status</Link>
              </Button>
            </div>
          ))
        )}
      </section>

      {draft.data && (
        <section className="flex flex-col gap-4">
          <h2 className="text-h2 font-semibold text-ink">Draf tersimpan</h2>
          <div className="hover-lift flex animate-fade-up flex-col gap-4 rounded-2xl border border-line bg-surface px-6 py-6 md:flex-row md:items-center md:gap-8 md:px-8">
            <div className="flex flex-1 flex-col gap-3">
              <p className="font-semibold text-ink">
                Laporan belum selesai · langkah {draftStep} dari {REPORT_STEPS.length}
              </p>
              <Progress value={(draftStep / REPORT_STEPS.length) * 100} className="max-w-[384px]" aria-label="Progres draf" />
            </div>
            <Button asChild className="w-fit">
              <Link href={REPORT_STEPS[draftStep - 1]?.href ?? "/lapor/konselor"}>Lanjutkan</Link>
            </Button>
          </div>
        </section>
      )}
    </div>
  );
}
