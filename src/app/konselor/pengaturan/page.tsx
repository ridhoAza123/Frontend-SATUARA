"use client";

import { useEffect, useMemo, useState } from "react";
import { Bell, CalendarClock, Loader2, MessageSquareHeart, Minus, Plus, ShieldCheck, UserRound } from "lucide-react";
import { ErrorBlock, InitialAvatar, LoadingBlock, PageTitle, SectionLabel } from "@/components/shared/bits";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/toaster";
import { useApi } from "@/hooks/use-api";
import { useSession } from "@/hooks/use-session";
import { pesanError } from "@/lib/api/client";
import type { CounselorSettings, SessionMode } from "@/lib/api/types";
import { HARI } from "@/lib/date";
import { cn, formatTanggalJam } from "@/lib/utils";
import { settingsService } from "@/services";
import { slotTimes } from "@/services/schedule.service";

const JAM = Array.from({ length: 11 }, (_, i) => 7 + i); // 07.00–17.00

function Section({
  icon,
  title,
  desc,
  tone = "purple",
  index,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  desc: string;
  tone?: "purple" | "blue";
  index: number;
  children: React.ReactNode;
}) {
  return (
    <section style={{ "--i": index } as React.CSSProperties} className="card-brand stagger flex animate-fade-up flex-col gap-5 rounded-2xl p-6 md:p-8">
      <header className="flex items-start gap-4">
        <span className={cn("flex size-12 shrink-0 items-center justify-center rounded-full", tone === "purple" ? "bg-soft-purple text-on-soft" : "bg-ice-blue text-info")}>
          {icon}
        </span>
        <div>
          <h2 className="text-h3 font-semibold text-navy">{title}</h2>
          <p className="text-small text-ink-soft">{desc}</p>
        </div>
      </header>
      {children}
    </section>
  );
}

function ToggleRow({ id, title, desc, checked, onChange }: { id: string; title: string; desc: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-xl px-1 py-2">
      <div>
        <label htmlFor={id} className="cursor-pointer font-semibold text-ink">
          {title}
        </label>
        <p id={`${id}-desc`} className="text-small text-ink-soft">
          {desc}
        </p>
      </div>
      <Switch id={id} checked={checked} onCheckedChange={onChange} aria-describedby={`${id}-desc`} />
    </div>
  );
}

/** Pengaturan konselor: ketersediaan, kuota & jam layanan, sapaan, notifikasi, keamanan. */
export default function PengaturanPage() {
  const { user } = useSession();
  const { toast } = useToast();
  const remote = useApi(() => settingsService.get());
  const audit = useApi(() => settingsService.audit());
  const [form, setForm] = useState<CounselorSettings | null>(null);
  const [saving, setSaving] = useState(false);
  const [revoking, setRevoking] = useState(false);

  useEffect(() => {
    if (remote.data) setForm(structuredClone(remote.data));
  }, [remote.data]);

  const dirty = useMemo(() => !!form && !!remote.data && JSON.stringify(form) !== JSON.stringify(remote.data), [form, remote.data]);
  const preview = form ? slotTimes(form) : [];

  if (remote.error) return <ErrorBlock message={remote.error} onRetry={remote.refetch} />;
  if (!form) return <LoadingBlock />;

  const set = (patch: Partial<CounselorSettings>) => setForm((f) => (f ? { ...f, ...patch } : f));
  const toggleDay = (d: number) => set({ workDays: form.workDays.includes(d) ? form.workDays.filter((x) => x !== d) : [...form.workDays, d].sort() });
  const toggleMode = (m: SessionMode) => set({ modes: form.modes.includes(m) ? form.modes.filter((x) => x !== m) : [...form.modes, m] });

  const save = async () => {
    setSaving(true);
    try {
      const saved = await settingsService.update(form);
      remote.setData(saved);
      void audit.refetch();
      toast({ title: "Pengaturan tersimpan", description: "Jadwal & ketersediaanmu sudah diperbarui." });
    } catch (e) {
      toast({ kind: "error", title: "Belum tersimpan", description: pesanError(e) });
    } finally {
      setSaving(false);
    }
  };

  const c = user?.counselor;

  return (
    <div className="mx-auto flex max-w-[880px] flex-col gap-6 pb-24">
      <div className="flex flex-col gap-3">
        <PageTitle title="Pengaturan" description="Atur ketersediaan, kuota sesi, dan cara SATUARA menghubungimu." className="gap-1" />
      </div>

      {/* Profil */}
      <section className="bg-brand-wash stagger relative flex animate-fade-up flex-col gap-4 overflow-hidden rounded-2xl p-6 sm:flex-row sm:items-center md:p-8">
        <span aria-hidden className="pointer-events-none absolute -right-10 -bottom-16 size-48 rounded-full bg-shield/80 blur-2xl" />
        <InitialAvatar name={c?.name} className="size-16 [&>span]:text-h2" />
        <div className="relative flex-1">
          <p className="text-h3 font-semibold text-navy">{c?.name ?? "Konselor"}</p>
          <p className="text-ink-soft">{c?.unit ?? "-"} · data dari akun UB</p>
        </div>
        <Badge variant={form.accepting ? "selesai" : "menunggu"} className="relative">
          {form.accepting ? "Menerima laporan baru" : "Penerimaan dijeda"}
        </Badge>
      </section>

      <Section index={1} icon={<UserRound className="size-6" />} title="Ketersediaan" desc="Menentukan apakah kamu tampil sebagai pilihan konselor untuk laporan baru.">
        <ToggleRow
          id="accepting"
          title="Terima laporan baru"
          desc="Matikan saat cuti atau kapasitas penuh. Tiket yang sudah berjalan tetap bisa kamu tangani."
          checked={form.accepting}
          onChange={(v) => set({ accepting: v })}
        />
      </Section>

      <Section index={2} tone="blue" icon={<CalendarClock className="size-6" />} title="Kuota & jam layanan" desc="Dipakai untuk menyusun slot di halaman Jadwal dan sisa slot yang dilihat pelapor.">
        <div className="grid gap-6 md:grid-cols-2">
          <div className="flex flex-col gap-2">
            <Label>Kuota sesi per hari</Label>
            <div className="flex items-center gap-3">
              <Button variant="outline" size="icon" aria-label="Kurangi kuota" disabled={form.dailyQuota <= 1} onClick={() => set({ dailyQuota: form.dailyQuota - 1 })}>
                <Minus className="size-5" />
              </Button>
              <span key={form.dailyQuota} className="w-12 animate-pop text-center text-h1 font-bold text-navy" aria-live="polite">
                {form.dailyQuota}
              </span>
              <Button variant="outline" size="icon" aria-label="Tambah kuota" disabled={form.dailyQuota >= 8} onClick={() => set({ dailyQuota: form.dailyQuota + 1 })}>
                <Plus className="size-5" />
              </Button>
            </div>
            <p className="text-small text-ink-soft">Disarankan 5 sesi agar tetap ada waktu jeda dan pencatatan.</p>
          </div>
          <div className="flex flex-col gap-2">
            <Label>Jam layanan</Label>
            <div className="flex items-center gap-2">
              <select
                aria-label="Jam mulai"
                value={form.startHour}
                onChange={(e) => set({ startHour: Number(e.target.value) })}
                className="h-12 flex-1 cursor-pointer rounded-xl border border-input bg-surface px-3 text-ink outline-none focus-visible:ring-[3px] focus-visible:ring-ring/25"
              >
                {JAM.map((h) => (
                  <option key={h} value={h}>
                    {String(h).padStart(2, "0")}.00
                  </option>
                ))}
              </select>
              <span className="text-ink-soft">sampai</span>
              <select
                aria-label="Jam selesai"
                value={form.endHour}
                onChange={(e) => set({ endHour: Number(e.target.value) })}
                className="h-12 flex-1 cursor-pointer rounded-xl border border-input bg-surface px-3 text-ink outline-none focus-visible:ring-[3px] focus-visible:ring-ring/25"
              >
                {JAM.map((h) => (
                  <option key={h} value={h}>
                    {String(h).padStart(2, "0")}.00
                  </option>
                ))}
              </select>
            </div>
            <p className="text-small text-ink-soft">Istirahat 12.00–13.00 otomatis dilewati.</p>
          </div>
        </div>

        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 font-semibold text-ink">Hari layanan</legend>
          <div className="flex flex-wrap gap-2">
            {[1, 2, 3, 4, 5].map((d) => {
              const on = form.workDays.includes(d);
              return (
                <button
                  key={d}
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggleDay(d)}
                  className={cn(
                    "h-10 cursor-pointer rounded-full px-4 text-small font-semibold transition-all duration-300 active:scale-95",
                    on ? "bg-primary text-white shadow-[0_4px_12px_rgb(109_91_208/0.3)]" : "border border-line bg-surface text-ink hover:bg-ice-blue/60",
                  )}
                >
                  {HARI[d]}
                </button>
              );
            })}
          </div>
        </fieldset>

        <div className="flex flex-col gap-2 rounded-xl bg-ice-blue/50 p-4">
          <p className="text-small font-semibold text-info">Pratinjau slot per hari ({preview.length})</p>
          <div className="flex flex-wrap gap-2">
            {preview.length ? (
              preview.map((t, i) => (
                <span key={t} style={{ "--i": i } as React.CSSProperties} className="stagger animate-pop rounded-full bg-surface px-3 py-1 text-small font-semibold text-navy">
                  {t.replace(":", ".")}
                </span>
              ))
            ) : (
              <span className="text-small text-emergency">Tidak ada slot. Periksa jam mulai & selesai.</span>
            )}
          </div>
          {preview.length < form.dailyQuota && preview.length > 0 && (
            <p className="text-caption text-pending">Jam layanan hanya cukup untuk {preview.length} sesi, kurang dari kuota {form.dailyQuota}.</p>
          )}
        </div>

        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 font-semibold text-ink">Mode sesi</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {(["daring", "luring"] as const).map((m) => {
              const on = form.modes.includes(m);
              return (
                <button
                  key={m}
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggleMode(m)}
                  className={cn(
                    "flex h-12 cursor-pointer items-center justify-between rounded-xl border px-4 font-semibold transition-all",
                    on ? "border-primary bg-purple-tint text-on-soft" : "border-line bg-surface text-ink hover:bg-ice-blue/50",
                  )}
                >
                  {m === "daring" ? "Daring (video call)" : "Luring (tatap muka)"}
                  <span className={cn("size-4 rounded-full border-2", on ? "border-primary bg-primary" : "border-line-strong")} />
                </button>
              );
            })}
          </div>
        </fieldset>
        {form.modes.includes("luring") && (
          <div className="flex animate-fade-in flex-col gap-2">
            <Label htmlFor="lokasi">Lokasi sesi luring</Label>
            <Input id="lokasi" value={form.offlineLocation} onChange={(e) => set({ offlineLocation: e.target.value })} maxLength={120} />
          </div>
        )}
      </Section>

      <Section index={3} icon={<MessageSquareHeart className="size-6" />} title="Sapaan pembuka" desc="Dikirim otomatis saat tiket baru masuk, agar pelapor tahu laporannya sudah diterima.">
        <Textarea value={form.greeting} onChange={(e) => set({ greeting: e.target.value })} maxLength={500} className="min-h-28" />
        <div className="flex flex-col gap-2">
          <p className="text-small text-ink-soft">Pratinjau di chat pelapor</p>
          <div className="max-w-[440px] rounded-2xl border border-shield bg-[#f3f9ff] dark:bg-ice-blue px-4 py-3 text-ink">{form.greeting || "…"}</div>
        </div>
      </Section>

      <Section index={4} tone="blue" icon={<Bell className="size-6" />} title="Notifikasi email" desc="Email notifikasi tidak pernah memuat isi laporan atau identitas pelapor.">
        <div className="flex flex-col divide-y divide-line">
          <ToggleRow id="n-new" title="Laporan baru" desc="Saat pelapor memilihmu sebagai konselor." checked={form.notify.newReport} onChange={(v) => set({ notify: { ...form.notify, newReport: v } })} />
          <ToggleRow id="n-urgent" title="Laporan mendesak" desc="Dikirim segera, di luar ringkasan harian." checked={form.notify.urgent} onChange={(v) => set({ notify: { ...form.notify, urgent: v } })} />
          <ToggleRow id="n-msg" title="Pesan baru dari pelapor" desc="Maksimal satu email per tiket setiap 30 menit." checked={form.notify.newMessage} onChange={(v) => set({ notify: { ...form.notify, newMessage: v } })} />
          <ToggleRow id="n-digest" title="Ringkasan harian" desc="Rekap tiket & jadwal setiap pukul 07.00." checked={form.notify.dailyDigest} onChange={(v) => set({ notify: { ...form.notify, dailyDigest: v } })} />
        </div>
      </Section>

      <Section index={5} icon={<ShieldCheck className="size-6" />} title="Keamanan & log akses" desc="Setiap akses ke laporan tercatat. Log ini hanya bisa dibaca, tidak bisa diubah.">
        <div className="flex flex-col gap-3 rounded-xl bg-page p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-semibold text-ink">Sesi login</p>
            <p className="text-small text-ink-soft">Keluarkan akunmu dari perangkat lain bila kamu lupa keluar.</p>
          </div>
          <Button
            variant="outline"
            disabled={revoking}
            onClick={async () => {
              setRevoking(true);
              try {
                await settingsService.revokeOtherSessions();
                void audit.refetch();
                toast({ title: "Perangkat lain dikeluarkan", description: "Hanya sesi di browser ini yang aktif." });
              } catch (e) {
                toast({ kind: "error", title: "Gagal", description: pesanError(e) });
              } finally {
                setRevoking(false);
              }
            }}
          >
            {revoking && <Loader2 className="size-5 animate-spin" />} Keluarkan perangkat lain
          </Button>
        </div>
        <ol className="flex flex-col gap-3">
          {(audit.data ?? []).slice(0, 8).map((a, i) => (
            <li key={a.id} style={{ "--i": i } as React.CSSProperties} className={cn("stagger flex animate-slide-in-left flex-col gap-0.5 border-l-2 pl-4", i === 0 ? "border-primary" : "border-soft-purple")}>
              <span className="text-ink">
                {a.action}
                {a.target && <span className="font-semibold text-navy"> · {a.target}</span>}
              </span>
              <span className="text-small text-ink-soft">
                {formatTanggalJam(a.at)}
                {a.device ? ` · ${a.device}` : ""}
              </span>
            </li>
          ))}
          {audit.loading && !audit.data && <LoadingBlock className="py-4" />}
        </ol>
      </Section>

      {/* Bilah simpan muncul saat ada perubahan */}
      <div
        className={cn(
          "fixed inset-x-0 bottom-0 z-50 transition-transform duration-500 ease-soft lg:left-60",
          dirty ? "translate-y-0" : "pointer-events-none translate-y-full",
        )}
      >
        <div className="mx-auto mb-4 flex max-w-[880px] items-center justify-between gap-3 rounded-2xl border border-soft-purple bg-surface/95 px-5 py-3 shadow-menu backdrop-blur-md max-md:mx-4">
          <p className="text-small font-semibold text-navy">Ada perubahan yang belum disimpan</p>
          <div className="flex gap-2">
            <Button variant="ghost" size="sm" disabled={saving} onClick={() => remote.data && setForm(structuredClone(remote.data))}>
              Batal
            </Button>
            <Button size="sm" disabled={saving} onClick={save}>
              {saving && <Loader2 className="size-4 animate-spin" />} Simpan
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
