"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ErrorBlock, LoadingBlock, PageTitle, StageBadge, UrgencyBadge } from "@/components/shared/bits";
import { useApi } from "@/hooks/use-api";
import { CASE_STAGES, type CaseStage } from "@/lib/api/types";
import { cn, formatTanggal } from "@/lib/utils";
import { counselorService } from "@/services";
import { STAGE_LABEL } from "@/components/shared/bits";
import { CountUp } from "@/components/motion/reveal";

/** Dasbor konselor - tiket diurutkan dari yang paling mendesak (PRD H, F12). */
export default function DasborKonselorPage() {
  const router = useRouter();
  const [filter, setFilter] = useState<CaseStage | "semua">("semua");
  const summary = useApi(() => counselorService.summary());
  const tickets = useApi(() => counselorService.tickets(filter === "semua" ? undefined : filter), [filter]);

  const cards = [
    { label: "Mendesak", value: summary.data?.urgent, border: "border-emergency", color: "text-emergency" },
    { label: "Menunggu validasi", value: summary.data?.awaitingValidation, border: "border-primary", color: "text-on-soft" },
    { label: "Mendekati batas waktu", value: summary.data?.nearDeadline, border: "border-pending", color: "text-pending" },
  ];

  return (
    <div className="mx-auto flex max-w-[1104px] flex-col gap-6">
      <PageTitle title="Tiket masuk" description={<span className="text-small">Diurutkan dari yang paling mendesak.</span>} className="gap-1" />

      <div className="grid gap-4 sm:grid-cols-3 sm:gap-6">
        {cards.map((c, i) => (
          <div
            key={c.label}
            style={{ "--i": i } as React.CSSProperties}
            className={cn("hover-lift stagger flex animate-fade-up flex-col gap-1 rounded-2xl border bg-surface px-6 py-5", c.border)}
          >
            <span className="text-ink-soft">{c.label}</span>
            <span className={cn("text-h1 font-bold", c.color)}>
              {summary.loading ? <span className="inline-block h-11 w-12 bg-shimmer rounded-lg align-middle" /> : <CountUp to={c.value ?? 0} duration={900} />}
            </span>
          </div>
        ))}
      </div>

      <div role="tablist" aria-label="Filter tahap" className="flex flex-wrap gap-2">
        {(["semua", ...CASE_STAGES] as const).map((s) => {
          const on = filter === s;
          return (
            <button
              key={s}
              type="button"
              role="tab"
              aria-selected={on}
              onClick={() => setFilter(s)}
              className={cn(
                "h-9 cursor-pointer rounded-full px-4 text-small font-semibold transition-all duration-300 active:scale-95",
                on ? "bg-primary text-white shadow-[0_4px_12px_rgb(109_91_208/0.3)]" : "border border-line bg-surface text-ink hover:-translate-y-0.5 hover:bg-purple-tint",
              )}
            >
              {s === "semua" ? "Semua" : STAGE_LABEL[s]}
            </button>
          );
        })}
      </div>

      {tickets.error ? (
        <ErrorBlock message={tickets.error} onRetry={tickets.refetch} />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-line bg-surface">
          <table className="w-full min-w-[960px] border-collapse text-left">
            <thead>
              <tr className="border-b border-line bg-page text-small font-semibold text-ink-soft">
                <th className="py-3 pr-4 pl-6 font-semibold">Kode</th>
                <th className="px-4 py-3 font-semibold">Tahap</th>
                <th className="px-4 py-3 font-semibold">Urgensi</th>
                <th className="px-4 py-3 font-semibold">Pembaruan terakhir</th>
                <th className="px-4 py-3 font-semibold">Batas waktu</th>
                <th className="px-4 py-3 font-semibold">Saksi</th>
                <th className="py-3 pr-6 pl-4 font-semibold">Pesan</th>
              </tr>
            </thead>
            <tbody>
              {tickets.loading ? (
                <tr>
                  <td colSpan={7}>
                    <LoadingBlock />
                  </td>
                </tr>
              ) : !tickets.data?.length ? (
                <tr>
                  <td colSpan={7} className="px-6 py-10 text-center text-ink-soft">
                    Tidak ada tiket pada tahap ini.
                  </td>
                </tr>
              ) : (
                tickets.data.map((t, i) => (
                  <tr
                    key={`${filter}-${t.code}`}
                    onClick={() => router.push(`/konselor/tiket/${t.code}`)}
                    style={{ "--i": i } as React.CSSProperties}
                    className="stagger animate-fade-up cursor-pointer border-b border-line transition-colors duration-200 last:border-b-0 hover:bg-purple-tint/60"
                  >
                    <td className="relative py-4 pr-4 pl-6">
                      {t.urgency === "mendesak" && <span className="absolute inset-y-0 left-0 w-1 animate-pulse bg-emergency" aria-hidden />}
                      <a
                        href={`/konselor/tiket/${t.code}`}
                        onClick={(e) => {
                          e.preventDefault();
                          router.push(`/konselor/tiket/${t.code}`);
                        }}
                        className="font-semibold text-ink hover:underline"
                      >
                        {t.code}
                      </a>
                    </td>
                    <td className="px-4 py-4">
                      <StageBadge stage={t.stage} />
                    </td>
                    <td className="px-4 py-4">
                      <UrgencyBadge urgency={t.urgency} />
                    </td>
                    <td className="px-4 py-4 text-ink">{formatTanggal(t.updatedAt)}</td>
                    <td className={cn("px-4 py-4", t.nearDeadline ? "font-semibold text-pending" : "text-ink")}>{formatTanggal(t.deadline)}</td>
                    <td className="px-4 py-4 text-ink">
                      {t.witnessesSigned}/{t.witnessesTotal}
                    </td>
                    <td className="py-4 pr-6 pl-4">
                      {t.unreadMessages > 0 ? (
                        <span className="text-small font-semibold text-on-soft">{t.unreadMessages} baru</span>
                      ) : (
                        <span className="text-small font-semibold text-ink-soft">–</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
