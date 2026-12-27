package io.github.asrihr10web.muslimdeeper;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.app.AlarmManager;
import android.app.NotificationManager;
import android.appwidget.AppWidgetManager;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.ComponentName;
import android.content.ContentValues;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.res.Configuration;
import android.graphics.Color;
import android.graphics.Insets;
import android.media.MediaPlayer;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.os.PowerManager;
import android.provider.MediaStore;
import android.provider.Settings;
import android.util.Base64;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.GeolocationPermissions;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;

import org.json.JSONException;
import org.json.JSONObject;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.OutputStream;

/** Satu layar berisi situs Muslim Deeper, ditambah jembatan "MDApp" untuk alarm, simpan berkas, dan bagikan. */
public class Utama extends Activity {
    static final String TUJU = "tuju";
    private volatile String tuju = "";
    private static final int MINTA_LOKASI = 1, MINTA_KABAR = 2, PILIH_BERKAS = 3, PILIH_ADZAN = 4, PILIH_ADZAN_SUBUH = 5;
    private static final Uri SITUS = Uri.parse(BuildConfig.SITUS);

    private FrameLayout akar;
    private WebView web;
    private View penuh;
    private WebChromeClient.CustomViewCallback penuhSelesai;
    private GeolocationPermissions.Callback lokasi;
    private String lokasiAsal;
    private ValueCallback<Uri[]> pilihan;
    private MediaPlayer contoh;
    private String contohId = "";
    private boolean terang;
    private static long matiTerakhir;

    @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"})
    @Override
    protected void onCreate(Bundle s) {
        super.onCreate(s);
        Jadwal.saluran(this);
        akar = new FrameLayout(this);
        akar.setBackgroundColor(getColor(R.color.malam));
        web = new WebView(this);
        web.setBackgroundColor(getColor(R.color.malam));
        akar.addView(web, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        setContentView(akar);
        akar.setOnApplyWindowInsetsListener((v, w) -> {
            if (Build.VERSION.SDK_INT >= 30) {
                Insets i = penuh != null ? Insets.NONE
                        : w.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                v.setPadding(i.left, i.top, i.right, i.bottom);
                return WindowInsets.CONSUMED;
            }
            v.setPadding(w.getSystemWindowInsetLeft(), w.getSystemWindowInsetTop(), w.getSystemWindowInsetRight(), w.getSystemWindowInsetBottom());
            return w.consumeSystemWindowInsets();
        });

        WebSettings a = web.getSettings();
        a.setJavaScriptEnabled(true);
        a.setDomStorageEnabled(true);
        a.setMediaPlaybackRequiresUserGesture(false);
        a.setAllowFileAccess(false);
        a.setAllowContentAccess(false);
        a.setTextZoom(100);
        a.setUserAgentString(a.getUserAgentString() + " MuslimDeeperApp/" + BuildConfig.VERSION_NAME);
        web.addJavascriptInterface(new Jembatan(), "MDApp");
        web.setWebViewClient(new Klien());
        web.setWebChromeClient(new Krom());
        if (Build.VERSION.SDK_INT >= 33) getOnBackInvokedDispatcher().registerOnBackInvokedCallback(0, this::kembali);
        if (s == null) simpanTuju(getIntent());
        if (s == null || web.restoreState(s) == null) web.loadUrl(BuildConfig.SITUS);
    }

    /** Tombol pintas di widget: tujuannya disimpan sampai halaman mengambilnya lewat MDApp.tuju(). */
    private void simpanTuju(Intent i) {
        if (i != null && (i.getFlags() & Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY) == 0) tuju = String.valueOf(i.getStringExtra(TUJU)).replace("null", "");
    }

    @Override
    protected void onNewIntent(Intent i) {
        super.onNewIntent(i);
        setIntent(i);
        simpanTuju(i);
        if (!tuju.isEmpty()) kirimKeWeb("tuju", "");
    }

    private static boolean milikSitus(Uri u) {
        return u != null && SITUS.getScheme().equals(u.getScheme()) && String.valueOf(SITUS.getAuthority()).equals(u.getAuthority())
                && u.getPath() != null && u.getPath().toLowerCase().startsWith(SITUS.getPath().toLowerCase());
    }

    private void keluar(Intent i) {
        try {
            startActivity(i);
        } catch (ActivityNotFoundException | SecurityException e) {
            kirimKeWeb("kabar", "Tidak ada aplikasi untuk membukanya.");
        }
    }

    private void kirimKeWeb(String nama, String isi) {
        runOnUiThread(() -> web.evaluateJavascript("window.dispatchEvent(new CustomEvent('mdapp',{detail:{n:" + JSONObject.quote(nama) + ",v:" + JSONObject.quote(isi) + "}}))", null));
    }

    private class Klien extends WebViewClient {
        @Override
        public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
            Uri u = r.getUrl();
            if (!r.isForMainFrame()) return false;
            if ("muslimdeeper".equals(u.getScheme())) {
                v.loadUrl(BuildConfig.SITUS);
                return true;
            }
            if (milikSitus(u)) return false;
            String s = String.valueOf(u.getScheme());
            if (s.equals("https") || s.equals("http") || s.equals("mailto") || s.equals("tel") || s.equals("geo")) keluar(new Intent(Intent.ACTION_VIEW, u));
            return true;
        }

        @Override
        public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
            if (r.isForMainFrame()) v.loadUrl("file:///android_asset/luring.html");
        }

        @Override
        public boolean onRenderProcessGone(WebView v, android.webkit.RenderProcessGoneDetail d) {
            /* halaman ditutup sistem karena memori penuh: buka ulang, jangan ikut mati */
            long kini = System.currentTimeMillis();
            boolean beruntun = kini - matiTerakhir < 60_000L;
            matiTerakhir = kini;
            /* gagal dua kali dalam semenit: berhenti, supaya tidak membuka ulang tanpa henti */
            if (beruntun) finish();
            else recreate();
            return true;
        }
    }

    private class Krom extends WebChromeClient {
        @Override
        public void onGeolocationPermissionsShowPrompt(String asal, GeolocationPermissions.Callback cb) {
            if (checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED
                    || checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED) {
                cb.invoke(asal, true, false);
                return;
            }
            lokasi = cb;
            lokasiAsal = asal;
            requestPermissions(new String[]{Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION}, MINTA_LOKASI);
        }

        @Override
        public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
            if (pilihan != null) pilihan.onReceiveValue(null);
            pilihan = cb;
            try {
                /* sebagian HP tidak mengenali jenis berkas cadangan, jadi semua berkas boleh dipilih dan isinya diperiksa halaman */
                startActivityForResult(new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"), PILIH_BERKAS);
            } catch (ActivityNotFoundException e) {
                pilihan = null;
                return false;
            }
            return true;
        }

        @Override
        public void onShowCustomView(View v, CustomViewCallback cb) {
            if (penuh != null) {
                cb.onCustomViewHidden();
                return;
            }
            penuh = v;
            penuhSelesai = cb;
            akar.addView(v, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
            layarPenuh(true);
        }

        @Override
        public void onHideCustomView() {
            if (penuh == null) return;
            akar.removeView(penuh);
            penuh = null;
            layarPenuh(false);
            penuhSelesai.onCustomViewHidden();
        }
    }

    @SuppressWarnings("deprecation")
    private void layarPenuh(boolean ya) {
        if (Build.VERSION.SDK_INT >= 30) {
            WindowInsetsController k = getWindow().getInsetsController();
            if (k != null) {
                k.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
                if (ya) k.hide(WindowInsets.Type.systemBars());
                else k.show(WindowInsets.Type.systemBars());
            }
        } else {
            getWindow().getDecorView().setSystemUiVisibility(ya ? View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY : 0);
            if (!ya) warnaBilah();
        }
        akar.requestApplyInsets();
    }

    @SuppressWarnings("deprecation")
    private void warnaBilah() {
        if (Build.VERSION.SDK_INT >= 30) {
            int m = WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS | WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
            WindowInsetsController k = getWindow().getInsetsController();
            if (k != null) k.setSystemBarsAppearance(terang ? m : 0, m);
        } else getWindow().getDecorView().setSystemUiVisibility(terang ? View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR : 0);
    }

    @Override
    public void onRequestPermissionsResult(int kode, String[] p, int[] h) {
        boolean ya = false;
        for (int x : h) ya |= x == PackageManager.PERMISSION_GRANTED;
        if (kode == MINTA_LOKASI && lokasi != null) {
            lokasi.invoke(lokasiAsal, ya, false);
            lokasi = null;
        } else if (kode == MINTA_KABAR) {
            if (!ya && !shouldShowRequestPermissionRationale(Manifest.permission.POST_NOTIFICATIONS)) bukaIzinKabar();
            kirimKeWeb("izin", "");
        }
    }

    @Override
    protected void onActivityResult(int kode, int hasil, Intent d) {
        Uri u = hasil == RESULT_OK && d != null ? d.getData() : null;
        if (kode == PILIH_ADZAN || kode == PILIH_ADZAN_SUBUH) {
            boolean subuh = kode == PILIH_ADZAN_SUBUH;
            if (u == null) return;
            new Thread(() -> {
                String gagal = Suara.simpan(getApplicationContext(), u, subuh);
                if (gagal.isEmpty()) kirimKeWeb("adzan", Suara.idHp(subuh));
                else kirimKeWeb("adzangagal", gagal);
            }).start();
            return;
        }
        if (kode != PILIH_BERKAS || pilihan == null) return;
        pilihan.onReceiveValue(u == null ? null : new Uri[]{u});
        pilihan = null;
    }

    private void hentiContoh() {
        if (contoh == null) return;
        contoh.release();
        contoh = null;
        kirimKeWeb("contohhenti", contohId);
    }

    private void bukaIzinKabar() {
        keluar(new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, getPackageName()));
    }

    private void kembali() {
        if (penuh != null) web.evaluateJavascript("document.exitFullscreen()", null);
        else if (web.canGoBack()) web.goBack();
        else moveTaskToBack(true);
    }

    @Override public void onBackPressed() { kembali(); }

    @Override
    protected void onResume() {
        super.onResume();
        kirimKeWeb("izin", "");
    }

    @Override
    protected void onPause() {
        hentiContoh();
        super.onPause();
    }

    @Override
    protected void onSaveInstanceState(Bundle b) {
        super.onSaveInstanceState(b);
        web.saveState(b);
    }

    @Override public void onConfigurationChanged(Configuration k) { super.onConfigurationChanged(k); }

    @Override
    protected void onDestroy() {
        akar.removeAllViews();
        web.destroy();
        super.onDestroy();
    }

    /** Dipanggil dari JavaScript situs, di luar benang utama. */
    private class Jembatan {
        @JavascriptInterface
        public boolean jadwal(String json) {
            try {
                Jadwal.ganti(getApplicationContext(), json);
                return true;
            } catch (JSONException e) {
                return false;
            }
        }

        /** Isi widget dan panel pemberitahuan; bentuknya dijelaskan di Panel. */
        @JavascriptInterface
        public boolean widget(String json) {
            try {
                Panel.ganti(getApplicationContext(), json);
                return true;
            } catch (JSONException e) {
                return false;
            }
        }

        /** Meminta layar utama memasang widget. Hasil false: layar utama HP ini tidak mendukungnya, pasang dengan tangan. */
        @JavascriptInterface
        public boolean pasangWidget() {
            AppWidgetManager m = AppWidgetManager.getInstance(getApplicationContext());
            return m != null && m.isRequestPinAppWidgetSupported() && m.requestPinAppWidget(new ComponentName(Utama.this, Widget.class), null, null);
        }

        /** Tujuan dari tombol pintas widget; kosong bila tidak ada, dan hanya diberikan sekali. */
        @JavascriptInterface
        public String tuju() {
            String t = tuju;
            tuju = "";
            return t;
        }

        /** Menjaga layar tetap menyala, dipakai auto scroll Al-Qur'an. */
        @JavascriptInterface
        public void layar(boolean nyala) {
            runOnUiThread(() -> {
                if (nyala) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            });
        }

        @JavascriptInterface
        public String izin() {
            try {
                return new JSONObject().put("kabar", getSystemService(NotificationManager.class).areNotificationsEnabled())
                        .put("tepat", Jadwal.tepat(getSystemService(AlarmManager.class)))
                        .put("baterai", getSystemService(PowerManager.class).isIgnoringBatteryOptimizations(getPackageName()))
                        .put("merek", Build.MANUFACTURER).put("sdk", Build.VERSION.SDK_INT)
                        .put("versi", BuildConfig.VERSION_NAME).toString();
            } catch (JSONException e) {
                return "{}";
            }
        }

        @JavascriptInterface
        public void mintaKabar() {
            runOnUiThread(() -> {
                if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED)
                    requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, MINTA_KABAR);
                else bukaIzinKabar();
            });
        }

        @JavascriptInterface
        public void mintaTepat() {
            if (Build.VERSION.SDK_INT >= 31) runOnUiThread(() -> keluar(new Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM, Uri.parse("package:" + getPackageName()))));
        }

        @JavascriptInterface
        public void bukaInfo() {
            runOnUiThread(() -> keluar(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + getPackageName()))));
        }

        @JavascriptInterface public void uji(String bunyi) { Jadwal.uji(getApplicationContext(), bunyi); }

        /** Daftar suara adzan yang ada di versi aplikasi ini, ditambah rekaman pilihan dari HP. */
        @JavascriptInterface public String suaraAdzan() { return Suara.daftar(getApplicationContext()); }

        /** Memperdengarkan satu suara dengan kekerasan alarm, sama seperti saat adzan nanti. Id kosong menghentikan. */
        @JavascriptInterface
        public void contohAdzan(String id) {
            runOnUiThread(() -> {
                hentiContoh();
                if (id.isEmpty()) return;
                contohId = id;
                try {
                    contoh = Suara.pemutar(Utama.this, id, Adzan.JENIS);
                    contoh.setOnCompletionListener(p -> hentiContoh());
                    contoh.start();
                } catch (IOException e) {
                    contoh = null;
                    kirimKeWeb("contohhenti", id);
                    kirimKeWeb("adzangagal", "Rekaman itu tidak bisa diputar.");
                }
            });
        }

        @JavascriptInterface
        public void pilihAdzan(boolean subuh) {
            runOnUiThread(() -> {
                try {
                    startActivityForResult(new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType("audio/*"), subuh ? PILIH_ADZAN_SUBUH : PILIH_ADZAN);
                } catch (ActivityNotFoundException e) {
                    kirimKeWeb("adzangagal", "Tidak ada aplikasi untuk memilih berkas.");
                }
            });
        }

        @JavascriptInterface
        public void warna(String hex, boolean t) {
            runOnUiThread(() -> {
                try {
                    akar.setBackgroundColor(Color.parseColor(hex));
                } catch (IllegalArgumentException e) {
                    return;
                }
                terang = t;
                warnaBilah();
            });
        }

        @JavascriptInterface
        public boolean simpan(String nama, String jenis, String b64) {
            byte[] isi = Base64.decode(b64, Base64.DEFAULT);
            if (Build.VERSION.SDK_INT < 29) {
                bagi("", nama, jenis, b64);
                return true;
            }
            ContentValues v = new ContentValues();
            v.put(MediaStore.MediaColumns.DISPLAY_NAME, new File(nama).getName());
            v.put(MediaStore.MediaColumns.MIME_TYPE, jenis);
            v.put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS);
            Uri u = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, v);
            if (u == null) return false;
            try (OutputStream o = getContentResolver().openOutputStream(u)) {
                o.write(isi);
                return true;
            } catch (IOException | NullPointerException e) {
                getContentResolver().delete(u, null, null);
                return false;
            }
        }

        @JavascriptInterface
        public boolean bagi(String teks, String nama, String jenis, String b64) {
            Intent i = new Intent(Intent.ACTION_SEND).setType("text/plain");
            if (!teks.isEmpty()) i.putExtra(Intent.EXTRA_TEXT, teks);
            if (!nama.isEmpty()) {
                String n = new File(nama).getName();
                try (FileOutputStream o = new FileOutputStream(new File(Berkas.folder(Utama.this), n))) {
                    o.write(Base64.decode(b64, Base64.DEFAULT));
                } catch (IOException e) {
                    return false;
                }
                Uri u = Berkas.alamat(Utama.this, n);
                i.setType(jenis).putExtra(Intent.EXTRA_STREAM, u).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION).setClipData(ClipData.newRawUri("", u));
            }
            runOnUiThread(() -> keluar(Intent.createChooser(i, null)));
            return true;
        }
    }
}
