"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Check, Loader2, Search } from "lucide-react";
import { useReportDraft } from "@/components/report/report-draft-context";
import { ErrorBlock, InitialAvatar, LoadingBlock } from "@/components/shared/bits";
import { PrivacyNote } from "@/components/shared/privacy-note";
import { ReportStepperHorizontal } from "@/components/shared/report-stepper";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useApi } from "@/hooks/use-api";
import type { Counselor } from "@/lib/api/types";
import { cn } from "@/lib/utils";
import { facultyService } from "@/services";

/** F6 Pemilihan fakultas + F7 Pemilihan konselor */
export default function PilihKonselorPage() {
  const router = useRouter();
  const { draft, loading: draftLoading, saveNow } = useReportDraft();
  const faculties = useApi(() => facultyService.list());
  const [facultyId, setFacultyId] = useState<string | null>(null);
  const [counselorId, setCounselorId] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [counselors, setCounselors] = useState<Counselor[] | null>(null);
  const [busy, setBusy] = useState(false);

  // Isi pilihan awal dari draf (atau fakultas pertama).
  useEffect(() => {
    if (draftLoading || !faculties.data || facultyId) return;
    setFacultyId(draft?.facultyId ?? faculties.data[0]?.id ?? null);
    setCounselorId(draft?.counselorId ?? null);
  }, [draftLoading, faculties.data, draft, facultyId]);

  useEffect(() => {
    if (!facultyId) return;
    setCounselors(null);
    facultyService.counselors(facultyId).then(setCounselors);
  }, [facultyId]);

  const filtered = useMemo(
    () => (faculties.data ?? []).filter((f) => f.name.toLowerCase().includes(q.trim().toLowerCase())),
    [faculties.data, q],
  );

  const selected = counselors?.find((c) => c.id === counselorId);

  const lanjut = async () => {
    if (!selected) return;
    setBusy(true);
    const saved = await saveNow({ facultyId, counselorId: selected.id, lastStep: "kejadian" });
    setBusy(false);
    if (saved) router.push("/lapor/kejadian");
  };

  return (
    <div className="container-page flex flex-col gap-8 pt-8">
      <ReportStepperHorizontal current="konselor" />

      <div className="grid gap-6 lg:grid-cols-[384px_minmax(0,1fr)] lg:items-start">
        <section className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-6">
          <h2 className="text-h3 font-semibold text-ink">Fakultas</h2>
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-ink-soft" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari fakultas" className="pl-11" aria-label="Cari fakultas" />
          </div>
          {faculties.error ? (
            <ErrorBlock message={faculties.error} onRetry={faculties.refetch} />
          ) : faculties.loading ? (
            <LoadingBlock className="py-8" />
          ) : (
            <ul role="listbox" aria-label="Daftar fakultas" className="flex max-h-[572px] flex-col gap-1 overflow-y-auto">
              {filtered.map((f) => {
                const active = f.id === facultyId;
                return (
                  <li key={f.id}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={active}
                      onClick={() => {
                        setFacultyId(f.id);
                        setCounselorId(null);
                      }}
                      className={cn(
                        "flex w-full cursor-pointer flex-col rounded-xl border px-4 py-3 text-left transition-colors",
                        active ? "border-primary bg-purple-tint" : "border-transparent hover:bg-page",
                      )}
                    >
                      <span className={cn(active ? "font-semibold text-on-soft" : "text-ink")}>{f.name}</span>
                      <span className="text-small text-ink-soft">{f.availableCounselors} konselor tersedia</span>
                    </button>
                  </li>
                );
              })}
              {!filtered.length && <li className="px-4 py-3 text-ink-soft">Fakultas tidak ditemukan.</li>}
            </ul>
          )}
        </section>

        <section className="flex flex-col gap-6">
          <div className="flex flex-col gap-3">
            <h1 className="text-h2 font-semibold text-ink">Pilih konselor</h1>
            <p className="text-small text-ink-soft">Pilih satu orang yang membuatmu paling nyaman. Semua konselor terlatih dan menjaga kerahasiaan.</p>
            <PrivacyNote />
          </div>

          {!counselors ? (
            <LoadingBlock className="py-8" />
          ) : (
            <div role="radiogroup" aria-label="Daftar konselor" className="grid gap-6 sm:grid-cols-2">
              {counselors.map((c) => {
                const full = c.slotsLeftToday <= 0;
                const active = c.id === counselorId;
                return (
                  <button
                    key={c.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    disabled={full}
                    onClick={() => setCounselorId(c.id)}
                    className={cn(
                      "flex cursor-pointer flex-col items-start gap-3 rounded-2xl border p-6 text-left transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/30",
                      active ? "border-primary bg-surface" : "border-line bg-surface hover:border-soft-purple",
                      full && "cursor-not-allowed bg-[#f6f6f9] dark:bg-white/5 hover:border-line",
                    )}
                  >
                    <div className="flex w-full items-start justify-between">
                      <InitialAvatar name={c.name} />
                      {active && (
                        <span className="flex size-7 items-center justify-center rounded-full bg-primary text-white">
                          <Check className="size-4" strokeWidth={3} />
                        </span>
                      )}
                    </div>
                    <span className={cn("text-h3 font-semibold", full ? "text-ink-soft" : "text-ink")}>{c.name}</span>
                    <span className="text-ink-soft">{c.unit}</span>
                    {full ? (
                      <Badge variant="menunggu">Kuota hari ini penuh</Badge>
                    ) : (
                      <Badge variant="selesai">{c.slotsLeftToday} slot tersisa hari ini</Badge>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          <div>
            <Button onClick={lanjut} disabled={!selected || busy}>
              {busy && <Loader2 className="size-5 animate-spin" />}
              Lanjut dengan konselor ini
            </Button>
          </div>
        </section>
      </div>
    </div>
  );
}
