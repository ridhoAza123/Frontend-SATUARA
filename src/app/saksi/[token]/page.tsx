"use client";

import Image from "next/image";
import { useParams } from "next/navigation";
import { useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { IconCentangBesar, IconJam } from "@/components/icons/satuara-icons";
import { PrototypeBadge } from "@/components/layout/demo-floating";
import { EmergencyStrip } from "@/components/layout/emergency-strip";
import { Logo } from "@/components/layout/logo";
import { LoadingBlock } from "@/components/shared/bits";
import { PrivacyNote } from "@/components/shared/privacy-note";
import { SignaturePad, type SignaturePadHandle } from "@/components/shared/signature-pad";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useApi } from "@/hooks/use-api";
import { pesanError } from "@/lib/api/client";
import { witnessService } from "@/services";

/**
 * F9 - Halaman tanda tangan saksi (tanpa akun).
 * Tidak menampilkan nama pelapor maupun isi laporan.
 * Coba di mode simulasi: /saksi/contoh, /saksi/kedaluwarsa
 */
export default function SaksiTandaTanganPage() {
  const { token } = useParams<{ token: string }>();
  const info = useApi(() => witnessService.check(token), [token]);
  const [done, setDone] = useState(false);

  const status = done ? "berhasil" : info.data?.status === "aktif" ? "form" : info.data ? "kedaluwarsa" : null;

  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden bg-page">
      <Image src="/illustrations/saksi-bg.svg" alt="" fill priority unoptimized className="pointer-events-none object-cover" />
      <div className="relative z-10">
        <EmergencyStrip />
        <div className="container-page flex h-[104px] items-center">
          <Logo href={null} />
        </div>
      </div>
      <main className="relative z-10 flex flex-1 justify-center px-4 pt-4 pb-24">
        {info.loading ? (
          <LoadingBlock />
        ) : info.error ? (
          <Card>
            <p className="text-emergency">{info.error}</p>
          </Card>
        ) : status === "form" ? (
          <SignForm token={token} onDone={() => setDone(true)} />
        ) : status === "berhasil" ? (
          <Card>
            <span className="flex size-[72px] items-center justify-center rounded-full bg-success-bg text-success">
              <IconCentangBesar className="w-7" />
            </span>
            <h1 className="text-h2 font-semibold text-ink">Terima kasih, tanda tanganmu sudah diterima.</h1>
            <p className="text-ink-soft">Kamu boleh menutup halaman ini. Unit resmi kampus akan menghubungimu hanya jika diperlukan.</p>
          </Card>
        ) : (
          <Card>
            <span className="flex size-[72px] items-center justify-center rounded-full bg-pending-bg text-pending">
              <IconJam className="w-8" />
            </span>
            <h1 className="text-h2 font-semibold text-ink">Link ini sudah kedaluwarsa atau sudah dipakai.</h1>
            <p className="text-ink-soft">
              Demi keamanan, setiap link hanya bisa dipakai sekali dan berlaku dalam waktu terbatas. Jika masih diperlukan, kamu akan menerima link baru
              melalui email.
            </p>
          </Card>
        )}
      </main>
      <PrototypeBadge />
    </div>
  );
}

function Card({ children }: { children: React.ReactNode }) {
  return <div className="flex h-fit w-full max-w-[560px] flex-col gap-4 rounded-2xl border border-line bg-surface p-8 shadow-card md:p-12">{children}</div>;
}

function SignForm({ token, onDone }: { token: string; onDone: () => void }) {
  const pad = useRef<SignaturePadHandle>(null);
  const [name, setName] = useState("");
  const [consent, setConsent] = useState(false);
  const [empty, setEmpty] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return setError("Tulis nama lengkapmu.");
    if (empty) return setError("Bubuhkan tanda tanganmu di area yang tersedia.");
    if (!consent) return setError("Centang persetujuan untuk melanjutkan.");
    setBusy(true);
    setError(null);
    try {
      await witnessService.sign(token, { fullName: name.trim(), signature: pad.current?.toDataURL() ?? "", consentToContact: consent });
      onDone();
    } catch (err) {
      setError(pesanError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="flex h-fit w-full max-w-[560px] flex-col gap-6 rounded-2xl border border-line bg-surface p-6 shadow-card md:p-12">
      <h1 className="text-h2 font-semibold text-ink">Permintaan tanda tangan saksi</h1>
      <p className="text-ink-soft">
        Kamu disebut sebagai saksi dalam sebuah laporan di SATUARA. Tanda tanganmu menyatakan kamu bersedia dihubungi unit resmi kampus jika
        diperlukan. Halaman ini tidak menampilkan nama pelapor atau isi laporan.
      </p>
      <div className="flex flex-col gap-2">
        <Label htmlFor="nama">Nama lengkap</Label>
        <Input id="nama" value={name} onChange={(e) => setName(e.target.value)} placeholder="Tulis nama lengkapmu" autoComplete="name" />
      </div>
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="ttd">Tanda tangan</Label>
          <Button type="button" variant="ghost" className="px-4" onClick={() => pad.current?.clear()}>
            Hapus
          </Button>
        </div>
        <SignaturePad id="ttd" ref={pad} onChange={setEmpty} />
      </div>
      <PrivacyNote>Terenkripsi. Tanda tanganmu hanya diterima konselor yang menangani laporan ini.</PrivacyNote>
      <label className="flex cursor-pointer items-start gap-3 text-ink">
        <Checkbox checked={consent} onCheckedChange={(v) => setConsent(v === true)} className="mt-0.5" />
        <span>Aku bersedia dihubungi unit resmi kampus terkait laporan ini jika diperlukan.</span>
      </label>
      {error && (
        <p role="alert" className="text-small text-emergency">
          {error}
        </p>
      )}
      <Button type="submit" className="w-full" disabled={busy}>
        {busy && <Loader2 className="size-5 animate-spin" />}
        Kirim tanda tangan
      </Button>
      <p className="text-caption font-medium text-ink-soft">Link ini hanya bisa dipakai sekali.</p>
    </form>
  );
}
