import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/** Varian mengikuti komponen desain "Tombol/*". */
const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap font-semibold transition-[color,background-color,border-color,box-shadow,transform] duration-300 ease-soft hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.97] outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-6 cursor-pointer",
  {
    variants: {
      variant: {
        /** Tombol/Utama */
        default: "shine bg-primary text-primary-foreground shadow-[0_6px_16px_rgb(109_91_208/0.25)] hover:bg-primary-pressed hover:shadow-[0_10px_24px_rgb(109_91_208/0.35)] active:bg-primary-pressed",
        /** Tombol/Outline */
        outline: "border border-primary bg-surface text-on-soft hover:bg-purple-tint hover:shadow-soft",
        /** Tombol/Ghost */
        ghost: "text-on-soft hover:bg-purple-tint",
        /** Tombol/Netral */
        neutral: "border border-line-strong bg-surface text-ink hover:bg-page",
        secondary: "bg-purple-tint text-on-soft hover:bg-soft-purple",
        destructive: "bg-emergency text-white hover:bg-emergency/90",
        link: "text-on-soft underline-offset-4 hover:translate-y-0 hover:underline",
      },
      size: {
        default: "h-12 rounded-xl px-6 text-body",
        sm: "h-10 rounded-xl px-4 text-body",
        xs: "h-9 rounded-lg px-3 text-small",
        icon: "size-12 rounded-xl",
      },
      shape: {
        default: "",
        pill: "rounded-full",
      },
    },
    defaultVariants: { variant: "default", size: "default", shape: "default" },
  },
);

function Button({
  className,
  variant,
  size,
  shape,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> & VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "button";
  return <Comp data-slot="button" className={cn(buttonVariants({ variant, size, shape, className }))} {...props} />;
}

export { Button, buttonVariants };
