# Deploy website dengan Supabase

Frontend memakai Supabase untuk database, autentikasi, dan penyimpanan gambar. Plugin WordPress yang masih ada di repository bukan lagi backend aktif website.

## 1. Siapkan project Supabase

1. Buat project Supabase dan buka **SQL Editor**.
2. Jalankan seluruh isi [`supabase/schema.sql`](./supabase/schema.sql). Script ini membuat tabel `app_records`, tabel `profiles`, trigger profil Auth, kebijakan Row Level Security (RLS), serta bucket `school-images`.
3. Dari **Project Settings → API**, salin Project URL dan anon/publishable key. Isi file `.env` lokal dengan:

   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-supabase-anon-or-publishable-key
   ```

   Salin format dari [`.env.example`](./.env.example). Jangan pernah menaruh `service_role` key di variabel `VITE_*`, frontend, atau repository.

4. Buat akun pertama melalui **Authentication → Users → Add user**. Trigger membuat profil dengan role `pending` dan `aktif=false`. Promosikan akun pertama ke Super Admin lewat SQL Editor, ganti email contoh dengan email akun tersebut:

   ```sql
   update public.profiles
   set role = 'super_admin', aktif = true
   where email = 'admin@domain-sekolah.sch.id';
   ```

5. Matikan public sign-ups di **Authentication → Settings → User Signups**. Akun pengelola berikutnya dibuat dari Dashboard Supabase Authentication; aktifkan dan pilih role mereka di menu **Pengguna** website. Jangan gunakan akun demo.

## 2. Isi data awal

Seed data awal yang ada di `src/data/` ke project baru agar konten contoh sekolah tersedia. Perintah hanya mengisi collection yang masih kosong; seed ini tidak mengimpor data live WordPress dan tidak menimpa data yang sudah ada.

Jalankan dari PowerShell di root repository:

```powershell
$env:SUPABASE_URL = 'https://your-project.supabase.co'
$env:SUPABASE_SERVICE_ROLE_KEY = 'your-service-role-key'
npm run seed:supabase
Remove-Item Env:SUPABASE_URL
Remove-Item Env:SUPABASE_SERVICE_ROLE_KEY
```

Service-role key hanya digunakan sementara oleh script Node lokal yang dijalankan administrator tepercaya. Jangan jalankan script ini di browser, CI publik, atau mesin yang tidak dipercaya. Data dari instalasi WordPress lama perlu diekspor dan diimpor terpisah; jangan menimpa data produksi dengan seed contoh.

## 3. Build dan deploy frontend

```powershell
npm ci
npm run build
```

Unggah isi folder `dist/` ke hosting frontend yang mendukung SPA fallback. Build memakai nilai Supabase dari `.env`. Untuk pengembangan lokal jalankan `npm run dev`.

## 4. Verifikasi

- Login dengan akun Auth yang profilnya `aktif=true` dan ber-role `super_admin`, `admin_konten`, atau `panitia_ppdb`.
- Periksa halaman publik dan panel admin; uji tambah, ubah, dan hapus data.
- Kirim formulir kontak dan PPDB; pastikan data tampil di panel sesuai role dan tidak bisa dibaca publik.
- Uji upload JPG/PNG/WebP sampai 2 MB; file harus masuk ke bucket publik `school-images`.
- Jangan gunakan data anak sungguhan untuk pengujian.

## Keamanan dan data

- `anon`/publishable key memang digunakan di browser; perlindungan data ditegakkan oleh RLS.
- Jangan menonaktifkan RLS atau mengganti policy tanpa meninjau akses publik ke pendaftar, pesan, dan profil.
- Buat backup berkala database dan bucket Storage. Data pendaftar PPDB berisi data pribadi anak.
- Plugin `wordpress-plugin/sdmni-api/` dipertahankan sebagai kode lama, tetapi frontend baru tidak memakai endpoint maupun database WordPress.
