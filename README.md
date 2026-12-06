# TEMPO – Personal Debt & Receivable Manager

Aplikasi web pencatatan utang dan piutang pribadi yang modern, responsif, dan real-time. Dibangun dengan **React**, **Vite**, **TypeScript**, **Tailwind CSS**, **Lucide Icons**, **Firebase Authentication**, dan **Cloud Firestore**.

---

## Fitur Utama
- **Dashboard Finansial Real-time**: Ringkasan Total Piutang, Total Utang, Saldo Bersih, Grafik Perbandingan, dan Ringkasan Transaksi (Terbaru, Jatuh Tempo, Belum Lunas, Lunas).
- **Pencatatan & Pop-up Konfirmasi**: Form lengkap dengan format Rupiah otomatis (`Rp`) dan pop-up konfirmasi **Transaksi Berhasil Dicatat** dengan tombol *Lihat Detail* & *Kembali ke Dashboard*.
- **Pembayaran & Cicilan Bertahap**: Hitung otomatis sisa kewajiban dan simpan riwayat pembayaran per transaksi secara atomik (`runTransaction`).
- **Kategori Custom**: Kelola kategori Utang & Piutang sendiri (nama, warna, ikon) dengan perlindungan riwayat kategori pada transaksi lama.
- **Soft Delete & Sampah**: Penghapusan aman ke *Sampah / Riwayat Penghapusan* dengan fitur *Pulihkan* dan *Hapus Permanen* konfirmasi dua tahap.
- **Riwayat Aktivitas (Audit Trail)**: Mencatat seluruh perubahan transaksi dan tidak ikut terhapus saat transaksi dihapus.
- **Keamanan UID**: Setiap pengguna hanya dapat membaca dan mengubah datanya sendiri melalui `firestore.rules`.
- **Responsif & Dark Mode**: Navigasi *bottom bar* di smartphone dan *sidebar* di desktop, lengkap dengan tema Light & Dark serta zona waktu `Asia/Jakarta`.

---

## Panduan Setup & Deployment

### 1. Siapkan Project Firebase
1. Buka [Firebase Console](https://console.firebase.google.com/) dan buat project baru.
2. Aktifkan **Authentication** -> **Sign-in method** -> **Email/Password**.
3. Aktifkan **Cloud Firestore** (pilih lokasi terdekat, misalnya `asia-southeast2` Jakarta).
4. Masuk ke **Firestore Database -> Rules**, salin isi file `firestore.rules` dari repository ini, lalu klik **Publish**.
5. Buka **Project Settings -> Your apps -> Add app (Web)** untuk mendapatkan konfigurasi Firebase SDK.

### 2. Jalankan Secara Lokal
```bash
# 1. Masuk ke folder project
cd tempo-app

# 2. Install dependensi
npm install

# 3. Salin .env.example menjadi .env dan isi kredensial Firebase Anda
cp .env.example .env

# 4. Jalankan server development
npm run dev
```

### 3. Deploy ke GitHub Pages (Otomatis via GitHub Actions)
1. Push repository ini ke GitHub (branch `main`).
2. Buka **Settings -> Secrets and variables -> Actions** di repository GitHub Anda, lalu tambahkan 6 *Repository Secrets* berikut:
   - `VITE_FIREBASE_API_KEY`
   - `VITE_FIREBASE_AUTH_DOMAIN`
   - `VITE_FIREBASE_PROJECT_ID`
   - `VITE_FIREBASE_STORAGE_BUCKET`
   - `VITE_FIREBASE_MESSAGING_SENDER_ID`
   - `VITE_FIREBASE_APP_ID`
3. Buka **Settings -> Pages**, pada **Build and deployment -> Source**, pilih **GitHub Actions**.
4. Setiap `git push` ke `main` akan otomatis membangun dan mempublikasikan aplikasi ke URL GitHub Pages Anda.
5. Jangan lupa tambahkan domain GitHub Pages Anda (`username.github.io`) ke **Firebase Console -> Authentication -> Settings -> Authorized domains**.

### 4. Alternatif: Deploy ke Firebase Hosting
```bash
npm install -g firebase-tools
firebase login
firebase init # pilih Hosting & Firestore, gunakan folder 'dist'
npm run build
firebase deploy
```
