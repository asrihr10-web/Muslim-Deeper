package io.github.asrihr10web.muslimdeeper;

import android.app.Notification;
import android.app.NotificationManager;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.media.AudioAttributes;
import android.media.AudioFocusRequest;
import android.media.AudioManager;
import android.media.MediaPlayer;
import android.os.Build;
import android.os.IBinder;
import android.os.PowerManager;
import android.util.Log;

import java.io.IOException;

/** Memutar adzan sampai selesai saat waktu shalat masuk, juga ketika aplikasi tertutup dan layar mati. */
public class Adzan extends Service {
    static final int NOMOR = 2;
    static final AudioAttributes JENIS = new AudioAttributes.Builder()
            .setUsage(AudioAttributes.USAGE_ALARM).setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build();

    private MediaPlayer pemutar;
    private AudioFocusRequest fokus;
    private String judul = "", isi = "";

    /** bunyi: "z:<id suara>", ditambah ":s" bila harus ikut diam saat HP senyap. Kosong bila adzan dimulai, selain itu bunyi penggantinya. */
    static String mulai(Context c, String judul, String isi, String bunyi) {
        String[] b = bunyi.split(":");
        AudioManager am = c.getSystemService(AudioManager.class);
        if (am.getMode() != AudioManager.MODE_NORMAL) return "n"; /* sedang menelepon */
        if (b.length > 2 && "s".equals(b[2]) && am.getRingerMode() != AudioManager.RINGER_MODE_NORMAL) return "n";
        try {
            c.startForegroundService(new Intent(c, Adzan.class).putExtra("x", new String[]{judul, isi, b.length > 1 ? b[1] : ""}));
            return "";
        } catch (IllegalStateException | SecurityException e) {
            /* Android menolak bila izin alarm tepat waktu dicabut */
            Log.w("Adzan", "tidak bisa dimulai", e);
            return "a";
        }
    }

    @Override public IBinder onBind(Intent i) { return null; }

    @Override
    public int onStartCommand(Intent i, int f, int nomorMulai) {
        String[] x = i == null ? null : i.getStringArrayExtra("x");
        judul = x == null ? "" : x[0];
        isi = x == null ? "" : x[1];
        Notification n = Jadwal.kabarAdzan(this, judul, isi, true);
        if (Build.VERSION.SDK_INT >= 29) startForeground(NOMOR, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK);
        else startForeground(NOMOR, n);
        lepas();
        if (x == null) {
            stopSelf();
            return START_NOT_STICKY;
        }
        AudioManager am = getSystemService(AudioManager.class);
        fokus = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT).setAudioAttributes(JENIS)
                .setOnAudioFocusChangeListener(k -> {
                    /* telepon masuk atau aplikasi lain memutar suara: adzan berhenti, pemberitahuannya tetap ada */
                    if (k == AudioManager.AUDIOFOCUS_LOSS || k == AudioManager.AUDIOFOCUS_LOSS_TRANSIENT) selesai();
                }).build();
        am.requestAudioFocus(fokus);
        try {
            pemutar = Suara.pemutar(this, x[2], JENIS);
            pemutar.setWakeMode(this, PowerManager.PARTIAL_WAKE_LOCK);
            pemutar.setOnCompletionListener(p -> selesai());
            pemutar.setOnErrorListener((p, a, b) -> {
                selesai();
                return true;
            });
            pemutar.start();
        } catch (IOException | RuntimeException e) {
            Log.w("Adzan", "tidak bisa diputar", e);
            lepas();
            stopForeground(STOP_FOREGROUND_REMOVE);
            Jadwal.tampil(this, judul, isi, "a");
            stopSelf();
        }
        return START_NOT_STICKY;
    }

    private void selesai() {
        lepas();
        stopForeground(STOP_FOREGROUND_REMOVE);
        getSystemService(NotificationManager.class).notify(NOMOR, Jadwal.kabarAdzan(this, judul, isi, false));
        stopSelf();
    }

    private void lepas() {
        if (pemutar != null) {
            pemutar.release();
            pemutar = null;
        }
        if (fokus != null) {
            getSystemService(AudioManager.class).abandonAudioFocusRequest(fokus);
            fokus = null;
        }
    }

    @Override
    public void onDestroy() {
        lepas();
        super.onDestroy();
    }
}
