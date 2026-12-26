package io.github.asrihr10web.muslimdeeper;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.os.Bundle;

/** Widget jadwal shalat di layar utama; isinya digambar oleh Panel. */
public class Widget extends AppWidgetProvider {
    @Override
    public void onUpdate(Context c, AppWidgetManager m, int[] id) {
        Panel.segarkan(c);
    }

    @Override
    public void onAppWidgetOptionsChanged(Context c, AppWidgetManager m, int id, Bundle b) {
        Panel.segarkan(c);
    }
}
