"use client";

import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export interface SignaturePadHandle {
  clear: () => void;
  isEmpty: () => boolean;
  toDataURL: () => string;
}

/** Area tanda tangan berbasis canvas (mouse, sentuh, stylus). */
export const SignaturePad = forwardRef<SignaturePadHandle, { className?: string; onChange?: (empty: boolean) => void; id?: string }>(
  function SignaturePad({ className, onChange, id }, ref) {
    const canvas = useRef<HTMLCanvasElement>(null);
    const drawing = useRef(false);
    const last = useRef<{ x: number; y: number } | null>(null);
    const [empty, setEmpty] = useState(true);

    const resize = useCallback(() => {
      const c = canvas.current;
      if (!c) return;
      const ratio = window.devicePixelRatio || 1;
      const { width, height } = c.getBoundingClientRect();
      c.width = Math.round(width * ratio);
      c.height = Math.round(height * ratio);
      const ctx = c.getContext("2d")!;
      ctx.scale(ratio, ratio);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = "#1e2a4a";
      setEmpty(true);
      onChange?.(true);
    }, [onChange]);

    useEffect(() => {
      resize();
      window.addEventListener("resize", resize);
      return () => window.removeEventListener("resize", resize);
    }, [resize]);

    const pos = (e: React.PointerEvent<HTMLCanvasElement>) => {
      const r = e.currentTarget.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };

    useImperativeHandle(ref, () => ({
      clear: () => {
        const c = canvas.current;
        if (!c) return;
        c.getContext("2d")!.clearRect(0, 0, c.width, c.height);
        setEmpty(true);
        onChange?.(true);
      },
      isEmpty: () => empty,
      toDataURL: () => canvas.current?.toDataURL("image/png") ?? "",
    }));

    return (
      <div className={cn("relative h-40 overflow-hidden rounded-xl border border-input bg-page dark:bg-[#f4f3fa]", className)}>
        {empty && <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-ink-soft dark:text-[#5b6478]">Tanda tangan di sini</span>}
        <span className="pointer-events-none absolute inset-x-8 bottom-8 h-px bg-[#c9cdd6]" aria-hidden />
        <canvas
          id={id}
          ref={canvas}
          aria-label="Area tanda tangan"
          className="relative size-full cursor-crosshair touch-none"
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            drawing.current = true;
            last.current = pos(e);
          }}
          onPointerMove={(e) => {
            if (!drawing.current || !last.current) return;
            const ctx = e.currentTarget.getContext("2d")!;
            const p = pos(e);
            ctx.beginPath();
            ctx.moveTo(last.current.x, last.current.y);
            ctx.lineTo(p.x, p.y);
            ctx.stroke();
            last.current = p;
            if (empty) {
              setEmpty(false);
              onChange?.(false);
            }
          }}
          onPointerUp={() => {
            drawing.current = false;
            last.current = null;
          }}
          onPointerLeave={() => {
            drawing.current = false;
            last.current = null;
          }}
        />
      </div>
    );
  },
);
