package io.github.asrihr10web.muslimdeeper;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import android.webkit.MimeTypeMap;

import java.io.File;
import java.io.FileNotFoundException;

/** Memberi akses baca ke satu berkas di cache/bagi untuk aplikasi yang dipilih pengguna lewat menu Bagikan. */
public class Berkas extends ContentProvider {
    static File folder(Context c) {
        File d = new File(c.getCacheDir(), "bagi");
        d.mkdirs();
        return d;
    }

    static Uri alamat(Context c, String nama) {
        return new Uri.Builder().scheme("content").authority(c.getPackageName() + ".berkas").appendPath(nama).build();
    }

    private File berkas(Uri u) {
        /* hanya nama berkas yang dipakai, jadi tidak bisa menunjuk ke folder lain */
        return new File(folder(getContext()), new File(String.valueOf(u.getLastPathSegment())).getName());
    }

    @Override public boolean onCreate() { return true; }

    @Override
    public ParcelFileDescriptor openFile(Uri u, String mode) throws FileNotFoundException {
        if (!"r".equals(mode)) throw new FileNotFoundException("hanya bisa dibaca");
        return ParcelFileDescriptor.open(berkas(u), ParcelFileDescriptor.MODE_READ_ONLY);
    }

    @Override
    public Cursor query(Uri u, String[] kolom, String s, String[] a, String o) {
        File f = berkas(u);
        String[] k = kolom != null ? kolom : new String[]{OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE};
        MatrixCursor m = new MatrixCursor(k, 1);
        MatrixCursor.RowBuilder r = m.newRow();
        for (String x : k) r.add(OpenableColumns.DISPLAY_NAME.equals(x) ? f.getName() : OpenableColumns.SIZE.equals(x) ? (Object) f.length() : null);
        return m;
    }

    @Override
    public String getType(Uri u) {
        String t = MimeTypeMap.getSingleton().getMimeTypeFromExtension(MimeTypeMap.getFileExtensionFromUrl(u.toString()));
        return t == null ? "application/octet-stream" : t;
    }

    @Override public Uri insert(Uri u, ContentValues v) { return null; }
    @Override public int delete(Uri u, String s, String[] a) { return 0; }
    @Override public int update(Uri u, ContentValues v, String s, String[] a) { return 0; }
}
