"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { useReportDraft } from "@/components/report/report-draft-context";
import { ReportStepLayout } from "@/components/report/report-step-layout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { pesanError } from "@/lib/api/client";
import { MAX_EVIDENCE, MAX_WITNESSES } from "@/services/report.service";
import { reportService } from "@/services";

function Section({ title, href, children }: { title: string; href: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-2 rounded-xl border border-line bg-page px-6 py-4">
      <div className="flex items-center justify-between">
        <h2 className="text-h3 font-semibold text-ink">{title}</h2>
        <Button asChild variant="ghost" className="px-4">
          <Link href={href}>Ubah</Link>
        </Button>
      </div>
      <dl className="flex flex-col gap-2">{children}</dl>
    </section>
  );
}

function Row({ label, children, muted }: { label: string; children: React.ReactNode; muted?: boolean }) {
  return (
    <div className="grid gap-1 sm:grid-cols-[144px_minmax(0,1fr)] sm:gap-4">
      <dt className="text-ink-soft">{label}</dt>
      <dd className={muted ? "text-ink-soft" : "break-words text-ink"}>{children}</dd>
    </div>
  );
}

/** F8 langkah 5 - tinjau lalu kirim ke konselor terpilih. */
export default function TinjauPage() {
  const router = useRouter();
  const { draft, counselor, saveNow, setDraft } = useReportDraft();
  const [honest, setHonest] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const inc = draft?.incident;
  const witnesses = (draft?.witnesses ?? []).filter((w) => w.name.trim() || w.email.trim());

  const submit = async () => {
    if (!honest) {
      setError("Centang pernyataan di atas sebelum mengirim.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await saveNow({ lastStep: "tinjau" });
      const res = await reportService.submit({ honestyStatement: true });
      setDraft(null);
      router.push(`/lapor/terkirim?kode=${encodeURIComponent(res.caseCode)}`);
    } catch (e) {
      setError(pesanError(e));
      setBusy(false);
    }
  };

  return (
    <ReportStepLayout
      step="tinjau"
      title="Tinjau laporanmu"
      description="Periksa lagi sebelum dikirim. Kamu bisa mengubah bagian mana pun."
      primaryAction={
        <Button onClick={submit} disabled={busy} className="max-w-full whitespace-normal">
          {busy && <Loader2 className="size-5 animate-spin" />}
          Kirim ke {counselor?.name ?? "konselor"}
        </Button>
      }
    >
      <Section title="Konselor" href="/lapor/konselor">
        <p className="text-ink">{counselor ? `${counselor.name} · ${counselor.unit}` : "Belum dipilih"}</p>
      </Section>

      <Section title="Kejadian" href="/lapor/kejadian">
        <Row label="Lokasi" muted={!inc?.location}>
          {inc?.location || "Belum diisi"}
        </Row>
        <Row label="Kegiatan" muted={!inc?.activity}>
          {inc?.activity || "Belum diisi"}
        </Row>
        <Row label="Cerita singkat" muted={!inc?.story}>
          <span className="whitespace-pre-wrap">{inc?.story || "Belum diisi"}</span>
        </Row>
        <Row label="Urgensi">
          {inc?.urgency === "mendesak" ? (
            <Badge variant="darurat">Mendesak</Badge>
          ) : inc?.urgency === "tidak_mendesak" ? (
            "Tidak mendesak"
          ) : (
            <span className="text-ink-soft">Belum dipilih</span>
          )}
        </Row>
      </Section>

      <Section title="Bukti" href="/lapor/bukti">
        {Array.from({ length: MAX_EVIDENCE }, (_, i) => {
          const ev = draft?.evidence.find((e) => e.slot === i + 1);
          return (
            <Row key={i} label={`Bukti ${i + 1}`} muted={!ev}>
              {ev ? ev.fileName : "Belum diunggah. Bisa dilengkapi bersama konselor."}
            </Row>
          );
        })}
      </Section>

      <Section title="Saksi" href="/lapor/saksi">
        {Array.from({ length: MAX_WITNESSES }, (_, i) => {
          const w = witnesses[i];
          return (
            <Row key={i} label={`Saksi ${i + 1}`} muted={!w}>
              {w ? `${w.name} · ${w.email}` : "Belum diisi"}
            </Row>
          );
        })}
        {witnesses.length > 0 && (
          <Row label="Link saksi">
            {draft?.witnessConsent ? "Dikirim setelah laporan terkirim (kamu sudah setuju)" : "Belum dikirim. Kamu belum menyetujui pengiriman link."}
          </Row>
        )}
      </Section>

      <label className="flex cursor-pointer items-start gap-3 text-ink">
        <Checkbox checked={honest} onCheckedChange={(v) => setHonest(v === true)} className="mt-0.5" />
        <span>Aku menyatakan informasi ini sesuai yang aku ketahui.</span>
      </label>
      {error && (
        <p role="alert" className="text-small text-emergency">
          {error}
        </p>
      )}
    </ReportStepLayout>
  );
}
