package com.rsm.reachlab;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Looper;
import android.util.Base64;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.RandomAccessFile;

/**
 * A train of painted carriages opened or shared into the app from a messenger (a PDF, see docs/pieces/train.js).
 * The file is copied in, then the painting page is asked to come and read it: window.HSTrainFile size() -> read()* -> done().
 */
public class TrainFile implements Runnable {
    private static final long MAX = 80L * 1024 * 1024;
    private static final String PAGE = "https://appassets.androidplatform.net/assets/pieces/index.html?app=android&from=start&train=1";
    private static final String TAKEN = "hsTaken";
    private static TrainFile now;
    private final Activity act;
    private final WebView web;
    private final File file;
    private volatile Uri coming;
    private volatile boolean cold;

    private TrainFile(Activity act, WebView web) {
        this.act = act; this.web = web; this.file = new File(act.getCacheDir(), "train_in.pdf");
    }

    /** Before the first page is loaded. */
    public static void attach(Activity act, WebView web) {
        now = new TrainFile(act, web);
        web.addJavascriptInterface(now, "HSTrainFile");
    }

    /** With the intent the app was opened with, and any that comes while it is running. */
    public static void take(Intent in, boolean cold) { if (now != null) { now.cold = cold; now.copy(in); } }

    @SuppressWarnings("deprecation")
    private void copy(Intent in) {
        try {
            if (in == null || in.getBooleanExtra(TAKEN, false) || (in.getFlags() & Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY) != 0) return;
            Uri got = null;
            if (Intent.ACTION_SEND.equals(in.getAction())) got = in.getParcelableExtra(Intent.EXTRA_STREAM);
            else if (Intent.ACTION_VIEW.equals(in.getAction())) got = in.getData();
            // only what another app hands over: never a path, which could point at this app's own files
            if (got == null || !"content".equals(got.getScheme()) || (act.getPackageName() + ".files").equals(got.getAuthority())) return;
            in.putExtra(TAKEN, true);
            coming = got;
            new Thread(this).start();
        } catch (Exception ignored) {}
    }

    /** Twice: off the main thread to copy the file, then on it to tell the page. */
    @Override public void run() {
        if (Looper.myLooper() != Looper.getMainLooper()) {
            Uri uri = coming; coming = null;
            if (uri != null) { read(uri); web.post(this); }
            return;
        }
        // just started: straight to the painting page. Otherwise the page that is open saves first and comes over
        if (cold) web.loadUrl(PAGE);
        else web.evaluateJavascript("window.HSTrainCome?HSTrainCome():location.href='" + PAGE + "'", null);
    }

    private void read(Uri uri) {
        File part = new File(file.getPath() + ".part");
        boolean ok = false;
        try (InputStream is = act.getContentResolver().openInputStream(uri); FileOutputStream os = new FileOutputStream(part)) {
            byte[] buf = new byte[64 * 1024]; int r; long n = 0;
            while (is != null && (r = is.read(buf)) > 0) { n += r; if (n > MAX) { n = 0; break; } os.write(buf, 0, r); }
            ok = n > 0;
        } catch (Exception ignored) {}
        synchronized (this) { file.delete(); if (!ok || !part.renameTo(file)) part.delete(); }
    }

    @JavascriptInterface
    public synchronized int size() { return file.exists() ? (int) file.length() : 0; }

    @JavascriptInterface
    public synchronized String read(int from) {
        try (RandomAccessFile f = new RandomAccessFile(file, "r")) {
            f.seek(from);
            byte[] b = new byte[(int) Math.min(786432, Math.max(0, f.length() - from))];
            f.readFully(b);
            return Base64.encodeToString(b, Base64.NO_WRAP);
        } catch (Exception e) { return ""; }
    }

    @JavascriptInterface
    public synchronized void done() { file.delete(); }
}
