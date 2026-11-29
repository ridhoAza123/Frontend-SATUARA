"use client";

import { useParams } from "next/navigation";
import { CounselorChip, ErrorBlock, InitialAvatar, LoadingBlock, PageTitle } from "@/components/shared/bits";
import { CaseTimeline } from "@/components/shared/case-timeline";
import { ChatPanel } from "@/components/shared/chat-panel";
import { Badge } from "@/components/ui/badge";
import { useApi } from "@/hooks/use-api";
import { formatTanggal } from "@/lib/utils";
import { caseService } from "@/services";

/** F11 Tracker kasus + F10 room chat */
export default function KasusDetailPage() {
  const { kode } = useParams<{ kode: string }>();
  const kasus = useApi(() => caseService.detail(kode), [kode]);

  return (
    <div className="container-page flex flex-col gap-6 pt-8">
      <PageTitle title="Kasus Saya" />
      {kasus.error ? (
        <ErrorBlock message={kasus.error} onRetry={kasus.refetch} />
      ) : kasus.loading ? (
        <LoadingBlock />
      ) : !kasus.data ? (
        <ErrorBlock message="Kasus tidak ditemukan atau bukan milikmu." />
      ) : (
        <div className="grid gap-6 lg:grid-cols-[486px_minmax(0,1fr)] lg:items-start">
          <div className="flex flex-col gap-6">
            <section className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-6">
              <p className="text-h2 font-semibold text-ink">{kasus.data.code}</p>
              <CounselorChip counselor={kasus.data.counselor} label="Konselor" inline />
              <p className="text-ink-soft">Pembaruan terakhir: {formatTanggal(kasus.data.updatedAt)}</p>
              <Badge variant="menunggu">Batas waktu penanganan: {formatTanggal(kasus.data.deadline)}</Badge>
            </section>

            <section className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-6">
              <h2 className="text-h3 font-semibold text-ink">Tahap laporan</h2>
              <CaseTimeline stage={kasus.data.stage} history={kasus.data.stageHistory} />
            </section>

            <section className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-6">
              <h2 className="text-h3 font-semibold text-ink">Saksi</h2>
              {kasus.data.witnesses.length === 0 ? (
                <p className="text-ink-soft">Tidak ada saksi yang dicantumkan.</p>
              ) : (
                kasus.data.witnesses.map((w) => (
                  <div key={w.slot} className="flex items-center justify-between gap-4">
                    <div>
                      <p className="font-semibold text-ink">Saksi {w.slot}</p>
                      <p className="text-small text-ink-soft">{w.maskedEmail}</p>
                    </div>
                    {w.signed ? <Badge variant="selesai">Sudah tanda tangan</Badge> : <Badge variant="menunggu">Menunggu</Badge>}
                  </div>
                ))
              )}
            </section>
          </div>

          <ChatPanel
            conversationId={kasus.data.conversationId}
            viewer="pelapor"
            className="lg:sticky lg:top-[96px] lg:h-[calc(100dvh-128px)] lg:max-h-[970px]"
            header={
              <div className="flex items-center gap-3">
                <InitialAvatar name={kasus.data.counselor.name} />
                <div>
                  <p className="font-semibold text-ink">{kasus.data.counselor.name}</p>
                  <p className="text-small text-ink-soft">{kasus.data.counselor.unit} · konselor pilihanmu</p>
                </div>
              </div>
            }
          />
        </div>
      )}
    </div>
  );
}
