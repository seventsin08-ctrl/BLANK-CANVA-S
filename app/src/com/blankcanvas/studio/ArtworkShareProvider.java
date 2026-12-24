package com.blankcanvas.studio;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import java.io.File;
import java.io.FileNotFoundException;

public final class ArtworkShareProvider extends ContentProvider {
    @Override public boolean onCreate() { return true; }
    @Override public String getType(Uri uri) { return "image/png"; }

    private File fileFor(Uri uri) throws FileNotFoundException {
        String file = uri.getLastPathSegment();
        if (file == null || !file.matches("share-[a-zA-Z0-9-]+\\.png") || getContext() == null)
            throw new FileNotFoundException();
        File existing = new File(getContext().getCacheDir(), file);
        if (!existing.isFile()) throw new FileNotFoundException();
        return existing;
    }

    @Override public ParcelFileDescriptor openFile(Uri uri, String mode) throws FileNotFoundException {
        if (!"r".equals(mode)) throw new FileNotFoundException();
        return ParcelFileDescriptor.open(fileFor(uri), ParcelFileDescriptor.MODE_READ_ONLY);
    }

    @Override public Cursor query(Uri uri, String[] fields, String selection, String[] arguments, String order) {
        String[] columns = fields == null ? new String[]{OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE} : fields;
        MatrixCursor result = new MatrixCursor(columns, 1);
        try {
            File file = fileFor(uri);
            Object[] row = new Object[columns.length];
            for (int i = 0; i < columns.length; i++) {
                if (OpenableColumns.DISPLAY_NAME.equals(columns[i])) row[i] = uri.getQueryParameter("name");
                if (OpenableColumns.SIZE.equals(columns[i])) row[i] = file.length();
            }
            result.addRow(row);
        } catch (FileNotFoundException ignored) { }
        return result;
    }

    @Override public Uri insert(Uri uri, ContentValues values) { throw new UnsupportedOperationException(); }
    @Override public int update(Uri uri, ContentValues values, String where, String[] args) { throw new UnsupportedOperationException(); }
    @Override public int delete(Uri uri, String where, String[] args) { throw new UnsupportedOperationException(); }
}
