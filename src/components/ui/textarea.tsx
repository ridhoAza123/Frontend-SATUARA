import * as React from "react";
import { cn } from "@/lib/utils";

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex min-h-40 w-full rounded-xl border border-input bg-surface px-4 py-3 text-body text-ink outline-none transition-[color,box-shadow,border-color] placeholder:text-ink-soft",
        "focus-visible:border-primary focus-visible:ring-[3px] focus-visible:ring-ring/25 aria-invalid:border-emergency disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

export { Textarea };
