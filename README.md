# NovelKu — Platform Baca Novel

Platform baca novel statis yang bisa di-hosting **gratis**. Pembaca bisa menjelajahi katalog, membaca chapter, dan memakai fitur baca tanpa membuat akun. Pemilik situs mengelola novel dan chapter lewat dashboard dengan **kode admin**.

## Fitur

- **Halaman platform**: Beranda, Jelajah, Ranking, Perpustakaan, Detail novel, Reader, Dashboard, dan **profil penulis**.
- **Dashboard admin**: ringkasan statistik, kelola novel, daftar chapter, moderasi komentar, pengaturan, cadangan, dan publikasi cloud.
- **Genre & status novel**: filter katalog berdasarkan genre, status, update terbaru, popularitas, atau jumlah chapter.
- **Pembaca tanpa login**: pengunjung langsung bisa membaca.
- **Rating & komentar publik**: rating 1–5 per perangkat dan komentar anonim yang tampil setelah disetujui admin. Statistik pembaca, rating, dan komentar tersimpan di Supabase.
- **Profil penulis otomatis**: halaman `#/author/...` berisi semua novel dari penulis yang sama.
- **Kode admin** untuk membuka akses tulis ke data publik. Kode disimpan hanya di perangkat admin, bukan di kode sumber.
- **Sinkronisasi Supabase**: novel yang diupload di laptop bisa dibaca dari HP/perangkat lain. Data publik disimpan di Supabase; progres baca dan penanda tetap tersimpan lokal per perangkat.
- Upload novel lewat **pilih folder** (paling cepat) atau **manual**.
- File per chapter: `.txt`, `.md`, `.markdown`, `.text`, `.html`, `.htm`, `.pdf`.
- Jumlah volume dan jumlah chapter per volume bisa diatur.
- **Tambah chapter ke volume lama**: dari halaman detail, klik **Tambah chapter**, lalu pilih volume tujuan atau buat volume baru. Chapter otomatis diberi nomor lanjutan.
- Deteksi otomatis nomor volume/chapter dari nama folder & file.
- Daftar isi per volume, navigasi chapter sebelumnya/berikutnya, keyboard `←`/`→`.
- Tersimpan progres baca per chapter **dan paragraf terakhir** (lanjut baca otomatis tepat di posisi terakhir).
- **Menu pembaca** (`⋯`): sorotan, penanda, riwayat, lompat ke atas/bawah chapter, mode fokus, dan pengaturan baca dalam satu menu agar toolbar HP tidak penuh.
- **Scrollbar baca**: rel di sisi kanan bisa diklik atau ditarik untuk pindah cepat ke bagian mana pun, termasuk langsung ke bawah. Di HP, tombol **Ke atas/bawah chapter** juga tersedia di menu `⋯`.
- **Sorot cepat**: blok/seleksi teks lalu pilih warna langsung dari popup yang muncul di dekat seleksi, tanpa perlu scroll ke bawah. Tombol sorot juga selalu ada di toolbar pembaca (shortcut `H`) untuk menandai paragraf yang sedang dibaca.
- **Penanda**: simpan posisi baca + catatan, lalu lompat kembali ke posisi itu kapan saja (tombol Penanda / shortcut `B`).
- **Riwayat baca**: lihat chapter terakhir yang dibuka dari menu pembaca.
- **Cari dalam chapter** (`Ctrl+F`): sorot semua hasil, tombol hasil sebelumnya/berikutnya (`Enter`/`Shift+Enter`).
- **Bacakan chapter** (text-to-speech): putar/jeda, pilih suara, atur kecepatan.
- **Sorotan & catatan paragraf**: pilih teks atau sorot paragraf, pilih warna, lalu kumpulkan di panel Sorotan atau halaman detail novel. Saat teks yang sudah disorot diblok lagi, popup menawarkan ganti warna atau hapus sorotan.
- **Mode fokus** (`F`): sembunyikan tombol saat membaca, keluar lewat tombol kecil atau `F`.
- **Streak baca & total waktu baca** di beranda.
- Kartu **Lanjutkan dari terakhir kamu baca** di beranda + statistik chapter selesai.
- **Ranking** berdasarkan update terbaru, jumlah chapter, popularitas lokal, atau judul.
- Tampilan mobile seperti aplikasi: navigasi bawah (Beranda, Jelajah, Ranking, Koleksi, Dashboard), kartu novel ringkas, panel bawah untuk modal, dan tombol kontrol yang nyaman disentuh.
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

Novel, cover, chapter, progres baca, penanda, dan sorotan disimpan di **IndexedDB browser perangkat**. Supabase dipakai untuk **perpustakaan publik** (novel, volume, chapter), **statistik pembaca**, **rating**, dan **komentar** agar bisa diakses dari perangkat lain.

Artinya:

- ✅ Pembaca tidak perlu login.
- ✅ Novel yang dipublikasikan bisa muncul di HP/laptop lain setelah cloud diaktifkan.
- ✅ Progres baca, penanda, dan sorotan tetap privat di masing-masing perangkat.
- ✅ Rating disimpan per perangkat (satu perangkat satu rating per novel, bisa diubah).
- ✅ Komentar masuk antrean moderasi; hanya komentar yang disetujui yang tampil.
- ⚠️ Tanpa Supabase, data hanya ada di perangkat tempat kamu upload dan fitur rating/komentar dinonaktifkan.
- ⚠️ Menghapus data browser = data lokal hilang. Data yang sudah dipublikasikan tetap ada di Supabase.
- ⚠️ Kode admin jangan dibagikan. Siapa pun yang punya kode admin bisa mengubah perpustakaan publik dan memoderasi komentar.

**Cadangan manual:** **Dashboard → Pengaturan → Unduh cadangan**, lalu **Impor cadangan** di perangkat lain.

## Aktifkan sinkronisasi Supabase (gratis)

1. Buat project gratis di <https://supabase.com>.
2. Buka **SQL Editor**, lalu jalankan isi file [`supabase/schema.sql`](./supabase/schema.sql).
   - Kalau project Supabase sudah pernah memakai versi sebelumnya, **jalankan ulang file ini** untuk menambahkan tabel statistik, rating, komentar, dan fungsi moderasi. Data lama tidak dihapus.
3. Di file SQL, ganti `GANTI-KODE-ADMIN-INI-DENGAN-KODE-PANJANG` dengan kode rahasia pilihanmu. Gunakan kode panjang (24+ karakter acak).
4. Buka **Settings → API**, salin **Project URL** dan **anon public key**.
5. Isi `config.js` di folder ini:

   ```js
   window.NOVELKU_CONFIG = {
     supabaseUrl: "https://xxxx.supabase.co",
     supabaseAnonKey: "eyJhbGciOi..."
   };
   ```

   Anon key memang aman dipublikasikan. **Jangan** memakai `service_role` key.
6. Deploy ulang folder ini (termasuk `config.js` dan folder `supabase/`).
7. Buka **Dashboard → Pengaturan → Sinkronisasi cloud**, isi URL, anon key, dan kode admin yang sama dengan langkah 3, lalu klik **Simpan pengaturan** dan **Tes koneksi**.
8. Klik **Kirim ke cloud** untuk publikasi pertama. Setelah itu, upload/hapus novel akan otomatis dikirim ke cloud jika opsi auto-push aktif.
9. Di HP, buka situs yang sama. Aplikasi akan mengambil data cloud otomatis saat pertama dibuka (jika opsi auto-pull aktif).

**Cara kerja keamanan:** pembaca hanya bisa **membaca** tabel `site_state` lewat kebijakan RLS. Penulisan perpustakaan hanya lewat RPC `save_site_state` yang memeriksa kode admin. Rating, komentar, dan statistik memakai RPC terpisah; komentar baru selalu `pending`, dan hanya admin yang bisa menyetujui/menghapus. Kode admin disimpan di localStorage perangkat admin dan tidak pernah ditulis ke repository. Ini bukan login akun; ini kode akses sederhana untuk dashboard.

**Catatan skala:** perpustakaan publik masih disimpan dalam satu baris JSON agar setup sederhana, sedangkan statistik/rating/komentar sudah memakai tabel terpisah. Untuk ribuan novel/chapter, pertimbangkan memecah perpustakaan menjadi tabel relasional.

**Catatan deploy:** setiap kali mengubah `app.js`, `styles.css`, atau `config.js`, naikkan `CACHE_NAME` di `sw.js` (misalnya `novelku-v21`). Service worker memakai cache-first, jadi tanpa menaikkan versi, pengguna lama bisa tetap melihat file lama.

## Hosting gratis (pilih salah satu)

Aplikasi ini hanya berisi file statis: `index.html`, `styles.css`, `app.js`, `config.js`, `sw.js`, `manifest.webmanifest`, `icon.svg`, folder `vendor/` (pembaca PDF), dan folder `supabase/` (SQL setup, tidak dipakai saat runtime). Pastikan `config.js` dan folder `vendor/` ikut ter-upload.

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

> Setelah mengubah aplikasi dan deploy ulang, naikkan `CACHE_NAME` di `sw.js` agar pengguna menerima versi terbaru.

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

- `novels` — judul, penulis, sinopsis, cover, genre, status, jumlah dibaca.
- `volumes` — nomor & judul volume.
- `chapters` — nomor, judul, isi, nama file, progres baca, waktu baca terakhir.
- `bookmarks` — novel/chapter, persentase posisi, catatan, waktu dibuat.
- `highlights` — novel/chapter, nomor paragraf, teks, warna, catatan.
- `readingDays` — tanggal, total detik baca, chapter selesai per hari.
- `settings` — tema, font, ukuran teks, suara/kecepatan baca, mode fokus.

Konfigurasi Supabase publik ada di `config.js`; kode admin dan pengaturan cloud perangkat disimpan di localStorage (tidak masuk cadangan JSON). Data publik di Supabase:

- `site_state` — satu baris JSON berisi novel, volume, chapter.
- `site_secrets` — kode admin, tidak bisa dibaca browser.
- `novel_stats` — total dilihat dan agregat rating per novel.
- `novel_ratings` — rating per perangkat; tidak diekspos langsung ke browser.
- `novel_comments` — komentar anonim dengan status `pending`/`approved`; hanya yang disetujui yang tampil.

Semua akses tulis ke tabel statistik/rating/komentar lewat RPC yang sudah disiapkan di `supabase/schema.sql`.

Catatan: database otomatis dinaikkan ke versi 3 saat pembaruan pertama dibuka; data lama tetap aman. Waktu baca hanya dihitung saat halaman pembaca terbuka dan tab aktif. Fitur bacakan memakai suara yang tersedia di browser/perangkat; kualitas suara berbeda tiap perangkat.

---

Dibuat tanpa dependency eksternal. Silakan dimodifikasi sesuka hati ✨
