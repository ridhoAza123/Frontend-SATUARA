"use client";

import { useReportDraft } from "@/components/report/report-draft-context";
import { ReportStepLayout } from "@/components/report/report-step-layout";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import type { IncidentInput, Urgency } from "@/lib/api/types";
import { cn } from "@/lib/utils";

/** F8 langkah 2 - pertanyaan faktual, tanpa "kenapa" (PRD H). */
export default function KejadianPage() {
  const { draft, patch } = useReportDraft();
  const inc: IncidentInput = draft?.incident ?? { location: "", activity: "", story: "", urgency: null };
  const set = (u: Partial<IncidentInput>) => patch({ incident: { ...inc, ...u } });

  return (
    <ReportStepLayout step="kejadian" title="Kejadian" description="Jawab sebisamu. Semua isian bisa diubah sebelum dikirim.">
      <div className="flex flex-col gap-2">
        <Label htmlFor="lokasi">Di mana kejadiannya?</Label>
        <Input id="lokasi" value={inc.location} onChange={(e) => set({ location: e.target.value })} placeholder="Contoh: Gedung F, lantai 3" maxLength={200} />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="kegiatan">Kegiatan apa yang sedang berlangsung saat itu?</Label>
        <p id="kegiatan-bantuan" className="text-ink-soft">
          Sebutkan juga apakah kegiatan resmi kampus atau bukan.
        </p>
        <Input
          id="kegiatan"
          aria-describedby="kegiatan-bantuan"
          value={inc.activity}
          onChange={(e) => set({ activity: e.target.value })}
          placeholder="Contoh: rapat kepanitiaan, kegiatan resmi kampus"
          maxLength={200}
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="cerita">Ceritakan singkat apa yang terjadi</Label>
        <p id="cerita-bantuan" className="text-ink-soft">
          Tulis sesuai yang kamu ingat. Kamu bisa berhenti dan simpan draf kapan saja.
        </p>
        <Textarea
          id="cerita"
          aria-describedby="cerita-bantuan"
          value={inc.story}
          onChange={(e) => set({ story: e.target.value })}
          placeholder="Tulis di sini"
          maxLength={5000}
        />
      </div>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 font-semibold text-ink">Apakah kamu butuh penanganan segera?</legend>
        <RadioGroup
          value={inc.urgency ?? ""}
          onValueChange={(v) => set({ urgency: v as Urgency })}
          className="grid gap-4 sm:grid-cols-2"
        >
          {(
            [
              { v: "mendesak", l: "Mendesak" },
              { v: "tidak_mendesak", l: "Tidak mendesak" },
            ] as const
          ).map((o) => {
            const active = inc.urgency === o.v;
            const urgent = o.v === "mendesak";
            return (
              <label
                key={o.v}
                htmlFor={`urg-${o.v}`}
                className={cn(
                  "flex h-14 cursor-pointer items-center gap-3 rounded-xl border px-4 transition-colors",
                  active && urgent && "border-emergency bg-emergency-bg text-emergency",
                  active && !urgent && "border-primary bg-purple-tint text-on-soft",
                  !active && "border-input bg-surface text-ink hover:bg-page",
                )}
              >
                <RadioGroupItem id={`urg-${o.v}`} value={o.v} className={cn(active && (urgent ? "border-emergency text-emergency" : "border-primary text-primary"))} />
                <span className={cn(active && "font-semibold")}>{o.l}</span>
              </label>
            );
          })}
        </RadioGroup>
        <p className="mt-2 text-ink-soft">
          Laporan mendesak tampil lebih awal di daftar konselor. Jika kamu dalam bahaya sekarang, hubungi kontak darurat di bagian atas halaman.
        </p>
      </fieldset>
    </ReportStepLayout>
  );
}
