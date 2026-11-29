import * as React from "react";
import { cn } from "@/lib/utils";

/** Input/Teks - tinggi 48, radius 12, border #8c93a3 */
function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "flex h-12 w-full min-w-0 rounded-xl border border-input bg-surface px-4 py-3 text-body text-ink outline-none transition-[color,box-shadow,border-color] placeholder:text-ink-soft",
        "focus-visible:border-primary focus-visible:ring-[3px] focus-visible:ring-ring/25",
        "aria-invalid:border-emergency aria-invalid:ring-emergency/20 disabled:cursor-not-allowed disabled:opacity-50",
        "file:border-0 file:bg-transparent file:text-small file:font-medium",
        className,
      )}
      {...props}
    />
  );
}

export { Input };
