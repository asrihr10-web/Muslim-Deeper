package io.github.asrihr10web.muslimdeeper;

import android.os.Handler;
import android.os.Looper;
import android.service.dreams.DreamService;
import android.view.Gravity;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.FrameLayout;

/** Screensaver HP: jam besar dan jadwal hari ini di latar hitam. Letaknya bergeser tiap menit supaya layar OLED tidak berbekas. */
public class Screensaver extends DreamService {
    private final Handler h = new Handler(Looper.getMainLooper());
    private int langkah;
    private final Runnable gambar = new Runnable() {
        @Override
        public void run() {
            View v = LayoutInflater.from(Screensaver.this).inflate(R.layout.screensaver, new FrameLayout(Screensaver.this), false);
            ViewGroup tempat = v.findViewById(R.id.tempat);
            float dp = getResources().getDisplayMetrics().density;
            tempat.getLayoutParams().width = (int) Math.min(380 * dp, getResources().getDisplayMetrics().widthPixels - 48 * dp);
            tempat.addView(Panel.kartu(Screensaver.this, tempat));
            v.setTranslationX(dp * 6 * (langkah % 5 - 2));
            FrameLayout.LayoutParams p = new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT, Gravity.CENTER);
            p.topMargin = (int) (dp * 40 * (langkah++ % 7 - 3));
            setContentView(new FrameLayout(Screensaver.this) {{ setBackgroundColor(0xFF000000); addView(v, p); }});
            h.postDelayed(this, 60_000L - System.currentTimeMillis() % 60_000L + 50);
        }
    };

    @Override
    public void onAttachedToWindow() {
        super.onAttachedToWindow();
        setInteractive(false);
        setFullscreen(true);
        setScreenBright(false);
        gambar.run();
    }

    @Override
    public void onDetachedFromWindow() {
        h.removeCallbacks(gambar);
        super.onDetachedFromWindow();
    }
}
