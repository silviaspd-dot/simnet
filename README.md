# SIMNET (versi banyak berkas)

Simulator jaringan + asesmen ala CBT. Tanpa build, tanpa npm: unggah isi folder ini apa adanya ke GitHub Pages.

## Struktur
- `index.html` aplikasi siswa/guru (kerangka tipis)
- `admin.html` panel admin (khusus PIN admin): pantau pengguna, kelola data, cadangan, perawatan
- `css/style.css`, `css/admin.css`
- `js/*.js` satu berkas per fitur, dimuat berurutan oleh `index.html` (urutan penting, jangan ditukar):
  model, cli, ui, checker, materi-data, materi, asesmen, laporan, guru, db-engine, db, cbt, lesson, view3d, main, i18n
- `supabase_lengkap.sql` skema lengkap (setup + perbaikan + fungsi admin)
- `config.example.json` ganti nama jadi `config.json` dan isi URL + anon key Supabase agar semua perangkat otomatis terhubung

## Pasang
1. Supabase: SQL Editor, tempel isi `supabase_lengkap.sql`, Run. Aman dijalankan ulang di basis data yang sudah ada. Tunggu sekitar 1 menit.
2. Unggah semua berkas (termasuk folder `css`, `js`, dan `.nojekyll`) ke repositori GitHub, aktifkan Pages.
3. Buka `admin.html`, masuk dengan PIN admin (bawaan 6978). **Segera ganti** di tab Perawatan.

## Catatan keamanan
- Kunci anon Supabase memang publik; datanya aman karena semua tabel tertutup dan hanya bisa diakses lewat fungsi RPC.
- Panel admin menolak akun guru biasa; kunci admin disimpan di sessionStorage (hilang saat tab ditutup).
- Pencatatan pengunjung hanya menyimpan kode acak perangkat, tanpa nama atau IP.
- Tautan ke `admin.html` tidak dipasang di aplikasi siswa; bagikan hanya kepada admin.
- Data kunjungan lebih dari 90 hari dan log tindakan admin lebih dari 180 hari dibuang otomatis.
