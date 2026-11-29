"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { pesanError } from "@/lib/api/client";
import type { Counselor, DraftUpdate, ReportDraft } from "@/lib/api/types";
import { facultyService, reportService } from "@/services";

interface DraftCtx {
  draft: ReportDraft | null;
  counselor: Counselor | null;
  loading: boolean;
  saving: boolean;
  error: string | null;
  /** Ubah draf lokal; disimpan otomatis ke server setelah jeda singkat. */
  patch: (update: DraftUpdate) => void;
  /** Simpan segera (mis. saat tombol "Simpan draf" / "Lanjut"). */
  saveNow: (update?: DraftUpdate) => Promise<ReportDraft | null>;
  setDraft: (d: ReportDraft | null) => void;
}

const Ctx = createContext<DraftCtx | null>(null);
const AUTOSAVE_MS = 1200;

export function ReportDraftProvider({ children }: { children: ReactNode }) {
  const [draft, setDraft] = useState<ReportDraft | null>(null);
  const [counselor, setCounselor] = useState<Counselor | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pending = useRef<DraftUpdate>({});
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    reportService
      .getDraft()
      .then(setDraft)
      .catch((e) => setError(pesanError(e)))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!draft?.counselorId) {
      setCounselor(null);
      return;
    }
    if (counselor?.id === draft.counselorId) return;
    facultyService.counselor(draft.counselorId).then(setCounselor).catch(() => setCounselor(null));
  }, [draft?.counselorId, counselor?.id]);

  const flush = useCallback(async () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    const update = pending.current;
    pending.current = {};
    if (!Object.keys(update).length) return null;
    setSaving(true);
    setError(null);
    try {
      const saved = await reportService.saveDraft(update);
      // Pertahankan perubahan lokal yang terjadi selama request berlangsung.
      setDraft((cur) => ({ ...saved, ...(cur ? pickLocal(cur, pending.current) : {}) }));
      return saved;
    } catch (e) {
      setError(pesanError(e));
      pending.current = { ...update, ...pending.current };
      return null;
    } finally {
      setSaving(false);
    }
  }, []);

  const patch = useCallback(
    (update: DraftUpdate) => {
      pending.current = { ...pending.current, ...update };
      setDraft((cur) => ({ ...(cur ?? emptyLocalDraft()), ...update }));
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => void flush(), AUTOSAVE_MS);
    },
    [flush],
  );

  const saveNow = useCallback(
    async (update?: DraftUpdate) => {
      if (update) {
        pending.current = { ...pending.current, ...update };
        setDraft((cur) => ({ ...(cur ?? emptyLocalDraft()), ...update }));
      }
      if (!Object.keys(pending.current).length && draft) return draft;
      return flush();
    },
    [flush, draft],
  );

  // Simpan sisa perubahan saat meninggalkan halaman laporan.
  useEffect(() => () => void flush(), [flush]);

  return <Ctx.Provider value={{ draft, counselor, loading, saving, error, patch, saveNow, setDraft }}>{children}</Ctx.Provider>;
}

function emptyLocalDraft(): ReportDraft {
  return {
    id: "",
    facultyId: null,
    counselorId: null,
    incident: { location: "", activity: "", story: "", urgency: null },
    evidence: [],
    witnesses: [],
    witnessConsent: false,
    lastStep: "konselor",
    updatedAt: new Date().toISOString(),
  };
}

function pickLocal(cur: ReportDraft, pend: DraftUpdate): Partial<ReportDraft> {
  const out: Partial<ReportDraft> = {};
  for (const k of Object.keys(pend) as (keyof DraftUpdate)[]) {
    (out as Record<string, unknown>)[k] = cur[k];
  }
  return out;
}

export function useReportDraft() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useReportDraft harus dipakai di dalam ReportDraftProvider");
  return v;
}
