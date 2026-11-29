import Link from "next/link";
import { Logo } from "@/components/layout/logo";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 px-4 text-center">
      <Logo />
      <h1 className="text-h2 font-semibold text-ink">Halaman tidak ditemukan</h1>
      <p className="max-w-md text-ink-soft">Alamat yang kamu buka tidak tersedia. Kamu bisa kembali ke beranda.</p>
      <Button asChild>
        <Link href="/">Kembali ke Beranda</Link>
      </Button>
    </main>
  );
}
