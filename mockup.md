# Mockup Frontend SATUARA

**Satu Pintu, Setiap Suara Berarti.** Wireframe seluruh halaman frontend, sesuai implementasi di `src/app`.
Semua nama dan data di contoh ini **fiktif** (mode simulasi).

- Lebar acuan: **desktop 1366 px**, **ponsel 390 px**.
- Kontrak API untuk setiap layar ada di [docs/API_CONTRACT.md](docs/API_CONTRACT.md).
- Notasi: `[ Tombol ]` tombol, `( ○ )` pilihan radio, `[✓]` centang, `▾` dropdown, `░░` area input, `◉` tahap aktif, `✓` tahap selesai.

---

## Daftar isi

1. [Peta alur](#1-peta-alur)
2. [Elemen bersama](#2-elemen-bersama)
3. [Halaman publik](#3-halaman-publik): Landing, Panduan, Login, 404
4. [Mahasiswa (pelapor)](#4-mahasiswa-pelapor): Beranda, Alur lapor (7 langkah), Kasus Saya, Chat
5. [Saksi](#5-saksi-tanpa-akun): Tanda tangan saksi
6. [Konselor](#6-konselor): Tiket masuk, Detail tiket, Jadwal, Pengaturan
7. [Admin](#7-admin): Kelola akun konselor
8. [Status & umpan balik](#8-status--umpan-balik)
9. [Gerak & aksesibilitas](#9-gerak--aksesibilitas)

---

## 1. Peta alur

```
                         ┌──────────────┐
                         │   Landing /  │
                         └──────┬───────┘
              ┌─────────────────┼──────────────────┐
              ▼                 ▼                  ▼
         /panduan          /login (OAuth akun UB)    /saksi/[token]  ← link email, tanpa akun
                                │
          ┌─────────────────────┼──────────────────────┐
          ▼ mahasiswa           ▼ konselor             ▼ admin
     /beranda               /konselor               /admin
       │  │                   ├─ /konselor/tiket/[kode]   (tambah / nonaktifkan
       │  └─ /chat             ├─ /konselor/jadwal          akun konselor)
       │      (cerita tanpa    └─ /konselor/pengaturan
       │       melapor)
       ├─ /lapor/persiapan → konselor → kejadian → bukti → saksi → tinjau → terkirim
       └─ /kasus → /kasus/[kode]  (tahap + chat dengan konselor)
```

Peran ditentukan backend setelah login OAuth (email …ub.ac.id). `/login` mengarahkan otomatis: mahasiswa → `next` (default `/beranda`), konselor → `/konselor`, admin → `/admin`.

---

## 2. Elemen bersama

### 2.1 Strip darurat (semua halaman publik, mahasiswa, login)

```
┌──────────────────────────────────────────────────────────────────────────────┐
│   Butuh bantuan segera? Hubungi [kontak terverifikasi]. SATUARA bukan layanan darurat.   │
└──────────────────────────────────────────────────────────────────────────────┘
```

### 2.2 Navbar kaca melayang (publik & mahasiswa)

Kapsul semi-transparan dengan *blur*, berjarak 12–16 px dari tepi. Saat di-scroll: menyempit (1232 → 1120 px), latar lebih pekat, bayangan lebih tegas.

```
Desktop – belum login
   ╭──────────────────────────────────────────────────────────────────────────╮
   │ 🛡 SATUARA      Beranda   Cara Kerja   Panduan   Bantuan   [ Masuk dengan akun UB ] │
   ╰──────────────────────────────────────────────────────────────────────────╯
                   ‾‾‾‾‾‾‾ (garis bawah = halaman aktif)

Desktop – mahasiswa
   ╭──────────────────────────────────────────────────────────────────────────╮
   │ 🛡 SATUARA        Beranda   Kasus Saya   Chat   Panduan             (RA)▾ │
   ╰──────────────────────────────────────────────────────────────────────────╯

Ponsel (menu terbuka, kartu melayang di atas konten)
   ╭──────────────────────────────╮
   │ 🛡 SATUARA                (✕) │
   ╰──────────────────────────────╯
   ┌──────────────────────────────┐
   │ ▌Beranda                     │
   │  Kasus Saya                  │
   │  Chat                        │
   │  Panduan                     │
   │ ──────────────────────────── │
   │ (RA) Akun mahasiswa          │
   │      Login via akun Google UB        │
   │ ⎋ Keluar akun                │
   └──────────────────────────────┘
```

### 2.3 Menu profil (klik avatar)

```
                                   ┌────────────────────────────────┐
                                   │ (RA)  Akun mahasiswa           │
                                   │       Login via akun Google UB         │
                                   │ ┌────────────────────────────┐ │
                                   │ │🛡 Namamu tidak ditampilkan │ │
                                   │ │  Email login disimpan      │ │
                                   │ │  tersamar.                 │ │
                                   │ └────────────────────────────┘ │
                                   │ ────────────────────────────── │
                                   │  Beranda                       │
                                   │  Kasus Saya                    │
                                   │  Chat                          │
                                   │  Panduan & privasi             │
                                   │ ────────────────────────────── │
                                   │  ⎋ Keluar akun        (merah)  │
                                   └────────────────────────────────┘
```

| Peran | Isi ringkasan | Tautan |
| --- | --- | --- |
| Mahasiswa | Inisial saja + catatan privasi | Beranda, Kasus Saya, Chat, Panduan & privasi |
| Konselor | Nama, unit, sisa kuota hari ini | Tiket masuk, Jadwal, Pengaturan |
| Admin | "Akun admin" | Kelola akun konselor, Panduan |

Tutup dengan klik di luar atau `Esc`. Navigasi item dengan ↑/↓. Keluar akun menghapus sesi + `sessionStorage`.

### 2.4 Elemen mode demo (hanya `NEXT_PUBLIC_DEMO_MODE=true`)

```
 ( 👤 Lihat sebagai konselor )                         ( Prototipe · Data simulasi )
   └ kiri bawah, ganti peran tanpa OAuth                   └ kanan bawah, label wajib PRD
```

---

## 3. Halaman publik

### 3.1 Landing `/`

```
┌──────────────────────────────────────────────────────────────────────────────┐
│                         [strip darurat]                                      │
│   ╭──────────────────── navbar kaca melayang ────────────────────╮           │
│                                                                              │
│  Satu Pintu                                    ╭─────────╮   ⟋               │
│  Setiap Suara Berarti.  ← gradasi bergerak     │  🛡     │  ╭────╮           │
│                                                │  (🙂)   │  │ ♥  │           │
│  SATUARA adalah ruang aman untuk bercerita     │  /█\📱  │  ╰─▽──╯           │
│  atau melapor kekerasan seksual di kampus…     │ ═╧═╧═   │                   │
│                                                ╰─────────╯  ← ilustrasi      │
│  [ ✈ Buat Laporan ]  [ 💬 Cerita Dulu Tanpa Melapor ]        semi-realistis, │
│                                                              melayang pelan  │
│  🛡 Identitas dan ceritamu terenkripsi   👤 Kamu yang memilih konselormu      │
├──────────────────────────────────────────────────────────────────────────────┤
│  Yang SATUARA berikan                                                        │
│  Karena setiap suara berharga, dan setiap orang berhak merasa aman.          │
│  ┌──────────────────┐ ┌──────────────────┐ ┌──────────────────┐              │
│  │ (🛡)             │ │ (💬♥)            │ │ (☑)              │ ← muncul     │
│  │ Ruang Aman       │ │ Didengar Tanpa   │ │ Proses yang      │   bertahap,  │
│  │ Identitas dan isi│ │ Dihakimi         │ │ Jelas            │   terangkat  │
│  │ laporanmu…       │ │ Kamu bisa…       │ │ Pantau tahap…    │   saat hover │
│  └──────────────────┘ └──────────────────┘ └──────────────────┘              │
├──────────────────────────────────────────────────────────────────────────────┤
│  Cara Kerja                              ┌──────────────────────────────┐    │
│  Empat langkah, kamu yang mengatur…      │ Pilih konselor               │    │
│                                          │ (DA) Dewi A.  ULKT FILKOM  ✓ │    │
│  ① Pilih fakultas & konselor  ▓▓▓░░      │ (SW) Sari W.  ULTKSP         │    │
│  ② Isi bertahap                          │ (YP) Yoga P.  Kuota penuh    │    │
│  ③ Diterima & divalidasi                 └──────────────────────────────┘    │
│  ④ Pantau & chat                          ↑ panel contoh berganti sesuai     │
│  [ Lihat panduan lengkap ]                  langkah yang aktif               │
├──────────────────────────────────────────────────────────────────────────────┤
│  ┌─────────────────── gradasi ungu → biru ───────────────────────────────┐   │
│  │ 73,81% ← angka menghitung naik            [ilustrasi kampus]          │   │
│  │ mahasiswa yang kami survei takut identitasnya terbuka saat melapor.   │   │
│  │ Survei awal tim, 42 mahasiswa UB, 9 fakultas, Nov 2026.               │   │
│  └───────────────────────────────────────────────────────────────────────┘   │
├──────────────────────────────────────────────────────────────────────────────┤
│  ┌─ latar merah muda ─────────────────────────────────────────────────────┐  │
│  │ Butuh bantuan sekarang?                                                │  │
│  │ SATUARA bukan layanan darurat. Jika kamu dalam bahaya, hubungi:        │  │
│  │ ● [kontak darurat terverifikasi 1]   ← titik berdenyut                 │  │
│  │ ● [kontak darurat terverifikasi 2]                                     │  │
│  └────────────────────────────────────────────────────────────────────────┘  │
├──────────────────────────────────────────────────────────────────────────────┤
│  [footer: logo, tautan, email tim]                                           │
└──────────────────────────────────────────────────────────────────────────────┘
```

**Ponsel:** hero satu kolom (teks → tombol penuh lebar → ilustrasi), kartu fitur bertumpuk, panel contoh "Cara Kerja" di bawah daftar langkah.

### 3.2 Panduan `/panduan`

```
┌──────────────────────────────────────────────────────────────┐
│ Panduan SATUARA                                              │
│ Langkah, hakmu sebagai pelapor, dan tanya jawab seputar      │
│ privasi.                                                     │
│                                                              │
│ ── Pilih jalurmu ──────────────────────────────────────────  │
│ ┌─────────────────────────┐  ┌─────────────────────────┐     │
│ │ Aku ingin didengar dulu │  │ Mulai melapor           │     │
│ └─────────────────────────┘  └─────────────────────────┘     │
│                                                              │
│ Langkah-langkah                                              │
│  ① Pilih fakultas dan konselor                               │
│  ② Isi laporan bertahap                                      │
│  ③ Pantau dan berkomunikasi                                  │
│                                                              │
│ Hakmu sebagai pelapor                                        │
│  • Kamu boleh hanya bercerita tanpa membuat laporan.         │
│  • Kamu memilih sendiri konselor yang menangani laporanmu.   │
│  • Kamu boleh berhenti kapan saja dan menyimpan draf…        │
│  • Kamu bisa melihat perkembangan laporan & batas waktunya.  │
│                                                              │
│ Tanya jawab privasi                                          │
│  ▸ Siapa yang bisa melihat laporanku?                        │
│  ▸ Apakah saksi tahu nama atau isi laporanku?                │
│  ▸ Apakah tim pengembang bisa melihat identitasku?           │
│  ▸ Siapa yang memutuskan hasil laporanku?                    │
│  ▸ Bagaimana kalau buktiku belum lengkap?                    │
│  ▸ Bagaimana cara keluar akun dengan aman?                   │
│  ▸ Apakah SATUARA layanan darurat?                           │
└──────────────────────────────────────────────────────────────┘
```

### 3.3 Login `/login`

```
┌──────────────────────────────────────────────────────────────┐
│ [strip darurat]                                              │
│  ‹ Kembali ke Beranda                                        │
│                     (latar ilustrasi + gumpalan warna)       │
│            ┌────────────────────────────────────┐            │
│            │ 🛡 SATUARA                          │            │
│            │                                    │            │
│            │ Masuk ke SATUARA                   │            │
│            │ ┌────────────────────────────────┐ │            │
│            │ │🔒 Email login disimpan dalam    │ │            │
│            │ │  bentuk tersamar. Tim pengembang│ │            │
│            │ │  tidak bisa menghubungkan…      │ │            │
│            │ └────────────────────────────────┘ │            │
│            │ [ G  Masuk dengan Google         ] │            │
│            │                                    │            │
│            │ Simulasi: login sungguhan belum    │ ← hanya    │
│            │ tersambung.                        │   mode     │
│            │ Masuk sebagai admin (simulasi)     │   simulasi │
│            └────────────────────────────────────┘            │
└──────────────────────────────────────────────────────────────┘
```

### 3.4 Halaman tidak ditemukan

```
            Halaman tidak ditemukan
            Alamat yang kamu buka tidak tersedia. Kamu bisa kembali ke beranda.
            [ Kembali ke Beranda ]
```

---

## 4. Mahasiswa (pelapor)

### 4.1 Beranda `/beranda`

```
┌──────────────────────────────────────────────────────────────────────────────┐
│ Halo, kamu aman di sini.          ← "kamu aman di sini." bergradasi          │
│ Pilih yang kamu butuhkan sekarang. Kamu bisa berubah pikiran kapan saja.     │
│                                                                              │
│ ┌─ biru es ───────────────────────────┐ ┌─ ungu lembut ────────────────────┐ │
│ │ (💬)                          ⟋     │ │ (🛡)                              │ │
│ │ Aku ingin didengar dulu             │ │ Aku ingin melapor             🛡  │ │
│ │ Ngobrol dengan konselor unit tanpa  │ │ Buat laporan ke konselor          │ │
│ │ membuat laporan.                    │ │ pilihanmu. Bisa disimpan draf.    │ │
│ │ [ Mulai cerita ]                    │ │ [ Buat laporan ]                  │ │
│ └─────────────────────────────────────┘ └───────────────────────────────────┘ │
│                                                                              │
│ Kasus aktif                                                                  │
│ ┌──────────────────────────────────────────────────────────────────────────┐ │
│ │ SAT-0012 (Diterima)      (DA) Konselor                [ Lihat status ]   │ │
│ │ Diperbarui 28 Nov 2026        Dewi Anggraini · ULKT FILKOM               │ │
│ └──────────────────────────────────────────────────────────────────────────┘ │
│                                                                              │
│ Draf tersimpan                                                               │
│ ┌──────────────────────────────────────────────────────────────────────────┐ │
│ │ Laporan belum selesai · langkah 2 dari 5            [ Lanjutkan ]        │ │
│ │ ▓▓▓▓▓▓▓▓░░░░░░░░░░░░                                                     │ │
│ └──────────────────────────────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────────────────────────┘
```

Kosong: *"Belum ada laporan. Kamu bisa mulai kapan pun kamu siap."* (kotak garis putus-putus).

### 4.2 Alur lapor

#### a. Sebelum melapor `/lapor/persiapan`

```
┌──────────────────────────────────────────────────────────────┐
│ ‹ Kembali ke Beranda                                         │
│ Sebelum kamu melapor                                         │
│ Baca dulu agar kamu tahu apa yang akan terjadi. Tidak ada    │
│ yang dikirim sebelum kamu menekan Kirim.                     │
│ ┌──────────────────┐┌──────────────────┐┌──────────────────┐ │
│ │Yang bisa kamu    ││Setelah kamu      ││Siapa yang bisa   │ │
│ │siapkan           ││mengirim          ││melihat           │ │
│ │• Lokasi kejadian ││① Laporan masuk ke││• Hanya konselor  │ │
│ │• Kegiatan saat itu│  konselor pilihan ││  yang kamu pilih │ │
│ │• Cerita singkat  ││② Validasi oleh   ││• Saksi hanya     │ │
│ │• Bukti, hingga 3 ││  unit resmi      ││  menerima link…  │ │
│ │• Saksi, hingga 3 ││③ Pantau & chat   ││• Tim pengembang  │ │
│ │Belum lengkap?…   ││                  ││  tidak bisa…     │ │
│ └──────────────────┘└──────────────────┘└──────────────────┘ │
│                                        [ Aku siap melapor ]  │
└──────────────────────────────────────────────────────────────┘
```

#### b. Pilih konselor `/lapor/konselor`

```
┌──────────────────────────────────────────────────────────────────────────────┐
│ ┌ Stepper ────────────────────────────────────────────────────────────────┐ │
│ │ ◉ Konselor ── ② Kejadian ── ③ Bukti ── ④ Saksi ── ⑤ Tinjau               │ │
│ └─────────────────────────────────────────────────────────────────────────┘ │
│ ┌ Fakultas ─────────────────┐ ┌ Pilih konselor ──────────────────────────┐  │
│ │ 🔍 ░░ Cari fakultas ░░░░░ │ │ Pilih satu orang yang membuatmu paling   │  │
│ │ ▌Fakultas Ilmu Komputer 2 │ │ nyaman. Semua konselor terlatih…         │  │
│ │  Fakultas Teknik        2 │ │ ┌──────────────────────────────────────┐ │  │
│ │  Fakultas Ekonomi…      2 │ │ │ (DA) Dewi Anggraini     2 slot  ( ● )│ │  │
│ │  Fakultas Hukum         2 │ │ │      ULKT FILKOM                     │ │  │
│ │  …                        │ │ ├──────────────────────────────────────┤ │  │
│ │                           │ │ │ (SW) Sari Wulandari     2 slot  ( ○ )│ │  │
│ │                           │ │ │      ULTKSP                          │ │  │
│ │                           │ │ ├──────────────────────────────────────┤ │  │
│ │                           │ │ │ (YP) Yoga Pratama  Kuota hari ini    │ │  │
│ │                           │ │ │      ULTKSP        penuh  (nonaktif) │ │  │
│ └───────────────────────────┘ │ └──────────────────────────────────────┘ │  │
│                               │ [ Simpan draf ]              [ Lanjut ]  │  │
│                               └──────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────────────────────────┘
```

Konselor yang **dinonaktifkan admin** tidak muncul di daftar ini.

#### c–f. Langkah Kejadian / Bukti / Saksi / Tinjau (tata letak 3 kolom)

```
┌───────────────┬──────────────────────────────────────────────┬──────────────────┐
│ Langkah 2 dari│ <Judul langkah>                              │ Konselor pilihanmu│
│ 5             │ <deskripsi singkat>                          │ (DA) Dewi A.      │
│ ✓ Konselor    │                                              │      ULKT FILKOM  │
│ │             │   … isi langkah (lihat di bawah) …          │                   │
│ ◉ Kejadian    │                                              │ 🔒 Catatan privasi │
│ │             │──────────────────────────────────────────────│                   │
│ ③ Bukti       │ [ Simpan draf ]                   [ Lanjut ] │ ✓ Draf tersimpan  │
│ ④ Saksi       │                                              │   otomatis · 10.42│
│ ⑤ Tinjau      │                                              │                   │
└───────────────┴──────────────────────────────────────────────┴──────────────────┘
 (stepper menempel)                                              (menempel)
```

Ponsel: stepper ringkas di atas (`Langkah 2 dari 5 · Kejadian` + 5 bar progres), panel kanan pindah ke bawah formulir.

**Kejadian `/lapor/kejadian`**

```
Di mana kejadiannya?
░░ Contoh: Gedung F, lantai 3 ░░░░░░░░░░░░░░░░░░░░░░░░░░
Kegiatan apa yang sedang berlangsung saat itu?
░░ Contoh: rapat kepanitiaan, kegiatan resmi kampus ░░░░░
Ceritakan singkat apa yang terjadi
░░ Tulis di sini ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░
░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░ 0/2000 ░░
Apakah kamu butuh penanganan segera?
( ○ ) Mendesak        ( ○ ) Tidak mendesak
```

**Bukti `/lapor/bukti`** (hingga 3 slot)

```
Unggah bukti · Format: JPG, PNG, PDF. Maksimal 10 MB per file.
┌──────────────┐ ┌──────────────┐ ┌──────────────┐
│ ⇪ Bukti 1    │ │ 📄 bukti-2.pdf│ │ ⇪ Bukti 3    │
│ Pilih file   │ │ 1,2 MB   [✕] │ │ Pilih file   │
│ atau tarik   │ │ ▓▓▓▓▓▓▓▓▓▓▓▓ │ │ atau tarik   │
│ ke sini      │ │              │ │ ke sini      │
└──────────────┘ └──────────────┘ └──────────────┘
```

**Saksi `/lapor/saksi`** (hingga 3)

```
Saksi 1   ░░ Nama saksi ░░░░░░░░   ░░ nama@contoh.com ░░░░░░
Saksi 2   ░░ Nama saksi ░░░░░░░░   ░░ nama@contoh.com ░░░░░░
Saksi 3   ░░ Nama saksi ░░░░░░░░   ░░ nama@contoh.com ░░░░░░

┌ Yang diterima saksi ───────────────────────────────────────┐
│ Dari: SATUARA · Subjek: Permintaan tanda tangan saksi       │
│ (pratinjau email: tanpa nama pelapor, tanpa isi laporan)    │
└─────────────────────────────────────────────────────────────┘
[✓] Aku setuju link dikirim ke saksi setelah laporan terkirim.
```

**Tinjau `/lapor/tinjau`**

```
┌ Konselor ─────────────────────────────────────── [ Ubah ] ┐
│ (DA) Dewi Anggraini · ULKT FILKOM                          │
├ Kejadian ─────────────────────────────────────── [ Ubah ] ┤
│ Lokasi      Gedung F, lantai 3                             │
│ Kegiatan    Rapat kepanitiaan                              │
│ Cerita      Saat rapat kepanitiaan, …                      │
│ Urgensi     (Mendesak)                                     │
├ Bukti ────────────────────────────────────────── [ Ubah ] ┤
│ bukti-1.png · bukti-2.pdf                                  │
├ Saksi ────────────────────────────────────────── [ Ubah ] ┤
│ 2 saksi · Link saksi: dikirim setelah laporan terkirim     │
└────────────────────────────────────────────────────────────┘
[✓] Aku menyatakan informasi ini sesuai yang aku ketahui.
[ Simpan draf ]                               [ Kirim laporan ]
```

#### g. Terkirim `/lapor/terkirim?kode=SAT-0013`

```
            ┌──────────────────────────────────────────┐
            │              ·  ✦  ·                     │
            │             ( ✓ ilustrasi )  ← pop       │
            │        Laporanmu sudah terkirim          │
            │   ( Kode laporan  SAT-0013 )             │
            │ ┌ Langkah selanjutnya ─────────────────┐ │
            │ │ ① Dewi menerima laporanmu dan bisa…  │ │
            │ │ ② Unit resmi kampus memvalidasi…     │ │
            │ │ ③ Link tanda tangan dikirim ke saksi…│ │
            │ └──────────────────────────────────────┘ │
            │   [ Lihat status ]   [ Buka chat ]       │
            │ Kamu bisa menutup halaman ini. Laporanmu │
            │ tetap tersimpan dan terenkripsi.         │
            └──────────────────────────────────────────┘
```

### 4.3 Kasus Saya `/kasus/[kode]`

`/kasus` menampilkan daftar; bila hanya satu kasus, langsung dialihkan ke detailnya.

```
┌──────────────────────────────────────────────────────────────────────────────┐
│ Kasus Saya                                                                   │
│ ┌ SAT-0012  (Diterima) ──────────────────────┐ ┌ Chat ─────────────────────┐ │
│ │ (DA) Konselor: Dewi Anggraini · ULKT FILKOM│ │ (DA) Dewi Anggraini       │ │
│ │                                            │ │ 🔒 Pesan terenkripsi…     │ │
│ │ Tahap laporan                              │ │ ┌───────────────────────┐ │ │
│ │  ✓ Diterima        28 Nov · Konselor…      │ │ │      Hari ini         │ │ │
│ │  │                                         │ │ │ ┌──────────────┐      │ │ │
│ │  ◉ Divalidasi  (Tahap saat ini)  ← denyut  │ │ │ │Halo, aku Dewi│      │ │ │
│ │  │                                         │ │ │ └──────────────┘ 10.02│ │ │
│ │  ○ Ditindaklanjuti   Belum dimulai         │ │ │      ┌────────────┐   │ │ │
│ │  │                                         │ │ │      │Terima kasih│   │ │ │
│ │  ○ Selesai                                 │ │ │      └────────────┘   │ │ │
│ │                                            │ │ └───────────────────────┘ │ │
│ │ Batas waktu penanganan       12 Des 2026   │ │ ░░ Tulis pesan ░░░░  [✈]  │ │
│ │                                            │ └───────────────────────────┘ │
│ │ Saksi                                      │   (menempel saat scroll)      │
│ │  a***@contoh.com     ✓ Sudah tanda tangan  │                               │
│ │  r***@contoh.com     ✓ Sudah tanda tangan  │                               │
│ │  m***@contoh.com     ⏳ Menunggu            │                               │
│ └────────────────────────────────────────────┘                               │
└──────────────────────────────────────────────────────────────────────────────┘
```

Ponsel: kartu tahap di atas, chat di bawahnya (tinggi penuh).

### 4.4 Chat `/chat`

```
┌──────────────────────────────────────────────────────────────────────────────┐
│ Chat                                                                         │
│ ┌ Percakapan ──────────────┐ ┌──────────────────────────────────────────────┐│
│ │ ▌(SW) Sari W. · ULTKSP   │ │ (SW) Sari Wulandari · ULTKSP                 ││
│ │   Tanpa laporan · 1 baru │ │ 🔒 Terenkripsi. Hanya konselor yang kamu     ││
│ │ ──────────────────────── │ │    pilih yang bisa membaca ini.              ││
│ │  (DA) Dewi A. · SAT-0012 │ │ ┌ Kamu tidak sedang membuat laporan. ──────┐ ││
│ │   Terima kasih sudah…    │ │ │ Ceritakan sesuai kenyamananmu.           │ ││
│ │                          │ │ │ Ingin melapor? Mulai laporan              │ ││
│ │                          │ │ └──────────────────────────────────────────┘ ││
│ │                          │ │   …gelembung pesan (meluncur masuk)…        ││
│ │                          │ │                         ┌ • • • ┐ mengetik ││
│ │                          │ │ ░░ Tulis pesan ░░░░░░░░░░░░░░░░░░░░░  [✈]  ││
│ └──────────────────────────┘ └──────────────────────────────────────────────┘│
└──────────────────────────────────────────────────────────────────────────────┘
```

Kosong: *"Belum ada percakapan."* · Belum memilih: *"Pilih percakapan di sebelah kiri."*

---

## 5. Saksi (tanpa akun)

### `/saksi/[token]`

```
┌──────────────────────────────────────────────┐
│ 🛡 SATUARA                                    │
│ Permintaan tanda tangan saksi                │
│ (tidak menampilkan nama pelapor / isi kasus) │
│                                              │
│ Nama lengkap                                 │
│ ░░ Tulis nama lengkapmu ░░░░░░░░░░░░░░░░░░░░ │
│ Tanda tangan                                 │
│ ┌──────────────────────────────────────────┐ │
│ │        ~~~~ area tanda tangan ~~~~       │ │
│ └──────────────────────────────── [Hapus] ─┘ │
│ 🔒 Terenkripsi. Tanda tanganmu hanya diterima │
│    konselor yang menangani laporan ini.      │
│ [✓] Aku bersedia dihubungi unit resmi kampus │
│     terkait laporan ini jika diperlukan.     │
│ [            Kirim tanda tangan            ] │
│ Link ini hanya bisa dipakai sekali.          │
└──────────────────────────────────────────────┘

Berhasil   → "Terima kasih, tanda tanganmu sudah diterima. Kamu boleh menutup halaman ini."
Kedaluwarsa / terpakai → "Link ini sudah kedaluwarsa atau sudah dipakai."
```

---

## 6. Konselor

### 6.0 Kerangka navigasi konselor

```
Desktop – sidebar kaca melayang                      Ponsel – header + tab bar bawah
╭────────────────────╮ ┌──────────────────────────┐  ╭────────────────────────────╮
│ 🛡 SATUARA          │ │                          │  │ 🛡 SATUARA           (DA)▾ │
│ (DASBOR KONSELOR)  │ │   konten halaman         │  ╰────────────────────────────╯
│                    │ │                          │   ┌──────────────────────────┐
│ ▐(📥) Tiket    (1) ▌│ │                          │   │                          │
│  (📅) Jadwal        │ │                          │   │      konten halaman      │
│  (⚙) Pengaturan    │ │                          │   │                          │
│                    │ │                          │   └──────────────────────────┘
│                    │ │                          │  ╭────────────────────────────╮
│ ┌ gradasi ───────┐ │ │                          │  │ ▐ 📥¹ ▌   📅        ⚙      │
│ │(DA) Dewi A.    │ │ │                          │  │ Tiket   Jadwal  Pengaturan │
│ │     ULKT FILKOM│ │ │                          │  ╰────────────────────────────╯
│ │ Kuota hari ini │ │ │                          │   ↑ melayang, dekat jempol,
│ │         5 slot │ │ │                          │     aman untuk garis home iOS
│ └────────────────┘ │ │                          │
│ [ ⎋ Keluar akun ]  │ │                          │
╰────────────────────╯ └──────────────────────────┘
 (1) = badge jumlah tiket mendesak, diperbarui tiap pindah halaman
```

### 6.1 Tiket masuk `/konselor`

```
Tiket masuk
Diurutkan dari yang paling mendesak.
┌ merah ───────────┐ ┌ ungu ─────────────┐ ┌ kuning ────────────────┐
│ Mendesak         │ │ Menunggu validasi │ │ Mendekati batas waktu  │
│ 1  ← hitung naik │ │ 3                 │ │ 1                      │
└──────────────────┘ └───────────────────┘ └────────────────────────┘
(Semua) (Diterima) (Divalidasi) (Ditindaklanjuti) (Selesai)
┌──────────┬───────────┬──────────────┬─────────────┬────────────┬───────┬────────┐
│ Kode     │ Tahap     │ Urgensi      │ Pembaruan   │ Batas waktu│ Saksi │ Pesan  │
├──────────┼───────────┼──────────────┼─────────────┼────────────┼───────┼────────┤
│▌SAT-0012 │(Diterima) │ (Mendesak)   │ 28 Nov 2026 │ 12 Des 2026│ 2/3   │ 1 baru │
│ SAT-0011 │(Divalidasi)│Tidak mendesak│ 27 Nov 2026 │ 2 Des 2026 │ 3/3   │ –      │
│ SAT-0009 │(Divalidasi)│Tidak mendesak│ 26 Nov 2026 │ 10 Des 2026│ 1/3   │ 2 baru │
└──────────┴───────────┴──────────────┴─────────────┴────────────┴───────┴────────┘
 ▌ = garis merah berdenyut untuk tiket mendesak · tabel bisa digeser horizontal di ponsel
```

### 6.2 Detail tiket `/konselor/tiket/[kode]`

```
‹ Kembali ke Tiket masuk
SAT-0012  (Mendesak)   Identitas disembunyikan
┌──────────────────────────────────────────┐ ┌ Chat dengan pelapor ──────────┐
│ Tahap   [ Divalidasi            ▾ ]      │ │ 🔒 Pesan terenkripsi. Hanya    │
│         [ Simpan tahap ]                 │ │    kamu dan pelapor ini…       │
│ Isi laporan                              │ │  …                             │
│  Lokasi    Gedung F, lantai 3            │ │                                │
│  Kegiatan  Rapat kepanitiaan             │ │ ░░ Tulis pesan ░░░░░░░  [✈]    │
│  Cerita    Saat rapat kepanitiaan, …     │ └───────────────────────────────┘
│ Bukti   [bukti-1.png] [bukti-2.pdf] [..] │
│ Saksi   a***@…  Sudah · r***@… Menunggu  │
│ Riwayat perubahan tahap                  │
│  28 Nov 13.40 · Tahap: Diterima · DA     │
└──────────────────────────────────────────┘
```

### 6.3 Jadwal `/konselor/jadwal`

```
Jadwal                                          [‹]  24–28 Nov 2026  [›]
Atur sesi konseling minggu ini. Kuota harian mengikuti Pengaturan.
( 3 Sesi terjadwal )  ( 12 Slot tersedia )  ( 2 Sesi selesai )
┌───────┬────────┬────────┬────────┬────────┬────────┐ ┌ Sesi mendatang ─────┐
│       │ Sen 24 │ Sel 25 │ Rab 26 │ Kam 27 │ Jum 28 │ │ Rab 26 · 09.00      │
│ 08.00 │ ▢      │ ▢      │ ▣ 0012 │ ▢      │ ▢      │ │ SAT-0012 · Daring   │
│ 09.00 │ ▢      │ ■ 0011 │ ▢      │ ✓      │ ▢      │ │ [Buka tiket & chat] │
│ 10.00 │ ✕      │ ▢      │ ▢      │ ▢      │ ▢      │ │                     │
│  …    │        │        │        │        │        │ │ Klik slot di kalen- │
└───────┴────────┴────────┴────────┴────────┴────────┘ │ der untuk menjadwal-│
 ▢ Tersedia  ■ Terjadwal  ✓ Selesai  ✕ Ditutup         │ kan, menutup, atau  │
                                                       │ menandai selesai.   │
┌ Panel slot (klik slot) ───────────────┐              └─────────────────────┘
│ Jadwalkan sesi                         │
│ Tiket     [ Pilih tiket          ▾ ]   │
│ Mode sesi ( ● Daring ) ( ○ Luring )    │
│ Catatan   ░░ Mis. sesi lanjutan ░░░░   │
│ [ Jadwalkan ]   [ Tutup slot ]         │
└────────────────────────────────────────┘
```

### 6.4 Pengaturan `/konselor/pengaturan`

```
Pengaturan                                         (● Menerima laporan baru)
Atur ketersediaan, kuota sesi, dan cara SATUARA menghubungimu.
┌ (👤) Ketersediaan ─────────────────────────────────────────────────────┐
│ Terima laporan baru                                          [ ●━━ ]   │
│ Menentukan apakah kamu tampil sebagai pilihan konselor…               │
├ (🕒) Kuota & jam layanan ──────────────────────────────────────────────┤
│ Kuota sesi per hari   [−]  5  [+]   Disarankan 5 sesi…                 │
│ Jam layanan           [ 08.00 ▾ ] – [ 16.00 ▾ ]  Istirahat 12–13 dilewati│
│ Hari layanan          (Sen)(Sel)(Rab)(Kam)(Jum)                        │
│ Mode sesi             [✓] Daring (video call)  [✓] Luring (tatap muka) │
│ Lokasi sesi luring    ░░ Ruang ULKT, Gedung A lt. 2 ░░░░░░░░░░         │
├ (💬♥) Sapaan pembuka ─────────────────────────────────────────────────┤
│ ░░ Halo, aku Dewi. Terima kasih sudah percaya… ░░  │ Pratinjau di chat │
├ (🔔) Notifikasi email ─────────────────────────────────────────────────┤
│ Laporan baru [●━━]  Laporan mendesak [●━━]  Pesan baru [●━━]           │
│ Ringkasan harian [━━○]   · Email tidak pernah memuat isi laporan.     │
├ (🛡) Keamanan & log akses ─────────────────────────────────────────────┤
│ 29 Nov 10.12 · Menyimpan pengaturan                                    │
│ [ Keluarkan sesi di perangkat lain ]                                   │
└────────────────────────────────────────────────────────────────────────┘
                                   Belum tersimpan   [ Simpan pengaturan ]
```

---

## 7. Admin

### 7.1 Kelola akun konselor `/admin`

Diakses peran **admin** (login OAuth, atau "Masuk sebagai admin (simulasi)" di halaman login).

**Desktop**

```
   ╭──────────────────────────────────────────────────────────────────────────╮
   │ 🛡 SATUARA (🛡 Admin)                                              (AD)▾ │
   ╰──────────────────────────────────────────────────────────────────────────╯
Kelola akun konselor
Tambahkan konselor ULKT fakultas atau ULTKSP. Konselor masuk dengan akun Google UB
dengan email yang didaftarkan di sini.

┌ Total konselor ┐ ┌ Aktif ──────┐ ┌ Menunggu login pertama ┐ ┌ Nonaktif ───┐
│ 19             │ │ 17 (hijau)  │ │ 1 (kuning)             │ │ 1 (abu)     │
└────────────────┘ └─────────────┘ └────────────────────────┘ └─────────────┘

┌ (👤+) Tambah konselor ─────────┐  👥 Daftar konselor     🔍 ░ Cari nama, email, unit ░
│ Akun berstatus "Diundang"      │  (Semua · 19) (Aktif · 17) (Diundang · 1) (Nonaktif · 1)
│ sampai konselor login pertama. │  ┌──────────────────────────────────────────────────────┐
│                                │  │ (PH) Putri Handayani   ULTKSP          (Diundang)    │
│ Nama lengkap                   │  │      putri.handayani@… Tingkat univ.·6 sejak 29 Nov  │
│ ░░ mis. Dewi Anggraini, M.Psi.░│  │                        sesi/hari       [Nonaktifkan] │
│ Email resmi UB                 │  ├──────────────────────────────────────────────────────┤
│ ✉ ░░ nama@ub.ac.id ░░░░░░░░░░░ │  │ (DA) Dewi Anggraini    ULKT FILKOM     (Aktif)       │
│ Harus …@ub.ac.id, untuk login. │  │      dewi.anggraini@…  Fak. Ilmu Kom.  [Nonaktifkan] │
│ Unit penempatan                │  ├──────────────────────────────────────────────────────┤
│ [ Pilih unit              ▾ ]  │  │ (BS) Bima Santoso      ULKT FILKOM     (Nonaktif)    │
│   ULTKSP · tingkat universitas │  │      bima.santoso@…    Fak. Ilmu Kom.  [ Aktifkan ]  │
│   ULKT FILKOM · Fak. Ilmu Kom. │  └──────────────────────────────────────────────────────┘
│   ULKT FT · Fakultas Teknik …  │   ↑ baris baru disorot cincin ungu setelah ditambahkan
│ Kuota sesi per hari            │
│ [−]  5  [+]  sesi (saran PRD:5)│
│ [ 👤+ Tambah & kirim undangan ]│
└────────────────────────────────┘
 (formulir menempel saat daftar di-scroll)
```

**Ponsel**: statistik 2×2, formulir penuh lebar, lalu daftar sebagai kartu bertumpuk:

```
╭──────────────────────────────╮
│ 🛡 SATUARA (Admin)      (AD)▾ │
╰──────────────────────────────╯
┌─────────────┐┌─────────────┐
│ Total   19  ││ Aktif   17  │
└─────────────┘└─────────────┘
┌─────────────┐┌─────────────┐
│ Menunggu  1 ││ Nonaktif 1  │
└─────────────┘└─────────────┘
┌ Tambah konselor ───────────┐
│ …formulir yang sama…       │
└────────────────────────────┘
┌────────────────────────────┐
│ (DA) Dewi Anggraini        │
│      dewi.anggraini@ub.ac.id│
│ ULKT FILKOM                │
│ Fak. Ilmu Komputer · 5/hari│
│ (Aktif)      [Nonaktifkan] │
│ sejak 1 Sep 2026           │
└────────────────────────────┘
```

**Aturan & umpan balik**

| Kasus | Tampilan |
| --- | --- |
| Nama < 3 huruf | *"Nama minimal 3 huruf."* di bawah kolom |
| Email bukan `@ub.ac.id` (termasuk subdomain fakultas) | *"Gunakan email resmi UB (…@ub.ac.id)."* |
| Unit belum dipilih | *"Pilih unit penempatan."* |
| Kuota di luar 1–8 | tombol −/+ dinonaktifkan di batas |
| Email sudah terdaftar (409) | *"Email ini sudah dipakai akun konselor lain."* + toast merah |
| Berhasil | Toast *"Akun konselor ditambahkan · Undangan login dikirim ke …"*, formulir di-reset, baris baru disorot |
| Nonaktifkan | Toast *"… dinonaktifkan · tidak bisa login dan tidak tampil ke pelapor baru"* |
| Aktifkan kembali | Toast *"… diaktifkan kembali"* |

Status akun: **Aktif** (hijau) · **Diundang** (kuning, belum pernah login) · **Nonaktif** (abu, tidak tampil ke pelapor).
Endpoint: `GET/POST /admin/counselors`, `PATCH /admin/counselors/{id}`.

---

## 8. Status & umpan balik

| Status | Pola tampilan |
| --- | --- |
| Memuat | Skeleton berkilau (shimmer) atau spinner + "Memuat…" |
| Error muat data | Kotak merah muda: *"Ada kendala saat memuat data."* + pesan + **Coba lagi** |
| Kosong | Kotak garis putus-putus dengan kalimat menenangkan, mis. *"Belum ada laporan. Kamu bisa mulai kapan pun kamu siap."* |
| Toast | Kanan atas, meluncur masuk: sukses (✓ hijau), info (ⓘ biru), error (⚠ merah) |
| Bukan peran yang tepat | Kartu *"Halaman khusus konselor / admin"* + tombol kembali |
| Belum login (halaman terlindungi) | Middleware mengalihkan ke `/login?next=…` |

---

## 9. Gerak & aksesibilitas

- **Gerak lembut** (trauma-informed): masuk halaman fade-up 0,5 s, elemen muncul bertahap saat di-scroll, kartu terangkat saat hover, tahap aktif berdenyut, angka menghitung naik.
- **`prefers-reduced-motion`**: semua animasi dimatikan otomatis.
- **Navigasi keyboard**: fokus terlihat (cincin ungu), menu profil ↑/↓/Esc, tab filter memakai `role="tab"`.
- **Pembaca layar**: angka hitung-naik punya nilai akhir di `sr-only`, error formulir memakai `role="alert"` + `aria-describedby`.
- **Privasi di UI**: mahasiswa hanya tampil sebagai inisial; konselor tidak melihat identitas pelapor; email saksi disamarkan (`a***@contoh.com`); halaman sensitif `noindex` + `Cache-Control: no-store`.
