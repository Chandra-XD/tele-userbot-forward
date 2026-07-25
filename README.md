# Telegram Userbot Forward

Userbot Telegram sederhana berbasis Node.js dan GramJS untuk memantau, memfilter, dan meneruskan (forward) pesan dari beberapa channel secara otomatis.

## 🚀 Fitur
- **Filter Keyword:** Meneruskan pesan yang hanya mengandung keyword tertentu (seperti `buy`, `sell`, `tp`, `sl`, dll).
- **Forward Tanpa Filter:** Opsi untuk meneruskan semua pesan dari channel tertentu secara penuh tanpa mempedulikan keyword.
- **Auto-Save Session:** Login cukup sekali via OTP. Sesi akan disimpan otomatis sehingga tidak perlu login ulang saat bot direstart.
- **Support Media & Polling:** Mendukung pengiriman media (gambar/video) dan menyalin teks polling dari channel.

## 📋 Persyaratan
- Node.js terinstall di PC / VPS.
- Akun Telegram aktif.
- `api_id` dan `api_hash` (Bisa didapatkan di [my.telegram.org](https://my.telegram.org)).

## 🛠 Instalasi

1. Clone repository ini atau download filenya.
2. Buka terminal/command prompt di dalam folder project, lalu install semua dependencies (seperti `telegram` dan `input`):
   ```bash
   npm install
   ```

3. Buka file `index.js` menggunakan text editor dan ubah konfigurasi berikut:
   - `apiId` dan `apiHash`: Masukkan dengan API milikmu (Jangan disebar ke publik).
   - `CHANNEL_PAKAI_KEYWORD`: Masukkan ID channel sumber yang ingin difilter.
   - `CHANNEL_TANPA_KEYWORD`: Masukkan ID channel sumber yang ingin di-forward semua pesannya.
   - `TARGET_FORWARD`: Masukkan username atau ID channel/grup tujuan.
   - `KEYWORDS`: Sesuaikan daftar kata kunci yang ingin dipantau.

## ▶️ Cara Menjalankan

### Cara Standar (Manual)
Jalankan perintah berikut di terminal:
```bash
node index.js
```
Saat pertama kali dijalankan, kamu akan diminta untuk memasukkan:
1. Nomor HP (format internasional, cth: +628xxx)
2. Password 2FA Telegram (jika ada)
3. Kode OTP yang dikirim ke aplikasi Telegram

### Menjalankan di Background (PM2)
Agar bot tetap menyala meskipun terminal ditutup (cocok untuk VPS), jalankan:
```bash
npm start
```
*(Script ini otomatis memanggil pm2 untuk menjalankan bot sesuai konfigurasi di package.json)*

## 🔒 Catatan Keamanan
Sangat disarankan untuk **TIDAK** mengupload token sesi (`saved_session.txt`) dan kredensial API ke repository publik. Pastikan file `.gitignore` sudah diatur dengan benar untuk mengabaikan folder `session_data/` dan `node_modules/`.

## 📜 Lisensi
Project ini didistribusikan di bawah lisensi **GNU GPLv3**. Silakan memodifikasi dan membagikan kode ini, namun wajib tetap bersifat open-source.
