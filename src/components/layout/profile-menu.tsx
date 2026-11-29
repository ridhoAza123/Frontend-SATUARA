"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { ChevronDown, Loader2, LogOut } from "lucide-react";
import { IconPerisaiGembok } from "@/components/icons/satuara-icons";
import { InitialAvatar } from "@/components/shared/bits";
import { useSession } from "@/hooks/use-session";
import type { SessionUser } from "@/lib/api/types";
import { cn } from "@/lib/utils";
import { authService } from "@/services";

type MenuLink = { href: string; label: string };

const LINKS: Record<SessionUser["role"], MenuLink[]> = {
  mahasiswa: [
    { href: "/beranda", label: "Beranda" },
    { href: "/kasus", label: "Kasus Saya" },
    { href: "/chat", label: "Chat" },
    { href: "/panduan", label: "Panduan & privasi" },
  ],
  konselor: [
    { href: "/konselor", label: "Tiket masuk" },
    { href: "/konselor/jadwal", label: "Jadwal" },
    { href: "/konselor/pengaturan", label: "Pengaturan" },
  ],
  admin: [
    { href: "/admin", label: "Kelola akun konselor" },
    { href: "/panduan", label: "Panduan" },
  ],
};

const ROLE_LABEL: Record<SessionUser["role"], string> = { mahasiswa: "Akun mahasiswa", konselor: "Akun konselor", admin: "Akun admin" };

/** Keluar akun lalu bersihkan data sementara di tab ini (penting di perangkat bersama). */
export function useLogout(redirectTo: string) {
  const [busy, setBusy] = useState(false);
  const logout = async () => {
    setBusy(true);
    try {
      await authService.logout();
    } finally {
      try {
        window.sessionStorage.clear();
      } catch {
        /* abaikan */
      }
      window.location.replace(redirectTo);
    }
  };
  return { logout, busy };
}

/** Ringkasan identitas akun: konselor tampil nama & unit, mahasiswa hanya inisial (privasi). */
export function ProfileSummary({ user, className }: { user: SessionUser; className?: string }) {
  const c = user.counselor;
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <InitialAvatar name={c?.name} initials={c ? undefined : user.initials} className="size-11" />
      <div className="min-w-0">
        <p className="truncate font-semibold text-ink">{c ? c.name : ROLE_LABEL[user.role]}</p>
        <p className="truncate text-small text-ink-soft">{c ? c.unit : "Login via akun Google UB"}</p>
      </div>
    </div>
  );
}

function PrivacyLine({ user }: { user: SessionUser }) {
  if (user.role === "admin") return null;
  if (user.counselor) {
    return (
      <p className="rounded-xl bg-purple-tint px-3 py-2 text-small text-on-soft">
        Sisa kuota hari ini: <span className="font-semibold">{user.counselor.slotsLeftToday} slot</span>
      </p>
    );
  }
  return (
    <p className="flex items-start gap-2 rounded-xl bg-purple-tint px-3 py-2 text-small text-on-soft">
      <IconPerisaiGembok className="mt-0.5 size-4 shrink-0" />
      Namamu tidak ditampilkan. Email login disimpan tersamar.
    </p>
  );
}

/** Tombol avatar + menu profil (dropdown). */
export function ProfileMenu({ align = "right", className }: { align?: "right" | "left"; className?: string }) {
  const { user } = useSession();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();
  const { logout, busy } = useLogout(user && user.role !== "mahasiswa" ? "/login" : "/");

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        btnRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    // Fokus ke item pertama agar bisa langsung dipakai dengan keyboard.
    rootRef.current?.querySelector<HTMLElement>("[role=menuitem]")?.focus();
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (!user) return null;

  const onMenuKey = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const items = [...(rootRef.current?.querySelectorAll<HTMLElement>("[role=menuitem]") ?? [])];
    const i = items.indexOf(document.activeElement as HTMLElement);
    const next = e.key === "ArrowDown" ? (i + 1) % items.length : (i - 1 + items.length) % items.length;
    items[next]?.focus();
  };

  return (
    <div ref={rootRef} className={cn("relative", className)}>
      <button
        ref={btnRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => setOpen((o) => !o)}
        className="group flex cursor-pointer items-center gap-1.5 rounded-full p-0.5 pr-2 outline-none transition-colors hover:bg-purple-tint focus-visible:ring-[3px] focus-visible:ring-ring/40"
      >
        <InitialAvatar name={user.counselor?.name} initials={user.counselor ? undefined : user.initials} className="size-10 [&>span]:text-body" />
        <ChevronDown className={cn("size-4 text-ink-soft transition-transform duration-300", open && "rotate-180")} />
        <span className="sr-only">Menu profil</span>
      </button>

      {open && (
        <div
          id={menuId}
          role="menu"
          aria-label="Menu profil"
          onKeyDown={onMenuKey}
          className={cn(
            "absolute top-[calc(100%+8px)] z-50 flex w-[288px] animate-scale-in flex-col gap-3 rounded-2xl border border-line bg-surface p-4 shadow-menu",
            align === "right" ? "right-0 origin-top-right" : "left-0 origin-top-left",
          )}
        >
          <ProfileSummary user={user} />
          <PrivacyLine user={user} />
          <div className="flex flex-col border-t border-line pt-2">
            {LINKS[user.role].map((l) => (
              <Link
                key={l.href}
                href={l.href}
                role="menuitem"
                onClick={() => setOpen(false)}
                className="rounded-xl px-3 py-2.5 text-ink outline-none transition-colors hover:bg-purple-tint focus-visible:bg-purple-tint"
              >
                {l.label}
              </Link>
            ))}
          </div>
          <div className="border-t border-line pt-2">
            <button
              type="button"
              role="menuitem"
              onClick={logout}
              disabled={busy}
              className="flex w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-2.5 font-semibold text-emergency outline-none transition-colors hover:bg-emergency-bg focus-visible:bg-emergency-bg disabled:opacity-60"
            >
              {busy ? <Loader2 className="size-5 animate-spin" /> : <LogOut className="size-5" />}
              Keluar akun
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
