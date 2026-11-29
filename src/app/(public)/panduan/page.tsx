import type { Metadata } from "next";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { IconChatHati, IconDaftarCek, IconPerisaiGembok } from "@/components/icons/satuara-icons";
import { Button } from "@/components/ui/button";
import { BulletList, IconCircle, NumberCircle, PageTitle } from "@/components/shared/bits";

export const metadata: Metadata = { title: "Panduan" };

const LANGKAH = [
  { t: "Masuk dengan akun UB", d: "Login dengan akun Google email UB (…@ub.ac.id atau …@student.ub.ac.id). Email di luar domain UB otomatis ditolak. Email disimpan dalam bentuk tersamar dan tidak bisa dihubungkan tim pengembang dengan laporanmu." },
  { t: "Pilih jalurmu", d: "Ingin didengar dulu? Chat dengan konselor unit tanpa membuat laporan. Ingin melapor? Lanjut ke langkah berikutnya." },
  { t: "Pilih fakultas dan konselor", d: "Daftar konselor mengikuti fakultasmu, lengkap dengan ketersediaan hari ini. Pilih satu yang membuatmu nyaman." },
  { t: "Isi laporan bertahap", d: "Kejadian, bukti (hingga 3), dan saksi (hingga 3). Semua bisa disimpan sebagai draf dan diubah sebelum dikirim." },
  { t: "Pantau dan berkomunikasi", d: "Lihat tahap laporanmu (Diterima, Divalidasi, Ditindaklanjuti, Selesai) dan chat langsung dengan konselormu." },
];

const HAK = [
  "Kamu boleh berhenti kapan saja dan menyimpan draf tanpa harus mengulang cerita.",
  "Kamu memilih sendiri konselor yang menangani laporanmu.",
  "Kamu tidak akan ditanya \"kenapa\". Pertanyaan formulir hanya bersifat faktual.",
  "Kamu bisa melihat perkembangan laporan dan batas waktu penanganannya kapan saja.",
  "Kamu boleh hanya bercerita tanpa membuat laporan.",
];

const FAQ = [
  {
    q: "Siapa yang bisa melihat laporanku?",
    a: "Hanya konselor yang kamu pilih. Isi laporan, bukti, dan pesan dienkripsi saat disimpan dan saat dikirim. Setiap akses dicatat di log audit.",
  },
  {
    q: "Apakah saksi tahu nama atau isi laporanku?",
    a: "Tidak. Saksi hanya menerima link tanda tangan sekali pakai. Email dan halaman tanda tangan tidak memuat namamu maupun isi laporan. Link baru dikirim setelah kamu menyetujuinya.",
  },
  {
    q: "Apakah tim pengembang bisa melihat identitasku?",
    a: "Tidak. Email login disimpan dalam bentuk tersamar (hash), dan sistem dirancang agar tim pengembang tidak bisa menghubungkan identitas login dengan laporan.",
  },
  {
    q: "Siapa yang memutuskan hasil laporanku?",
    a: "Validasi, keputusan, dan sanksi tetap dilakukan unit resmi kampus. SATUARA membantu langkah awal dan pendampingan, tidak menilai benar atau salahnya laporan.",
  },
  {
    q: "Bagaimana kalau buktiku belum lengkap?",
    a: "Tidak apa-apa. Simpan sebagai draf, atau kirim apa yang ada. Konselormu bisa membantu melengkapinya.",
  },
  {
    q: "Bagaimana cara keluar akun dengan aman?",
    a: "Klik avatar di pojok kanan atas (atau buka menu di ponsel), lalu pilih \"Keluar akun\". Sesi dihapus dan data sementara di tab ini ikut dibersihkan, cocok bila kamu memakai perangkat bersama.",
  },
  {
    q: "Apakah SATUARA layanan darurat?",
    a: "Bukan. Jika kamu dalam bahaya sekarang, hubungi kontak darurat yang tertera di bagian atas setiap halaman.",
  },
];

export default function PanduanPage() {
  return (
    <div className="container-page py-12">
    <div className="mx-auto flex max-w-[800px] flex-col gap-10">
      <PageTitle title="Panduan SATUARA" description="Langkah, hakmu sebagai pelapor, dan tanya jawab seputar privasi." />

      <section className="flex flex-col gap-6 rounded-2xl border border-line bg-surface p-6 md:p-8">
        <div className="flex items-center gap-4">
          <IconCircle>
            <IconDaftarCek className="size-6" />
          </IconCircle>
          <h2 className="text-h2 font-semibold text-ink">Langkah-langkah</h2>
        </div>
        <ol className="flex flex-col gap-5">
          {LANGKAH.map((l, i) => (
            <li key={l.t} className="flex gap-4">
              <NumberCircle n={i + 1} />
              <div>
                <p className="font-semibold text-ink">{l.t}</p>
                <p className="text-ink-soft">{l.d}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="flex flex-col gap-6 rounded-2xl border border-line bg-surface p-6 md:p-8">
        <div className="flex items-center gap-4">
          <IconCircle>
            <IconChatHati className="size-6" />
          </IconCircle>
          <h2 className="text-h2 font-semibold text-ink">Hakmu sebagai pelapor</h2>
        </div>
        <BulletList items={HAK} />
      </section>

      <section className="flex flex-col gap-4">
        <div className="flex items-center gap-4">
          <IconCircle>
            <IconPerisaiGembok className="size-6" />
          </IconCircle>
          <h2 className="text-h2 font-semibold text-ink">Tanya jawab privasi</h2>
        </div>
        <div className="flex flex-col gap-3">
          {FAQ.map((f) => (
            <details key={f.q} className="group rounded-2xl border border-line bg-surface px-6 py-4 open:pb-6">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-ink [&::-webkit-details-marker]:hidden">
                {f.q}
                <ChevronDown className="size-5 shrink-0 text-ink-soft transition-transform group-open:rotate-180" />
              </summary>
              <p className="mt-3 text-ink-soft">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <div className="flex flex-col gap-4 sm:flex-row">
        <Button asChild>
          <Link href="/login?next=%2Flapor%2Fpersiapan">Mulai melapor</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/login?next=%2Fchat%3Fmulai%3D1">Aku ingin didengar dulu</Link>
        </Button>
      </div>
    </div>
    </div>
  );
}
