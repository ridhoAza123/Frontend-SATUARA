# Kontrak API SATUARA (Frontend ⇄ Backend Go)

Dokumen ini menjelaskan endpoint yang dipanggil frontend. Semua tipe ada di
`src/lib/api/types.ts`, path di `src/lib/api/endpoints.ts`, dan pemanggilan di
`src/services/*.service.ts`.

## Konvensi umum

| Hal | Ketentuan |
| --- | --- |
| Base URL | `{NEXT_PUBLIC_API_BASE_URL}/api/v1` (atau `/api/v1` lewat proxy `API_PROXY_TARGET`) |
| Format | JSON, field **camelCase** (`json:"counselorId"` di struct Go) |
| Tanggal | ISO 8601 / RFC 3339 (`time.Time` Go sudah otomatis) |
| Autentikasi | Cookie sesi **httpOnly** `satuara_session` (nama bisa diatur), `SameSite=Lax`, `Secure` di produksi |
| CORS (bila tanpa proxy) | `Access-Control-Allow-Origin: <origin frontend>` + `Access-Control-Allow-Credentials: true` |
| Respons sukses | Boleh objek langsung **atau** envelope `{ "data": ... }` |
| Respons error | `{ "error": { "code": "not_found", "message": "Pesan untuk pengguna", "fields": { "email": "..." } } }` + status HTTP yang sesuai |
| 401 | Frontend otomatis mengarahkan ke `/login?next=...` |

> Privasi (PRD N1): enkripsi isi laporan, bukti, pesan; email login disimpan
> sebagai hash; akses dicatat di log audit. Frontend tidak pernah menyimpan token.

## Auth (F3) — OAuth, hanya akun `@ub.ac.id` / `@student.ub.ac.id`

Login memakai OAuth 2.0 / OpenID Connect (default Google, karena email UB memakai Google Workspace), **bukan** SSO UB.
Backend Go wajib menyaring email setelah callback, dan **peran sepenuhnya ditentukan backend**
(frontend tidak pernah mengirim atau memilih peran; `next` hanya tujuan setelah login):

- Email diambil dari ID token / userinfo, dan `email_verified` harus `true`.
- **Aturan domain berlaku untuk SEMUA peran, termasuk admin, dan dicek paling awal**: domain email
  (bagian setelah `@`, huruf kecil) harus **sama persis** dengan salah satu `ALLOWED_EMAIL_DOMAINS`
  (default `ub.ac.id`, `student.ub.ac.id`). Selain itu → `domain_not_allowed`, walaupun email tsb
  terdaftar sebagai admin. Subdomain lain (`filkom.ub.ac.id`) dan domain mirip (`ub.ac.id.evil.com`,
  `fakeub.ac.id`) ditolak. `ADMIN_EMAILS` di luar domain ini membuat server menolak start.
- Lolos aturan domain → admin terdaftar di database → `admin`; email terdaftar sebagai konselor →
  `konselor`; selain itu → `mahasiswa`.
- Parameter `hd` Google hanya petunjuk tampilan, **jangan** dijadikan satu-satunya filter.
- Bila login dimulai dengan `next=/admin` (pengguna datang dari panel admin) dan email **bukan** admin
  terdaftar → `admin_not_registered` (bukan `domain_not_allowed`), supaya pesannya tepat.

Kode `error` saat redirect ke `/login?error=…` (ditampilkan frontend, lihat `src/app/login/page.tsx`):

| Kode | Kapan |
| --- | --- |
| `oauth_unavailable` | Login Google belum dikonfigurasi di server (juga dikirim proxy Next.js bila proxy belum diatur) |
| `oauth_failed` | Gagal tukar code / verifikasi ID token |
| `access_denied` | Pengguna membatalkan di halaman Google |
| `session_expired` | `state` tidak cocok, cookie flow hilang/kedaluwarsa, atau dari perangkat lain |
| `domain_not_allowed` | Email di luar `@ub.ac.id` / `@student.ub.ac.id` (semua peran, termasuk admin) |
| `admin_not_registered` | Login ke panel admin (`next=/admin`) dengan email yang tidak terdaftar sebagai admin |
| `email_not_verified` | `email_verified = false` |
| `account_inactive` | Akun konselor berstatus `nonaktif` |
| lainnya | Pesan umum "Login belum berhasil" |

Sesi: cookie flow `satuara_oauth` (httpOnly, `Path=/api/`, 10 menit) dan cookie sesi `satuara_session`
(httpOnly, `SameSite=Lax`) di-set backend. Keduanya lewat proxy Next.js (`/api/*`), jadi tersimpan di
domain frontend; `OAUTH_REDIRECT_URL` = `{FE_BASE_URL}/api/v1/auth/oauth/callback`.

| Method | Path | Keterangan |
| --- | --- | --- |
| GET | `/auth/oauth/login?next=/beranda` | Redirect ke halaman persetujuan OAuth (Google). Simpan `next` + `state` (anti-CSRF) + PKCE. |
| GET | `/auth/oauth/callback?code=…&state=…` | Tukar `code` → token, ambil email, **saring domain**, set cookie sesi, redirect ke `{FRONTEND_URL}{next}` (validasi: hanya path internal). Gagal → redirect ke `{FRONTEND_URL}/login?error=<kode>`. |
| GET | `/auth/me` | `SessionUser` atau 401 |
| POST | `/auth/logout` | Hapus sesi, 204 |

```json
// SessionUser
{ "id": "u_123", "role": "mahasiswa", "initials": "RA" }
{ "id": "u_9", "role": "konselor", "initials": "DA", "counselor": { "id": "k-dewi", "name": "Dewi Anggraini", "unit": "ULKT FILKOM", "facultyId": "filkom", "slotsLeftToday": 2 } }
```

## Fakultas & konselor (F6, F7)

| Method | Path | Respons |
| --- | --- | --- |
| GET | `/faculties` | `Faculty[]` → `{ id, name, availableCounselors }` |
| GET | `/faculties/{id}/counselors` | `Counselor[]` (termasuk ULTKSP), `slotsLeftToday` = sisa kuota hari ini |
| GET | `/counselors/{id}` | `Counselor` |

## Draf laporan (F8)

| Method | Path | Body / Respons |
| --- | --- | --- |
| GET | `/reports/draft` | `ReportDraft` atau `null` |
| PUT | `/reports/draft` | Body `DraftUpdate` (parsial, upsert) → `ReportDraft` |
| DELETE | `/reports/draft` | 204 |
| POST | `/reports/draft/evidence` | `multipart/form-data`: `slot` (1-3), `file` (JPG/PNG/PDF ≤10 MB) → `EvidenceFile` |
| DELETE | `/reports/draft/evidence/{id}` | 204 |
| POST | `/reports/draft/submit` | `{ "honestyStatement": true }` → `{ "caseCode": "SAT-0013" }` |

Saat submit, backend: membuat tiket untuk konselor terpilih (cek kuota), membuat
ruang chat tiket, dan **hanya jika `witnessConsent = true`** mengirim email
link sekali pakai ke saksi (tanpa nama pelapor & isi kasus).

```json
// ReportDraft
{
  "id": "draft_1", "facultyId": "filkom", "counselorId": "k-dewi",
  "incident": { "location": "Gedung F", "activity": "Rapat", "story": "...", "urgency": "mendesak" },
  "evidence": [{ "id": "ev1", "slot": 1, "fileName": "bukti-1.png", "size": 1200000, "mimeType": "image/png", "uploadedAt": "2026-11-28T02:10:00Z" }],
  "witnesses": [{ "name": "A", "email": "a@contoh.com" }],
  "witnessConsent": true, "lastStep": "saksi", "updatedAt": "2026-11-28T02:10:00Z"
}
```

`urgency`: `"mendesak" | "tidak_mendesak" | null` · `lastStep`: `"konselor" | "kejadian" | "bukti" | "saksi" | "tinjau"`

## Kasus pelapor (F11)

| Method | Path | Respons |
| --- | --- | --- |
| GET | `/cases` | `CaseSummary[]` milik pengguna login |
| GET | `/cases/{code}` | `CaseSummary` (404 bila bukan miliknya) |

`stage`: `"diterima" | "divalidasi" | "ditindaklanjuti" | "selesai"`.
`witnesses[].maskedEmail` sudah disamarkan oleh backend (`a***@contoh.com`).

## Chat (F5, F10)

| Method | Path | Keterangan |
| --- | --- | --- |
| GET | `/conversations` | `Conversation[]` milik pelapor |
| POST | `/conversations/listening` | Mulai/ambil percakapan "ingin didengar dulu" dengan ULTKSP → `Conversation` |
| GET | `/conversations/{id}/messages?after=<ISO>` | `ChatMessage[]` (urut naik). `after` dipakai polling |
| POST | `/conversations/{id}/messages` | `{ "body": "..." }` → `ChatMessage`. Pengirim ditentukan dari sesi |
| POST | `/conversations/{id}/read` | Tandai pesan pihak lain sudah dibaca, 204 |

Frontend saat ini polling tiap 5 detik. Bila backend menyediakan WebSocket,
isi `NEXT_PUBLIC_WS_URL` dan ganti bagian sinkronisasi di `src/components/shared/chat-panel.tsx`.

## Saksi (F9) — tanpa login

| Method | Path | Keterangan |
| --- | --- | --- |
| GET | `/witness/sign/{token}` | `{ "status": "aktif" | "kedaluwarsa" | "terpakai", "expiresAt": ... }` |
| POST | `/witness/sign/{token}` | `{ fullName, signature (PNG data URL), consentToContact }` → 204. Token langsung hangus |

## Konselor

| Method | Path | Keterangan |
| --- | --- | --- |
| GET | `/counselor/tickets/summary` | `{ urgent, awaitingValidation, nearDeadline }` |
| GET | `/counselor/tickets?stage=divalidasi` | `TicketRow[]` — urutkan: mendesak dulu, lalu batas waktu terdekat |
| GET | `/counselor/tickets/{code}` | `TicketDetail` (identitas pelapor TIDAK disertakan; `evidence[].url` berupa signed URL berumur pendek) |
| PATCH | `/counselor/tickets/{code}/stage` | `{ "stage": "divalidasi" }` → `TicketDetail`. Catat ke riwayat & log audit |

Hanya tiket yang dipilih pelapor untuk konselor tersebut yang boleh dikembalikan.

## Contoh struct Go

```go
type Counselor struct {
    ID             string `json:"id"`
    Name           string `json:"name"`
    Unit           string `json:"unit"`
    FacultyID      string `json:"facultyId"`
    SlotsLeftToday int    `json:"slotsLeftToday"`
}

type APIError struct {
    Code    string            `json:"code"`
    Message string            `json:"message"`
    Fields  map[string]string `json:"fields,omitempty"`
}

func writeJSON(w http.ResponseWriter, status int, v any) {
    w.Header().Set("Content-Type", "application/json")
    w.WriteHeader(status)
    json.NewEncoder(w).Encode(map[string]any{"data": v})
}
```

## Jadwal konselor

| Method | Path | Keterangan |
| --- | --- | --- |
| GET | `/counselor/schedule?weekStart=2026-11-30` | `ScheduleWeek` → `{ weekStart, days: [{ date, quota, slots: ScheduleSlot[] }] }`. Hari mengikuti `workDays`, jam slot mengikuti `startHour`/`endHour`/`dailyQuota` (lewati 12.00) |
| PUT | `/counselor/schedule/slots/{id}` | `id` = `YYYY-MM-DDTHH:MM`. Body `SlotUpdate` → `ScheduleSlot` |

```json
// SlotUpdate
{ "status": "terisi", "caseCode": "SAT-0012", "mode": "daring", "note": "Sesi lanjutan" }
```

`status`: `tersedia | terisi | ditutup | selesai` · `mode`: `daring | luring`.
Saat `terisi`, backend mengirim pesan info jadwal ke chat tiket pelapor dan mencatat log audit.
Sisa kuota hari ini (`Counselor.slotsLeftToday`) = `dailyQuota` − slot hari ini yang bukan `tersedia`, atau `0` bila `accepting = false`.

## Pengaturan konselor

| Method | Path | Keterangan |
| --- | --- | --- |
| GET | `/counselor/settings` | `CounselorSettings` |
| PUT | `/counselor/settings` | Body `CounselorSettings` lengkap → `CounselorSettings`. Validasi: kuota 1–8, `endHour > startHour`, minimal 1 hari & 1 mode |
| GET | `/counselor/audit-log` | `AuditEntry[]` terbaru di atas (hanya-baca) |
| POST | `/auth/sessions/revoke-others` | Cabut semua sesi login lain milik pengguna ini, 204 |

```json
// CounselorSettings
{
  "accepting": true, "dailyQuota": 5, "workDays": [1,2,3,4,5], "startHour": 9, "endHour": 16,
  "modes": ["daring", "luring"], "offlineLocation": "Ruang Konseling ULKT, Gedung F lantai 2",
  "greeting": "Halo, aku Dewi dari ULKT FILKOM…",
  "notify": { "newReport": true, "urgent": true, "newMessage": true, "dailyDigest": false }
}
```

## Admin — kelola akun konselor

Hanya untuk sesi ber-`role` **admin** (backend wajib menolak peran lain dengan 403). Setiap perubahan dicatat di log audit.

| Method | Path | Body / Respons |
| --- | --- | --- |
| GET | `/admin/counselors` | `CounselorAccount[]` — urut terbaru dulu |
| POST | `/admin/counselors` | `NewCounselorInput` → `CounselorAccount` (201). Backend membuat akun peran konselor yang terikat ke email UB tersebut, lalu mengirim email undangan. Status awal `"diundang"` |
| PATCH | `/admin/counselors/{id}` | `{ "status": "aktif" \| "nonaktif" }` → `CounselorAccount` |

```json
// NewCounselorInput
{ "name": "Putri Handayani", "email": "putri.handayani@ub.ac.id", "facultyId": "*", "dailyQuota": 5 }

// CounselorAccount
{ "id": "k-123", "name": "Putri Handayani", "email": "putri.handayani@ub.ac.id",
  "unit": "ULTKSP", "facultyId": "*", "dailyQuota": 5, "status": "diundang",
  "createdAt": "2026-11-29T03:10:00Z" }
```

Aturan:

- `facultyId: "*"` = ULTKSP (tingkat universitas); selain itu `unit` = `"ULKT " + upper(facultyId)`.
- Validasi (ulangi di backend): nama ≥ 3 huruf; email berakhiran `ub.ac.id` (boleh subdomain fakultas); `dailyQuota` 1–8.
  Gagal → 422 `{ "error": { "code": "validation_failed", "fields": { "email": "…" } } }`.
- Email sudah dipakai → 409 `{ "error": { "code": "email_taken", "fields": { "email": "Email ini sudah dipakai akun konselor lain." } } }`.
- `status`: `"diundang"` berubah otomatis jadi `"aktif"` saat login OAuth pertama. `"nonaktif"` = tidak bisa login dan **tidak boleh** dikembalikan oleh `GET /faculties/{id}/counselors`; tiket yang sudah berjalan tetap bisa dibuka unit.
