package io.github.asrihr10web.muslimdeeper;

import android.content.Context;
import android.content.SharedPreferences;
import android.database.Cursor;
import android.media.MediaMetadataRetriever;
import android.media.MediaPlayer;
import android.net.Uri;
import android.provider.OpenableColumns;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;

/**
 * Daftar suara adzan: rekaman bawaan (izinnya dicatat di android/SUARA-ADZAN.md) dan rekaman pilihan pengguna dari HP.
 * Rekaman dari HP disalin ke penyimpanan aplikasi, jadi tetap berbunyi walau berkas aslinya dipindah.
 */
final class Suara {
    private static final long BATAS_BESAR = 40L << 20, BATAS_LAMA = 15 * 60_000L;

    private static final class Bawaan {
        final String id, nama, izin;
        final int berkas;
        final boolean subuh;

        Bawaan(String id, int berkas, boolean subuh, String nama, String izin) {
            this.id = id;
            this.berkas = berkas;
            this.subuh = subuh;
            this.nama = nama;
            this.izin = izin;
        }
    }

    private static final Bawaan[] BAWAAN = {
            new Bawaan("bagus", R.raw.adzan_bagus, false, "Bagus Tris Atmaja, Indonesia", "CC0"),
            new Bawaan("khalaf1", R.raw.adzan_khalaf1, false, "Ahmed Khalaf, tenang", "CC BY 4.0"),
            new Bawaan("khalaf2", R.raw.adzan_khalaf2, false, "Ahmed Khalaf, ringkas", "CC BY 4.0"),
            new Bawaan("aaqib", R.raw.adzan_aaqib, false, "Aaqib Azeez, ringkas", "CC0"),
            new Bawaan("azemi", R.raw.adzan_subuh_azemi, true, "Besim Azemi, Masjid Malmö", "Islamic Center Malmö, CC BY 3.0"),
            new Bawaan("khalaf3", R.raw.adzan_subuh_khalaf, true, "Ahmed Khalaf, ringkas", "CC BY 4.0"),
    };

    private Suara() {}

    private static SharedPreferences simpanan(Context c) {
        return c.getSharedPreferences("suara", Context.MODE_PRIVATE);
    }

    /** id rekaman dari HP: "hp" untuk Dzuhur sampai Isya, "hpsubuh" untuk Subuh. */
    static String idHp(boolean subuh) {
        return subuh ? "hpsubuh" : "hp";
    }

    private static File berkasHp(Context c, String id) {
        return new File(c.getFilesDir(), "adzan-" + id);
    }

    static String daftar(Context c) {
        JSONArray a = new JSONArray();
        try {
            for (Bawaan b : BAWAAN) a.put(new JSONObject().put("id", b.id).put("nama", b.nama).put("izin", b.izin).put("subuh", b.subuh));
            for (boolean s : new boolean[]{false, true}) {
                String id = idHp(s);
                if (berkasHp(c, id).exists()) a.put(new JSONObject().put("id", id).put("nama", simpanan(c).getString(id, "Rekaman dari HP")).put("izin", "").put("subuh", s));
            }
        } catch (JSONException e) {
            return "[]";
        }
        return a.toString();
    }

    /** Pemutar yang siap dimulai. Rekaman yang hilang atau tidak dikenal diganti rekaman bawaan. */
    static MediaPlayer pemutar(Context c, String id, android.media.AudioAttributes jenis) throws IOException {
        MediaPlayer p = new MediaPlayer();
        try {
            p.setAudioAttributes(jenis);
            File f = berkasHp(c, id);
            if (id.startsWith("hp") && f.exists()) p.setDataSource(f.getPath());
            else p.setDataSource(c, Uri.parse("android.resource://" + c.getPackageName() + "/" + bawaan(id).berkas));
            p.prepare();
            return p;
        } catch (IOException | RuntimeException e) {
            p.release();
            throw e instanceof IOException ? (IOException) e : new IOException(e);
        }
    }

    private static Bawaan bawaan(String id) {
        boolean subuh = id.equals("hpsubuh");
        for (Bawaan b : BAWAAN) if (b.id.equals(id)) return b;
        for (Bawaan b : BAWAAN) if (b.subuh == subuh) return b;
        return BAWAAN[0];
    }

    /** Menyalin rekaman pilihan pengguna. Hasil kosong berarti berhasil, selain itu alasan gagalnya. */
    static String simpan(Context c, Uri u, boolean subuh) {
        String id = idHp(subuh);
        File baru = new File(c.getCacheDir(), "adzan-baru-" + id);
        try {
            try (InputStream in = c.getContentResolver().openInputStream(u); OutputStream out = new FileOutputStream(baru)) {
                if (in == null) return "Berkas tidak bisa dibaca.";
                byte[] b = new byte[65536];
                long n = 0;
                for (int k; (k = in.read(b)) > 0; ) {
                    n += k;
                    if (n > BATAS_BESAR) return "Berkas terlalu besar, paling besar 40 MB.";
                    out.write(b, 0, k);
                }
            }
            MediaMetadataRetriever m = new MediaMetadataRetriever();
            try {
                m.setDataSource(baru.getPath());
                String lama = m.extractMetadata(MediaMetadataRetriever.METADATA_KEY_DURATION);
                if (m.extractMetadata(MediaMetadataRetriever.METADATA_KEY_HAS_AUDIO) == null || lama == null) return "Berkas itu bukan rekaman suara yang bisa diputar.";
                if (Long.parseLong(lama) > BATAS_LAMA) return "Rekaman terlalu panjang, paling lama 15 menit.";
            } finally {
                m.release();
            }
            if (!baru.renameTo(berkasHp(c, id))) return "Penyimpanan HP menolak.";
            simpanan(c).edit().putString(id, nama(c, u)).apply();
            return "";
        } catch (IOException | RuntimeException e) {
            return "Berkas itu bukan rekaman suara yang bisa diputar.";
        } finally {
            baru.delete();
        }
    }

    private static String nama(Context c, Uri u) {
        try (Cursor k = c.getContentResolver().query(u, new String[]{OpenableColumns.DISPLAY_NAME}, null, null, null)) {
            if (k != null && k.moveToFirst() && k.getString(0) != null) return k.getString(0).replaceFirst("\\.[A-Za-z0-9]{2,4}$", "");
        } catch (RuntimeException e) {
            /* nama hanya untuk ditampilkan */
        }
        return "Rekaman dari HP";
    }
}
