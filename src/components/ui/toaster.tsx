"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { CheckCircle2, Info, TriangleAlert, X } from "lucide-react";
import { cn } from "@/lib/utils";

type ToastKind = "success" | "info" | "error";

interface ToastItem {
  id: number;
  kind: ToastKind;
  title: string;
  description?: string;
  leaving?: boolean;
}

interface ToastApi {
  toast: (t: { title: string; description?: string; kind?: ToastKind; durationMs?: number }) => void;
}

const ToastContext = createContext<ToastApi>({ toast: () => {} });

const ICON = {
  success: <CheckCircle2 className="size-5 text-success" />,
  info: <Info className="size-5 text-info" />,
  error: <TriangleAlert className="size-5 text-emergency" />,
};

/** Notifikasi ringan (tanpa library) - pojok kanan atas, terbaca pembaca layar. */
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const seq = useRef(0);
  const timers = useRef(new Map<number, ReturnType<typeof setTimeout>>());

  const dismiss = useCallback((id: number) => {
    setItems((list) => list.map((t) => (t.id === id ? { ...t, leaving: true } : t)));
    setTimeout(() => setItems((list) => list.filter((t) => t.id !== id)), 250);
  }, []);

  const toast = useCallback<ToastApi["toast"]>(
    ({ title, description, kind = "success", durationMs = 3500 }) => {
      const id = ++seq.current;
      setItems((list) => [...list.slice(-2), { id, kind, title, description }]);
      timers.current.set(
        id,
        setTimeout(() => dismiss(id), durationMs),
      );
    },
    [dismiss],
  );

  useEffect(() => {
    const map = timers.current;
    return () => map.forEach(clearTimeout);
  }, []);

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div aria-live="polite" role="status" className="pointer-events-none fixed top-4 right-4 z-[90] flex w-[min(360px,calc(100vw-2rem))] flex-col gap-2">
        {items.map((t) => (
          <div
            key={t.id}
            className={cn(
              "pointer-events-auto flex items-start gap-3 rounded-2xl border border-line bg-surface p-4 shadow-menu",
              t.leaving ? "animate-out fade-out-0 slide-out-to-right-4 duration-200" : "animate-slide-in-right",
            )}
          >
            <span className="mt-0.5 shrink-0">{ICON[t.kind]}</span>
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-ink">{t.title}</p>
              {t.description && <p className="text-small text-ink-soft">{t.description}</p>}
            </div>
            <button type="button" onClick={() => dismiss(t.id)} aria-label="Tutup notifikasi" className="cursor-pointer rounded-lg p-0.5 text-ink-soft hover:bg-page hover:text-ink">
              <X className="size-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
