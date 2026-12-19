# Seera Property

Website listing villa Bali milik Seera Property. Pengunjung melihat listing, peta Bali, dan
lingkaran ±50 m di sekitar villa (bukan titik aslinya). Untuk survei, mereka menghubungi
WhatsApp Anda. Anda mengelola listing di `/admin`.

Semua layanan yang dipakai **gratis**: Supabase (database + foto), Cloudflare Workers
(hosting, alamat `seera-property.<nama-akun>.workers.dev`), GitHub (kode + ping harian).

---

## Panduan pemasangan (sekali saja)

### 1. Buat database di Supabase

1. Daftar di <https://supabase.com> → **New project**. Pilih region **Southeast Asia (Singapore)**.
   Simpan password database di tempat aman.
2. Buka **SQL Editor** → **New query**. Salin seluruh isi file
   `supabase/migrations/0001_init.sql`, tempel, lalu klik **Run**. Harus muncul "Success".
3. **Matikan pendaftaran publik:** Authentication → Sign In / Providers → matikan
   **Allow new users to sign up**. Jadi hanya Anda yang bisa masuk admin.
4. **Buat akun admin Anda:** Authentication → Users → **Add user** → **Create new user**.
   Isi email dan password Anda, centang **Auto Confirm User**.
5. Salin **User UID** akun tadi (klik user-nya), lalu di SQL Editor jalankan:

   ```sql
   insert into app_owner (user_id) values ('TEMPEL-USER-UID-DI-SINI');
   ```

   Langkah ini yang membuat akun Anda boleh menambah/mengubah listing.
6. Buka **Project Settings → API** (atau **Data API**). Catat dua nilai:
   **Project URL** dan kunci **anon / public**. Jangan pakai kunci `service_role`.

### 2. Pasang website di Cloudflare

1. Daftar di <https://dash.cloudflare.com> (paket Free, tanpa kartu kredit).
2. **Workers & Pages → Create → Import a repository** → hubungkan GitHub, pilih repositori ini.
3. Isi pengaturan build:
   - **Project name:** `seera-property`
   - **Root directory:** `seera-property`
   - **Build command:** `npx opennextjs-cloudflare build`
   - **Deploy command:** `npx opennextjs-cloudflare deploy`
4. Di **Build variables** (variabel saat build), tambahkan:

   | Nama | Isi |
   |---|---|
   | `NEXT_PUBLIC_SUPABASE_URL` | Project URL dari Supabase |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | kunci anon / public |
   | `NEXT_PUBLIC_WHATSAPP_NUMBER` | opsional — sudah otomatis `6283197181907`; isi hanya jika ingin ganti nomor |

   Nilai ini dimasukkan ke website saat build. Kalau Anda menggantinya nanti, jalankan build
   ulang (Deployments → Retry/Redeploy).
5. Klik **Deploy**. Setelah selesai, alamat website muncul, contoh
   `https://seera-property.namaanda.workers.dev`.
6. Setiap kali kode di GitHub berubah, Cloudflare otomatis membangun ulang.

> Alternatif dari komputer sendiri (perlu Node.js 20+): salin `.env.example` menjadi
> `.env.local`, isi tiga nilai di atas, lalu jalankan `npm install`, `npx wrangler login`,
> dan `npm run deploy`.

### 3. Supaya database tidak "tidur"

Supabase gratis akan dijeda jika 7 hari tidak ada aktivitas. Repositori ini punya ping harian
otomatis (`.github/workflows/keepalive.yml`) yang mengunjungi `/api/health`.

Di GitHub: **Settings → Secrets and variables → Actions → Variables → New repository variable**

- Name: `SITE_URL`
- Value: alamat website Anda, contoh `https://seera-property.namaanda.workers.dev`

Cek di tab **Actions → Seera Property keep-alive → Run workflow** bahwa hasilnya hijau.

---

## Memakai admin

1. Buka `https://<alamat-website>/admin` dan masuk dengan email/password tadi.
2. **+ Listing baru** → pilih area (kode seperti `SR-CG01` dibuat otomatis), isi judul, harga,
   detail, fasilitas, lalu **klik peta untuk menaruh titik asli villa**. Simpan sebagai **Draft**.
3. Setelah tersimpan, tambahkan foto. Foto pertama jadi foto utama. Foto otomatis dikecilkan
   dan data GPS di dalam foto dihapus sebelum diunggah.
4. Ubah status ke **Tersedia** agar tampil di website. Jika sudah laku, ganti ke
   **Tersewa/Terjual**; centang "Sembunyikan jika tersewa/terjual" bila tidak ingin tampil lagi.

### Soal privasi lokasi

- Titik asli dan alamat lengkap hanya tersimpan untuk Anda; pengunjung tidak bisa membacanya.
- Website menampilkan lingkaran 50 m yang pusatnya **digeser acak 15–45 m** dari titik asli,
  sehingga villa tidak selalu berada di tengah lingkaran. Geseran ini dibuat sekali dan hanya
  berubah jika Anda memindahkan titik asli.
- Jangan tulis nama jalan di kolom "Desa / area" atau di deskripsi, karena itu tampil ke publik.

---

## Batas paket gratis

| Layanan | Batas | Perkiraan untuk Seera |
|---|---|---|
| Supabase database | 500 MB | ribuan listing, jauh di bawah batas |
| Supabase Storage (foto) | 1 GB | ±200 KB per foto → ±5.000 foto |
| Supabase | dijeda setelah 7 hari tanpa aktivitas | dicegah oleh ping harian |
| Cloudflare Workers Free | 100.000 request/hari, CPU 10 ms/request | cukup untuk situs listing pribadi |
| Peta (CARTO/OpenStreetMap) | wajib mencantumkan atribusi | sudah tampil di pojok peta |

---

## Untuk pengembang

```bash
npm install
cp .env.example .env.local     # atau DATA_SOURCE=fixture untuk data contoh tanpa Supabase
npm run dev                    # http://localhost:3000
```

| Perintah | Isi |
|---|---|
| `npm test` | unit + komponen (Vitest, jsdom) |
| `npm run test:browser` | uji pengolahan foto di Chromium |
| `npm run test:db` | uji privasi SQL di PostgreSQL 16 lokal |
| `npm run e2e` | uji end-to-end Playwright (data contoh) |
| `npm run build` | build Next.js |
| `npm run cf-build` / `npm run preview` / `npm run deploy` | build, coba lokal, dan deploy ke Cloudflare |
