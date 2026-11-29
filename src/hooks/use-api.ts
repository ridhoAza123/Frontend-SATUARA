"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { pesanError } from "@/lib/api/client";

/**
 * Hook sederhana untuk memanggil service.
 * (Bila nanti butuh cache/refetch otomatis, bisa diganti TanStack Query
 * tanpa mengubah service.)
 */
export function useApi<T>(fn: () => Promise<T>, deps: unknown[] = []) {
  const [data, setData] = useState<T | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const fnRef = useRef(fn);
  fnRef.current = fn;

  const refetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fnRef.current();
      setData(res);
      return res;
    } catch (e) {
      setError(pesanError(e));
      return undefined;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refetch();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return { data, setData, error, loading, refetch };
}
