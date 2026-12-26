# Aplikasi Android Muslim Deeper

Membuka situs Muslim Deeper dalam aplikasi sendiri, ditambah yang tidak bisa dilakukan peramban: pengingat shalat saat aplikasi tertutup.
Isi aplikasi selalu mengikuti situs, jadi APK hanya perlu dibuat ulang bila berkas di folder ini berubah.

- `Utama.java`: layar situs dan jembatan `window.MDApp` (alarm, simpan berkas, bagikan)
- `Jadwal.java`, `Penerima.java`: memasang alarm dan menampilkan pengingat, juga sesudah HP dinyalakan ulang
- `Panel.java`, `Widget.java`: widget layar utama dan jadwal di panel pemberitahuan (tanggal Hijriah dan Masehi, hitung mundur)
- `WidgetKunci.java`, `xml/widget_kunci.xml`: widget kecil untuk layar kunci Samsung, lewat atribut One UI di `values/atribut_samsung.xml` (tidak terdokumentasi resmi)
- `Screensaver.java`: jam dan jadwal shalat sebagai screensaver HP
- `Adzan.java`: memutar adzan sampai selesai saat waktu shalat masuk
- `Suara.java`: daftar suara adzan bawaan dan rekaman pilihan dari HP; sumber dan izinnya di `SUARA-ADZAN.md`
- `Berkas.java`: akses baca berkas untuk menu Bagikan
- Di `index.html`, bagian "Aplikasi Android" menghitung jadwal 30 hari

Membuat APK: `gradle assembleRelease -Pkunci=<berkas .jks> -Psandi=<sandi>`. Naikkan `versionCode` di `app/build.gradle` tiap versi baru.
Kunci penanda tangan tidak disimpan di repo ini. Tanpa kunci yang sama, versi baru tidak bisa dipasang di atas versi lama.
