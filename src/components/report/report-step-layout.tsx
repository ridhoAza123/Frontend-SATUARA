"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { IconCentang } from "@/components/icons/satuara-icons";
import { CounselorChip, LoadingBlock } from "@/components/shared/bits";
import { PrivacyNote } from "@/components/shared/privacy-note";
import { REPORT_STEPS, ReportStepperCompact, ReportStepperVertical, stepIndex } from "@/components/shared/report-stepper";
import { Button } from "@/components/ui/button";
import type { DraftUpdate, ReportStep } from "@/lib/api/types";
import { formatTanggalJam } from "@/lib/utils";
import { useToast } from "@/components/ui/toaster";
import { useReportDraft } from "./report-draft-context";

interface Props {
  step: ReportStep;
  title: string;
  description: React.ReactNode;
  children: React.ReactNode;
  /** Validasi sebelum lanjut. Kembalikan pesan error atau null. */
  validate?: () => string | null;
  /** Data tambahan yang disimpan saat menekan Lanjut. */
  onBeforeNext?: () => DraftUpdate | void;
  /** Ganti tombol utama (dipakai di langkah Tinjau). */
  primaryAction?: React.ReactNode;
}

export function ReportStepLayout({ step, title, description, children, validate, onBeforeNext, primaryAction }: Props) {
  const router = useRouter();
  const { draft, counselor, loading, saving, error, saveNow } = useReportDraft();
  const [msg, setMsg] = useState<string | null>(null);
  const { toast } = useToast();
  const [busy, setBusy] = useState(false);
  const idx = stepIndex(step);
  const next = REPORT_STEPS[idx + 1];

  if (loading) return <LoadingBlock />;

  if (!draft?.counselorId && step !== "konselor") {
    return (
      <div className="container-page py-16">
        <div className="mx-auto flex max-w-[560px] flex-col items-start gap-4 rounded-2xl border border-line bg-surface p-8">
          <h1 className="text-h2 font-semibold text-ink">Pilih konselor dulu</h1>
          <p className="text-ink-soft">Laporanmu akan dikirim ke konselor yang kamu pilih. Pilih konselor sebelum mengisi langkah berikutnya.</p>
          <Button asChild>
            <Link href="/lapor/konselor">Pilih konselor</Link>
          </Button>
        </div>
      </div>
    );
  }

  const saveDraft = async () => {
    setMsg(null);
    const saved = await saveNow(onBeforeNext?.() ?? undefined);
    if (saved) toast({ title: "Draf tersimpan", description: "Kamu bisa melanjutkan kapan saja dari Beranda." });
    else toast({ kind: "error", title: "Draf belum tersimpan", description: "Periksa koneksimu lalu coba lagi." });
  };

  const goNext = async () => {
    const err = validate?.() ?? null;
    if (err) {
      setMsg(err);
      return;
    }
    setMsg(null);
    setBusy(true);
    const extra = onBeforeNext?.() ?? {};
    const saved = await saveNow({ ...extra, lastStep: next?.key ?? step });
    setBusy(false);
    if (saved && next) router.push(next.href);
  };

  return (
    <div className="container-page grid gap-6 pt-8 lg:grid-cols-[228px_minmax(0,1fr)_284px] lg:items-start">
      <div className="lg:hidden">
        <ReportStepperCompact current={step} />
      </div>
      <div className="hidden lg:sticky lg:top-[96px] lg:block">
        <ReportStepperVertical current={step} />
      </div>

      <section className="flex flex-col gap-8 rounded-2xl border border-line bg-surface p-6 md:p-8">
        <header className="flex flex-col gap-2">
          <h1 className="text-h2 font-semibold text-ink">{title}</h1>
          <div className="text-ink-soft">{description}</div>
        </header>
        <div className="flex flex-col gap-6">{children}</div>
        <footer className="flex flex-col gap-3 border-t border-line pt-6">
          {(msg || error) && (
            <p role="alert" className="text-small text-emergency">
              {msg ?? error}
            </p>
          )}
          <div className="flex items-center justify-between gap-3">
            <Button type="button" variant="ghost" size="default" className="px-4" onClick={saveDraft} disabled={saving}>
              Simpan draf
            </Button>
            {primaryAction ?? (
              <Button type="button" onClick={goNext} disabled={busy}>
                {busy && <Loader2 className="size-5 animate-spin" />}
                Lanjut
              </Button>
            )}
          </div>
        </footer>
      </section>

      <aside className="flex flex-col gap-4 lg:sticky lg:top-[96px]">
        {counselor && (
          <div className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-6">
            <p className="text-small text-ink-soft">Konselor pilihanmu</p>
            <CounselorChip counselor={counselor} />
          </div>
        )}
        <PrivacyNote />
        <p className="flex items-start gap-2 px-1 text-small text-ink-soft" aria-live="polite">
          {saving ? (
            <>
              <Loader2 className="mt-0.5 size-4 animate-spin" /> Menyimpan draf…
            </>
          ) : (
            <>
              <IconCentang className="mt-1.5 w-3 shrink-0 text-success" />
              Draf tersimpan otomatis · {formatTanggalJam(draft?.updatedAt)}
            </>
          )}
        </p>
      </aside>
    </div>
  );
}
