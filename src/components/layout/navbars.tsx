"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { Loader2, LogOut, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme-toggle";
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

/** Kelas kaca bersama: dipakai navbar, sidebar & tab bar konselor agar gayanya seragam. */
export const glass = {
  rest: "border-line/70 bg-surface/65 shadow-[0_4px_18px_rgb(76_59_176/0.06)] backdrop-blur-xl",
  raised: "border-lavender/50 bg-surface/85 shadow-[0_12px_32px_rgb(76_59_176/0.14)] backdrop-blur-xl",
};

/**
 * Navbar melayang (floating glass). Header transparan; hanya kapsul & panel menu
 * yang bisa diklik agar konten di sisi kiri/kanan tetap bisa disentuh.
 */
export function FloatingHeader({
  children,
  mobile,
  className,
  shrinkOnScroll,
}: {
  children: React.ReactNode;
  mobile?: React.ReactNode;
  className?: string;
  /** Kapsul mengecil (lebih ramping & pendek) saat halaman di-scroll, dipakai di landing page. */
  shrinkOnScroll?: boolean;
}) {
  const scrolled = useScrolled();
  const compact = shrinkOnScroll && scrolled;
  return (
    <header
      data-compact={compact || undefined}
      className={cn(
        "group/nav pointer-events-none sticky top-0 z-30 px-3 transition-[padding] duration-500 ease-soft sm:px-4",
        compact ? "pt-2 sm:pt-2.5" : "pt-3 sm:pt-4",
        className,
      )}
    >
      <div
        className={cn(
          "pointer-events-auto relative mx-auto w-full rounded-full border transition-[max-width,background-color,box-shadow,border-color] duration-500 ease-soft",
          compact ? cn("max-w-[960px]", glass.raised) : scrolled ? cn("max-w-[1120px]", glass.raised) : cn("max-w-[1232px]", glass.rest),
        )}
      >
        <div
          className={cn(
            "flex items-center justify-between gap-4 pr-2 pl-5 transition-[height,padding] duration-500 ease-soft sm:pl-6",
            compact ? "h-[52px] sm:pl-5" : "h-16",
          )}
        >
          {children}
        </div>
      </div>
      {mobile && (
        <div
          className={cn(
            // Melayang di atas konten (tidak mendorong halaman ke bawah).
            "pointer-events-auto absolute inset-x-3 top-full mx-auto mt-2 max-h-[calc(100dvh-110px)] max-w-[1232px] animate-scale-in origin-top overflow-y-auto rounded-2xl border border-line bg-surface/95 shadow-menu backdrop-blur-xl sm:inset-x-4 lg:hidden",
            "[&>div]:border-t-0 [&>div]:bg-transparent",
          )}
        >
          {mobile}
        </div>
      )}
    </header>
  );
}

/** Bagian profil + tombol keluar di menu ponsel. */
function MobileProfile() {
  const { user } = useSession();
  const { logout, busy } = useLogout(user && user.role !== "mahasiswa" ? "/login" : "/");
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
  // Belum login → tombol masuk; konselor → dasbor; admin → panel admin.
  const home = !user
    ? { href: "/login", label: "Masuk dengan akun UB" }
    : user.role === "konselor"
      ? { href: "/konselor", label: "Buka dasbor" }
      : user.role === "admin"
        ? { href: "/admin", label: "Buka panel admin" }
        : null;
  return (
    <FloatingHeader
      shrinkOnScroll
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
      <Logo priority className="transition-[height] duration-500 ease-soft group-data-[compact]/nav:h-8" />
      <NavLinks items={PUBLIC_NAV} pathname={pathname} />
      <div className="flex items-center gap-2 sm:gap-3">
        <ThemeToggle />
        {home && (
          <Button asChild shape="pill" className="hidden transition-[height,padding,color,background-color,box-shadow,transform] sm:inline-flex group-data-[compact]/nav:h-10 group-data-[compact]/nav:px-5">
            <Link href={home.href}>{home.label}</Link>
          </Button>
        )}
        {user && <ProfileMenu className="hidden lg:block" />}
        <Button variant="ghost" size="icon" className="rounded-full lg:hidden" aria-label={open ? "Tutup menu" : "Buka menu"} onClick={() => setOpen((o) => !o)}>
          {open ? <X /> : <Menu />}
        </Button>
      </div>
    </FloatingHeader>
  );
}

/** Navbar mahasiswa (setelah login). */
export function StudentNavbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  return (
    <FloatingHeader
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
      <div className="flex items-center gap-2 sm:gap-3">
        <ThemeToggle />
        <ProfileMenu className="hidden lg:block" />
        <Button variant="ghost" size="icon" className="rounded-full lg:hidden" aria-label={open ? "Tutup menu" : "Buka menu"} onClick={() => setOpen((o) => !o)}>
          {open ? <X /> : <Menu />}
        </Button>
      </div>
    </FloatingHeader>
  );
}
