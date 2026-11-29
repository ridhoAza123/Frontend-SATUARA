import { IconGembok } from "@/components/icons/satuara-icons";
import { cn } from "@/lib/utils";

/** Catatan privasi - muncul di layar sensitif (login, formulir, chat). */
export function PrivacyNote({ children, className }: { children?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex items-start gap-3 rounded-xl bg-ice-blue px-4 py-3 text-info", className)}>
      <IconGembok className="mt-0.5 size-5 shrink-0" />
      <p className="text-body">{children ?? "Terenkripsi. Hanya konselor yang kamu pilih yang bisa membaca ini."}</p>
    </div>
  );
}
