"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";

export const THEME_KEY = "satuara-theme";

/**
 * Skrip kecil yang dijalankan di <head> sebelum halaman tampil, agar tema
 * tersimpan (atau preferensi sistem) langsung dipakai tanpa kedip putih.
 */
export const themeInitScript = `(function(){try{var t=localStorage.getItem("${THEME_KEY}");var d=t?t==="dark":window.matchMedia("(prefers-color-scheme: dark)").matches;if(d)document.documentElement.classList.add("dark");}catch(e){}})();`;

function applyTheme(dark: boolean) {
  const root = document.documentElement;
  root.classList.add("theme-transition");
  root.classList.toggle("dark", dark);
  window.setTimeout(() => root.classList.remove("theme-transition"), 400);
  try {
    localStorage.setItem(THEME_KEY, dark ? "dark" : "light");
  } catch {}
}

/** Tombol bulat untuk berganti mode terang/gelap. */
export function ThemeToggle({ className }: { className?: string }) {
  const [dark, setDark] = useState<boolean | null>(null);

  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);

  const label = dark ? "Aktifkan mode terang" : "Aktifkan mode gelap";
  return (
    <button
      type="button"
      onClick={() => {
        const next = !document.documentElement.classList.contains("dark");
        applyTheme(next);
        setDark(next);
      }}
      aria-label={label}
      title={label}
      className={cn(
        "relative inline-flex size-10 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full text-on-soft transition-colors duration-300 hover:bg-purple-tint focus-visible:ring-[3px] focus-visible:ring-ring/40 focus-visible:outline-none",
        className,
      )}
    >
      <Sun className={cn("absolute size-5 transition-all duration-500 ease-soft", dark ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-50 opacity-0")} />
      <Moon className={cn("absolute size-5 transition-all duration-500 ease-soft", dark ? "rotate-90 scale-50 opacity-0" : "rotate-0 scale-100 opacity-100")} />
    </button>
  );
}
