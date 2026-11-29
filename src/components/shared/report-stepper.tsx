import { Fragment } from "react";
import { IconCentang } from "@/components/icons/satuara-icons";
import type { ReportStep } from "@/lib/api/types";
import { cn } from "@/lib/utils";

export const REPORT_STEPS: { key: ReportStep; label: string; href: string }[] = [
  { key: "konselor", label: "Konselor", href: "/lapor/konselor" },
  { key: "kejadian", label: "Kejadian", href: "/lapor/kejadian" },
  { key: "bukti", label: "Bukti", href: "/lapor/bukti" },
  { key: "saksi", label: "Saksi", href: "/lapor/saksi" },
  { key: "tinjau", label: "Tinjau", href: "/lapor/tinjau" },
];

export function stepIndex(step: ReportStep) {
  return REPORT_STEPS.findIndex((s) => s.key === step);
}

function Dot({ state, n }: { state: "done" | "current" | "todo"; n: number }) {
  if (state === "done")
    return (
      <span className="flex size-8 shrink-0 animate-pop items-center justify-center rounded-full bg-success-bg text-success">
        <IconCentang className="w-3.5" />
      </span>
    );
  return (
    <span
      className={cn(
        "flex size-8 shrink-0 items-center justify-center rounded-full font-semibold transition-colors duration-300",
        state === "current" ? "animate-pulse-ring bg-primary text-white" : "border border-line-strong bg-surface text-ink-soft",
      )}
    >
      {n}
    </span>
  );
}

/** Stepper horizontal (halaman Pilih Konselor). */
export function ReportStepperHorizontal({ current }: { current: ReportStep }) {
  const ci = stepIndex(current);
  return (
    <nav aria-label="Langkah laporan" className="rounded-2xl border border-line bg-surface px-4 py-4 md:px-8">
      <ol className="flex items-center gap-3 md:gap-4">
        {REPORT_STEPS.map((s, i) => (
          <Fragment key={s.key}>
            <li className="flex items-center gap-3" aria-current={i === ci ? "step" : undefined}>
              <Dot state={i < ci ? "done" : i === ci ? "current" : "todo"} n={i + 1} />
              <span className={cn("hidden sm:inline", i === ci ? "font-semibold text-ink" : i < ci ? "text-ink" : "text-ink-soft")}>{s.label}</span>
            </li>
            {i < REPORT_STEPS.length - 1 && (
              <li aria-hidden className="relative h-0.5 min-w-4 flex-1 overflow-hidden bg-line">
                {i < ci && <span className="absolute inset-0 origin-left animate-grow-x bg-success/50" />}
              </li>
            )}
          </Fragment>
        ))}
      </ol>
    </nav>
  );
}

/** Stepper vertikal (langkah Kejadian s.d. Tinjau). */
export function ReportStepperVertical({ current }: { current: ReportStep }) {
  const ci = stepIndex(current);
  return (
    <nav aria-label="Langkah laporan" className="rounded-2xl border border-line bg-surface p-6">
      <p className="text-small text-ink-soft">
        Langkah {ci + 1} dari {REPORT_STEPS.length}
      </p>
      <ol className="mt-4 flex flex-col gap-1">
        {REPORT_STEPS.map((s, i) => (
          <li key={s.key} aria-current={i === ci ? "step" : undefined}>
            <div className="flex items-center gap-3">
              <Dot state={i < ci ? "done" : i === ci ? "current" : "todo"} n={i + 1} />
              <span className={cn(i === ci ? "font-semibold text-ink" : i < ci ? "text-ink" : "text-ink-soft")}>{s.label}</span>
            </div>
            {i < REPORT_STEPS.length - 1 && <span aria-hidden className="mt-1 ml-[15px] block h-4 w-0.5 bg-line" />}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** Versi ringkas untuk layar ponsel. */
export function ReportStepperCompact({ current }: { current: ReportStep }) {
  const ci = stepIndex(current);
  return (
    <div className="flex flex-col gap-2 rounded-2xl border border-line bg-surface p-4">
      <p className="text-small text-ink-soft">
        Langkah {ci + 1} dari {REPORT_STEPS.length} · <span className="font-semibold text-ink">{REPORT_STEPS[ci]?.label}</span>
      </p>
      <div className="flex gap-1.5">
        {REPORT_STEPS.map((s, i) => (
          <span key={s.key} className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-purple-tint">
            {i <= ci && (
              <span
                className="stagger absolute inset-0 origin-left animate-grow-x rounded-full bg-primary"
                style={{ "--i": i } as React.CSSProperties}
              />
            )}
          </span>
        ))}
      </div>
    </div>
  );
}
