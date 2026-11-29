"use client";

import { useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { IconBerkas, IconUnggah } from "@/components/icons/satuara-icons";
import { useReportDraft } from "@/components/report/report-draft-context";
import { ReportStepLayout } from "@/components/report/report-step-layout";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toaster";
import { pesanError } from "@/lib/api/client";
import type { EvidenceFile } from "@/lib/api/types";
import { cn, formatUkuran } from "@/lib/utils";
import { reportService } from "@/services";
import { ACCEPTED_EVIDENCE, MAX_EVIDENCE } from "@/services/report.service";

/** F8 langkah 3 - hingga 3 bukti (JPG, PNG, PDF). */
export default function BuktiPage() {
  const { draft, setDraft } = useReportDraft();
  const evidence = draft?.evidence ?? [];

  const onUploaded = (ev: EvidenceFile) =>
    setDraft(draft ? { ...draft, evidence: [...draft.evidence.filter((e) => e.slot !== ev.slot), ev], updatedAt: ev.uploadedAt } : draft);
  const onRemoved = (id: string) => setDraft(draft ? { ...draft, evidence: draft.evidence.filter((e) => e.id !== id) } : draft);

  return (
    <ReportStepLayout
      step="bukti"
      title="Bukti"
      description="Bukti membantu unit resmi dalam proses validasi. Belum ada atau belum lengkap? Tidak apa-apa, simpan draf dan konselormu bisa membantu."
    >
      <p className="font-semibold text-ink">Unggah bukti</p>
      {Array.from({ length: MAX_EVIDENCE }, (_, i) => i + 1).map((slot) => {
        const ev = evidence.find((e) => e.slot === slot);
        return ev ? <FilledSlot key={slot} ev={ev} onRemoved={onRemoved} /> : <EmptySlot key={slot} slot={slot} onUploaded={onUploaded} />;
      })}
      <p className="text-ink-soft">Format: JPG, PNG, PDF. Maksimal 10 MB per file.</p>
    </ReportStepLayout>
  );
}

function FilledSlot({ ev, onRemoved }: { ev: EvidenceFile; onRemoved: (id: string) => void }) {
  const { toast } = useToast();
  const [busy, setBusy] = useState(false);
  return (
    <div className="flex items-center gap-4 rounded-xl border border-input bg-surface p-4">
      <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-purple-tint text-on-soft">
        <IconBerkas className="size-6" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold text-ink">{ev.fileName}</p>
        <p className="text-small text-ink-soft">
          Bukti {ev.slot} · terunggah · {formatUkuran(ev.size)}
        </p>
      </div>
      <Button
        variant="ghost"
        className="px-4"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          try {
            await reportService.deleteEvidence(ev.id);
            onRemoved(ev.id);
            toast({ kind: "info", title: `Bukti ${ev.slot} dihapus` });
          } finally {
            setBusy(false);
          }
        }}
      >
        {busy && <Loader2 className="size-4 animate-spin" />}
        Hapus
      </Button>
    </div>
  );
}

function EmptySlot({ slot, onUploaded }: { slot: number; onUploaded: (ev: EvidenceFile) => void }) {
  const { toast } = useToast();
  const input = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const upload = async (file?: File | null) => {
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      onUploaded(await reportService.uploadEvidence(slot, file));
      toast({ title: `Bukti ${slot} terunggah`, description: file.name });
    } catch (e) {
      setError(pesanError(e));
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  };

  return (
    <div>
      <button
        type="button"
        onClick={() => input.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          void upload(e.dataTransfer.files?.[0]);
        }}
        disabled={busy}
        className={cn(
          "flex w-full cursor-pointer flex-col items-center gap-2 rounded-xl border border-dashed border-primary bg-page p-8 text-center transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/30",
          drag && "bg-purple-tint",
        )}
      >
        <span className="flex size-12 items-center justify-center rounded-full bg-purple-tint text-on-soft">
          {busy ? <Loader2 className="size-6 animate-spin" /> : <IconUnggah className="size-6" />}
        </span>
        <span className="font-semibold text-on-soft">{busy ? "Mengunggah…" : "Pilih file atau tarik ke sini"}</span>
        <span className="text-small text-ink-soft">Bukti {slot} · belum diunggah</span>
      </button>
      <input ref={input} type="file" accept={ACCEPTED_EVIDENCE.join(",")} className="sr-only" tabIndex={-1} aria-label={`Unggah bukti ${slot}`} onChange={(e) => void upload(e.target.files?.[0])} />
      {error && (
        <p role="alert" className="mt-2 text-small text-emergency">
          {error}
        </p>
      )}
    </div>
  );
}
