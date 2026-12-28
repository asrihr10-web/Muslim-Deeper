# Aplikasi Windows dan Mac Muslim Deeper

Membuka situs Muslim Deeper dalam jendela sendiri, ditambah yang tidak bisa dilakukan peramban: adzan dan pengingat tetap muncul saat jendelanya ditutup.
Isi aplikasi selalu mengikuti situs, jadi pemasang hanya perlu dibuat ulang bila berkas di folder ini berubah.

- `aplikasi/utama.js`: jendela, ikon dekat jam, kartu pengingat, pemutar adzan, nyala otomatis
- `aplikasi/jadwal.js`: kapan pengingat berbunyi dan ringkasan jadwal, aturannya sama dengan `android/.../Jadwal.java`
- `aplikasi/jembatan.js`: `window.MDApp`, nama fungsinya sama dengan jembatan Android. `MDApp.komputer` berisi `Windows` atau `Mac`
- Rekaman adzan diambil dari folder `android`; sumber dan izinnya di `android/SUARA-ADZAN.md`

Pemasangnya dibuat dan diuji oleh GitHub Actions (`.github/workflows/desktop.yml`) setiap folder ini berubah. Versi baru: naikkan `version` di `package.json`.

Mencoba di komputer sendiri: `npm install`, lalu `npm start`. Uji: `npm run uji` dan `npm run uji-aplikasi`.

Aplikasinya belum bertanda tangan berbayar, jadi Windows dan Mac memberi peringatan saat pertama kali dibuka. Butuh Windows 10 ke atas, atau macOS 13 ke atas.
