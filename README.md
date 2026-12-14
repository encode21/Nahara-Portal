# Nahara — Portal Cluster

Portal web modern untuk mengelola kegiatan paguyuban, pendaftaran warga, dan kas paguyuban perumahan Nahara.

![Beranda Portal Nahara](docs/screenshot.jpg)

## Tech Stack

- **Next.js 14** (App Router)
- **TypeScript**
- **Tailwind CSS**
- **Supabase** (database, auth, realtime)
- **Vercel** (deployment)

## Fitur

- **Kegiatan** — CRUD kegiatan dengan tracking peserta, pembayaran, dan kehadiran
- **Kas** — Pencatatan pemasukan/pengeluaran dengan saldo berjalan
- **Pendaftaran Publik** — Form di `/register` tanpa login
- **Admin Panel** — Dashboard, manajemen kegiatan & kas (protected)

## How it's built

- **Stack:** Next.js 14 (App Router), TypeScript, Tailwind CSS, Supabase (Postgres, Auth, Storage, Realtime), deployed on Vercel. A PWA service worker handles push notifications.
- **Security model:** admin accounts are invite-only, with roles in Supabase app metadata (`admin`, `estate`, `rtrw`, `ketua`, `it`, `sekretaris`). Access to resident data (KK/KTP) and finances is enforced by Row Level Security in the database, not just hidden in the UI. Public forms are hardened in their own migrations, and 31 SQL migrations track every schema change.
- **AI-assisted:** I use Cursor as a pair programmer (plans live in `.cursor/plans`). I decide the product scope, data model and access rules, and review what the AI writes before it ships.

## Setup Lokal

### 1. Clone & Install

```bash
git clone <repo-url>
cd Nahara
npm install
```

### 2. Supabase Project

1. Buat project baru di [supabase.com](https://supabase.com)
2. Buka **SQL Editor** dan jalankan migration di `supabase/migrations/` (termasuk harden security)
3. **Authentication (wajib untuk keamanan):**
   - Nonaktifkan public email signup (invite-only / Add user manual)
   - Buat user di **Authentication → Users → Add user**
   - Set **App Metadata** sesuai peran: `{ "role": "admin" }` | `"estate"` | `"rtrw"` | `"ketua"` | `"it"` | `"sekretaris"`
   - User security (notifikasi saja): tanpa role admin
   - `ketua` / `it` / `sekretaris`: Data Warga (KK/KTP) + Jasa, tanpa keuangan
   - Aktifkan batasan password + rate limit Auth
4. Tiga host: di Vercel tambah `nahara.id`, `portal.nahara.id`, `ops.nahara.id`; lihat [`docs/auth-security-checklist.md`](docs/auth-security-checklist.md)

### 3. Environment Variables

Salin file contoh:

```bash
cp .env.local.example .env.local
```

Isi `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

Kunci ini ada di **Supabase → Project Settings → API**.

### 4. Jalankan Dev Server

```bash
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000)

| Route              | Deskripsi                 |
| ------------------ | ------------------------- |
| `/`                | Beranda publik            |
| `/register`        | Pendaftaran kegiatan      |
| `/login`           | Login admin               |
| `/dashboard`       | Dashboard admin           |
| `/activities`      | Kelola kegiatan           |
| `/activities/[id]` | Detail kegiatan + peserta |
| `/kas`             | Kelola kas                |

## Tema Natal & Tahun Baru 2026–2027

Tema bersama landing, portal, dan ops diatur di `lib/seasonal.ts`. Periode aktif
14 Desember 2026 sampai sebelum 6 Januari 2027 pukul 00.00 WIB, tanpa pengulangan
tahunan. Ubah `YEAR_END_THEME.enabled` menjadi `false` lalu deploy untuk
menonaktifkannya lebih awal. Setelah periode berakhir, tampilan biasa kembali.
Animasi menghormati reduced motion perangkat dan berhenti ketika area tidak
terlihat atau tab tersembunyi. Navigasi kaca dengan ikon saja dan tumpukan salju
hanya berlaku selama tema aktif. Tampilan mobile memakai foto Natal vertikal.

Tes batas waktu: `node --test scripts/seasonal-theme.test.cjs`.

## Deploy ke Vercel

1. Push repo ke GitHub
2. Import project di [vercel.com](https://vercel.com)
3. Tambahkan environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Deploy

Framework preset: **Next.js** (auto-detected)

## Database Schema

```sql
activities       — kegiatan paguyuban
participants     — peserta per kegiatan
kas_entries      — transaksi kas (pemasukan/pengeluaran)
```

Lihat `supabase/schema.sql` untuk schema lengkap beserta Row Level Security policies.

## Struktur Project

```
app/
  (public)/          — halaman publik (beranda, register)
  (admin)/           — panel admin (dashboard, activities, kas)
  login/             — halaman login
components/          — UI components reusable
lib/
  supabase.ts        — Supabase client (browser)
  supabase/          — server & middleware clients
  types.ts           — TypeScript types
  utils.ts           — helpers
supabase/
  schema.sql         — database schema
```

## Lisensi

Source available untuk portfolio. Hak cipta © Paguyuban Nahara, tidak untuk digunakan ulang tanpa izin. Lihat [LICENSE](LICENSE).
