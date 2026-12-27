package io.github.asrihr10web.muslimdeeper;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.os.SystemClock;
import android.util.TypedValue;
import android.view.View;
import android.view.ViewGroup;
import android.widget.RemoteViews;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;
import java.util.TimeZone;

/**
 * Jadwal hari ini di widget layar utama dan di panel pemberitahuan, isinya sama dengan kartu di Beranda.
 * Datanya dihitung halaman web untuk sebulan: {l lokasi, z zona waktu, p 1 bila panel pemberitahuan dipakai, t persen transparan latar widget, g warna widget bila tidak ikut tema, w warna [latar, tulisan, tulisan redup, emas, tulisan di atas emas], f isi tambahan widget (1 Terbit, 2 pengingat, 4 tombol pintas, 8 Imsak),
 * d hari [["2026-12-26", tanggal Masehi, tanggal Hijriah, [subuh, terbit, dzuhur, ashar, maghrib, isya], 1 bila Jumat, pengingat siang, pengingat sesudah Maghrib, waktu Imsak bila hari puasa atau 0]]}.
 * Hitung mundurnya dijalankan sistem, jadi panel hanya digambar ulang saat waktu shalat, terbit, dan pergantian hari.
 */
final class Panel {
    static final String SEGAR = "io.github.asrihr10web.muslimdeeper.SEGAR";
    private static final int NOMOR = 3;
    private static final int[] SEL = {R.id.sel1, R.id.sel2, R.id.sel3, R.id.sel4, R.id.sel5},
            NAMA = {R.id.nama1, R.id.nama2, R.id.nama3, R.id.nama4, R.id.nama5},
            JAM = {R.id.jam1, R.id.jam2, R.id.jam3, R.id.jam4, R.id.jam5};
    private static final int[] PINTAS = {R.id.p_quran, R.id.p_tasbih, R.id.p_kiblat, R.id.p_dzikir};
    private static final String[] TUJUAN = {"quran", "tasbih", "kiblat", "dzikir"};
    /** letak lima waktu di dalam susunan enam waktu (nomor 1 adalah terbit) */
    private static final int[] WAJIB = {0, 2, 3, 4, 5};
    /** di layar kunci tulisannya putih langsung di atas wallpaper */
    private static final int[] PUTIH = {0, 0xFFFFFFFF, 0xFFFFFFFF, 0xFFFFFFFF, 0xFF000000};
    private static final String[] SEBUTAN = {"Subuh", "Dzuhur", "Ashar", "Maghrib", "Isya"};

    private Panel() {}

    private static SharedPreferences simpanan(Context c) {
        return c.getSharedPreferences("panel", Context.MODE_PRIVATE);
    }

    static void ganti(Context c, String json) throws JSONException {
        new JSONObject(json).getJSONArray("d");
        simpanan(c).edit().putString("a", json).apply();
        segarkan(c);
    }

    /** Keadaan saat ini: jadwal hari ini, shalat yang sedang berlangsung, dan shalat berikutnya. */
    private static final class Kini {
        String terbit = "", imsak = "", ingat = "", lokasi = "", masehi = "", hijri = "", namaBerikut = "";
        final String[] nama = SEBUTAN.clone(), jam = new String[5];
        int[] warna = {0xFF1F2660, 0xFFFFFFFF, 0xBDFFFFFF, 0xFFFFD166, 0xFF171330};
        int[] warnaWidget;
        int sedang = -1, berikut = -1, bening, fitur;
        long waktuBerikut, segarLagi;
        boolean ada, panel;
        SimpleDateFormat bentukJam;
    }

    private static void warna(JSONArray w, int[] ke) throws JSONException {
        for (int i = 0; w != null && i < w.length() && i < ke.length; i++) ke[i] = Color.parseColor(w.getString(i));
    }

    private static Kini baca(Context c, long kini) {
        Kini k = new Kini();
        String s = simpanan(c).getString("a", "");
        if (s.isEmpty()) return k;
        try {
            JSONObject o = new JSONObject(s);
            k.lokasi = o.optString("l");
            k.panel = o.optInt("p") == 1;
            k.fitur = o.optInt("f");
            k.bening = Math.max(0, Math.min(90, o.optInt("t")));
            JSONArray hari = o.getJSONArray("d");
            warna(o.optJSONArray("w"), k.warna);
            k.warnaWidget = k.warna.clone();
            warna(o.optJSONArray("g"), k.warnaWidget);
            TimeZone zona = TimeZone.getTimeZone(o.getString("z"));
            SimpleDateFormat tanggal = new SimpleDateFormat("yyyy-MM-dd", Locale.US);
            k.bentukJam = new SimpleDateFormat("HH:mm", Locale.US);
            tanggal.setTimeZone(zona);
            k.bentukJam.setTimeZone(zona);
            String ini = tanggal.format(new Date(kini));
            for (int i = 0; i < hari.length(); i++) {
                JSONArray h = hari.getJSONArray(i);
                if (!h.getString(0).equals(ini)) continue;
                JSONArray t = h.getJSONArray(3), esok = i + 1 < hari.length() ? hari.getJSONArray(i + 1) : null;
                k.ada = true;
                k.masehi = h.getString(1);
                k.hijri = h.getString(2);
                if (h.optInt(4) == 1) k.nama[1] = "Jumat";
                for (int j = 0; j < 5; j++) {
                    long m = t.getLong(WAJIB[j]);
                    k.jam[j] = k.bentukJam.format(new Date(m));
                    if (m <= kini) k.sedang = j;
                    else if (k.berikut < 0) {
                        k.berikut = j;
                        k.waktuBerikut = m;
                        k.namaBerikut = k.nama[j];
                    }
                }
                long terbit = t.getLong(1);
                k.terbit = k.bentukJam.format(new Date(terbit));
                long imsak = h.optLong(7);
                if (imsak > 0) k.imsak = k.bentukJam.format(new Date(imsak));
                k.ingat = h.optString(kini >= t.getLong(4) ? 6 : 5);
                if (k.sedang == 0 && kini >= terbit) k.sedang = -1;
                if (k.berikut < 0 && esok != null) {
                    k.waktuBerikut = esok.getJSONArray(3).getLong(0);
                    k.namaBerikut = SEBUTAN[0];
                }
                k.segarLagi = tanggal.parse(ini).getTime() + 26 * 3_600_000L;
                k.segarLagi = tanggal.parse(tanggal.format(new Date(k.segarLagi))).getTime();
                if (k.waktuBerikut > kini) k.segarLagi = Math.min(k.segarLagi, k.waktuBerikut);
                if (terbit > kini) k.segarLagi = Math.min(k.segarLagi, terbit);
                break;
            }
        } catch (JSONException | java.text.ParseException | IllegalArgumentException e) {
            return new Kini();
        }
        return k;
    }

    /**
     * Widget kecil layar kunci dibuat untuk editor layar kunci Samsung. Di HP lain (misalnya Pixel dengan Android 16) layar kunci
     * memakai widget biasa yang lebar, jadi yang kecil disembunyikan supaya tidak muncul dua pilihan.
     */
    private static void pilihKunci(Context c) {
        if ("samsung".equalsIgnoreCase(Build.MANUFACTURER)) return;
        PackageManager pm = c.getPackageManager();
        ComponentName n = new ComponentName(c, WidgetKunci.class);
        if (pm.getComponentEnabledSetting(n) != PackageManager.COMPONENT_ENABLED_STATE_DISABLED)
            pm.setComponentEnabledSetting(n, PackageManager.COMPONENT_ENABLED_STATE_DISABLED, PackageManager.DONT_KILL_APP);
    }

    static void segarkan(Context c) {
        pilihKunci(c);
        long kini = System.currentTimeMillis();
        Kini k = baca(c, kini);
        AppWidgetManager wm = AppWidgetManager.getInstance(c);
        int[] tema = k.warna, id = wm == null ? new int[0] : wm.getAppWidgetIds(new ComponentName(c, Widget.class)),
                kunci = wm == null ? id : wm.getAppWidgetIds(new ComponentName(c, WidgetKunci.class));
        if (k.warnaWidget != null) k.warna = k.warnaWidget;
        for (int i : id) wm.updateAppWidget(i, rapat(c, k, isi(c, k, kini, tata(wm.getAppWidgetOptions(i))), wm.getAppWidgetOptions(i)));
        k.bening = 0; // panel pemberitahuan tetap berlatar penuh
        k.warna = PUTIH;
        for (int i : kunci) wm.updateAppWidget(i, isi(c, k, kini, tataKunci(wm.getAppWidgetOptions(i))));
        k.warna = tema;
        kabar(c, k, kini);
        AlarmManager am = c.getSystemService(AlarmManager.class);
        PendingIntent pi = PendingIntent.getBroadcast(c, 0, new Intent(c, Penerima.class).setAction(SEGAR), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        am.cancel(pi);
        /* tanpa widget dan panel tidak perlu alarm; RTC tidak membangunkan HP, panelnya digambar saat layar dipakai lagi */
        if (k.segarLagi > kini && (id.length + kunci.length > 0 || k.panel)) {
            if (Jadwal.tepat(am)) am.setExact(AlarmManager.RTC, k.segarLagi + 300, pi);
            else am.set(AlarmManager.RTC, k.segarLagi + 300, pi);
        }
    }

    /** Kartu jadwal untuk screensaver, warnanya gelap supaya tidak menyilaukan di malam hari. */
    static View kartu(Context c, ViewGroup tempat) {
        long kini = System.currentTimeMillis();
        Kini k = baca(c, kini);
        int[] gelap = {0xFF11142E, 0xFFE8E6F2, 0xB3FFFFFF, 0xFFE0B65A, 0xFF171330};
        System.arraycopy(gelap, 0, k.warna, 0, gelap.length);
        k.bening = 0;
        RemoteViews v = isi(c, k, kini, R.layout.kabar_besar);
        return v.apply(c, tempat);
    }

    /** Dipakai pratinjau di versi uji; tata 0 berarti dipilih menurut ukuran widget. */
    static View contoh(Context c, ViewGroup tempat, int tata, Bundle ukuran, long kini) {
        Kini k = baca(c, kini);
        if (tata == 0) {
            if (k.warnaWidget != null) k.warna = k.warnaWidget;
            return rapat(c, k, isi(c, k, kini, tata(ukuran)), ukuran).apply(c, tempat);
        }
        boolean kunci = tata == R.layout.kunci || tata == R.layout.kunci_kecil;
        if (kunci) k.warna = PUTIH;
        else if (tata == R.layout.kabar_besar) k.bening = 0;
        else if (k.warnaWidget != null) k.warna = k.warnaWidget;
        return isi(c, k, kini, tata).apply(c, tempat);
    }

    private static int tata(Bundle b) {
        int lebar = b.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 300), tinggi = b.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, 150);
        return lebar < 230 ? R.layout.widget_kecil : tinggi < 120 ? R.layout.widget_pendek : tinggi < 150 || lebar < 270 ? R.layout.widget : lebar < 325 || tinggi < 175 ? R.layout.widget_sedang : R.layout.widget_besar;
    }

    /**
     * Yang bergantung pada ukuran widget: isi tambahan yang muat, dan jarak. Bila widget lebih tinggi dari isinya,
     * sisanya dibagi ke tepi atas dan bawah supaya antarbaris tetap rapat. Susunan pendek (dipakai juga di layar kunci) tidak diubah.
     */
    private static RemoteViews rapat(Context c, Kini k, RemoteViews v, Bundle b) {
        int tata = tata(b), lebar = b.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 300);
        boolean besar = tata == R.layout.widget_besar, sedang = tata == R.layout.widget_sedang;
        if (!k.ada || !besar && !sedang && tata != R.layout.widget) return v;
        int pas = besar ? 184 : sedang ? 160 : 135;
        boolean terbit = (k.fitur & 1) != 0 && lebar >= 325, imsak = (k.fitur & 8) != 0 && !k.imsak.isEmpty() && lebar >= 270;
        v.setViewVisibility(R.id.terbit, terbit ? View.VISIBLE : View.GONE);
        v.setTextViewText(R.id.jam0, k.terbit);
        v.setViewVisibility(R.id.imsak, imsak ? View.VISIBLE : View.GONE);
        v.setTextViewText(R.id.jamImsak, k.imsak);
        if (imsak) { // kolomnya bertambah satu, jadi hurufnya sedikit lebih kecil
            boolean sempit = (lebar - 20) / (terbit ? 7 : 6) < 47;
            for (int i = 0; i < 7; i++) {
                v.setTextViewTextSize(i < 5 ? NAMA[i] : i == 5 ? R.id.nama0 : R.id.namaImsak, TypedValue.COMPLEX_UNIT_SP, sempit ? 11 : 12);
                v.setTextViewTextSize(i < 5 ? JAM[i] : i == 5 ? R.id.jam0 : R.id.jamImsak, TypedValue.COMPLEX_UNIT_SP, sempit ? 13 : 15);
            }
        }
        if (besar || sedang) {
            boolean ingat = (k.fitur & 2) != 0 && !k.ingat.isEmpty(), pintas = (k.fitur & 4) != 0 && lebar >= 325;
            v.setViewVisibility(R.id.ingat, ingat ? View.VISIBLE : View.GONE);
            v.setTextViewText(R.id.ingat, k.ingat);
            if (lebar < 325 && k.ingat.length() > 42) v.setTextViewTextSize(R.id.ingat, TypedValue.COMPLEX_UNIT_SP, 10.5f);
            if (!ingat) pas -= 18;
            v.setViewVisibility(R.id.pintas, pintas ? View.VISIBLE : View.GONE);
            v.setViewVisibility(R.id.lokasi, pintas ? View.GONE : View.VISIBLE);
            if (pintas) {
                v.setTextViewText(R.id.menuju, k.lokasi + " · menuju");
                for (int i = 0; i < PINTAS.length; i++) {
                    v.setInt(PINTAS[i], "setColorFilter", k.warna[1]);
                    v.setOnClickPendingIntent(PINTAS[i], PendingIntent.getActivity(c, 10 + i, new Intent(c, Utama.class).putExtra(Utama.TUJU, TUJUAN[i])
                            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
                }
            }
        }
        float dp = c.getResources().getDisplayMetrics().density, sisa = Math.max(0, b.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, 0) - pas) / 2f;
        v.setViewPadding(R.id.isi, (int) (10 * dp), (int) ((sedang ? 9 : 10) * dp + sisa * dp), (int) (10 * dp), (int) ((besar ? 8 : 7) * dp + sisa * dp));
        return v;
    }

    private static int tataKunci(Bundle b) {
        return b.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 120) < 90 ? R.layout.kunci_kecil : R.layout.kunci;
    }

    private static PendingIntent buka(Context c) {
        return PendingIntent.getActivity(c, 0, new Intent(c, Utama.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP), PendingIntent.FLAG_IMMUTABLE);
    }

    /** Mengisi satu tata letak; bagian yang tidak ada di tata letak itu dilewati oleh sistem. */
    private static RemoteViews isi(Context c, Kini k, long kini, int tata) {
        RemoteViews v = new RemoteViews(c.getPackageName(), tata);
        v.setOnClickPendingIntent(R.id.akar, buka(c));
        int latar = k.warna[0], tulisan = k.warna[1], redup = k.warna[2], emas = k.warna[3], diEmas = k.warna[4];
        int hijri = emas;
        if (k.bening > 0) { // wallpaper ikut terlihat, jadi tulisan redup dan emas dipertegas
            redup = campur(redup | 0xFF000000, tulisan, 0.7f);
            hijri = campur(emas, tulisan, 0.45f);
        }
        v.setInt(R.id.latar, "setColorFilter", latar | 0xFF000000);
        v.setInt(R.id.latar, "setImageAlpha", 255 * (100 - k.bening) / 100);
        v.setInt(R.id.tepi, "setColorFilter", emas);
        v.setViewVisibility(R.id.kosong, k.ada ? View.GONE : View.VISIBLE);
        v.setViewVisibility(R.id.isi, k.ada ? View.VISIBLE : View.GONE);
        if (!k.ada) {
            v.setTextColor(R.id.kosong, tulisan);
            return v;
        }
        v.setTextViewText(R.id.masehi, k.masehi);
        v.setTextColor(R.id.masehi, tulisan);
        v.setTextViewText(R.id.hijri, k.hijri);
        v.setTextColor(R.id.hijri, hijri);
        v.setTextViewText(R.id.lokasi, k.lokasi);
        v.setTextColor(R.id.lokasi, redup);
        hitung(v, k, kini);
        v.setTextColor(R.id.nama0, redup);
        v.setTextColor(R.id.jam0, redup);
        v.setTextColor(R.id.namaImsak, hijri);
        v.setTextColor(R.id.jamImsak, hijri);
        v.setTextColor(R.id.ingat, hijri);
        v.setTextColor(R.id.menuju, redup);
        v.setTextColor(R.id.berikut, tulisan);
        v.setTextColor(R.id.mundur, tulisan);
        for (int j = 0; j < 5; j++) {
            boolean ini = j == k.sedang, nanti = j == k.berikut;
            v.setTextViewText(NAMA[j], k.nama[j]);
            v.setTextViewText(JAM[j], k.jam[j]);
            v.setTextColor(NAMA[j], ini ? diEmas : redup);
            v.setTextColor(JAM[j], ini ? diEmas : tulisan);
            v.setViewVisibility(SEL[j], ini || nanti ? View.VISIBLE : View.INVISIBLE);
            v.setImageViewResource(SEL[j], ini ? R.drawable.sel_penuh : R.drawable.sel_garis);
            v.setInt(SEL[j], "setColorFilter", emas);
        }
        return v;
    }

    /** Warna di antara a dan b; bagian 1 berarti b sepenuhnya. */
    private static int campur(int a, int b, float bagian) {
        return Color.rgb(Math.round(Color.red(a) + (Color.red(b) - Color.red(a)) * bagian), Math.round(Color.green(a) + (Color.green(b) - Color.green(a)) * bagian),
                Math.round(Color.blue(a) + (Color.blue(b) - Color.blue(a)) * bagian));
    }

    private static void hitung(RemoteViews v, Kini k, long kini) {
        boolean ada = k.waktuBerikut > kini;
        v.setTextViewText(R.id.nama, ada ? k.namaBerikut : "");
        v.setTextViewText(R.id.jam, ada ? k.bentukJam.format(new Date(k.waktuBerikut)) : "");
        v.setTextViewText(R.id.berikut, ada ? k.namaBerikut + " " + k.bentukJam.format(new Date(k.waktuBerikut)) : "");
        v.setViewVisibility(R.id.mundur, ada ? View.VISIBLE : View.INVISIBLE);
        v.setChronometerCountDown(R.id.mundur, true);
        v.setChronometer(R.id.mundur, SystemClock.elapsedRealtime() + k.waktuBerikut - kini, null, ada);
    }

    private static void kabar(Context c, Kini k, long kini) {
        NotificationManager nm = c.getSystemService(NotificationManager.class);
        if (!k.panel || !k.ada || k.waktuBerikut <= kini) {
            nm.cancel(NOMOR);
            return;
        }
        NotificationChannel s = new NotificationChannel("j", "Jadwal shalat di panel", NotificationManager.IMPORTANCE_LOW);
        s.setDescription("Jadwal hari ini, tanggal Hijriah dan Masehi, dan hitung mundur, tanpa bunyi");
        s.setShowBadge(false);
        nm.createNotificationChannel(s);
        // tanpa nama hari dan bulan disingkat ("26 Des 2026 · 16 Rajab 1448 H") supaya tahun Hijriah tidak terpotong
        String tanggal = k.masehi.replaceFirst("^[^,]*, *", "").replaceFirst("([A-Za-z]{3})[a-z]+", "$1") + " · " + k.hijri;
        RemoteViews kecil = new RemoteViews(c.getPackageName(), R.layout.kabar);
        hitung(kecil, k, kini);
        kecil.setTextViewText(R.id.masehi, tanggal);
        nm.notify(NOMOR, new Notification.Builder(c, "j")
                .setSmallIcon(R.drawable.tanda).setColor(0xFF5B3FA8)
                .setContentTitle(k.namaBerikut + " " + k.bentukJam.format(new Date(k.waktuBerikut))).setContentText(tanggal)
                .setCustomContentView(kecil).setCustomBigContentView(isi(c, k, kini, R.layout.kabar_besar))
                .setStyle(new Notification.DecoratedCustomViewStyle())
                .setSubText(k.lokasi).setContentIntent(buka(c)).setOngoing(true).setOnlyAlertOnce(true).setShowWhen(false).setLocalOnly(true)
                .setVisibility(Notification.VISIBILITY_PUBLIC).build());
    }
}
