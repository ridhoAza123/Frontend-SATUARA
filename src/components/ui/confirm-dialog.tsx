"use client";

import { useEffect, useId, useRef } from "react";
import { AlertTriangle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * Dialog konfirmasi untuk tindakan berisiko (mis. menonaktifkan akun).
 *
 * Memakai elemen <dialog> bawaan (showModal): fokus terkunci di dalam dialog,
 * konten di belakangnya tidak bisa diklik, Esc = batal, dan fokus kembali ke
 * tombol pemicu saat ditutup. Tombol "Batal" mendapat fokus pertama supaya
 * Enter tidak langsung menjalankan tindakan.
 */
export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Lanjutkan",
  cancelLabel = "Batal",
  tone = "danger",
  busy = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  description: React.ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: "danger" | "default";
  /** Sedang memproses: tombol dikunci & dialog tidak bisa ditutup. */
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descId = useId();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  const cancel = () => {
    if (!busy) onCancel();
  };

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      aria-describedby={descId}
      // Esc: cegah dialog tertutup sendiri, biarkan state induk yang menutup.
      onCancel={(e) => {
        e.preventDefault();
        cancel();
      }}
      // Klik di area gelap (di luar kotak dialog) = batal.
      onClick={(e) => {
        if (e.target === e.currentTarget) cancel();
      }}
      className={cn(
        "m-auto w-[calc(100%-2rem)] max-w-[440px] rounded-2xl border border-line bg-surface p-0 text-ink shadow-menu",
        "backdrop:bg-navy/40 backdrop:backdrop-blur-[2px] dark:backdrop:bg-black/60",
        "open:animate-scale-in",
      )}
    >
      <div className="flex flex-col gap-5 p-6">
        <div className="flex gap-4">
          {tone === "danger" && (
            <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-emergency-bg text-emergency">
              <AlertTriangle className="size-5" />
            </span>
          )}
          <div className="flex min-w-0 flex-col gap-1.5">
            <h2 id={titleId} className="text-h3 font-semibold text-ink">
              {title}
            </h2>
            <div id={descId} className="text-small text-ink-soft">
              {description}
            </div>
          </div>
        </div>
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="neutral" size="sm" autoFocus disabled={busy} onClick={cancel}>
            {cancelLabel}
          </Button>
          <Button type="button" variant={tone === "danger" ? "destructive" : "default"} size="sm" disabled={busy} onClick={onConfirm}>
            {busy && <Loader2 className="size-4 animate-spin" />}
            {confirmLabel}
          </Button>
        </div>
      </div>
    </dialog>
  );
}
