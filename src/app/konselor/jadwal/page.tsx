"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, Loader2, Lock, MapPin, Video } from "lucide-react";
import { CountUp } from "@/components/motion/reveal";
import { ErrorBlock, LoadingBlock, PageTitle, SectionLabel } from "@/components/shared/bits";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/components/ui/toaster";
import { useApi } from "@/hooks/use-api";
import { pesanError } from "@/lib/api/client";
import type { ScheduleSlot, SessionMode, SlotUpdate } from "@/lib/api/types";
import { activeWeekStart, addDays, jamLabel, labelHari, labelHariPanjang, labelRentang, toYmd } from "@/lib/date";
import { cn } from "@/lib/utils";
import { counselorService, scheduleService, settingsService } from "@/services";

const MODE_LABEL: Record<SessionMode, string> = { daring: "Daring", luring: "Luring" };

/** Jadwal sesi konseling: kalender mingguan + kuota harian (PRD F7, kuota ~5 sesi/hari). */
export default function JadwalPage() {
  const [weekStart, setWeekStart] = useState(() => activeWeekStart());
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const week = useApi(() => scheduleService.week(weekStart), [weekStart]);
  const settings = useApi(() => settingsService.get());
  const today = toYmd(new Date());

  const allSlots = useMemo(() => week.data?.days.flatMap((d) => d.slots) ?? [], [week.data]);
  const selected = allSlots.find((s) => s.id === selectedId) ?? null;
  const stats = {
    booked: allSlots.filter((s) => s.status === "terisi").length,
    free: allSlots.filter((s) => s.status === "tersedia").length,
    done: allSlots.filter((s) => s.status === "selesai").length,
  };

  const onSlotChanged = (slot: ScheduleSlot) => {
    week.setData((w) =>
      w ? { ...w, days: w.days.map((d) => ({ ...d, slots: d.slots.map((s) => (s.id === slot.id ? slot : s)) })) } : w,
    );
  };

  const isThisWeek = weekStart === activeWeekStart();

  return (
    <div className="mx-auto flex max-w-[1104px] flex-col gap-6">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div className="flex flex-col gap-3">
          <PageTitle title="Jadwal" description="Atur sesi konseling minggu ini. Kuota harian mengikuti Pengaturan." className="gap-1" />
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" aria-label="Minggu sebelumnya" onClick={() => setWeekStart((w) => addDays(w, -7))}>
            <ChevronLeft className="size-5" />
          </Button>
          <div className="card-brand flex h-12 min-w-[200px] items-center justify-center gap-2 rounded-xl px-4 font-semibold text-navy">
            <CalendarDays className="size-5 text-on-soft" />
            {labelRentang(weekStart, addDays(weekStart, 4))}
          </div>
          <Button variant="outline" size="icon" aria-label="Minggu berikutnya" onClick={() => setWeekStart((w) => addDays(w, 7))}>
            <ChevronRight className="size-5" />
          </Button>
          {!isThisWeek && (
            <Button variant="ghost" className="px-3" onClick={() => setWeekStart(activeWeekStart())}>
              Minggu ini
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3 sm:gap-6">
        {[
          { label: "Sesi terjadwal", value: stats.booked, cls: "bg-soft-purple/60 text-on-soft" },
          { label: "Slot tersedia", value: stats.free, cls: "bg-ice-blue text-info" },
          { label: "Sesi selesai", value: stats.done, cls: "bg-success-bg text-success" },
        ].map((c, i) => (
          <div key={c.label} style={{ "--i": i } as React.CSSProperties} className="card-brand hover-lift stagger flex animate-fade-up items-center gap-4 rounded-2xl px-6 py-5">
            <span className={cn("flex size-12 items-center justify-center rounded-full text-h3 font-bold", c.cls)}>
              {week.loading ? "…" : <CountUp to={c.value} duration={700} />}
            </span>
            <span className="text-ink-soft">{c.label} minggu ini</span>
          </div>
        ))}
      </div>

      {settings.data && !settings.data.accepting && (
        <p className="flex items-center gap-2 rounded-xl bg-pending-bg px-4 py-3 text-small text-pending">
          Kamu sedang menjeda penerimaan laporan baru. Pelapor baru tidak bisa memilihmu.{" "}
          <Link href="/konselor/pengaturan" className="font-semibold underline">
            Ubah di Pengaturan
          </Link>
        </p>
      )}

      {week.error ? (
        <ErrorBlock message={week.error} onRetry={week.refetch} />
      ) : (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
          <section className="card-brand overflow-x-auto rounded-2xl p-4 md:p-6">
            {week.loading && !week.data ? (
              <LoadingBlock />
            ) : !week.data?.days.length ? (
              <p className="py-10 text-center text-ink-soft">Tidak ada hari layanan di minggu ini. Atur hari layanan di Pengaturan.</p>
            ) : (
              <div className="grid min-w-[640px] gap-3" style={{ gridTemplateColumns: `repeat(${week.data.days.length}, minmax(0, 1fr))` }}>
                {week.data.days.map((day, di) => {
                  const used = day.slots.filter((s) => s.status === "terisi" || s.status === "selesai").length;
                  const isToday = day.date === today;
                  const past = day.date < today;
                  return (
                    <div key={day.date} style={{ "--i": di } as React.CSSProperties} className="stagger flex animate-fade-up flex-col gap-2">
                      <div className={cn("flex flex-col items-center gap-1 rounded-xl px-2 py-3 text-center", isToday ? "bg-ice-blue" : "bg-page")}>
                        <span className={cn("font-semibold", isToday ? "text-info" : "text-navy")}>{labelHari(day.date)}</span>
                        <span className="text-caption font-medium text-ink-soft">
                          {used}/{day.quota} sesi{isToday ? " · hari ini" : ""}
                        </span>
                        <span className="mt-1 h-1 w-full overflow-hidden rounded-full bg-surface">
                          <span className="block h-full origin-left animate-grow-x rounded-full bg-primary" style={{ width: `${Math.min(100, (used / day.quota) * 100)}%` }} />
                        </span>
                      </div>
                      {day.slots.map((s) => (
                        <SlotButton key={s.id} slot={s} past={past} selected={s.id === selectedId} onClick={() => setSelectedId(s.id === selectedId ? null : s.id)} />
                      ))}
                    </div>
                  );
                })}
              </div>
            )}
            <div className="mt-5 flex flex-wrap gap-4 border-t border-line pt-4 text-small text-ink-soft">
              <Legend cls="border border-dashed border-line-strong/50 bg-surface" label="Tersedia" />
              <Legend cls="bg-soft-purple" label="Terjadwal" />
              <Legend cls="bg-success-bg" label="Selesai" />
              <Legend cls="bg-[repeating-linear-gradient(135deg,#eef0f4_0_6px,#f7f8fa_6px_12px)]" label="Ditutup" />
            </div>
          </section>

          <aside className="lg:sticky lg:top-6">
            {selected ? (
              <SlotPanel key={selected.id} slot={selected} modes={settings.data?.modes ?? ["daring", "luring"]} location={settings.data?.offlineLocation} onChanged={onSlotChanged} onClose={() => setSelectedId(null)} />
            ) : (
              <Agenda slots={allSlots} today={today} onPick={setSelectedId} />
            )}
          </aside>
        </div>
      )}
    </div>
  );
}

function Legend({ cls, label }: { cls: string; label: string }) {
  return (
    <span className="flex items-center gap-2">
      <span className={cn("size-4 rounded", cls)} /> {label}
    </span>
  );
}

function SlotButton({ slot, selected, past, onClick }: { slot: ScheduleSlot; selected: boolean; past: boolean; onClick: () => void }) {
  const base = "group flex min-h-[68px] w-full cursor-pointer flex-col items-start gap-0.5 rounded-xl px-3 py-2 text-left transition-all duration-300 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/30";
  const ring = selected && "ring-2 ring-primary ring-offset-2";
  if (slot.status === "terisi")
    return (
      <button type="button" onClick={onClick} className={cn(base, "bg-soft-purple text-navy hover:-translate-y-0.5 hover:shadow-soft", ring)}>
        <span className="text-small font-semibold">{jamLabel(slot.time)}</span>
        <span className="font-semibold">{slot.caseCode}</span>
        <span className="flex items-center gap-1 text-caption text-on-soft">
          {slot.mode === "luring" ? <MapPin className="size-3.5" /> : <Video className="size-3.5" />}
          {slot.mode ? MODE_LABEL[slot.mode] : ""}
        </span>
      </button>
    );
  if (slot.status === "selesai")
    return (
      <button type="button" onClick={onClick} className={cn(base, "bg-success-bg text-success hover:shadow-soft", ring)}>
        <span className="text-small font-semibold">{jamLabel(slot.time)}</span>
        <span className="font-semibold">{slot.caseCode}</span>
        <span className="text-caption">Selesai</span>
      </button>
    );
  if (slot.status === "ditutup")
    return (
      <button
        type="button"
        onClick={onClick}
        className={cn(base, "bg-[repeating-linear-gradient(135deg,#eef0f4_0_6px,#f7f8fa_6px_12px)] text-ink-soft hover:shadow-soft", ring)}
      >
        <span className="text-small font-semibold">{jamLabel(slot.time)}</span>
        <span className="flex items-center gap-1 text-small">
          <Lock className="size-3.5" /> Ditutup
        </span>
      </button>
    );
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={past}
      className={cn(
        base,
        "border border-dashed border-line-strong/50 bg-surface text-ink-soft hover:border-primary hover:bg-purple-tint hover:text-on-soft disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-line-strong/50 disabled:hover:bg-surface",
        ring,
      )}
    >
      <span className="text-small font-semibold">{jamLabel(slot.time)}</span>
      <span className="text-small">{past ? "Lewat" : "Tersedia"}</span>
    </button>
  );
}

function Agenda({ slots, today, onPick }: { slots: ScheduleSlot[]; today: string; onPick: (id: string) => void }) {
  const upcoming = slots.filter((s) => s.status === "terisi" && s.date >= today).slice(0, 6);
  return (
    <div className="card-brand flex flex-col gap-4 rounded-2xl p-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-h3 font-semibold text-navy">Sesi mendatang</h2>
        <p className="text-small text-ink-soft">Klik slot di kalender untuk menjadwalkan, menutup, atau menandai selesai.</p>
      </div>
      {upcoming.length === 0 ? (
        <p className="rounded-xl bg-ice-blue/60 px-4 py-3 text-small text-info">Belum ada sesi terjadwal di minggu ini.</p>
      ) : (
        <ol className="flex flex-col gap-2">
          {upcoming.map((s, i) => (
            <li key={s.id} style={{ "--i": i } as React.CSSProperties} className="stagger animate-slide-in-right">
              <button
                type="button"
                onClick={() => onPick(s.id)}
                className="flex w-full cursor-pointer items-center gap-3 rounded-xl border border-line bg-surface p-3 text-left transition-all hover:-translate-y-0.5 hover:border-soft-purple hover:shadow-soft"
              >
                <span className="flex w-14 shrink-0 flex-col items-center rounded-lg bg-soft-purple/60 py-1.5 text-navy">
                  <span className="text-caption font-medium">{labelHari(s.date).split(",")[0]}</span>
                  <span className="font-bold">{jamLabel(s.time)}</span>
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold text-ink">{s.caseCode}</span>
                  <span className="text-small text-ink-soft">
                    {labelHari(s.date)} · {s.mode ? MODE_LABEL[s.mode] : ""}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ol>
      )}
      <p className="flex items-start gap-2 rounded-xl bg-purple-tint px-3 py-2 text-small text-on-soft">
        Identitas pelapor tetap tersembunyi. Pelapor menerima info jadwal lewat chat tiketnya.
      </p>
    </div>
  );
}

function SlotPanel({
  slot,
  modes,
  location,
  onChanged,
  onClose,
}: {
  slot: ScheduleSlot;
  modes: SessionMode[];
  location?: string;
  onChanged: (s: ScheduleSlot) => void;
  onClose: () => void;
}) {
  const { toast } = useToast();
  const tickets = useApi(() => counselorService.tickets());
  const [caseCode, setCaseCode] = useState<string>(slot.caseCode ?? "");
  const [mode, setMode] = useState<SessionMode>(slot.mode ?? modes[0] ?? "daring");
  const [note, setNote] = useState(slot.note ?? "");
  const [busy, setBusy] = useState<string | null>(null);
  const when = `${labelHariPanjang(slot.date)} · ${jamLabel(slot.time)}`;

  const run = async (key: string, update: SlotUpdate, msg: { title: string; description?: string; kind?: "success" | "info" | "error" }) => {
    setBusy(key);
    try {
      onChanged(await scheduleService.updateSlot(slot.id, update));
      toast(msg);
    } catch (e) {
      toast({ kind: "error", title: "Gagal menyimpan", description: pesanError(e) });
    } finally {
      setBusy(null);
    }
  };

  const active = (tickets.data ?? []).filter((t) => t.stage !== "selesai");

  return (
    <div className="card-brand flex animate-scale-in flex-col gap-5 rounded-2xl p-6">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <p className="text-small text-ink-soft">{when}</p>
          <h2 className="text-h3 font-semibold text-navy">
            {slot.status === "tersedia" ? "Jadwalkan sesi" : slot.status === "ditutup" ? "Slot ditutup" : `Sesi ${slot.caseCode}`}
          </h2>
        </div>
        {slot.status === "terisi" && <Badge variant="ungu">Terjadwal</Badge>}
        {slot.status === "selesai" && <Badge variant="selesai">Selesai</Badge>}
      </div>

      {slot.status === "tersedia" && (
        <>
          <div className="flex flex-col gap-2">
            <Label htmlFor="tiket" className="text-small">
              Tiket
            </Label>
            <Select value={caseCode} onValueChange={setCaseCode}>
              <SelectTrigger id="tiket">
                <SelectValue placeholder={tickets.loading ? "Memuat tiket…" : "Pilih tiket"} />
              </SelectTrigger>
              <SelectContent>
                {active.map((t) => (
                  <SelectItem key={t.code} value={t.code}>
                    {t.code}
                    {t.urgency === "mendesak" ? " · Mendesak" : ""}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 text-small font-semibold text-ink">Mode sesi</legend>
            <div className="grid grid-cols-2 gap-2">
              {modes.map((m) => (
                <button
                  key={m}
                  type="button"
                  aria-pressed={mode === m}
                  onClick={() => setMode(m)}
                  className={cn(
                    "flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border text-small font-semibold transition-all",
                    mode === m ? "border-primary bg-purple-tint text-on-soft" : "border-line bg-surface text-ink hover:bg-ice-blue/50",
                  )}
                >
                  {m === "luring" ? <MapPin className="size-4" /> : <Video className="size-4" />}
                  {MODE_LABEL[m]}
                </button>
              ))}
            </div>
            {mode === "luring" && location && <p className="text-caption text-ink-soft">Lokasi: {location}</p>}
          </fieldset>
          <div className="flex flex-col gap-2">
            <Label htmlFor="catatan" className="text-small">
              Catatan internal (opsional)
            </Label>
            <Input id="catatan" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Mis. sesi lanjutan" maxLength={120} />
          </div>
          <Button
            disabled={!caseCode || !!busy}
            onClick={() =>
              run("book", { status: "terisi", caseCode, mode, note: note.trim() || null }, { title: "Sesi dijadwalkan", description: `${caseCode} · ${when}. Info dikirim ke chat pelapor.` })
            }
          >
            {busy === "book" && <Loader2 className="size-5 animate-spin" />} Jadwalkan
          </Button>
          <Button
            variant="ghost"
            disabled={!!busy}
            onClick={() => run("close", { status: "ditutup", note: note.trim() || null }, { kind: "info", title: "Slot ditutup", description: when })}
          >
            {busy === "close" && <Loader2 className="size-5 animate-spin" />}
            <Lock className="size-4" /> Tutup slot ini
          </Button>
        </>
      )}

      {(slot.status === "terisi" || slot.status === "selesai") && (
        <>
          <dl className="flex flex-col gap-2 rounded-xl bg-page p-4 text-small">
            <div className="flex justify-between gap-3">
              <dt className="text-ink-soft">Mode</dt>
              <dd className="font-semibold text-ink">{slot.mode ? MODE_LABEL[slot.mode] : "-"}</dd>
            </div>
            {slot.mode === "luring" && location && (
              <div className="flex justify-between gap-3">
                <dt className="text-ink-soft">Lokasi</dt>
                <dd className="text-right text-ink">{location}</dd>
              </div>
            )}
            <div className="flex justify-between gap-3">
              <dt className="text-ink-soft">Catatan</dt>
              <dd className="text-right text-ink">{slot.note || "-"}</dd>
            </div>
          </dl>
          <Button asChild variant="outline">
            <Link href={`/konselor/tiket/${slot.caseCode}`}>Buka tiket & chat</Link>
          </Button>
          {slot.status === "terisi" && (
            <>
              <Button
                disabled={!!busy}
                onClick={() => run("done", { status: "selesai", caseCode: slot.caseCode, mode: slot.mode, note: slot.note }, { title: "Sesi ditandai selesai", description: when })}
              >
                {busy === "done" && <Loader2 className="size-5 animate-spin" />} Tandai selesai
              </Button>
              <Button
                variant="ghost"
                className="text-emergency hover:bg-emergency-bg"
                disabled={!!busy}
                onClick={() => run("cancel", { status: "tersedia" }, { title: "Sesi dibatalkan", description: "Slot kembali tersedia." })}
              >
                {busy === "cancel" && <Loader2 className="size-5 animate-spin" />} Batalkan sesi
              </Button>
            </>
          )}
        </>
      )}

      {slot.status === "ditutup" && (
        <>
          <p className="text-ink-soft">{slot.note ? `Alasan: ${slot.note}` : "Slot ini tidak bisa dipakai untuk sesi."}</p>
          <Button disabled={!!busy} onClick={() => run("open", { status: "tersedia" }, { title: "Slot dibuka kembali", description: when })}>
            {busy === "open" && <Loader2 className="size-5 animate-spin" />} Buka slot
          </Button>
        </>
      )}

      <Button variant="link" className="w-fit px-0" onClick={onClose}>
        Kembali ke sesi mendatang
      </Button>
    </div>
  );
}
