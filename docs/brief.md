# Project Brief --- Component Library Platform

Dokumen ini menjadi sumber konteks utama bagi AI coding agent saat
merancang, membangun, memperbaiki, dan mengembangkan proyek. Baca
seluruh dokumen sebelum mengubah atau membuat file apa pun.

------------------------------------------------------------------------

## 1. Aturan kerja untuk AI Agent

1.  Baca dokumen ini terlebih dahulu sebelum mulai bekerja.
2.  Periksa struktur folder dan kode yang sudah ada. Jangan
    mengasumsikan proyek masih kosong.
3.  Pertahankan keputusan produk, stack, dan batasan yang tertulis di
    sini. Jangan mengganti teknologi atau memperluas scope tanpa alasan
    teknis yang kuat.
4.  Jika ada keputusan penting yang belum ditentukan, tanyakan terlebih
    dahulu. Jangan mengarang kebutuhan.
5.  Kerjakan secara bertahap. Utamakan MVP yang berfungsi, bukan
    menambahkan banyak fitur sekaligus.
6.  Sebelum mengubah kode, jelaskan singkat rencana dan file yang akan
    disentuh jika perubahan cukup besar.
7.  Setelah mengubah kode, jalankan pemeriksaan yang relevan (lint,
    typecheck, build, atau test jika tersedia). Perbaiki error yang
    disebabkan oleh perubahan.
8.  Jangan menghapus atau menimpa pekerjaan yang sudah ada tanpa
    memeriksa dampaknya.
9.  Jangan menaruh secret, password, JWT secret, atau Supabase
    service-role key di frontend, repository publik, atau file yang
    di-commit.
10. Jangan mengklaim fitur sudah selesai jika belum diuji.

## 2. Ringkasan proyek

**Nama kerja:** Component Library Platform

Platform web untuk menyediakan kumpulan komponen UI siap pakai yang
dikelola oleh satu pihak, yaitu Admin/Maintainer. Developer dapat
menjelajahi komponen, melihat live preview, mengubah beberapa properti
visual yang diizinkan, lalu menyalin kode hasil kustomisasi untuk
digunakan di proyek mereka sendiri.

Platform ini ditujukan sebagai proyek tugas kuliah. Scope harus
realistis, dapat didemonstrasikan, dan dapat di-deploy.

### Tujuan utama

-   Menyediakan katalog komponen UI terpusat.
-   Memudahkan developer menemukan dan memahami komponen.
-   Menampilkan preview komponen secara langsung.
-   Memungkinkan kustomisasi properti visual yang sudah ditentukan
    Admin.
-   Menghasilkan kode berdasarkan konfigurasi kustomisasi dan
    menyediakan tombol Copy.
-   Memungkinkan Admin mengelola komponen dan kategori melalui
    dashboard.

## 3. Jenis pengguna dan hak akses

### A. Developer --- publik, tanpa login

Developer tidak perlu membuat akun atau login.

Developer dapat: - Membuka halaman utama. - Menjelajahi katalog
komponen. - Mencari dan memfilter komponen berdasarkan kategori. -
Membuka halaman detail komponen. - Melihat preview komponen. - Mengubah
properti yang memang diizinkan untuk dikustomisasi. - Melihat kode hasil
kustomisasi. - Menyalin kode.

Developer tidak dapat: - Membuat komponen baru di platform. - Mengubah
source/master component. - Menghapus komponen. - Mengelola kategori. -
Mengakses halaman atau API khusus Admin.

Kustomisasi Developer bersifat sementara di sisi tampilan. Kustomisasi
tidak mengubah data komponen utama di database dan tidak perlu disimpan
ke akun.

### B. Admin/Maintainer --- wajib login

Hanya Admin yang mengelola isi katalog.

Admin dapat: - Login dan logout. - Melihat dashboard operasional
sederhana. - Melihat daftar komponen. - Membuat, membaca, mengubah, dan
menghapus komponen (CRUD). - Mengatur kategori komponen. - Menulis dan
memperbarui source code komponen. - Menentukan properti apa saja yang
boleh dikustomisasi Developer. - Mengatur status Draft atau Published.

Admin tidak membutuhkan fitur analytics atau pelacakan aktivitas
pengguna untuk MVP.

### Aturan akses

-   Halaman Admin harus dilindungi.
-   Endpoint/API Admin harus dilindungi di backend, bukan hanya dengan
    menyembunyikan tombol atau halaman di frontend.
-   Jika belum login, arahkan Admin ke halaman login.
-   Developer publik tidak boleh mendapatkan akses tulis ke data
    komponen.
-   Jangan menyediakan registrasi Admin publik. Akun Admin dibuat
    melalui proses seed atau cara administratif yang aman.

## 4. Alur utama aplikasi

### Alur Developer

1.  Developer membuka halaman utama.
2.  Developer mencari atau memilih kategori komponen.
3.  Developer membuka detail komponen.
4.  Sistem menampilkan preview, deskripsi, dokumentasi singkat, dan
    kontrol kustomisasi.
5.  Developer mengubah properti yang tersedia.
6.  Preview dan kode hasil kustomisasi diperbarui.
7.  Developer menyalin kode untuk digunakan di proyek sendiri.

### Alur Admin

1.  Admin membuka `/admin/login`.
2.  Admin memasukkan kredensial.
3.  Backend memvalidasi akun.
4.  Jika valid, Admin diarahkan ke `/admin/dashboard`.
5.  Admin membuka menu pengelolaan komponen atau kategori.
6.  Admin membuat atau mengubah komponen.
7.  Admin menulis source code dan melihat preview.
8.  Admin menyimpan sebagai Draft atau menerbitkan sebagai Published.
9.  Komponen Published tampil di Developer Portal.

## 5. Halaman dan fitur

### A. Developer Portal

#### 1. Home / Overview

-   Header dan navigasi.
-   Hero section yang menjelaskan fungsi platform.
-   Kolom pencarian komponen.
-   Kategori komponen.
-   Komponen unggulan atau komponen terbaru.
-   Ringkasan jumlah komponen yang tersedia jika datanya memang
    tersedia.
-   Footer dengan tautan navigasi dan tautan Admin Login yang tidak
    mendominasi tampilan.

#### 2. Component Gallery

-   Menampilkan komponen dalam bentuk grid card.
-   Setiap card menampilkan nama, kategori, deskripsi singkat, dan
    preview.
-   Pencarian berdasarkan nama atau kata kunci.
-   Filter berdasarkan kategori.
-   Sorting sederhana, misalnya terbaru atau nama.
-   Empty state ketika tidak ada hasil.

#### 3. Component Detail

-   Nama dan deskripsi komponen.
-   Kategori dan informasi versi/tanggal pembaruan jika tersedia.
-   Live preview.
-   Panel kontrol kustomisasi.
-   Kode hasil kustomisasi.
-   Tombol Copy Code.
-   Dokumentasi singkat atau petunjuk penggunaan.

### B. Admin Portal

#### 1. Admin Login

-   Form email dan password.
-   Validasi input.
-   Indikator loading dan pesan error yang jelas.
-   Tidak ada fitur registrasi publik.

#### 2. Admin Dashboard

Dashboard hanya berisi ringkasan operasional: - Total komponen. - Total
kategori. - Jumlah komponen Draft dan Published. - Daftar komponen
terbaru.

Jangan membuat grafik analytics, statistik pengunjung, jumlah copy, atau
tracking penggunaan karena bukan kebutuhan proyek.

#### 3. Manage Components

-   Tabel/daftar komponen.
-   Search dan filter sederhana.
-   Tambah komponen.
-   Edit komponen.
-   Hapus komponen dengan konfirmasi.
-   Ubah status Draft/Published.

#### 4. Component Editor

Form metadata: - Nama komponen. - Slug. - Deskripsi. - Kategori. -
Status. - Source code komponen. - Daftar properti kustomisasi yang
diizinkan.

Editor kode: - Gunakan Monaco Editor jika sesuai dengan implementasi. -
Tampilkan live preview. - Tampilkan error kompilasi/render secara
informatif. - Sediakan validasi sebelum menyimpan atau menerbitkan.

#### 5. Manage Categories

-   Daftar kategori.
-   Tambah kategori.
-   Edit kategori.
-   Hapus kategori dengan pemeriksaan relasi komponen.
-   Nama dan slug kategori harus unik.

## 6. Kustomisasi komponen

Tidak semua komponen harus memiliki kontrol kustomisasi yang sama.
Setiap komponen mempunyai konfigurasi properti yang ditentukan Admin.

Contoh:

  -----------------------------------------------------------------------
  Jenis komponen                      Properti yang dapat dikustomisasi
  ----------------------------------- -----------------------------------
  Button                              Background color, text color, font
                                      size, font weight, border radius

  Card                                Background color, border color,
                                      border radius

  Input                               Border color, text color, border
                                      radius

  Badge                               Background color, text color,
                                      border radius
  -----------------------------------------------------------------------

Ketentuan: - Admin menentukan properti yang boleh diubah. - Developer
hanya dapat mengubah properti yang disediakan. - Preview dan generated
code harus mengikuti nilai kustomisasi. - Perubahan Developer tidak
boleh mengubah source/master component di database. - Sediakan nilai
default dan validasi tipe/rentang untuk setiap properti. - Jangan
menggunakan penggantian teks source code secara sembarangan untuk
menghasilkan kode. Gunakan pendekatan terstruktur seperti
props/configuration yang tervalidasi atau template yang aman.

## 7. Live preview dan keamanan source code

Admin dapat menulis source code komponen dan sistem menampilkan preview
secara otomatis.

Peran teknologi: - **Monaco Editor:** editor untuk menulis source
code. - **Sandpack:** lingkungan untuk menjalankan dan menampilkan
preview komponen React.

Penting: - Source code yang ditulis Admin tetap harus divalidasi. -
Jangan menjalankan source code tidak tepercaya langsung di konteks utama
aplikasi. - Gunakan mekanisme isolasi/sandbox yang sesuai dengan
kemampuan runtime preview. - Batasi dependency/module yang
diperbolehkan. - Jangan menganggap penggunaan iframe saja otomatis
membuat eksekusi kode aman. - Tangani error compile dan runtime agar
tidak merusak halaman Admin. - Jangan memberi akses bebas ke secret,
token, storage, atau API internal aplikasi dari preview. - Jika
implementasi preview aman dan lengkap terlalu kompleks untuk MVP, mulai
dari template komponen React yang dibatasi dan terdokumentasi. Jelaskan
keterbatasannya, jangan berpura-pura mendukung eksekusi kode arbitrer
dengan aman.

## 8. Teknologi yang digunakan

Keputusan stack saat ini:

  -----------------------------------------------------------------------
  Bagian                              Teknologi
  ----------------------------------- -----------------------------------
  Frontend                            React

  Build tool                          Vite

  Bahasa                              JavaScript atau TypeScript; periksa
                                      proyek yang ada sebelum memilih

  Styling                             Tailwind CSS

  Backend                             Node.js + Express

  Database                            Supabase PostgreSQL

  ORM                                 Prisma

  Code editor Admin                   Monaco Editor

  Live preview                        Sandpack

  Hosting/deployment                  Vercel

  Version control                     Git + GitHub
  -----------------------------------------------------------------------

Jangan mengganti stack tanpa membahas alasan dan konsekuensinya terlebih
dahulu.

### Catatan Supabase

Supabase digunakan sebagai layanan database PostgreSQL. Data utama
proyek disimpan di database tersebut.

Jangan menganggap Supabase harus digunakan sekaligus sebagai backend
utama. Untuk arsitektur yang direncanakan, Express tetap menjadi API
utama dan Prisma digunakan untuk mengakses PostgreSQL Supabase.

Supabase Auth bukan keputusan wajib saat ini. Jangan mengimplementasikan
dua sistem autentikasi sekaligus. Tentukan satu pendekatan autentikasi
Admin yang konsisten sebelum membangun fitur login.

## 9. Arsitektur deployment

Target deployment adalah **satu project Vercel** untuk frontend dan
backend, dengan Supabase sebagai database terpisah.

Gambaran arsitektur:

``` text
Browser
  |
  v
Vercel Deployment
  |
  +-- React + Vite
  |     +-- Developer Portal
  |     +-- Admin Portal
  |
  +-- Express API (Vercel Functions)
        +-- Authentication
        +-- Component CRUD
        +-- Category CRUD
        +-- Validation
        |
        v
      Prisma
        |
        v
   Supabase PostgreSQL
```

Ketentuan deployment: - Frontend dan API berada dalam satu
repository/project deployment Vercel. - API disiapkan sesuai model
serverless/Vercel Functions; jangan mengasumsikan server Express
berjalan terus-menerus seperti VPS. - Gunakan route API yang konsisten,
misalnya `/api/...`. - Pastikan konfigurasi Vite dan routing SPA tidak
mengganggu route API. - Gunakan environment variables untuk konfigurasi
production. - Jangan hardcode URL database atau secret. - Pastikan
Prisma dikonfigurasi dengan benar untuk lingkungan serverless dan
koneksi database Supabase. - Periksa batasan koneksi database dan
gunakan connection pooling bila diperlukan sesuai panduan Supabase. -
Uji deployment production, bukan hanya development lokal.

Contoh environment variables (nama dapat disesuaikan dengan
implementasi):

``` env
DATABASE_URL=
DIRECT_URL=
JWT_SECRET=
NODE_ENV=
```

Jangan pernah memasukkan nilai secret asli ke file `.env.example`. File
`.env.example` hanya berisi nama variabel dan placeholder kosong/contoh
aman.

## 10. Rancangan data awal

Skema dapat disesuaikan setelah kebutuhan teknis diperiksa, tetapi
entitas utama yang diperlukan:

### users

Untuk akun Admin. - id - email - password_hash (jika menggunakan
autentikasi password buatan sendiri) - role - created_at - updated_at

### categories

-   id
-   name
-   slug
-   description
-   created_at
-   updated_at

### components

-   id
-   name
-   slug
-   description
-   category_id
-   status (Draft/Published)
-   source_code atau relasi ke penyimpanan source
-   customization_schema (konfigurasi properti yang diizinkan)
-   created_at
-   updated_at

Relasi: - Satu kategori dapat memiliki banyak komponen. - Setiap
komponen berada dalam satu kategori, kecuali kebutuhan implementasi
menyatakan sebaliknya. - Setiap komponen mempunyai konfigurasi
kustomisasi.

Untuk MVP, hindari tabel yang tidak diperlukan. Version history dapat
ditambahkan belakangan jika waktu cukup. Jangan menambahkan tabel
analytics, views, copies, atau tracking penggunaan.

## 11. Desain UI/UX

Arah visual: - Clean. - Elegan. - Profesional. - Modern dan berorientasi
developer. - Konsisten antara Developer Portal dan Admin Portal. -
Responsif untuk desktop, tablet, dan mobile.

Prinsip: - Hierarki visual jelas. - Spacing konsisten. - Tipografi mudah
dibaca. - Komponen UI konsisten. - Preview komponen menjadi fokus pada
halaman detail. - Form Admin mudah dipahami. - Loading, error, empty,
dan success state harus dirancang. - Hindari animasi berlebihan yang
mengganggu penggunaan. - Jangan menambahkan elemen dekoratif tanpa
fungsi.

Buat design tokens atau fondasi desain yang konsisten untuk warna,
typography, spacing, radius, shadow, dan komponen dasar. Jangan membuat
nilai styling acak di setiap halaman.

## 12. Batasan scope MVP

Prioritaskan: 1. Struktur proyek dan konfigurasi. 2. Koneksi database
Supabase melalui Prisma. 3. Autentikasi Admin. 4. CRUD kategori. 5. CRUD
komponen. 6. Developer Portal publik. 7. Gallery, search, dan filter. 8.
Detail komponen dan preview. 9. Kustomisasi properti terbatas. 10.
Generated code dan Copy Code. 11. Deployment Vercel.

Tidak termasuk MVP: - Registrasi/login Developer. - Favorit atau koleksi
pribadi Developer. - Analytics pengunjung atau penggunaan komponen. -
Sistem pembayaran atau subscription. - Multi-tenant/workspace. -
User-generated components. - Kolaborasi real-time. - Version history
kompleks.

## 13. Urutan pengerjaan yang disarankan

### Tahap 1 --- Audit dan fondasi

-   Periksa repository dan dependency.
-   Pastikan struktur frontend/backend.
-   Siapkan konfigurasi environment.
-   Siapkan Tailwind dan design tokens.
-   Siapkan routing.

### Tahap 2 --- Database

-   Rancang Prisma schema.
-   Hubungkan ke Supabase PostgreSQL.
-   Jalankan migration.
-   Buat seed kategori dan akun Admin dengan aman.

### Tahap 3 --- Backend

-   Buat struktur Express API.
-   Buat autentikasi Admin.
-   Buat middleware proteksi.
-   Buat CRUD kategori dan komponen.
-   Tambahkan validasi input dan error handling.

### Tahap 4 --- Developer Portal

-   Buat Home.
-   Buat Gallery.
-   Buat pencarian dan filter.
-   Buat halaman detail.
-   Buat preview dan kustomisasi.

### Tahap 5 --- Admin Portal

-   Buat halaman login.
-   Buat dashboard operasional.
-   Buat manajemen komponen.
-   Buat editor komponen dan preview.
-   Buat manajemen kategori.

### Tahap 6 --- Integrasi dan pengujian

-   Uji alur Developer.
-   Uji alur Admin.
-   Uji proteksi endpoint.
-   Uji validasi dan error state.
-   Uji generated code.
-   Uji responsivitas.

### Tahap 7 --- Deployment

-   Konfigurasikan Vercel.
-   Konfigurasikan environment variables production.
-   Pastikan koneksi Supabase berjalan.
-   Deploy dan uji URL production.
-   Perbaiki masalah routing, API, cookie/auth, atau koneksi database.

## 14. Kriteria selesai MVP

MVP dianggap layak didemonstrasikan apabila:

-   Developer dapat membuka platform tanpa login.
-   Developer dapat mencari dan memfilter komponen.
-   Developer dapat melihat detail dan preview komponen.
-   Developer dapat mengubah properti yang diizinkan.
-   Preview dan kode hasil kustomisasi berubah sesuai input.
-   Developer dapat menyalin kode.
-   Admin dapat login dan logout.
-   Admin dapat melakukan CRUD kategori dan komponen.
-   Admin dapat menentukan status Draft/Published.
-   Komponen Draft tidak tampil di katalog publik.
-   Endpoint Admin tidak dapat diakses tanpa autentikasi yang valid.
-   Data tersimpan di Supabase dan tetap tersedia setelah deployment.
-   Aplikasi berjalan di Vercel.

------------------------------------------------------------------------

## Instruksi awal untuk AI Agent

Sebelum mulai coding:

1.  Baca dokumen ini sampai selesai.
2.  Audit repository dan laporkan struktur serta teknologi yang sudah
    ada.
3.  Bandingkan kondisi repository dengan keputusan dalam dokumen ini.
4.  Identifikasi keputusan teknis yang masih perlu dipastikan, terutama
    pola autentikasi Admin, struktur API Express di Vercel, dan
    mekanisme preview Sandpack.
5.  Ajukan pertanyaan hanya untuk hal yang benar-benar menghalangi
    implementasi.
6.  Berikan rencana pengerjaan bertahap. Jangan langsung membangun
    seluruh aplikasi dalam satu langkah.