package com.rsm.reachlab;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.window.OnBackInvokedDispatcher;

import androidx.webkit.WebViewAssetLoader;

public class MainActivity extends Activity {
    private WebView web;
    private ValueCallback<Uri[]> fileCb;
    private static long lastGone = -100000;
    private static final int PICK = 0x52;
    private SaveBridge bridge;
    private BillingBridge billing;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        // phones stay portrait (rotating a full wall mid-drip was the main source of glitches); tablets (600dp+) can still rotate
        if (getResources().getConfiguration().smallestScreenWidthDp < 600)
            setRequestedOrientation(android.content.pm.ActivityInfo.SCREEN_ORIENTATION_SENSOR_PORTRAIT);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);

        final WebViewAssetLoader loader = new WebViewAssetLoader.Builder()
                .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this))
                .build();

        web = new WebView(this);
        web.setBackgroundColor(0xFF1B1B1B);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setTextZoom(100);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);

        // NEW: native save/share bridge -> window.AndroidBridge
        bridge = new SaveBridge(this, web);
        web.addJavascriptInterface(bridge, "AndroidBridge");
        // one-time Pro unlock (Google Play Billing) -> window.RLBilling
        billing = new BillingBridge(this, web);
        web.addJavascriptInterface(billing, "RLBilling");

        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                return loader.shouldInterceptRequest(r.getUrl());
            }
            // the page's renderer was killed (usually low memory, e.g. rotating a heavy wall): rebuild instead of closing the app
            @Override
            public boolean onRenderProcessGone(WebView v, android.webkit.RenderProcessGoneDetail d) {
                // rebuild once; if the renderer dies again within 20 s a rebuild would just loop, so close instead
                long now = android.os.SystemClock.elapsedRealtime();
                boolean loop = now - lastGone < 20000;
                lastGone = now;
                try { if (loop) finish(); else recreate(); } catch (Exception ignored) {}
                return true;
            }
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                if ("appassets.androidplatform.net".equals(u.getHost())) return false;
                try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception ignored) {}
                return true;
            }
        });
        // lets <input type="file"> in the page open the phone's picker (Trace a photo)
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (fileCb != null) fileCb.onReceiveValue(null);
                fileCb = cb;
                try { startActivityForResult(p.createIntent(), PICK); return true; }
                catch (Exception e) { fileCb = null; return false; }
            }
        });
        setContentView(web);

        TrainFile.attach(this, web);
        if (state != null) web.restoreState(state);
        else web.loadUrl("https://appassets.androidplatform.net/assets/index.html?app=android");
        TrainFile.take(getIntent(), true);

        immersive();
        if (Build.VERSION.SDK_INT >= 33) {
            try {
                OnBackInvokedDispatcher d = (OnBackInvokedDispatcher)
                        Activity.class.getMethod("getOnBackInvokedDispatcher").invoke(this);
                d.registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT,
                        () -> { if (web.canGoBack()) web.goBack(); else finish(); });
            } catch (Exception ignored) {}
        }
    }

    @Override
    public void onRequestPermissionsResult(int code, String[] perms, int[] res) {
        super.onRequestPermissionsResult(code, perms, res);
        if (code == SaveBridge.REQ_WRITE && bridge != null)
            bridge.onPermissionResult(res.length > 0 && res[0] == android.content.pm.PackageManager.PERMISSION_GRANTED);
    }

    private void immersive() {
        if (Build.VERSION.SDK_INT >= 30) {
            WindowInsetsController c = getWindow().getInsetsController();
            if (c != null) {
                c.hide(WindowInsets.Type.systemBars());
                c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            }
        } else {
            getWindow().getDecorView().setSystemUiVisibility(4358);
        }
    }

    @Override public void onWindowFocusChanged(boolean f) { super.onWindowFocusChanged(f); if (f) immersive(); }
    // a mate's train opened from a messenger while the app is running
    @Override protected void onNewIntent(Intent in) { super.onNewIntent(in); setIntent(in); TrainFile.take(in, false); }
    @Override public void onBackPressed() { if (web.canGoBack()) web.goBack(); else super.onBackPressed(); }
    @Override protected void onActivityResult(int req, int res, Intent data) {
        super.onActivityResult(req, res, data);
        if (req == PICK && fileCb != null) { fileCb.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(res, data)); fileCb = null; }
    }
    @Override protected void onDestroy() {
        if (fileCb != null) { try { fileCb.onReceiveValue(null); } catch (Exception ignored) {} fileCb = null; }
        try {
            if (web != null) {
                android.view.ViewParent p = web.getParent();
                if (p instanceof android.view.ViewGroup) ((android.view.ViewGroup) p).removeView(web);
                web.destroy();
            }
        } catch (Exception ignored) {}
        if (billing != null) billing.close();
        super.onDestroy();
    }
    @Override protected void onPause() { super.onPause(); web.onPause(); }
    @Override protected void onResume() { super.onResume(); web.onResume(); }
    @Override protected void onSaveInstanceState(Bundle b) { super.onSaveInstanceState(b); web.saveState(b); }
}
