package io.github.asrihr10web.muslimdeeper;

import android.app.Activity;
import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.os.Bundle;
import android.widget.FrameLayout;
import android.widget.LinearLayout;

/** Hanya versi uji: semua ukuran widget dalam satu layar. adb shell am start -n <paket>/.Pratinjau --el t <waktu ms>; --ez pasang true = minta widget dipasang di layar utama. */
public class Pratinjau extends Activity {
    @Override
    protected void onCreate(Bundle s) {
        super.onCreate(s);
        if (getIntent().getBooleanExtra("pasang", false))
            AppWidgetManager.getInstance(this).requestPinAppWidget(new ComponentName(this, Widget.class), null, null);
        long t = getIntent().getLongExtra("t", System.currentTimeMillis());
        float dp = getResources().getDisplayMetrics().density;
        LinearLayout l = new LinearLayout(this);
        l.setOrientation(LinearLayout.VERTICAL);
        l.setPadding(0, (int) (40 * dp), 0, 0);
        android.graphics.Bitmap b = android.graphics.BitmapFactory.decodeFile(getFilesDir() + "/latar.jpg"); // wallpaper contoh bila ada
        if (b == null) l.setBackgroundColor(0xFF8899AA);
        else l.setBackground(new android.graphics.drawable.BitmapDrawable(getResources(), b));
        int[][] u = {{0, 361, 184}, {0, 280, 184}, {0, 280, 125}, {R.layout.widget_pendek, 340, 74}, {R.layout.widget_kecil, 160, 150}, {R.layout.kunci, 130, 60}, {R.layout.kunci_kecil, 60, 60}};
        for (int[] x : u) {
            FrameLayout f = new FrameLayout(this);
            LinearLayout.LayoutParams p = new LinearLayout.LayoutParams((int) (x[1] * dp), x[2] < 0 ? x[2] : (int) (x[2] * dp));
            p.setMargins((int) (10 * dp), (int) (8 * dp), 0, 0);
            f.addView(Panel.contoh(this, f, x[0], ukuran(x), t));
            l.addView(f, p);
        }
        setContentView(l);
    }

    private static Bundle ukuran(int[] x) {
        Bundle b = new Bundle();
        b.putInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, x[1]);
        b.putInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, x[2]);
        return b;
    }
}
