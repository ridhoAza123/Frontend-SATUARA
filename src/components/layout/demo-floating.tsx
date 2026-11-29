"use client";

import { IconPilihKonselor } from "@/components/icons/satuara-icons";
import { config } from "@/lib/config";
import { authService } from "@/services";
import { cn } from "@/lib/utils";

/** Badge/Prototipe - pojok kanan bawah (PRD: label simulasi wajib jelas). */
export function PrototypeBadge({ className }: { className?: string }) {
  if (!config.demoMode) return null;
  return (
    <div
      className={cn(
        "pointer-events-none fixed right-4 bottom-16 z-40 rounded-full border border-pending-border bg-pending-bg px-4 py-2 text-small font-semibold text-pending shadow-float sm:bottom-4",
        className,
      )}
    >
      Prototipe · Data simulasi
    </div>
  );
}

const DEMO_TARGET = { konselor: "/konselor", mahasiswa: "/beranda", admin: "/admin" } as const;

/** Tombol/Lihat sebagai … - pojok kiri bawah (khusus demo, ganti peran tanpa login OAuth). */
export function DemoRoleSwitch({ to, className }: { to: keyof typeof DEMO_TARGET; className?: string }) {
  if (!config.demoMode || !config.useMock) return null;
  const label = `Lihat sebagai ${to}`;
  return (
    <button
      type="button"
      onClick={() => authService.demoLoginAs(to, DEMO_TARGET[to])}
      className={cn("fixed bottom-4 left-4 z-40 inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-primary bg-surface pr-4 pl-3 text-small font-semibold text-on-soft shadow-[0_4px_12px_rgb(76_59_176/0.12)] hover:bg-purple-tint", className)}
    >
      <IconPilihKonselor className="size-6" />
      {label}
    </button>
  );
}
