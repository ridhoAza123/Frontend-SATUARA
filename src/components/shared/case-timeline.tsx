import { Badge } from "@/components/ui/badge";
import { IconCentang } from "@/components/icons/satuara-icons";
import { CASE_STAGES, type CaseStage, type StageEvent } from "@/lib/api/types";
import { cn, formatTanggal } from "@/lib/utils";
import { STAGE_LABEL } from "./bits";

const DESC: Record<CaseStage, { current: string; done: string }> = {
  diterima: { current: "Konselor pilihanmu menerima laporan.", done: "Konselor pilihanmu menerima laporan." },
  divalidasi: { current: "Unit resmi kampus sedang memvalidasi.", done: "Unit resmi kampus sudah memvalidasi." },
  ditindaklanjuti: { current: "Unit resmi kampus sedang menindaklanjuti.", done: "Tindak lanjut sudah dilakukan." },
  selesai: { current: "Penanganan laporan selesai.", done: "Penanganan laporan selesai." },
};

/** Tahap laporan (F11) - Diterima → Divalidasi → Ditindaklanjuti → Selesai */
export function CaseTimeline({ stage, history }: { stage: CaseStage; history: StageEvent[] }) {
  const cur = CASE_STAGES.indexOf(stage);
  return (
    <ol className="flex flex-col">
      {CASE_STAGES.map((s, i) => {
        const done = i < cur || (s === "selesai" && stage === "selesai");
        const current = i === cur && stage !== "selesai";
        const last = i === CASE_STAGES.length - 1;
        const ev = history.filter((h) => h.stage === s).at(-1);
        return (
          <li key={s} className="stagger flex animate-fade-up gap-4" style={{ "--i": i } as React.CSSProperties}>
            <div className="flex w-8 flex-col items-center gap-1">
              {done ? (
                <span
                  className="stagger flex size-8 shrink-0 animate-pop items-center justify-center rounded-full bg-success-bg text-success"
                  style={{ "--i": i, "--base-delay": "150ms" } as React.CSSProperties}
                >
                  <IconCentang className="w-3.5" />
                </span>
              ) : current ? (
                <span className="flex size-8 shrink-0 animate-pulse-ring items-center justify-center rounded-full border-4 border-soft-purple bg-primary">
                  <span className="size-2 rounded-full bg-white" />
                </span>
              ) : (
                <span className="size-8 shrink-0 rounded-full border border-line-strong bg-surface" />
              )}
              {!last && (
                <span className="relative w-0.5 flex-1 bg-line" aria-hidden>
                  {i < cur && (
                    <span
                      className="stagger absolute inset-0 origin-top animate-grow-y bg-success/50"
                      style={{ "--i": i, "--base-delay": "250ms" } as React.CSSProperties}
                    />
                  )}
                </span>
              )}
            </div>
            <div className={cn("flex min-w-0 flex-col gap-1 pt-1", !last && "pb-4")}>
              <div className="flex flex-wrap items-center gap-2">
                <span className={cn(current ? "font-semibold text-ink" : done ? "text-ink" : "text-ink-soft")}>{STAGE_LABEL[s]}</span>
                {current && <Badge variant="ungu">Tahap saat ini</Badge>}
              </div>
              {!last || done ? (
                <p className="text-small text-ink-soft">
                  {done || current ? `${ev ? `${formatTanggal(ev.at)} · ` : ""}${current ? DESC[s].current : DESC[s].done}` : "Belum dimulai"}
                </p>
              ) : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
