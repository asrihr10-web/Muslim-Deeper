package io.github.asrihr10web.muslimdeeper;

import android.app.NotificationManager;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** Menerima alarm, tombol di pemberitahuan, dan kejadian sistem yang menghapus alarm (HP dinyalakan ulang, jam diubah). */
public class Penerima extends BroadcastReceiver {
    @Override
    public void onReceive(Context c, Intent i) {
        String aksi = i.getAction() == null ? "" : i.getAction();
        String[] x = i.getStringArrayExtra("x");
        switch (aksi) {
            case Jadwal.BUNYI:
                if (x != null && x.length == 3) Jadwal.tampil(c, x[0], x[1], x[2]);
                else Jadwal.bunyikan(c);
                break;
            case Jadwal.TUNDA:
                c.getSystemService(NotificationManager.class).cancel(Jadwal.NOMOR);
                if (x != null && x.length == 2) Jadwal.tunda(c, x[0], x[1]);
                break;
            case Jadwal.MATIKAN:
                c.stopService(new Intent(c, Adzan.class));
                c.getSystemService(NotificationManager.class).cancel(Jadwal.NOMOR);
                break;
            case Panel.SEGAR:
                Panel.segarkan(c);
                break;
            default:
                Jadwal.pasang(c);
                Panel.segarkan(c);
        }
    }
}
