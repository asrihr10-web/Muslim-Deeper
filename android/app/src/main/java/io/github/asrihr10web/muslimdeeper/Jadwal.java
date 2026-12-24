package io.github.asrihr10web.muslimdeeper;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.media.AudioAttributes;
import android.media.RingtoneManager;
import android.os.Build;
import android.provider.Settings;

import org.json.JSONArray;
import org.json.JSONException;

/**
 * Jadwal pengingat dihitung oleh halaman web (30 hari ke depan) lalu disimpan di sini.
 * Hanya satu alarm yang dipasang pada satu waktu; alarm berikutnya dipasang saat alarm itu berbunyi.
 * Bentuk butir: [waktu ms, judul, isi, bunyi], bunyi: n pemberitahuan, a alarm, b alarm bangun, z:<suara> adzan (z:<suara>:s ikut diam saat HP senyap).
 */
final class Jadwal {
    static final String BUNYI = "io.github.asrihr10web.muslimdeeper.BUNYI";
    static final String TUNDA = "io.github.asrihr10web.muslimdeeper.TUNDA";
    static final String MATIKAN = "io.github.asrihr10web.muslimdeeper.MATIKAN";
    static final int NOMOR = 1;
    private static final int KODE_TUNDA = 2, KODE_UJI = 3;
    /** Pengingat yang terlambat lebih dari ini (HP mati, misalnya) tidak dibunyikan lagi. */
    private static final long BATAS_TELAT = 15 * 60_000L;
    /** Adzan yang terlambat lebih dari ini tinggal pemberitahuan, supaya tidak disangka baru masuk waktu. */
    private static final long BATAS_ADZAN = 3 * 60_000L;

    private Jadwal() {}

    private static SharedPreferences simpanan(Context c) {
        return c.getSharedPreferences("jadwal", Context.MODE_PRIVATE);
    }

    static void ganti(Context c, String json) throws JSONException {
        JSONArray a = new JSONArray(json);
        for (int i = 0; i < a.length(); i++) a.getJSONArray(i).getLong(0);
        /* waktu yang sudah lewat tidak dibunyikan, kecuali yang baru jatuh tempo dan alarmnya sedang dalam perjalanan */
        long sudah = Math.max(simpanan(c).getLong("sudah", 0), System.currentTimeMillis() - 10_000L);
        simpanan(c).edit().putString("a", json).putLong("sudah", sudah).apply();
        pasang(c);
    }

    private static JSONArray butir(Context c) {
        try {
            return new JSONArray(simpanan(c).getString("a", "[]"));
        } catch (JSONException e) {
            return new JSONArray();
        }
    }

    /** Memasang alarm untuk butir pertama yang belum dibunyikan. */
    static void pasang(Context c) {
        AlarmManager am = c.getSystemService(AlarmManager.class);
        PendingIntent pi = kirim(c, BUNYI, 0, null);
        am.cancel(pi);
        JSONArray a = butir(c);
        long sudah = simpanan(c).getLong("sudah", 0), kini = System.currentTimeMillis();
        for (int i = 0; i < a.length(); i++) {
            long t = a.optJSONArray(i).optLong(0);
            if (t > sudah && t > kini - BATAS_TELAT) {
                setel(am, t, pi);
                return;
            }
        }
    }

    private static void setel(AlarmManager am, long t, PendingIntent pi) {
        if (tepat(am)) am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, t, pi);
        else am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, t, pi);
    }

    static boolean tepat(AlarmManager am) {
        return Build.VERSION.SDK_INT < 31 || am.canScheduleExactAlarms();
    }

    /** Dipanggil saat alarm berbunyi: tampilkan butir yang jatuh tempo, lalu pasang yang berikutnya. */
    static void bunyikan(Context c) {
        JSONArray a = butir(c);
        long sudah = simpanan(c).getLong("sudah", 0), kini = System.currentTimeMillis();
        JSONArray jatuh = null;
        for (int i = 0; i < a.length(); i++) {
            JSONArray b = a.optJSONArray(i);
            long t = b.optLong(0);
            if (t > kini) break;
            if (t > sudah && t > kini - BATAS_TELAT) jatuh = b;
        }
        if (jatuh != null) {
            String bunyi = jatuh.optString(3);
            tampil(c, jatuh.optString(1), jatuh.optString(2), bunyi.startsWith("z:") && jatuh.optLong(0) < kini - BATAS_ADZAN ? "n" : bunyi);
        }
        simpanan(c).edit().putLong("sudah", kini).apply();
        pasang(c);
    }

    static void tunda(Context c, String judul, String isi) {
        setel(c.getSystemService(AlarmManager.class), System.currentTimeMillis() + 5 * 60_000L,
                kirim(c, BUNYI, KODE_TUNDA, new String[]{judul, isi, "b"}));
    }

    static void uji(Context c, String bunyi) {
        setel(c.getSystemService(AlarmManager.class), System.currentTimeMillis() + 10_000L,
                kirim(c, BUNYI, KODE_UJI, new String[]{"Pengingat percobaan", "Bila ini muncul saat aplikasi tertutup, pengingat shalat siap dipakai.", bunyi}));
    }

    private static PendingIntent kirim(Context c, String aksi, int kode, String[] x) {
        Intent i = new Intent(c, Penerima.class).setAction(aksi);
        if (x != null) i.putExtra("x", x);
        return PendingIntent.getBroadcast(c, kode, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    static void saluran(Context c) {
        NotificationManager nm = c.getSystemService(NotificationManager.class);
        NotificationChannel n = new NotificationChannel("n", "Pemberitahuan waktu shalat", NotificationManager.IMPORTANCE_HIGH);
        n.enableVibration(true);
        nm.createNotificationChannel(n);
        /* suaranya diputar oleh Adzan, jadi pemberitahuannya sendiri tanpa bunyi */
        NotificationChannel z = new NotificationChannel("z", "Adzan", NotificationManager.IMPORTANCE_HIGH);
        z.setSound(null, null);
        z.enableVibration(true);
        nm.createNotificationChannel(z);
        for (String[] s : new String[][]{{"a", "Alarm waktu shalat"}, {"b", "Alarm bangun"}}) {
            NotificationChannel k = new NotificationChannel(s[0], s[1], NotificationManager.IMPORTANCE_HIGH);
            k.setSound(RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM) == null ? Settings.System.DEFAULT_NOTIFICATION_URI
                            : RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM),
                    new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build());
            k.enableVibration(true);
            k.setVibrationPattern(new long[]{0, 500, 300, 500, 300, 900});
            nm.createNotificationChannel(k);
        }
    }

    private static Notification.Builder dasar(Context c, String saluran, String judul, String isi) {
        PendingIntent buka = PendingIntent.getActivity(c, 0,
                new Intent(c, Utama.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP), PendingIntent.FLAG_IMMUTABLE);
        return new Notification.Builder(c, saluran)
                .setSmallIcon(R.drawable.tanda).setColor(0xFF5B3FA8)
                .setContentTitle(judul).setContentText(isi).setStyle(new Notification.BigTextStyle().bigText(isi))
                .setContentIntent(buka).setAutoCancel(true).setShowWhen(true)
                .setVisibility(Notification.VISIBILITY_PUBLIC);
    }

    /** Pemberitahuan selama adzan diputar (dengan tombol berhenti) dan sesudahnya. */
    static Notification kabarAdzan(Context c, String judul, String isi, boolean putar) {
        Notification.Builder b = dasar(c, "z", judul, isi).setCategory(Notification.CATEGORY_ALARM).setOnlyAlertOnce(true);
        if (putar) {
            PendingIntent henti = kirim(c, MATIKAN, 0, null);
            b.setAutoCancel(false).setDeleteIntent(henti).addAction(new Notification.Action.Builder(null, "Hentikan adzan", henti).build());
            if (Build.VERSION.SDK_INT >= 31) b.setForegroundServiceBehavior(Notification.FOREGROUND_SERVICE_IMMEDIATE);
        }
        return b.build();
    }

    static void tampil(Context c, String judul, String isi, String bunyi) {
        saluran(c);
        if (bunyi.startsWith("z:")) {
            c.getSystemService(NotificationManager.class).cancel(NOMOR);
            bunyi = Adzan.mulai(c, judul, isi, bunyi);
            if (bunyi.isEmpty()) return;
        }
        boolean alarm = "a".equals(bunyi) || "b".equals(bunyi);
        Notification.Builder b = dasar(c, alarm ? bunyi : "n", judul, isi)
                .setCategory(alarm ? Notification.CATEGORY_ALARM : Notification.CATEGORY_REMINDER);
        if (alarm) {
            /* bunyi diulang sampai disentuh, dan berhenti sendiri supaya tidak mengganggu orang lain */
            b.setTimeoutAfter("b".equals(bunyi) ? 180_000L : 60_000L);
            b.addAction(new Notification.Action.Builder(null, "Matikan", kirim(c, MATIKAN, 0, null)).build());
            if ("b".equals(bunyi)) b.addAction(new Notification.Action.Builder(null, "Tunda 5 menit", kirim(c, TUNDA, 0, new String[]{judul, isi})).build());
        }
        Notification n = b.build();
        if (alarm) n.flags |= Notification.FLAG_INSISTENT;
        c.getSystemService(NotificationManager.class).notify(NOMOR, n);
    }
}
