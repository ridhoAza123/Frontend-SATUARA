import Link from "next/link";
import { ChevronLeft, Loader2 } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import type { CaseStage, Counselor, Urgency } from "@/lib/api/types";
import { cn, inisial } from "@/lib/utils";

export const STAGE_LABEL: Record<CaseStage, string> = {
  diterima: "Diterima",
  divalidasi: "Divalidasi",
  ditindaklanjuti: "Ditindaklanjuti",
  selesai: "Selesai",
};

const STAGE_VARIANT = {
  diterima: "ungu",
  divalidasi: "info",
  ditindaklanjuti: "tint",
  selesai: "selesai",
} as const;

export function StageBadge({ stage, className }: { stage: CaseStage; className?: string }) {
  return (
    <Badge variant={STAGE_VARIANT[stage]} className={className}>
      {STAGE_LABEL[stage]}
    </Badge>
  );
}

export function UrgencyBadge({ urgency }: { urgency: Urgency }) {
  if (urgency === "mendesak") return <Badge variant="darurat">Mendesak</Badge>;
  return <span className="text-body text-ink-soft">Tidak mendesak</span>;
}

/** Lingkaran ikon ungu muda (dipakai di kartu fitur & daftar). */
export function IconCircle({ children, size = 56, className }: { children: React.ReactNode; size?: 40 | 48 | 56 | 64; className?: string }) {
  const s = { 40: "size-10", 48: "size-12", 56: "size-14", 64: "size-16" }[size];
  return <div className={cn("flex shrink-0 items-center justify-center rounded-full bg-soft-purple text-on-soft", s, className)}>{children}</div>;
}

export function NumberCircle({ n, size = 40, className }: { n: number; size?: 28 | 32 | 40; className?: string }) {
  const s = { 28: "size-7 text-small", 32: "size-8 text-body", 40: "size-10 text-h3" }[size];
  return <div className={cn("flex shrink-0 items-center justify-center rounded-full bg-soft-purple font-semibold text-on-soft", s, className)}>{n}</div>;
}

export function BulletList({ items, className }: { items: React.ReactNode[]; className?: string }) {
  return (
    <ul className={cn("flex flex-col gap-3", className)}>
      {items.map((it, i) => (
        <li key={i} className="flex gap-3 text-ink">
          <span className="mt-[9px] size-1.5 shrink-0 rounded-full bg-primary" aria-hidden />
          <span>{it}</span>
        </li>
      ))}
    </ul>
  );
}

export function InitialAvatar({ name, initials, className }: { name?: string; initials?: string; className?: string }) {
  return (
    <Avatar className={className}>
      <AvatarFallback>{initials ?? (name ? inisial(name) : "··")}</AvatarFallback>
    </Avatar>
  );
}

export function CounselorChip({ counselor, label, inline }: { counselor: Counselor; label?: string; inline?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <InitialAvatar name={counselor.name} />
      <div className="min-w-0">
        {label && <p className="text-small text-ink-soft">{label}</p>}
        {inline ? (
          <p className="font-semibold text-ink">
            {counselor.name} · {counselor.unit}
          </p>
        ) : (
          <>
            <p className="font-semibold text-ink">{counselor.name}</p>
            <p className="text-small text-ink-soft">{counselor.unit}</p>
          </>
        )}
      </div>
    </div>
  );
}

export function BackLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="inline-flex w-fit items-center gap-2 font-semibold text-on-soft hover:underline">
      <ChevronLeft className="size-5" />
      {children}
    </Link>
  );
}

export function PageTitle({ title, description, className }: { title: React.ReactNode; description?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <h1 className="text-[28px] leading-9 font-bold text-ink md:text-h1">{title}</h1>
      {description && <p className="text-ink-soft">{description}</p>}
    </div>
  );
}

export function LoadingBlock({ label = "Memuat…", className }: { label?: string; className?: string }) {
  return (
    <div role="status" className={cn("flex items-center justify-center gap-2 py-16 text-ink-soft", className)}>
      <Loader2 className="size-5 animate-spin" /> {label}
    </div>
  );
}

export function ErrorBlock({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="rounded-2xl border border-emergency/30 bg-emergency-bg p-6 text-emergency">
      <p className="font-semibold">Ada kendala saat memuat data.</p>
      <p className="mt-1 text-small">{message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="mt-3 text-small font-semibold underline">
          Coba lagi
        </button>
      )}
    </div>
  );
}

/**
 * Label section berbentuk pil (gaya brand board SATUARA).
 * tone "purple" = empati & dukungan, "blue" = rasa aman & kepercayaan.
 */
export function SectionLabel({ children, tone = "purple", className }: { children: React.ReactNode; tone?: "purple" | "blue"; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex w-fit items-center gap-2 rounded-full px-4 py-1.5 text-small font-semibold text-navy",
        tone === "purple" ? "bg-soft-purple" : "bg-ice-blue",
        className,
      )}
    >
      <span aria-hidden className={cn("size-1.5 rounded-full", tone === "purple" ? "bg-primary" : "bg-info")} />
      {children}
    </span>
  );
}
