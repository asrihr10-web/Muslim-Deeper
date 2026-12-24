# Aplikasi Android Muslim Deeper

Membuka situs Muslim Deeper dalam aplikasi sendiri, ditambah yang tidak bisa dilakukan peramban: pengingat shalat saat aplikasi tertutup.
Isi aplikasi selalu mengikuti situs, jadi APK hanya perlu dibuat ulang bila berkas di folder ini berubah.

- `Utama.java`: layar situs dan jembatan `window.MDApp` (alarm, simpan berkas, bagikan)
- `Jadwal.java`, `Penerima.java`: memasang alarm dan menampilkan pengingat, juga sesudah HP dinyalakan ulang
- `Berkas.java`: akses baca berkas untuk menu Bagikan
- Di `index.html`, bagian "Aplikasi Android" menghitung jadwal 30 hari

Membuat APK: `gradle assembleRelease -Pkunci=<berkas .jks> -Psandi=<sandi>`. Naikkan `versionCode` di `app/build.gradle` tiap versi baru.
Kunci penanda tangan tidak disimpan di repo ini. Tanpa kunci yang sama, versi baru tidak bisa dipasang di atas versi lama.
