"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { Loader2, LogOut, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "./logo";
import { ProfileMenu, ProfileSummary, useLogout } from "./profile-menu";
import { PUBLIC_NAV, STUDENT_NAV } from "@/lib/constants";
import { useSession } from "@/hooks/use-session";
import { cn } from "@/lib/utils";

type NavItem = { href: string; label: string };

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  if (href.includes("#")) return false;
  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavLinks({ items, pathname, onNavigate, vertical }: { items: readonly NavItem[]; pathname: string; onNavigate?: () => void; vertical?: boolean }) {
  return (
    <nav aria-label="Navigasi utama" className={cn(vertical ? "flex flex-col gap-1" : "hidden items-center gap-8 lg:flex")}>
      {items.map((it) => {
        const active = isActive(pathname, it.href);
        return (
          <Link
            key={it.href}
            href={it.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "text-body transition-colors hover:text-ink",
              !vertical &&
                "relative py-1 after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:origin-left after:scale-x-0 after:rounded-full after:bg-primary after:transition-transform after:duration-300 hover:after:scale-x-100",
              !vertical && active && "after:scale-x-100",
              active ? "font-semibold text-ink" : "text-ink-soft",
              vertical && "rounded-xl px-4 py-3 hover:bg-purple-tint",
              vertical && active && "bg-purple-tint text-on-soft",
            )}
          >
            {it.label}
          </Link>
        );
      })}
    </nav>
  );
}

function useScrolled(offset = 8) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > offset);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, [offset]);
  return scrolled;
}

function Shell({ children, mobile }: { children: React.ReactNode; mobile: React.ReactNode }) {
  const scrolled = useScrolled();
  return (
    <header
      className={cn(
        "sticky top-0 z-30 transition-[background-color,box-shadow] duration-300",
        scrolled ? "bg-surface/85 shadow-[0_6px_24px_rgb(52_64_92/0.07)] backdrop-blur-md" : "bg-surface",
      )}
    >
      {/* Garis gradasi Soft Purple → biru logo → Soft Purple */}
      <span aria-hidden className="brand-hairline absolute inset-x-0 bottom-0 h-px" />
      <div className="container-page flex h-[72px] items-center justify-between gap-4">{children}</div>
      {mobile}
    </header>
  );
}

/** Bagian profil + tombol keluar di menu ponsel. */
function MobileProfile() {
  const { user } = useSession();
  const { logout, busy } = useLogout(user?.role === "konselor" ? "/login" : "/");
  if (!user) return null;
  return (
    <div className="mt-3 flex flex-col gap-2 border-t border-line pt-3">
      <ProfileSummary user={user} className="px-4 py-1" />
      <button
        type="button"
        onClick={logout}
        disabled={busy}
        className="flex w-full cursor-pointer items-center gap-2 rounded-xl px-4 py-3 font-semibold text-emergency hover:bg-emergency-bg disabled:opacity-60"
      >
        {busy ? <Loader2 className="size-5 animate-spin" /> : <LogOut className="size-5" />} Keluar akun
      </button>
    </div>
  );
}

/** Navbar publik (landing, panduan). Bila sudah login (mis. konselor), tampilkan profil, bukan tombol masuk. */
export function PublicNavbar() {
  const pathname = usePathname();
  const { user } = useSession();
  const [open, setOpen] = useState(false);
  // Belum login → tombol masuk; konselor → ke dasbor; admin belum punya halaman khusus.
  const home = !user
    ? { href: "/login", label: "Masuk dengan akun UB" }
    : user.role === "konselor"
      ? { href: "/konselor", label: "Buka dasbor" }
      : null;
  return (
    <Shell
      mobile={
        open && (
          <div className="animate-fade-in border-t border-line bg-surface px-4 py-3 lg:hidden">
            <NavLinks items={PUBLIC_NAV} pathname={pathname} vertical onNavigate={() => setOpen(false)} />
            {home && (
              <Button asChild shape="pill" className="mt-3 w-full">
                <Link href={home.href}>{home.label}</Link>
              </Button>
            )}
            <MobileProfile />
          </div>
        )
      }
    >
      <Logo priority />
      <NavLinks items={PUBLIC_NAV} pathname={pathname} />
      <div className="flex items-center gap-3">
        {home && (
          <Button asChild shape="pill" className="hidden sm:inline-flex">
            <Link href={home.href}>{home.label}</Link>
          </Button>
        )}
        {user && <ProfileMenu className="hidden lg:block" />}
        <Button variant="ghost" size="icon" className="lg:hidden" aria-label={open ? "Tutup menu" : "Buka menu"} onClick={() => setOpen((o) => !o)}>
          {open ? <X /> : <Menu />}
        </Button>
      </div>
    </Shell>
  );
}

/** Navbar mahasiswa (setelah login). */
export function StudentNavbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  return (
    <Shell
      mobile={
        open && (
          <div className="animate-fade-in border-t border-line bg-surface px-4 py-3 lg:hidden">
            <NavLinks items={STUDENT_NAV} pathname={pathname} vertical onNavigate={() => setOpen(false)} />
            <MobileProfile />
          </div>
        )
      }
    >
      <Logo href="/beranda" priority />
      <NavLinks items={STUDENT_NAV} pathname={pathname} />
      <div className="flex items-center gap-3 sm:gap-4">
        <ProfileMenu className="hidden lg:block" />
        <Button variant="ghost" size="icon" className="lg:hidden" aria-label={open ? "Tutup menu" : "Buka menu"} onClick={() => setOpen((o) => !o)}>
          {open ? <X /> : <Menu />}
        </Button>
      </div>
    </Shell>
  );
}
