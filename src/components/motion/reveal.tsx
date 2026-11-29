"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

type Variant = "up" | "scale" | "left" | "right" | "fade";

interface RevealProps extends React.HTMLAttributes<HTMLElement> {
  as?: "div" | "section" | "li" | "ol" | "ul" | "header" | "article" | "span";
  variant?: Variant;
  /** Urutan untuk jeda bertingkat (× 90ms). */
  index?: number;
  /** Animasi hanya sekali (default) atau setiap kali masuk layar. */
  once?: boolean;
}

/** Elemen muncul halus saat masuk layar (IntersectionObserver, tanpa library). */
export function Reveal({ as: Tag = "div", variant = "up", index = 0, once = true, className, style, children, ...rest }: RevealProps) {
  const ref = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setVisible(true);
          if (once) io.disconnect();
        } else if (!once) {
          setVisible(false);
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [once]);

  const Comp = Tag as React.ElementType;
  return (
    <Comp
      ref={ref}
      data-variant={variant}
      className={cn("reveal", visible && "is-visible", className)}
      style={{ "--i": index, ...style } as React.CSSProperties}
      {...rest}
    >
      {children}
    </Comp>
  );
}

/** Angka yang menghitung naik saat terlihat (mis. statistik survei). */
export function CountUp({
  to,
  decimals = 0,
  duration = 1600,
  suffix = "",
  locale = "id-ID",
  className,
}: {
  to: number;
  decimals?: number;
  duration?: number;
  suffix?: string;
  locale?: string;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [value, setValue] = useState(0);
  const fmt = (n: number) => n.toLocaleString(locale, { minimumFractionDigits: decimals, maximumFractionDigits: decimals });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduce || typeof IntersectionObserver === "undefined") {
      setValue(to);
      return;
    }
    let raf = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const tick = (now: number) => {
          const p = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - p, 3);
          setValue(to * eased);
          if (p < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [to, duration]);

  return (
    <span ref={ref} className={cn("tabular-nums", className)}>
      {/* Pembaca layar langsung mendapat nilai akhir */}
      <span aria-hidden>{fmt(value)}{suffix}</span>
      <span className="sr-only">{fmt(to)}{suffix}</span>
    </span>
  );
}

/** Transisi masuk halaman. Dipakai di template.tsx agar diputar ulang tiap navigasi. */
export function PageTransition({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("animate-page", className)}>{children}</div>;
}
