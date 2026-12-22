# PRD Website CMS & PSB Ponpes Salafi Mansyaul Huda

**Versi 1.1 (draf revisi Supabase) · Disusun 23 Desember 2026**

## 1. Ringkasan produk

Satu website dengan dua bagian: **situs publik** (profil pesantren, PSB online, berita, galeri, kontak) dan **dashboard admin** (verifikasi pendaftar dan pengelolaan konten).

**Teknologi:** Next.js (JavaScript) dengan App Router, Supabase (PostgreSQL, Auth, dan Storage), serta Vercel untuk hosting aplikasi Next.js. Tidak menggunakan layanan Cloudflare.

**Masalah yang diselesaikan** (asumsi, perlu dikonfirmasi ke pengurus): pendaftaran masih manual, berkas mudah tercecer, dan informasi pesantren belum terpusat.

### Tujuan dan ukuran keberhasilan

| Tujuan | Ukuran keberhasilan |
| --- | --- |
| Wali bisa mendaftar tanpa datang ke pondok | Formulir selesai dari HP dalam sekitar 10 menit |
| Admin mudah memverifikasi | Data dan dokumen pendaftar terlihat di satu halaman |
| Konten dikelola tanpa ubah kode | Berita, galeri, dan profil diperbarui dari dashboard |
| Dokumen pribadi aman | Tidak ada akta atau KK yang bisa dibuka tanpa otorisasi |
| Website mudah ditemukan | Halaman berita terindeks di Google |

## 2. Pengguna dan hak akses

| Peran | Hak akses |
| --- | --- |
| Pengunjung | Membaca profil, berita, galeri, dan mengirim pesan |
| Wali calon santri | Mendaftar dan mengecek status menggunakan nomor pendaftaran serta nomor HP wali |
| Editor | Berita, kategori, tag, galeri |
| Admin | Hak editor, ditambah PSB, periode, dan pesan masuk |
| Super admin | Semua fitur, termasuk akun admin, pengaturan, dan log |

## 3. Ruang lingkup

**Masuk versi 1:** landing page, profil, PSB online, cek status, berita dengan SEO, galeri, kontak, dashboard, log aktivitas.

**Ditunda:** pembayaran daftar ulang online, notifikasi WhatsApp, OTP, akun login untuk wali, dan integrasi ke sistem pembayaran bulanan (MySQL).

## 4. Kebutuhan fungsional

### Situs publik

| Kode | Fitur | Kriteria diterima |
| --- | --- | --- |
| P-01 | Beranda | Hero, profil singkat, keunggulan, statistik, 6 berita terbaru, tombol daftar |
| P-02 | Profil | Sejarah, visi, misi, sambutan diambil dari database |
| P-03 | Info PSB | Persyaratan dan jadwal periode aktif; tombol daftar mati jika periode ditutup |
| P-04 | Formulir PSB | Bertahap: data santri, data wali, unggah dokumen, konfirmasi |
| P-05 | Cek status | Nomor pendaftaran + nomor HP wali harus cocok |
| P-06 | Berita | Daftar, kategori, pencarian, pagination, halaman detail |
| P-07 | Galeri | Daftar album dan foto yang berstatus terbit |
| P-08 | Kontak | Alamat, WhatsApp, email, peta, formulir pesan dengan validasi anti-spam |

### Dashboard admin

| Kode | Fitur | Kriteria diterima |
| --- | --- | --- |
| A-01 | Login | Login menggunakan Supabase Auth, sesi aman, logout, dan pembatasan percobaan login |
| A-02 | Ringkasan | Jumlah pendaftar per status, pendaftar dan berita terbaru |
| A-03 | Periode PSB | Buat, buka, tutup; hanya satu periode dibuka |
| A-04 | Data pendaftar | Cari, filter status, lihat detail |
| A-05 | Verifikasi | Tiap dokumen ditandai valid atau tidak valid; status dan riwayat tersimpan; penolakan wajib beralasan |
| A-06 | Berita | CRUD, draf/terbit/arsip, kategori, tag, kolom SEO |
| A-07 | Galeri | Album, unggah, urutkan, hapus foto beserta file di Supabase Storage |
| A-08 | Konten situs | Profil, kontak, logo, SEO global |
| A-09 | Pesan masuk | Tandai dibaca, dibalas, arsip |
| A-10 | Admin & log | Kelola akun (super admin) dan lihat aktivitas |

## 5. Aturan bisnis PSB

1. Pendaftaran hanya diterima saat periode berstatus dibuka dan masih dalam rentang tanggal.
2. Akta kelahiran dan KK wajib, format PDF/JPG/PNG, maksimal 5 MB per file.
3. Nomor pendaftaran dibuat di sisi database/server dengan mekanisme yang aman dari nomor ganda, contoh `PSB-2027-000001`.
4. Alur status:

```text
menunggu → diverifikasi → diterima → daftar_ulang
                       ↘ ditolak
```

5. Status `diverifikasi` ditampilkan ke wali sebagai “sedang diperiksa”.
6. Halaman cek status hanya menampilkan nama, status, dan alasan penolakan, tanpa dokumen.
7. Nomor HP wali harus dinormalisasi ke format yang konsisten sebelum disimpan dan dibandingkan.
8. Pengecekan status dilakukan melalui server-side function/route handler. Jangan memberikan akses baca langsung ke seluruh tabel pendaftar kepada pengguna anonim.

## 6. Kebutuhan non-fungsional

- **Tampilan:** mengutamakan layar HP, berbahasa Indonesia.
- **Autentikasi:** gunakan Supabase Auth untuk login admin dan pengelolaan sesi. Password tidak disimpan atau di-hash sendiri di tabel aplikasi.
- **Otorisasi:** gunakan Row Level Security (RLS) pada seluruh tabel yang terekspos melalui Supabase API. Periksa peran pengguna di server dan di policy database; jangan hanya menyembunyikan menu di antarmuka.
- **Cookie dan sesi:** gunakan `@supabase/ssr` agar sesi Supabase dapat dibaca dan diperbarui melalui cookie pada Next.js. Cookie harus menggunakan pengaturan aman pada produksi.
- **Pembatasan penyalahgunaan:** validasi server-side, honeypot, pembatasan ukuran dan frekuensi permintaan, serta rate limiting pada endpoint login, PSB, cek status, dan kontak. Rate limit dapat dibuat menggunakan tabel/RPC PostgreSQL atau mekanisme pembatasan pada lapisan aplikasi. Jangan mengandalkan validasi browser saja.
- **Upload:** validasi ekstensi, MIME type, ukuran, dan signature/magic bytes file di server. Nama/path objek dibuat oleh server, bukan dipercaya dari input pengguna.
- **Penyimpanan:** logo, berita, dan galeri dapat memakai bucket publik. Akta dan KK wajib berada di bucket privat. File privat hanya diakses oleh admin yang berwenang melalui server atau signed URL berumur pendek setelah pemeriksaan izin.
- **Data pribadi:** data anak dilindungi UU 27/2022 tentang Pelindungan Data Pribadi. Sediakan kotak persetujuan orang tua/wali, kebijakan privasi, dan aturan berapa lama dokumen disimpan.
- **Kunci rahasia:** `SUPABASE_SERVICE_ROLE_KEY` hanya boleh digunakan di server dan tidak boleh memakai awalan `NEXT_PUBLIC_`. Jangan pernah mengirimkannya ke browser atau menyimpannya di repository.
- **Performa dan SEO:** gambar WebP, metadata dinamis, sitemap, robots.txt.
- **Cadangan:** aktifkan dan tinjau kebijakan backup database sesuai paket Supabase; ekspor data dan simpan salinan file penting secara berkala. Uji proses pemulihan.

## 7. Data dan arsitektur

Gunakan PostgreSQL yang disediakan Supabase sebagai database utama. Seluruh 15 tabel dari dokumen rancangan awal tetap menjadi dasar dan disesuaikan dengan tipe data PostgreSQL, relasi, indeks, constraint, serta kebijakan RLS.

### Supabase Storage

Buat dua bucket:

| Bucket | Akses | Isi |
| --- | --- | --- |
| `mansyaul-huda-public` | Public | Logo, gambar berita, dan foto galeri yang sudah diterbitkan |
| `mansyaul-huda-private` | Private | Akta kelahiran, KK, dan dokumen pribadi calon santri |

Gunakan path file yang terstruktur, misalnya `pendaftaran/{id_pendaftar}/akta/{nama-acak}.pdf`. Hindari memasukkan nama lengkap, NIK, atau informasi pribadi ke nama file.

### Penyesuaian rancangan database dan aplikasi

| Temuan/kebutuhan | Penyesuaian |
| --- | --- |
| Login admin | Gunakan Supabase Auth; hubungkan `auth.users.id` ke tabel profil/role admin |
| Sesi login | Dikelola Supabase Auth dan `@supabase/ssr`; tidak perlu membuat tabel sesi token sendiri |
| Persetujuan wali | Tambah kolom `persetujuan_pada` pada data pendaftaran dan simpan versi teks persetujuan bila diperlukan |
| Otorisasi data | Aktifkan RLS pada tabel yang dapat diakses melalui Supabase API |
| Peran admin | Simpan role aplikasi pada tabel profil admin, misalnya `admin`, `editor`, dan `super_admin`; perubahan role hanya boleh dilakukan super admin melalui server tepercaya |
| Dokumen pribadi | Simpan di bucket privat dan buat Storage policy agar hanya admin berwenang yang dapat membaca |
| Nomor pendaftaran | Gunakan sequence atau fungsi PostgreSQL agar nomor unik walaupun ada pendaftaran bersamaan |
| Transaksi beberapa perubahan | Gunakan fungsi PostgreSQL (RPC) untuk operasi yang harus atomik, misalnya membuat pendaftaran beserta nomor pendaftaran dan catatan awal |
| Waktu | Simpan timestamp menggunakan `timestamptz` dalam UTC; tampilkan ke pengguna dalam zona waktu `Asia/Jakarta` |
| Pembaruan data | Gunakan trigger `updated_at` atau isi kolom tersebut secara konsisten pada setiap UPDATE |
| File upload | Gunakan Supabase Storage API, bukan R2 atau API token Cloudflare |

### Contoh penyesuaian SQL PostgreSQL

Contoh berikut hanya tambahan untuk rancangan awal. Sesuaikan nama tabel/kolom dengan SQL 15 tabel yang sudah dimiliki sebelum menjalankannya.

```sql
-- Profil dan peran admin yang terhubung ke Supabase Auth.
create table if not exists public.admin_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nama_lengkap text not null,
  role text not null check (role in ('editor', 'admin', 'super_admin')),
  aktif boolean not null default true,
  dibuat_pada timestamptz not null default now(),
  diperbarui_pada timestamptz not null default now()
);

-- Bukti persetujuan orang tua/wali.
alter table public.psb_pendaftar
  add column if not exists persetujuan_pada timestamptz;

-- Aktifkan RLS pada tabel profil admin.
alter table public.admin_profiles enable row level security;
```

**Catatan RLS:** SQL di atas belum merupakan kumpulan policy lengkap. Buat policy terpisah untuk setiap tabel berdasarkan peran dan kebutuhan akses. Jangan mengaktifkan akses `SELECT` publik pada tabel pendaftar, dokumen, nomor HP, atau data pribadi. Untuk operasi publik seperti pendaftaran dan cek status, gunakan route handler/server action yang memvalidasi input dan menjalankan operasi terbatas di server. Jika menggunakan service role untuk operasi tersebut, pastikan validasi dan otorisasi dilakukan terlebih dahulu karena service role dapat melewati RLS.

### Variabel lingkungan

Contoh `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://PROJECT_REF.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=SUPABASE_ANON_OR_PUBLISHABLE_KEY
SUPABASE_SERVICE_ROLE_KEY=SUPABASE_SERVICE_ROLE_KEY
```

- `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY` digunakan oleh client Supabase yang aman untuk browser dengan RLS aktif.
- `SUPABASE_SERVICE_ROLE_KEY` hanya untuk kode server yang benar-benar memerlukannya. Jangan gunakan di Client Component.
- Jangan commit `.env.local` ke Git.

## 8. Langkah pengerjaan dari awal sampai akhir

Kerjakan berurutan. Lanjut ke tahap berikutnya setelah syarat “selesai jika” terpenuhi.

### Tahap 0: Persiapan bahan

1. Kumpulkan logo, foto, sejarah, visi, misi, sambutan, kontak, dan syarat PSB.
2. Sepakati jadwal PSB, siapa adminnya, dan nama domain.
3. Siapkan akun GitHub, akun Supabase, akun Vercel, Node.js (LTS), Git, dan VS Code.

**Selesai jika:** pengurus menyetujui PRD dan bahan utama terkumpul.

### Tahap 1: Desain

1. Buat sitemap dan wireframe: beranda, formulir PSB, berita, dashboard.
2. Tentukan warna, huruf, dan komponen dasar.

**Selesai jika:** tampilan HP dan desktop disetujui.

### Tahap 2: Setup proyek

```bash
npx create-next-app@latest mansyaul-huda
cd mansyaul-huda
npm install @supabase/supabase-js @supabase/ssr
```

1. Pilih **JavaScript** dan **App Router** saat ditanya.
2. Buat project baru di Supabase.
3. Salin Project URL dan publishable/anon key dari pengaturan API Supabase ke `.env.local`.
4. Buat helper Supabase untuk browser dan server menggunakan `@supabase/ssr`. Pisahkan client browser dan server.
5. Buat repository Git dan push ke GitHub.
6. Hubungkan repository ke Vercel untuk deployment Next.js.

**Selesai jika:** halaman Next.js berhasil berjalan lokal, koneksi Supabase berhasil, dan deployment awal di Vercel berhasil.

### Tahap 3: Database dan Storage

1. Simpan SQL rancangan 15 tabel sebagai migration PostgreSQL.
2. Jalankan SQL melalui Supabase SQL Editor atau gunakan Supabase CLI untuk mengelola migration.
3. Terapkan penyesuaian pada bagian 7: tabel profil admin, kolom persetujuan, indeks, constraint, trigger, dan fungsi PostgreSQL yang diperlukan.
4. Aktifkan RLS pada tabel yang terekspos melalui API dan buat policy sesuai matriks hak akses.
5. Buat bucket `mansyaul-huda-public` dan `mansyaul-huda-private`.
6. Buat Storage policy: file publik hanya untuk konten yang memang boleh dilihat umum; file privat hanya dapat dibaca admin yang berwenang.
7. Isi data awal: kategori, pengaturan, dan periode PSB.

Contoh alur Supabase CLI (opsional):

```bash
npx supabase init
npx supabase login
npx supabase link --project-ref PROJECT_REF
npx supabase migration new initial_schema
# Isi file migration dengan SQL PostgreSQL.
npx supabase db push
```

**Selesai jika:** seluruh tabel, policy RLS, fungsi yang diperlukan, dan kedua bucket tersedia di project Supabase.

### Tahap 4: Login admin

1. Buat akun admin pertama melalui Supabase Dashboard (Authentication > Users), bukan melalui formulir pendaftaran publik.
2. Buat baris `admin_profiles` untuk user tersebut dengan role `super_admin`.
3. Implementasikan login dan logout menggunakan Supabase Auth.
4. Implementasikan pembacaan sesi pada server menggunakan `@supabase/ssr`.
5. Buat pemeriksaan role di server untuk seluruh halaman dan route admin.
6. Buat kerangka dashboard (sidebar dan header).

**Selesai jika:** halaman `/admin` dan seluruh API/route admin menolak pengguna tanpa sesi atau role yang sesuai.

### Tahap 5: PSB publik

1. Kelola periode PSB di dashboard.
2. Buat halaman info dan formulir bertahap dengan validasi di server.
3. Saat formulir dikirim, server memeriksa periode aktif, validasi seluruh data, persetujuan wali, dan batas ukuran/jenis file.
4. Unggah akta dan KK ke bucket `mansyaul-huda-private` melalui Supabase Storage.
5. Simpan data pendaftaran dan metadata/path file ke PostgreSQL. Gunakan fungsi PostgreSQL/RPC bila pembuatan nomor dan penyimpanan data perlu dilakukan secara atomik.
6. Jika penyimpanan database gagal setelah file terunggah, lakukan kompensasi dengan menghapus file yang sudah terunggah.
7. Buat nomor pendaftaran di database agar tidak ganda, termasuk ketika dua pendaftaran masuk bersamaan.
8. Buat bukti pendaftaran dan halaman `/psb/cek-status`.

**Selesai jika:** pendaftaran dari HP berhasil, nomor pendaftaran unik, dan file privat tidak memiliki akses publik.

### Tahap 6: Verifikasi PSB

1. Buat daftar, pencarian, filter, dan detail pendaftar.
2. Tampilkan dokumen melalui server setelah memeriksa sesi dan role admin.
3. Gunakan signed URL berumur pendek atau streaming file melalui route handler yang terproteksi.
4. Buat fitur ubah status, validasi dokumen, riwayat, dan log aktivitas.
5. Pastikan editor tidak dapat membuka data PSB.

**Selesai jika:** satu pendaftar bisa diproses sampai diterima atau ditolak dan seluruh akses dokumen tercatat sesuai kebutuhan.

### Tahap 7: CMS berita dan galeri

1. CRUD kategori, tag, dan berita dengan editor teks; bersihkan/sanitasi HTML sebelum ditampilkan.
2. Tambahkan kolom SEO dan pratinjau hasil Google.
3. Buat album dan unggah banyak foto ke bucket `mansyaul-huda-public`.
4. Saat foto dihapus dari dashboard, hapus juga objek terkait dari Supabase Storage setelah memeriksa izin.

**Selesai jika:** editor bisa menerbitkan berita dan album sendiri.

### Tahap 8: Halaman publik dan SEO

1. Beranda, profil, berita, galeri, dan kontak mengambil data yang berstatus publik dari Supabase.
2. Pastikan query publik hanya mengambil kolom dan baris yang memang boleh ditampilkan.
3. Tambahkan metadata dinamis, Open Graph, sitemap, robots.txt, dan schema.org.

**Selesai jika:** perubahan di dashboard tampil di website dan konten terbit dapat diindeks mesin pencari.

### Tahap 9: Pengujian

| Skenario | Hasil yang diharapkan |
| --- | --- |
| File 6 MB atau format palsu | Ditolak oleh validasi server |
| Daftar saat periode ditutup | Ditolak |
| Dua pendaftaran bersamaan | Nomor berbeda |
| Buka dokumen privat tanpa login admin | Ditolak |
| Editor membuka data PSB | Ditolak |
| Nomor HP salah saat cek status | Data tidak tampil |
| Pengguna anonim membaca tabel pendaftar melalui API | Ditolak oleh RLS |
| Pengguna mengubah role sendiri | Ditolak oleh policy dan pemeriksaan server |
| Signed URL dokumen telah kedaluwarsa | Tidak dapat digunakan lagi |

Ajak satu admin dan beberapa wali santri mencoba, lalu perbaiki temuannya.

**Selesai jika:** semua skenario lulus.

### Tahap 10: Peluncuran dan perawatan

1. Deploy aplikasi Next.js ke Vercel dan pasang domain.
2. Atur seluruh environment variables di pengaturan project Vercel, termasuk URL dan key Supabase yang sesuai.
3. Pastikan domain aplikasi dan pengaturan URL redirect Supabase Auth sudah benar.
4. Aktifkan HTTPS dan uji login, formulir PSB, upload, serta akses dokumen.
5. Hapus data uji dan tinjau akun admin awal.
6. Daftarkan ke Google Search Console.
7. Latih admin dan buat panduan singkat.
8. Jadwalkan backup database dan salinan file penting; pantau error serta penggunaan kuota Supabase/Vercel secara berkala.

**Selesai jika:** admin bisa mengoperasikan website tanpa bantuan pengembang.

## 9. Risiko

| Risiko | Penanganan |
| --- | --- |
| Wali kesulitan mengisi online | Sediakan bantuan WhatsApp dan input oleh admin di pondok |
| Kebocoran dokumen | Bucket privat, RLS/Storage policy, pemeriksaan izin server, signed URL singkat, dan log akses |
| Spam pendaftaran | Validasi server, honeypot, rate limiting, dan pembatasan frekuensi permintaan |
| Kesalahan konfigurasi RLS | Uji akses sebagai anonim, editor, admin, dan super admin sebelum produksi |
| Kunci service role bocor | Simpan hanya di environment server, jangan pernah expose ke browser atau repository |
| Website jarang diperbarui | Tunjuk satu penanggung jawab konten |
| Kuota database/storage terlampaui | Pantau penggunaan dan siapkan prosedur pengarsipan/penambahan kapasitas |

## 10. Hal yang perlu dikonfirmasi

- Nama domain resmi.
- Jadwal, kuota, biaya, dan syarat PSB tahun 2027/2028.
- Apakah santri putra dan putri dibedakan. Jika ya, perlu kolom jenis kelamin, yang belum ada di rancangan.
- Apakah perlu NIK, NISN, atau pas foto.
- Lama penyimpanan dokumen pendaftar yang ditolak.
- Siapa yang menjadi super admin pertama dan siapa yang boleh mengakses dokumen pribadi.
- Apakah akun Supabase dan Vercel akan dikelola oleh pengurus atau pengembang.

---

## Catatan implementasi penting

- **Supabase adalah backend utama:** PostgreSQL untuk database, Auth untuk login admin, dan Storage untuk file. Tidak diperlukan Cloudflare D1, R2, Workers, Wrangler, atau Turnstile.
- **Vercel hanya untuk hosting Next.js:** kode aplikasi berjalan di Vercel, sedangkan database, autentikasi, dan file tetap dikelola Supabase.
- **Jangan menonaktifkan RLS untuk mempermudah development.** Buat policy yang tepat dan uji dengan role berbeda.
- **Jangan pernah meletakkan service role key di browser.** Untuk operasi publik, lebih baik gunakan server action/route handler dengan validasi ketat dan akses database seminimal mungkin.
- **Cek status pendaftaran harus dibatasi:** jangan membuat policy yang memungkinkan anonim mencari semua pendaftar. Cocokkan nomor pendaftaran dan nomor HP wali melalui endpoint server yang memberikan keluaran minimum.
