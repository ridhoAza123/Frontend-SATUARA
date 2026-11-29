import Link from "next/link";
import { EMERGENCY_STRIP_CONTACT } from "@/lib/constants";

/** Strip darurat - selalu terlihat di layar penting (PRD H). */
export function EmergencyStrip() {
  return (
    <div role="note" className="bg-emergency-bg px-4 py-2 text-center text-small text-emergency">
      Butuh bantuan segera? Hubungi{" "}
      <Link href="/#bantuan" className="font-semibold underline-offset-2 hover:underline">
        {EMERGENCY_STRIP_CONTACT}
      </Link>
      . SATUARA bukan layanan darurat.
    </div>
  );
}
