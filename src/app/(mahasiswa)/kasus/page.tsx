"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { CounselorChip, ErrorBlock, LoadingBlock, PageTitle, StageBadge } from "@/components/shared/bits";
import { Button } from "@/components/ui/button";
import { useApi } from "@/hooks/use-api";
import { formatTanggal } from "@/lib/utils";
import { caseService } from "@/services";

export default function KasusListPage() {
  const router = useRouter();
  const cases = useApi(() => caseService.list());

  // Satu kasus aktif → langsung tampilkan detailnya (sesuai desain "Kasus Saya").
  useEffect(() => {
    if (cases.data?.length === 1) router.replace(`/kasus/${cases.data[0]!.code}`);
  }, [cases.data, router]);

  return (
    <div className="container-page flex flex-col gap-6 pt-8">
      <PageTitle title="Kasus Saya" />
      {cases.error ? (
        <ErrorBlock message={cases.error} onRetry={cases.refetch} />
      ) : cases.loading || cases.data?.length === 1 ? (
        <LoadingBlock />
      ) : !cases.data?.length ? (
        <div className="flex flex-col items-start gap-4 rounded-2xl border border-line bg-surface p-8">
          <p className="text-ink-soft">Belum ada laporan. Kamu bisa mulai kapan pun kamu siap, atau bercerita dulu tanpa melapor.</p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button asChild>
              <Link href="/lapor/persiapan">Buat laporan</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/chat">Cerita dulu</Link>
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {cases.data.map((c, i) => (
            <div
              key={c.code}
              style={{ "--i": i } as React.CSSProperties}
              className="hover-lift stagger flex animate-fade-up flex-col gap-4 rounded-2xl border border-line bg-surface p-6 md:flex-row md:items-center md:gap-8 md:px-8"
            >
              <div className="flex flex-1 flex-col gap-1">
                <div className="flex items-center gap-3">
                  <span className="text-h3 font-semibold text-ink">{c.code}</span>
                  <StageBadge stage={c.stage} />
                </div>
                <p className="text-small text-ink-soft">Diperbarui {formatTanggal(c.updatedAt)}</p>
              </div>
              <CounselorChip counselor={c.counselor} label="Konselor" inline />
              <Button asChild variant="outline" className="w-fit">
                <Link href={`/kasus/${c.code}`}>Lihat status</Link>
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
