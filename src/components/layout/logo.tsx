import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

/**
 * Logo SATUARA dari folder image (perisai + wordmark).
 * - variant "horizontal": navbar / sidebar
 * - variant "full": dengan tagline "Satu Pintu, Setiap Suara Berarti."
 */
export function Logo({
  href = "/",
  variant = "horizontal",
  className,
  priority,
}: {
  href?: string | null;
  variant?: "horizontal" | "full" | "mark";
  className?: string;
  priority?: boolean;
}) {
  const img =
    variant === "full" ? (
      <Image src="/brand/logo-full.webp" alt="SATUARA - Satu Pintu, Setiap Suara Berarti" width={776} height={229} priority={priority} className={cn("h-14 w-auto self-start object-contain", className)} />
    ) : variant === "mark" ? (
      <Image src="/brand/logo-mark.png" alt="SATUARA" width={242} height={229} priority={priority} className={cn("h-12 w-auto self-start object-contain", className)} />
    ) : (
      <Image src="/brand/logo-horizontal.png" alt="SATUARA" width={869} height={229} priority={priority} className={cn("h-11 w-auto self-start object-contain", className)} />
    );
  if (!href) return img;
  return (
    <Link href={href} aria-label="SATUARA - halaman utama" className="inline-flex shrink-0 items-center">
      {img}
    </Link>
  );
}
