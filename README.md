# NovelKu — Perpustakaan Novel Pribadi

Website pembaca novel statis (tanpa backend) yang bisa kamu hosting **gratis**. Kamu bisa upload novel per **file chapter**, mengelompokkannya per **volume**, lalu membacanya dengan nyaman.

## Fitur

- Upload novel lewat **pilih folder** (paling cepat) atau **manual**.
- File per chapter: `.txt`, `.md`, `.markdown`, `.text`, `.html`, `.htm`, `.pdf`.
- Jumlah volume dan jumlah chapter per volume bisa diatur.
- **Tambah chapter ke volume lama**: dari halaman detail, klik **Tambah chapter**, lalu pilih volume tujuan atau buat volume baru. Chapter otomatis diberi nomor lanjutan.
- Deteksi otomatis nomor volume/chapter dari nama folder & file.
- Daftar isi per volume, navigasi chapter sebelumnya/berikutnya, keyboard `←`/`→`.
- Tersimpan progres baca per chapter (lanjut baca otomatis).
- **Menu pembaca** (`⋯`): sorotan, bacakan chapter, penanda, riwayat, mode fokus, dan pengaturan baca dalam satu menu agar toolbar HP tidak penuh.
- **Penanda**: simpan posisi baca + catatan, lalu lompat kembali ke posisi itu kapan saja (tombol Penanda / shortcut `B`).
- **Riwayat baca**: lihat chapter terakhir yang dibuka dari menu pembaca.
- **Cari dalam chapter** (`Ctrl+F`): sorot semua hasil, tombol hasil sebelumnya/berikutnya (`Enter`/`Shift+Enter`).
- **Bacakan chapter** (text-to-speech): putar/jeda, pilih suara, atur kecepatan.
- **Sorotan & catatan paragraf**: pilih teks atau sorot paragraf, pilih warna, lalu kumpulkan di panel Sorotan atau halaman detail novel.
- **Mode fokus** (`F`): sembunyikan tombol saat membaca, keluar lewat tombol kecil atau `F`.
- **Streak baca & total waktu baca** di beranda.
- Kartu **Lanjutkan dari terakhir kamu baca** di beranda + statistik chapter selesai.
- Tampilan mobile seperti aplikasi: navigasi bawah (Beranda, Upload, Pengaturan), kartu novel ringkas, panel bawah untuk modal, dan tombol kontrol yang nyaman disentuh.
- Tema terang/gelap/sepia, ukuran & jenis font, lebar halaman.
- Pencarian novel, statistik, cover novel.
- Cadangkan/import data ke file JSON.
- Tampilan responsif: nyaman di HP, tablet, dan laptop + area aman untuk ponsel berponyok.
- PWA: bisa dipasang di HP/laptop seperti aplikasi dan dibaca offline setelah dibuka sekali.
- Pembaca PDF lokal (pdf.js) — tidak bergantung internet setelah aplikasi termuat.

## Cara pakai (singkat)

1. Buka website.
2. Klik **Upload Novel**.
3. Pilih mode:
   - **Upload dari folder**: siapkan folder seperti contoh di bawah, lalu pilih folder itu.
   - **Manual**: isi judul, jumlah volume, jumlah chapter per volume, lalu pilih file satu per satu.
4. Klik **Proses & Simpan**.
5. Buka novel dari beranda dan mulai membaca.

### Contoh struktur folder untuk upload cepat

```text
Novel Saya/
├── Volume 1/
│   ├── Chapter 01 - Awal.txt
│   ├── Chapter 02 - Hujan.txt
│   └── Chapter 03 - Surat.txt
├── Volume 2/
│   ├── Chapter 04 - Kota.txt
│   └── Chapter 05 - Akhir.pdf
```

Aturan penamaan yang dikenali:

- Volume: `Volume 1`, `Vol 2`, `V03`, atau folder bernomor seperti `01 - Awal`.
- Chapter: `Chapter 01 - Judul.txt`, `Ch 2 Judul.txt`, `Bab 03 - Judul.txt`, atau `01 - Judul.txt`.
- Teks setelah nomor akan dipakai sebagai judul chapter.
- PDF teks akan diekstrak per halaman. PDF hasil scan berupa gambar tidak menghasilkan teks; sebaiknya diubah ke `.txt` dulu.

## Penting: di mana data disimpan?

Karena ini website statis **tanpa server**, semua novel, cover, dan progres baca disimpan di **browser perangkat yang kamu pakai** (IndexedDB).

Artinya:

- ✅ Gratis, privat, tidak perlu bayar hosting/database.
- ✅ Bisa dibaca offline setelah pertama kali dibuka.
- ⚠️ Data tidak otomatis pindah ke HP/laptop lain.
- ⚠️ Menghapus data browser / pakai browser lain = data hilang.

**Solusinya:** gunakan menu **Pengaturan → Unduh cadangan** secara berkala, lalu **Impor cadangan** di perangkat lain.

Kalau kamu nanti ingin novel bisa diakses dari banyak perangkat dengan akun, aplikasi ini bisa dikembangkan dengan Supabase/Firebase gratis (ada batas kuota).

## Hosting gratis (pilih salah satu)

Aplikasi ini hanya berisi file statis: `index.html`, `styles.css`, `app.js`, `sw.js`, `manifest.webmanifest`, `icon.svg`, dan folder `vendor/` (pembaca PDF). Pastikan folder `vendor/` ikut ter-upload.

### Opsi 1 — Netlify Drop (paling cepat, tanpa Git)

1. Buka <https://app.netlify.com/drop>.
2. Masuk dengan email (gratis).
3. Drag & drop **seluruh folder** `novelApp` ke halaman tersebut.
4. Selesai. Kamu dapat URL seperti `https://random-name.netlify.app`.

### Opsi 2 — GitHub Pages

1. Buat repository baru di GitHub, misalnya `novelku`.
2. Upload semua file di folder ini ke repository (boleh lewat web).
3. Buka **Settings → Pages**.
4. Di **Build and deployment**, pilih **Deploy from a branch**.
5. Pilih branch `main` dan folder `/(root)`, lalu Simpan.
6. Tunggu beberapa menit, lalu buka `https://USERNAME.github.io/novelku/`.

### Opsi 3 — Cloudflare Pages

1. Buka <https://dash.cloudflare.com> → **Workers & Pages** → **Create** → **Pages**.
2. Hubungkan repository GitHub, atau pilih **Upload assets**.
3. Build command: **kosongkan**. Build output directory: **biarkan `/`**.
4. Deploy.

### Opsi 4 — Vercel

1. Buka <https://vercel.com/new>.
2. Import repository GitHub, atau drag folder.
3. Framework: **Other**, build command kosong, output directory `.`.
4. Deploy.

> Catatan: service worker/PWA (tombol install & offline) hanya aktif di `https://` atau `localhost`. Semua opsi di atas sudah HTTPS.

### Memasang sebagai web app

- Di HP Android/Chrome: muncul banner **Pasang sekarang** di beranda, atau pilih menu browser **Install app / Add to Home screen**.
- Di iPhone/Safari: tombol **Bagikan → Tambahkan ke Layar Utama**.
- Di desktop Chrome/Edge: klik ikon install di address bar atau menu **Install this site as an app**.
- Setelah terpasang, ikon NovelKu muncul di home screen dan bisa dibuka tanpa address bar.

## Jalankan di komputer sendiri

Karena IndexedDB bekerja paling stabil lewat http (bukan `file://`), jalankan server lokal:

```powershell
#Kalau sudah ada Node.js
npx serve .

# Atau kalau punya Python
python -m http.server 8080
```

Lalu buka `http://localhost:3000` atau `http://localhost:8080`.

Di Laragon: taruh folder ini di `C:\laragon\www\novelApp`, lalu akses `http://novelApp.test` (atau sesuai nama virtual host kamu).

## Cadangkan data

**Pengaturan → Unduh cadangan** akan menghasilkan file JSON berisi semua novel, volume, chapter, penanda, sorotan, riwayat waktu baca, dan preferensi. Simpan file itu di Google Drive/Dropbox agar aman. Untuk memulihkan: **Pengaturan → Impor cadangan**, lalu pilih file JSON tersebut. Cadangan versi lama (tanpa penanda/sorotan) tetap bisa diimpor.

## Struktur data

Data disimpan di IndexedDB dengan 7 object store:

- `novels` — judul, penulis, sinopsis, cover.
- `volumes` — nomor & judul volume.
- `chapters` — nomor, judul, isi, nama file, progres baca, waktu baca terakhir.
- `bookmarks` — novel/chapter, persentase posisi, catatan, waktu dibuat.
- `highlights` — novel/chapter, nomor paragraf, teks, warna, catatan.
- `readingDays` — tanggal, total detik baca, chapter selesai per hari.
- `settings` — tema, font, ukuran teks, suara/kecepatan baca, mode fokus.

Catatan: database otomatis dinaikkan ke versi 3 saat pembaruan pertama dibuka; data lama tetap aman. Waktu baca hanya dihitung saat halaman pembaca terbuka dan tab aktif. Fitur bacakan memakai suara yang tersedia di browser/perangkat; kualitas suara berbeda tiap perangkat.

---

Dibuat tanpa dependency eksternal. Silakan dimodifikasi sesuka hati ✨
