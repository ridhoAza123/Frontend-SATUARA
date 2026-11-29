import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/** Badge/* - pil kecil, teks 14 semibold */
const badgeVariants = cva(
  "inline-flex w-fit shrink-0 items-center justify-center gap-1 whitespace-nowrap rounded-full px-3 py-1 text-small font-semibold [&>svg]:size-4",
  {
    variants: {
      variant: {
        ungu: "bg-soft-purple text-on-soft",
        info: "bg-ice-blue text-info",
        tint: "border border-soft-purple bg-purple-tint text-on-soft",
        selesai: "bg-success-bg text-success",
        menunggu: "bg-pending-bg text-pending",
        darurat: "bg-emergency-bg text-emergency",
        outline: "border border-line bg-surface text-ink",
      },
    },
    defaultVariants: { variant: "ungu" },
  },
);

function Badge({
  className,
  variant,
  asChild = false,
  ...props
}: React.ComponentProps<"span"> & VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "span";
  return <Comp data-slot="badge" className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
