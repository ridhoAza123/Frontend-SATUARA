import Image from "next/image";
import Link from "next/link";
import {
  IconChat,
  IconChatHati,
  IconDaftarCek,
  IconPerisaiGembok,
  IconPesawat,
  IconPilihKonselor,
} from "@/components/icons/satuara-icons";
import { HowItWorks } from "@/components/landing/how-it-works";
import { Parallax, ScrollProgress, SpotlightGroup } from "@/components/motion/interactive";
import { CountUp, Reveal } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";
import { IconCircle, SectionLabel } from "@/components/shared/bits";
import { EMERGENCY_CONTACTS } from "@/lib/constants";
import { cn } from "@/lib/utils";

const FITUR = [
  {
    icon: <IconPerisaiGembok className="size-6" />,
    title: "Ruang Aman",
    desc: "Identitas dan isi laporanmu dilindungi. Hanya konselor pilihanmu yang bisa membacanya.",
  },
  {
    icon: <IconChatHati className="size-6" />,
    title: "Didengar Tanpa Dihakimi",
    desc: "Kamu bisa bercerita dulu tanpa harus membuat laporan.",
  },
  {
    icon: <IconDaftarCek className="size-6" />,
    title: "Proses yang Jelas",
    desc: "Pantau tahap laporanmu kapan saja, tanpa perlu bertanya berulang.",
  },
];

/** Jeda bertingkat untuk animasi masuk hero. */
const d = (i: number) => ({ "--i": i }) as React.CSSProperties;

export default function LandingPage() {
  return (
    <div data-landing>
      <ScrollProgress />
      {/* Hero - ditarik ke atas setinggi navbar melayang (78px / 82px) agar latarnya mengalir di belakang kapsul */}
      <section className="relative isolate -mt-[78px] pt-[78px] sm:-mt-[82px] sm:pt-[82px]">
        {/* Gumpalan warna lembut di latar */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 overflow-hidden [mask-image:linear-gradient(to_bottom,black_55%,transparent)]"
        >
          <span className="absolute -top-24 -left-24 size-[380px] animate-blob rounded-full bg-soft-purple/60 blur-3xl" />
          <span className="absolute top-40 right-[-80px] size-[320px] animate-blob rounded-full bg-ice-blue blur-3xl [animation-delay:-6s]" />
          <span className="absolute bottom-[-120px] left-1/3 size-[260px] animate-blob rounded-full bg-lavender/40 blur-3xl [animation-delay:-12s]" />
        </div>

        <div className="container-page grid items-center gap-8 py-12 md:py-16 lg:grid-cols-2 lg:gap-6">
          <div className="flex flex-col gap-6">
            <h1 className="text-[40px] leading-[48px] font-bold md:text-display">
              <span className="stagger block animate-fade-up text-ink" style={d(0)}>
                Satu Pintu
              </span>
              <span className="stagger block animate-fade-up" style={d(1)}>
                <span className="text-gradient-brand">Setiap Suara Berarti.</span>
              </span>
            </h1>
            <p className="stagger max-w-[588px] animate-fade-up text-ink-soft" style={d(2)}>
              SATUARA adalah ruang aman untuk bercerita atau melapor kekerasan seksual di kampus, langsung ke konselor unit resmi yang kamu
              pilih.
            </p>
            <div className="stagger flex animate-fade-up flex-col gap-4 sm:flex-row" style={d(3)}>
              <Button asChild shape="pill" className="group pl-5">
                <Link href="/login?next=%2Flapor%2Fpersiapan">
                  <IconPesawat className="size-6 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:rotate-12" />{" "}
                  Buat Laporan
                </Link>
              </Button>
              <Button asChild variant="outline" shape="pill" className="group pl-5">
                <Link href="/login?next=%2Fchat%3Fmulai%3D1">
                  <IconChat className="size-6 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6" /> Cerita Dulu Tanpa
                  Melapor
                </Link>
              </Button>
            </div>
            <div className="stagger flex animate-fade-up flex-col gap-3 sm:flex-row sm:gap-8" style={d(4)}>
              <span className="flex items-center gap-2 text-ink">
                <IconPerisaiGembok className="size-6 text-on-soft" /> Identitas dan ceritamu terenkripsi
              </span>
              <span className="flex items-center gap-2 text-ink">
                <IconPilihKonselor className="size-6 text-on-soft" /> Kamu yang memilih konselormu
              </span>
            </div>
          </div>
          <div className="mx-auto w-full max-w-[588px] animate-scale-in [animation-delay:200ms]">
            <Parallax depth={16}>
              <Image src="/illustrations/hero.svg" alt="" width={588} height={480} priority unoptimized className="h-auto w-full animate-float-slow" />
            </Parallax>
          </div>
        </div>
      </section>

      {/* Yang SATUARA berikan */}
      <section className="container-page flex flex-col gap-12 py-12 md:py-16">
        <Reveal className="flex flex-col gap-3">
          <h2 className="text-[28px] leading-9 font-bold text-ink md:text-h1">Yang SATUARA berikan</h2>
          <p className="text-ink-soft">Karena setiap suara berharga, dan setiap orang berhak merasa aman.</p>
        </Reveal>
        <SpotlightGroup className="grid gap-6 md:grid-cols-3">
          {FITUR.map((f, i) => (
            <Reveal key={f.title} index={i + 1} data-spotlight className="card-brand hover-lift group flex flex-col gap-4 rounded-2xl p-8">
              <IconCircle
                size={64}
                className={cn(
                  "hover-wiggle transition-colors duration-300 group-hover:bg-primary group-hover:text-white",
                  // Selang-seling Soft Purple (empati) & Ice Blue (rasa aman)
                  i % 2 === 1 && "bg-ice-blue text-info",
                )}
              >
                {f.icon}
              </IconCircle>
              <h3 className="text-h3 font-semibold text-ink">{f.title}</h3>
              <p className="text-ink-soft">{f.desc}</p>
            </Reveal>
          ))}
        </SpotlightGroup>
      </section>

      <HowItWorks />

      {/* Survei */}
      <section className="container-page py-8">
        <Reveal
          variant="scale"
          className="bg-brand-wash relative grid items-center gap-6 overflow-hidden rounded-2xl p-8 md:grid-cols-2 md:p-12"
        >
          <span aria-hidden className="pointer-events-none absolute -top-16 -left-16 size-56 rounded-full bg-soft-purple/60 blur-2xl" />
          <span aria-hidden className="pointer-events-none absolute -right-10 -bottom-20 size-64 rounded-full bg-shield/70 blur-2xl" />
          <div className="relative flex flex-col gap-3">
            <p className="text-h2 font-semibold text-ink">
              <CountUp to={73.81} decimals={2} suffix="%" className="text-[40px] leading-[48px] font-bold text-primary md:text-[48px]" /> mahasiswa
              yang kami survei takut identitasnya terbuka saat melapor.
            </p>
            <p className="text-small text-ink-soft">
              Survei awal tim terhadap 42 mahasiswa UB dari 9 fakultas, November 2026. Hasil eksploratif, tidak mewakili seluruh mahasiswa.
            </p>
          </div>
          <Image src="/illustrations/kampus.svg" alt="" width={492} height={200} unoptimized className="relative mx-auto h-auto w-full max-w-[492px] animate-float" />
        </Reveal>
      </section>

      {/* Bantuan */}
      <section id="bantuan" className="container-page scroll-mt-28 pt-8 pb-16">
        <Reveal className="flex flex-col gap-3 rounded-2xl bg-emergency-bg p-8">
          <h2 className="text-h3 font-semibold text-emergency">Butuh bantuan sekarang?</h2>
          <p className="text-ink">SATUARA bukan layanan darurat. Jika kamu dalam bahaya, hubungi:</p>
          <ul className="flex flex-col gap-2">
            {EMERGENCY_CONTACTS.map((c) => (
              <li key={c} className="flex items-center gap-3 font-semibold text-ink">
                <span className="relative flex size-2" aria-hidden>
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-emergency/60" />
                  <span className="relative size-2 rounded-full bg-emergency" />
                </span>
                {c}
              </li>
            ))}
          </ul>
        </Reveal>
      </section>
    </div>
  );
}
