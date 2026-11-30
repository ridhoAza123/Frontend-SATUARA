"use client";

import { useMemo, useState } from "react";
import { Loader2, Mail, Minus, Plus, Search, UserPlus, Users } from "lucide-react";
import { CountUp } from "@/components/motion/reveal";
import { ErrorBlock, InitialAvatar, PageTitle } from "@/components/shared/bits";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/toaster";
import { useApi } from "@/hooks/use-api";
import { ApiError, pesanError } from "@/lib/api/client";
import type { CounselorAccount, CounselorAccountStatus, NewCounselorInput } from "@/lib/api/types";
import { cn, formatTanggal } from "@/lib/utils";
import { adminService, facultyService } from "@/services";
import { QUOTA_MAX, QUOTA_MIN, unitFor, validateNewCounselor } from "@/services/admin.service";

const EMPTY: NewCounselorInput = { name: "", email: "", facultyId: "", dailyQuota: 5 };

const STATUS: Record<CounselorAccountStatus, { label: string; variant: "selesai" | "menunggu" | "outline" }> = {
  aktif: { label: "Aktif", variant: "selesai" },
  diundang: { label: "Diundang", variant: "menunggu" },
  nonaktif: { label: "Nonaktif", variant: "outline" },
};

type Filter = "semua" | CounselorAccountStatus;

function FieldError({ id, msg }: { id: string; msg?: string }) {
  if (!msg) return null;
  return (
    <p id={id} role="alert" className="text-small text-emergency">
      {msg}
    </p>
  );
}

/** Admin: tambah & kelola akun konselor (ULKT fakultas / ULTKSP). */
export default function AdminKonselorPage() {
  const { toast } = useToast();
  const accounts = useApi(() => adminService.counselors());
  const faculties = useApi(() => facultyService.list());

  const [form, setForm] = useState<NewCounselorInput>(EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("semua");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [highlight, setHighlight] = useState<string | null>(null);
  // Akun yang menunggu konfirmasi untuk dinonaktifkan.
  const [confirmTarget, setConfirmTarget] = useState<CounselorAccount | null>(null);

  const list = accounts.data ?? [];
  const counts = useMemo(
    () => ({
      total: list.length,
      aktif: list.filter((a) => a.status === "aktif").length,
      diundang: list.filter((a) => a.status === "diundang").length,
      nonaktif: list.filter((a) => a.status === "nonaktif").length,
    }),
    [list],
  );

  const facultyName = (id: string) => (id === "*" ? "Tingkat universitas" : (faculties.data?.find((f) => f.id === id)?.name ?? id.toUpperCase()));

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return list.filter(
      (a) => (filter === "semua" || a.status === filter) && (!q || [a.name, a.email, a.unit].some((v) => v.toLowerCase().includes(q))),
    );
  }, [list, query, filter]);

  const set = <K extends keyof NewCounselorInput>(k: K, v: NewCounselorInput[K]) => {
    setForm((f) => ({ ...f, [k]: v }));
    if (errors[k]) setErrors(({ [k]: _, ...rest }) => rest);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const local = validateNewCounselor(form);
    if (Object.keys(local).length) {
      setErrors(local);
      document.getElementById(`f-${Object.keys(local)[0]}`)?.focus();
      return;
    }
    setSaving(true);
    try {
      const created = await adminService.create(form);
      accounts.setData((prev) => [created, ...(prev ?? [])]);
      setForm(EMPTY);
      setErrors({});
      setFilter("semua");
      setHighlight(created.id);
      toast({ title: "Akun konselor ditambahkan", description: `Undangan login dikirim ke ${created.email}.` });
    } catch (err) {
      if (err instanceof ApiError && err.fields) setErrors(err.fields);
      toast({ kind: "error", title: "Gagal menambahkan konselor", description: pesanError(err) });
    } finally {
      setSaving(false);
    }
  };

  const toggle = async (a: CounselorAccount) => {
    const next = a.status === "nonaktif" ? "aktif" : "nonaktif";
    setBusyId(a.id);
    try {
      const updated = await adminService.setStatus(a.id, next);
      accounts.setData((prev) => prev?.map((x) => (x.id === a.id ? updated : x)));
      toast({
        kind: next === "aktif" ? "success" : "info",
        title: next === "aktif" ? `${a.name} diaktifkan kembali` : `${a.name} dinonaktifkan`,
        description: next === "aktif" ? "Konselor kembali tampil sebagai pilihan pelapor." : "Konselor tidak bisa login dan tidak tampil ke pelapor baru.",
      });
    } catch (err) {
      toast({ kind: "error", title: "Gagal mengubah status", description: pesanError(err) });
    } finally {
      setBusyId(null);
    }
  };

  /** Menonaktifkan perlu konfirmasi; mengaktifkan kembali langsung dijalankan. */
  const requestToggle = (a: CounselorAccount) => {
    if (a.status === "nonaktif") void toggle(a);
    else setConfirmTarget(a);
  };

  const confirmDeactivate = async () => {
    if (!confirmTarget) return;
    await toggle(confirmTarget);
    // Berhasil atau gagal (pesan sudah di toast), dialog ditutup.
    setConfirmTarget(null);
  };

  const stats = [
    { label: "Total konselor", value: counts.total, color: "text-ink" },
    { label: "Aktif", value: counts.aktif, color: "text-success" },
    { label: "Menunggu login pertama", value: counts.diundang, color: "text-pending" },
    { label: "Nonaktif", value: counts.nonaktif, color: "text-ink-soft" },
  ];

  return (
    <div className="flex flex-col gap-8">
      <PageTitle
        title="Kelola akun konselor"
        description="Tambahkan konselor ULKT fakultas atau ULTKSP. Konselor masuk dengan akun Google UB memakai email yang didaftarkan di sini."
      />

      {/* Statistik */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        {stats.map((s, i) => (
          <div
            key={s.label}
            style={{ "--i": i } as React.CSSProperties}
            className="hover-lift stagger flex animate-fade-up flex-col gap-1 rounded-2xl border border-line bg-surface/80 px-5 py-4 backdrop-blur"
          >
            <span className="text-small text-ink-soft">{s.label}</span>
            <span className={cn("text-h1 font-bold", s.color)}>
              {accounts.loading ? <Skeleton className="mt-1 h-9 w-12" /> : <CountUp to={s.value} duration={800} />}
            </span>
          </div>
        ))}
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[380px_minmax(0,1fr)]">
        {/* Formulir tambah konselor */}
        <form
          onSubmit={submit}
          noValidate
          className="card-brand flex animate-fade-up flex-col gap-5 rounded-2xl p-6 lg:sticky lg:top-[100px] md:p-7"
          aria-labelledby="tambah-title"
        >
          <header className="flex items-start gap-3">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-soft-purple text-on-soft">
              <UserPlus className="size-5" />
            </span>
            <div>
              <h2 id="tambah-title" className="text-h3 font-semibold text-ink">
                Tambah konselor
              </h2>
              <p className="text-small text-ink-soft">Akun berstatus “Diundang” sampai konselor login pertama kali.</p>
            </div>
          </header>

          <div className="flex flex-col gap-2">
            <Label htmlFor="f-name">Nama lengkap</Label>
            <Input
              id="f-name"
              value={form.name}
              onChange={(e) => set("name", e.target.value)}
              placeholder="mis. Dewi Anggraini, M.Psi."
              autoComplete="off"
              aria-invalid={!!errors.name}
              aria-describedby={errors.name ? "e-name" : undefined}
            />
            <FieldError id="e-name" msg={errors.name} />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="f-email">Email resmi UB</Label>
            <div className="relative">
              <Mail className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-ink-soft" />
              <Input
                id="f-email"
                type="email"
                inputMode="email"
                value={form.email}
                onChange={(e) => set("email", e.target.value)}
                placeholder="nama@ub.ac.id"
                autoComplete="off"
                className="pl-11"
                aria-invalid={!!errors.email}
                aria-describedby={errors.email ? "e-email" : "h-email"}
              />
            </div>
            {errors.email ? (
              <FieldError id="e-email" msg={errors.email} />
            ) : (
              <p id="h-email" className="text-small text-ink-soft">
                Harus email UB (…@ub.ac.id); dipakai untuk login. Undangan dikirim ke email ini.
              </p>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="f-facultyId">Unit penempatan</Label>
            {/* Selalu terkontrol ("" = kosong → placeholder) agar ikut ter-reset setelah submit. */}
            <Select value={form.facultyId} onValueChange={(v) => set("facultyId", v)}>
              <SelectTrigger id="f-facultyId" aria-invalid={!!errors.facultyId} aria-describedby={errors.facultyId ? "e-facultyId" : undefined}>
                <SelectValue placeholder={faculties.loading ? "Memuat fakultas…" : "Pilih unit"} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="*">ULTKSP · tingkat universitas</SelectItem>
                {faculties.data?.map((f) => (
                  <SelectItem key={f.id} value={f.id}>
                    {unitFor(f.id)} · {f.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FieldError id="e-facultyId" msg={errors.facultyId} />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="f-dailyQuota">Kuota sesi per hari</Label>
            <div className="flex items-center gap-3">
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label="Kurangi kuota"
                disabled={form.dailyQuota <= QUOTA_MIN}
                onClick={() => set("dailyQuota", form.dailyQuota - 1)}
              >
                <Minus className="size-5" />
              </Button>
              <output id="f-dailyQuota" aria-live="polite" className="min-w-16 text-center text-h2 font-bold text-on-soft">
                {form.dailyQuota}
              </output>
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label="Tambah kuota"
                disabled={form.dailyQuota >= QUOTA_MAX}
                onClick={() => set("dailyQuota", form.dailyQuota + 1)}
              >
                <Plus className="size-5" />
              </Button>
              <span className="text-small text-ink-soft">sesi (saran PRD: 5)</span>
            </div>
            <FieldError id="e-dailyQuota" msg={errors.dailyQuota} />
          </div>

          <Button type="submit" disabled={saving} className="w-full">
            {saving ? <Loader2 className="size-5 animate-spin" /> : <UserPlus className="size-5" />}
            Tambah & kirim undangan
          </Button>
        </form>

        {/* Daftar konselor */}
        <section aria-labelledby="daftar-title" className="flex min-w-0 flex-col gap-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 id="daftar-title" className="flex items-center gap-2 text-h3 font-semibold text-ink">
              <Users className="size-5 text-on-soft" /> Daftar konselor
            </h2>
            <div className="relative sm:w-[280px]">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-ink-soft" />
              <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari nama, email, unit" aria-label="Cari konselor" className="pl-11" />
            </div>
          </div>

          <div role="tablist" aria-label="Filter status" className="flex flex-wrap gap-2">
            {(["semua", "aktif", "diundang", "nonaktif"] as const).map((f) => {
              const on = filter === f;
              const n = f === "semua" ? counts.total : counts[f];
              return (
                <button
                  key={f}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  onClick={() => setFilter(f)}
                  className={cn(
                    "h-9 cursor-pointer rounded-full px-4 text-small font-semibold transition-all duration-300 active:scale-95",
                    on ? "bg-primary text-white shadow-[0_4px_12px_rgb(109_91_208/0.3)]" : "border border-line bg-surface text-ink hover:bg-purple-tint",
                  )}
                >
                  {f === "semua" ? "Semua" : STATUS[f].label} · {n}
                </button>
              );
            })}
          </div>

          {accounts.error ? (
            <ErrorBlock message={accounts.error} onRetry={accounts.refetch} />
          ) : accounts.loading ? (
            <div className="flex flex-col gap-3">
              {[0, 1, 2].map((i) => (
                <Skeleton key={i} className="h-[88px] rounded-2xl" />
              ))}
            </div>
          ) : !shown.length ? (
            <p className="rounded-2xl border border-dashed border-line bg-surface px-6 py-10 text-center text-ink-soft">
              {query || filter !== "semua" ? "Tidak ada konselor yang cocok." : "Belum ada konselor. Tambahkan lewat formulir."}
            </p>
          ) : (
            <ul className="flex flex-col gap-3">
              {shown.map((a, i) => (
                <li
                  key={a.id}
                  style={{ "--i": Math.min(i, 8) } as React.CSSProperties}
                  className={cn(
                    "stagger flex animate-fade-up flex-col gap-4 rounded-2xl border bg-surface px-5 py-4 transition-colors sm:flex-row sm:items-center",
                    a.id === highlight ? "border-primary ring-4 ring-soft-purple/60" : "border-line",
                    a.status === "nonaktif" && "bg-page",
                  )}
                >
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <InitialAvatar name={a.name} className={cn("size-11", a.status === "nonaktif" && "opacity-50")} />
                    <div className="min-w-0">
                      <p className={cn("truncate font-semibold", a.status === "nonaktif" ? "text-ink-soft" : "text-ink")}>{a.name}</p>
                      <p className="truncate text-small text-ink-soft">{a.email}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-small sm:w-[260px]">
                    <div className="min-w-0">
                      <p className="font-semibold text-ink">{a.unit}</p>
                      <p className="truncate text-ink-soft">
                        {facultyName(a.facultyId)} · {a.dailyQuota} sesi/hari
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-3 sm:w-[220px] sm:justify-end">
                    <div className="flex flex-col items-start gap-0.5 sm:items-end">
                      <Badge variant={STATUS[a.status].variant}>{STATUS[a.status].label}</Badge>
                      <span className="text-caption text-ink-soft">sejak {formatTanggal(a.createdAt)}</span>
                    </div>
                    <Button
                      type="button"
                      size="xs"
                      variant={a.status === "nonaktif" ? "secondary" : "neutral"}
                      disabled={busyId === a.id}
                      onClick={() => requestToggle(a)}
                      aria-label={`${a.status === "nonaktif" ? "Aktifkan" : "Nonaktifkan"} ${a.name}`}
                    >
                      {busyId === a.id && <Loader2 className="size-4 animate-spin" />}
                      {a.status === "nonaktif" ? "Aktifkan" : "Nonaktifkan"}
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <ConfirmDialog
        open={!!confirmTarget}
        title={`Nonaktifkan akun ${confirmTarget?.name ?? "konselor"}?`}
        description={
          confirmTarget && (
            <div className="flex flex-col gap-2">
              <p>
                <span className="font-semibold text-ink">{confirmTarget.email}</span> · {confirmTarget.unit}
              </p>
              <ul className="list-disc space-y-1 pl-5">
                <li>Konselor tidak bisa login ke dasbor.</li>
                <li>Tidak tampil lagi sebagai pilihan untuk laporan baru.</li>
                <li>Tiket yang sedang berjalan tetap bisa dibuka unit.</li>
              </ul>
              <p>Akun bisa diaktifkan kembali kapan saja.</p>
            </div>
          )
        }
        confirmLabel="Ya, nonaktifkan"
        busy={!!confirmTarget && busyId === confirmTarget.id}
        onConfirm={confirmDeactivate}
        onCancel={() => setConfirmTarget(null)}
      />
    </div>
  );
}
