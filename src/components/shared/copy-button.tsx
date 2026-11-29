"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { useToast } from "@/components/ui/toaster";
import { cn } from "@/lib/utils";

/** Tombol kecil salin-ke-papan-klip dengan umpan balik visual. */
export function CopyButton({ value, label = "Salin", className }: { value: string; label?: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();
  return (
    <button
      type="button"
      aria-label={`${label} ${value}`}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setCopied(true);
          toast({ title: "Kode disalin", description: value });
          setTimeout(() => setCopied(false), 1800);
        } catch {
          toast({ kind: "error", title: "Tidak bisa menyalin", description: "Salin kode secara manual." });
        }
      }}
      className={cn(
        "inline-flex size-8 cursor-pointer items-center justify-center rounded-full text-on-soft transition-all duration-300 hover:bg-soft-purple active:scale-90",
        className,
      )}
    >
      {copied ? <Check className="size-4 animate-pop text-success" strokeWidth={3} /> : <Copy className="size-4" />}
    </button>
  );
}
