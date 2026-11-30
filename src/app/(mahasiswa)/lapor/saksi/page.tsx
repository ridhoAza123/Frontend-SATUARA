"use client";

import { IconGembok } from "@/components/icons/satuara-icons";
import { useReportDraft } from "@/components/report/report-draft-context";
import { ReportStepLayout } from "@/components/report/report-step-layout";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { WitnessInput } from "@/lib/api/types";
import { allowedDomainHint, isAllowedEmail } from "@/lib/email-domain";
import { MAX_WITNESSES } from "@/services/report.service";

/** F8 langkah 4 + F9 - hingga 3 saksi; saksi hanya menerima link tanda tangan. */
export default function SaksiPage() {
  const { draft, patch } = useReportDraft();
  const list: WitnessInput[] = Array.from({ length: MAX_WITNESSES }, (_, i) => draft?.witnesses[i] ?? { name: "", email: "" });

  const setW = (i: number, u: Partial<WitnessInput>) => {
    const next = list.map((w, j) => (j === i ? { ...w, ...u } : w));
    patch({ witnesses: next });
  };

  const validate = () => {
    for (const [i, w] of list.entries()) {
      const name = w.name.trim();
      const email = w.email.trim();
      if (!name && !email) continue;
      if (!name || !email) return `Lengkapi nama dan email Saksi ${i + 1}, atau kosongkan keduanya.`;
      // Sama dengan backend: saksi wajib akun Google UB (domain persis, tanpa subdomain lain).
      if (!isAllowedEmail(email)) return `Email Saksi ${i + 1} harus akun UB (${allowedDomainHint}).`;
    }
    return null;
  };

  return (
    <ReportStepLayout
      step="saksi"
      title="Saksi"
      description={`Isi hingga tiga saksi dengan email UB (${allowedDomainHint}). Saksi hanya menerima link tanda tangan, bukan isi laporanmu.`}
      validate={validate}
    >
      {list.map((w, i) => (
        <fieldset key={i} className="flex flex-col gap-3 rounded-xl border border-line bg-page p-4">
          <legend className="sr-only">Saksi {i + 1}</legend>
          <p className="font-semibold text-ink" aria-hidden>
            Saksi {i + 1}
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <Label htmlFor={`saksi-${i}-nama`}>Nama</Label>
              <Input id={`saksi-${i}-nama`} value={w.name} onChange={(e) => setW(i, { name: e.target.value })} placeholder="Nama saksi" autoComplete="off" />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor={`saksi-${i}-email`}>Email</Label>
              <Input
                id={`saksi-${i}-email`}
                type="email"
                inputMode="email"
                value={w.email}
                onChange={(e) => setW(i, { email: e.target.value })}
                placeholder="nama@student.ub.ac.id"
                autoComplete="off"
              />
            </div>
          </div>
        </fieldset>
      ))}

      <div className="flex flex-col gap-4 rounded-xl bg-purple-tint p-6">
        <p className="text-h3 font-semibold text-ink">Yang diterima saksi</p>
        <div className="flex flex-col gap-2 rounded-xl border border-line bg-surface p-4">
          <p className="text-small text-ink-soft">Dari: SATUARA · Subjek: Permintaan tanda tangan saksi</p>
          <p className="text-ink">
            Kamu diminta memberi tanda tangan persetujuan sebagai saksi melalui SATUARA. Link ini hanya bisa dipakai sekali dan berlaku dalam waktu
            terbatas.
          </p>
        </div>
        <p className="flex items-center gap-2 font-semibold text-on-soft">
          <IconGembok className="size-5 shrink-0" /> Email tidak memuat namamu atau isi laporan.
        </p>
      </div>

      <label className="flex cursor-pointer items-start gap-3 text-ink">
        <Checkbox checked={draft?.witnessConsent ?? false} onCheckedChange={(v) => patch({ witnessConsent: v === true })} className="mt-0.5" />
        <span>Aku setuju link dikirim ke saksi setelah laporan terkirim.</span>
      </label>
    </ReportStepLayout>
  );
}
