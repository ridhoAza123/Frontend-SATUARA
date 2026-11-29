"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { IconBerkas, IconPerisaiGembok } from "@/components/icons/satuara-icons";
import { BackLink, ErrorBlock, LoadingBlock, STAGE_LABEL } from "@/components/shared/bits";
import { ChatPanel } from "@/components/shared/chat-panel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/components/ui/toaster";
import { useApi } from "@/hooks/use-api";
import { pesanError } from "@/lib/api/client";
import { CASE_STAGES, type CaseStage } from "@/lib/api/types";
import { cn, formatTanggal, formatTanggalJam } from "@/lib/utils";
import { counselorService } from "@/services";

export default function DetailTiketPage() {
  const { kode } = useParams<{ kode: string }>();
  const ticket = useApi(() => counselorService.ticket(kode), [kode]);
  const [stage, setStage] = useState<CaseStage | null>(null);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    if (ticket.data) setStage(ticket.data.stage);
  }, [ticket.data]);

  if (ticket.error) return <ErrorBlock message={ticket.error} onRetry={ticket.refetch} />;
  if (ticket.loading && !ticket.data) return <LoadingBlock />;
  const t = ticket.data;
  if (!t) return <ErrorBlock message="Tiket tidak ditemukan atau bukan untukmu." />;

  const changed = stage !== null && stage !== t.stage;

  const simpan = async () => {
    if (!stage || !changed) return;
    setSaving(true);
    setMsg(null);
    try {
      const updated = await counselorService.updateStage(t.code, stage);
      ticket.setData(updated);
      setMsg({ ok: true, text: `Tahap diperbarui menjadi ${STAGE_LABEL[stage]}. Pelapor bisa melihat perubahannya.` });
      toast({ title: `Tahap: ${STAGE_LABEL[stage]}`, description: `${t.code} diperbarui dan tercatat di riwayat.` });
    } catch (e) {
      setMsg({ ok: false, text: pesanError(e) });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-[1104px] flex-col gap-6">
      <BackLink href="/konselor">Kembali ke Tiket masuk</BackLink>

      <section className="flex flex-col gap-6 rounded-2xl border border-line bg-surface p-6 md:flex-row md:items-end md:justify-between">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-h1 font-bold text-ink">{t.code}</h1>
            {t.urgency === "mendesak" && <Badge variant="darurat">Mendesak</Badge>}
          </div>
          <p className="text-small text-ink-soft">
            Masuk {formatTanggal(t.createdAt)} · Batas waktu {formatTanggal(t.deadline)} · Identitas pelapor disembunyikan
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex w-full flex-col gap-1 sm:w-60">
            <Label htmlFor="tahap" className="text-small">
              Tahap
            </Label>
            <Select value={stage ?? undefined} onValueChange={(v) => setStage(v as CaseStage)}>
              <SelectTrigger id="tahap" className={cn(changed && "border-primary")}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CASE_STAGES.map((s) => (
                  <SelectItem key={s} value={s}>
                    {STAGE_LABEL[s]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button onClick={simpan} disabled={!changed || saving}>
            {saving && <Loader2 className="size-5 animate-spin" />}
            Simpan perubahan
          </Button>
        </div>
      </section>
      {msg && (
        <p role="status" className={cn("rounded-xl px-4 py-3 text-small", msg.ok ? "bg-success-bg text-success" : "bg-emergency-bg text-emergency")}>
          {msg.text}
        </p>
      )}

      <div className="grid gap-6 xl:grid-cols-[360px_336px_minmax(0,1fr)] xl:items-start">
        <section className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-6">
          <h2 className="text-h3 font-semibold text-ink">Isi laporan</h2>
          <Field label="Lokasi">{t.incident.location || "-"}</Field>
          <Field label="Kegiatan">{t.incident.activity || "-"}</Field>
          <Field label="Cerita singkat">
            <span className="whitespace-pre-wrap">{t.incident.story || "-"}</span>
          </Field>
          <div className="flex flex-col gap-2">
            <p className="text-small text-ink-soft">Bukti ({t.evidence.length})</p>
            {t.evidence.length === 0 && <p className="text-ink-soft">Belum ada bukti.</p>}
            {t.evidence.map((e) => (
              <div key={e.id} className="flex items-center gap-3 rounded-xl border border-line bg-page py-2 pr-3 pl-2">
                <IconBerkas className="size-6 text-on-soft" />
                <span className="min-w-0 flex-1 truncate text-ink">{e.fileName}</span>
                {e.url ? (
                  <a href={e.url} target="_blank" rel="noopener noreferrer" className="text-small font-semibold text-on-soft hover:underline">
                    Lihat
                  </a>
                ) : (
                  <span title="Pratinjau tersedia saat backend tersambung" className="cursor-not-allowed text-small font-semibold text-on-soft/50">
                    Lihat
                  </span>
                )}
              </div>
            ))}
          </div>
        </section>

        <div className="flex flex-col gap-6">
          <section className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-6">
            <h2 className="text-h3 font-semibold text-ink">
              Saksi · {t.witnessesSigned} dari {t.witnessesTotal}
            </h2>
            {t.witnesses.length === 0 && <p className="text-ink-soft">Tidak ada saksi.</p>}
            {t.witnesses.map((w) => (
              <div key={w.slot} className="flex items-center justify-between gap-3">
                <span className="truncate text-ink">{w.maskedEmail}</span>
                {w.signed ? <Badge variant="selesai">Sudah</Badge> : <Badge variant="menunggu">Menunggu</Badge>}
              </div>
            ))}
          </section>

          <section className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-6">
            <h2 className="text-h3 font-semibold text-ink">Riwayat perubahan tahap</h2>
            <ol className="flex flex-col gap-4">
              {t.activity.map((a, i) => (
                <li key={a.id} className={cn("flex flex-col gap-0.5 border-l-2 pl-4", i === 0 && a.isStageChange ? "border-primary" : "border-line")}>
                  <span className={cn("text-ink", i === 0 && a.isStageChange && "font-semibold")}>{a.label}</span>
                  <span className="text-small text-ink-soft">
                    {formatTanggalJam(a.at)}
                    {a.by ? ` · oleh ${a.by}` : ""}
                  </span>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <ChatPanel
          conversationId={t.conversationId}
          viewer="konselor"
          compact
          className="xl:h-[856px]"
          privacyText="Pesan terenkripsi. Hanya kamu dan pelapor ini yang bisa membaca."
          header={
            <div className="flex items-center gap-3">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-ice-blue text-on-soft">
                <IconPerisaiGembok className="size-6" />
              </span>
              <div>
                <p className="font-semibold text-ink">Pelapor · {t.code}</p>
                <p className="text-small text-ink-soft">Identitas disembunyikan</p>
              </div>
            </div>
          }
        />
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <p className="text-small text-ink-soft">{label}</p>
      <p className="break-words text-ink">{children}</p>
    </div>
  );
}
