# Integrasi Supabase — SD Muhammadiyah Nurul Ilmi

Semua data dinamis website menggunakan Supabase. Konfigurasi frontend berada di `.env`:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-or-publishable-key
```

Salin format dari [`.env.example`](./.env.example). Jangan menyimpan `service_role` key di frontend. Setup database, Auth, RLS, Storage, seed, dan deploy ada di [`DEPLOY.md`](./DEPLOY.md).

## Database

Jalankan [`supabase/schema.sql`](./supabase/schema.sql) pada project. Seluruh koleksi website tersimpan di `public.app_records`, dengan key koleksi dan ID stabil; payload tersimpan sebagai JSONB. Bentuk data aplikasi tetap memakai field berbahasa Indonesia.

| Koleksi Supabase | Service frontend |
| --- | --- |
| `school_profile` | `schoolService.js` |
| `teachers`, `facilities` | `schoolService.js` |
| `programs`, `extracurriculars`, `achievements` | `academicService.js` |
| `news`, `gallery`, `downloads` | `contentService.js` |
| `ppdb_info`, `registrations` | `ppdbService.js` |
| `contact_messages` | `contactService.js` |

Data profil akun ada di `profiles`, terhubung dengan `auth.users`. Foto diunggah ke bucket Storage `school-images`; alternatifnya, form gambar menerima URL eksternal.

## Auth dan role

Frontend menggunakan Supabase Auth email/password. Trigger SQL membuat profil baru dengan `role='pending'` dan `aktif=false`; hanya administrator yang dapat mengaktifkan akun serta menetapkan role.

- `super_admin`: seluruh area admin.
- `admin_konten`: profil, berita, guru, fasilitas, program, ekstrakurikuler, prestasi, galeri, unduhan, dan pesan.
- `panitia_ppdb`: informasi PPDB dan data pendaftar.

RLS menerapkan pembatasan akses di database, bukan hanya menyembunyikan menu. Pengunjung publik hanya dapat membaca konten publik dan mengirim formulir; data pesan dan pendaftar tidak dapat dibaca publik. Pengelolaan akun Auth dilakukan melalui Supabase Dashboard; halaman Pengguna mengatur profil, role, dan status akun yang sudah ada.

## Sesi dan demo

Login demo dan fallback penyimpanan `localStorage` telah dihapus. Tidak ada akun demo. Jika env Supabase belum diisi, akses data dan login akan menampilkan pesan konfigurasi Supabase.

## Susunan lapisan kode

- `src/services/supabaseClient.js`: inisialisasi Supabase.
- `src/services/supabaseService.js`: operasi generik untuk record JSONB dan pemeriksaan konfigurasi.
- `src/services/*Service.js`: akses domain data.
- `src/providers/AuthProvider.jsx`: pulihkan sesi Supabase Auth dan sediakan role ke route.
- `src/components/admin/ImageInput.jsx`: unggah ke Supabase Storage.
- `scripts/seed-supabase.mjs`: seed awal aman untuk koleksi kosong, dijalankan lokal dengan service-role key.
