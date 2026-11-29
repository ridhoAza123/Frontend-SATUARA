"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { IconDaftarCek, IconKirim, IconPerisaiGembok } from "@/components/icons/satuara-icons";
import { BackLink, BulletList, IconCircle, PageTitle } from "@/components/shared/bits";
import { Button } from "@/components/ui/button";
import { chatService } from "@/services";

const KARTU = [
  {
    icon: <IconDaftarCek className="size-6" />,
    title: "Yang bisa kamu siapkan",
    items: ["Lokasi kejadian", "Kegiatan yang sedang berlangsung saat itu", "Cerita singkat tentang apa yang terjadi", "Bukti, hingga 3", "Saksi, hingga 3"],
    note: "Belum lengkap? Kamu bisa menyimpan draf, dan konselormu bisa membantu.",
  },
  {
    icon: <IconKirim className="size-6" />,
    title: "Setelah kamu mengirim",
    items: [
      "Laporan masuk ke konselor pilihanmu.",
      "Validasi dan keputusan dilakukan unit resmi kampus.",
      "Kamu bisa memantau tahapnya dan chat dengan konselor.",
    ],
  },
  {
    icon: <IconPerisaiGembok className="size-6" />,
    title: "Siapa yang bisa melihat",
    items: [
      "Hanya konselor yang kamu pilih.",
      "Saksi hanya menerima link tanda tangan, tanpa namamu dan tanpa isi laporan.",
      "Tim pengembang tidak bisa melihat identitas atau laporanmu.",
    ],
  },
];

/** Layar persetujuan sebelum melapor (PRD H). */
export default function SebelumMelaporPage() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const didengar = async () => {
    setBusy(true);
    try {
      const conv = await chatService.startListening();
      router.push(`/chat?c=${conv.id}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container-page pt-12">
      <div className="mx-auto flex max-w-[800px] flex-col gap-8">
        <BackLink href="/beranda">Kembali ke Beranda</BackLink>
        <PageTitle
          title="Sebelum kamu melapor"
          description="Baca dulu agar kamu tahu apa yang akan terjadi. Tidak ada yang dikirim sebelum kamu menekan Kirim."
        />
        <div className="flex flex-col gap-4">
          {KARTU.map((k) => (
            <section key={k.title} className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-6 sm:flex-row sm:gap-6 md:p-8">
              <IconCircle>{k.icon}</IconCircle>
              <div className="flex flex-1 flex-col gap-3">
                <h2 className="text-h3 font-semibold text-ink">{k.title}</h2>
                <BulletList items={k.items} />
                {k.note && <p className="rounded-xl bg-purple-tint px-4 py-3 text-on-soft">{k.note}</p>}
              </div>
            </section>
          ))}
        </div>
        <div className="flex flex-col gap-4 sm:flex-row">
          <Button asChild>
            <Link href="/lapor/konselor">Aku siap melapor</Link>
          </Button>
          <Button variant="outline" onClick={didengar} disabled={busy}>
            {busy && <Loader2 className="size-5 animate-spin" />}
            Aku ingin didengar dulu
          </Button>
        </div>
      </div>
    </div>
  );
}
