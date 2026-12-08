package com.acordes.armonia.studio;

import android.Manifest;
import android.app.Activity;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.media.AudioManager;
import android.view.WindowManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.print.PrintAttributes;
import android.print.PrintManager;
import android.util.Base64;
import android.view.View;
import android.view.WindowInsets;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;

import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.HashMap;
import java.util.Map;

/**
 * Armonía para Android: la misma app que en Windows, servida desde los assets como página segura
 * (https://armonia.app/) para que funcione el motor de audio (AudioWorklet).
 */
public class MainActivity extends Activity {
    static final String HOST = "armonia.app";
    static final String START = "https://" + HOST + "/index.html";
    WebView web;
    ValueCallback<Uri[]> fileCb;
    PermissionRequest pendingPerm;
    String pendingShared;
    boolean loaded;
    WebView printWeb;

    @Override
    protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        final FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(0xff05070f);
        web = new WebView(this);
        web.setBackgroundColor(0xff05070f);
        root.addView(web, new FrameLayout.LayoutParams(-1, -1));
        setContentView(root);
        // Android 15 dibuja de borde a borde: dejamos sitio a las barras del sistema
        root.setOnApplyWindowInsetsListener(new View.OnApplyWindowInsetsListener() {
            public WindowInsets onApplyWindowInsets(View v, WindowInsets in) {
                v.setPadding(in.getSystemWindowInsetLeft(), in.getSystemWindowInsetTop(), in.getSystemWindowInsetRight(), in.getSystemWindowInsetBottom());
                return in.consumeSystemWindowInsets();
            }
        });

        setVolumeControlStream(AudioManager.STREAM_MUSIC); // las teclas de volumen suben/bajan la música de la app
        WebSettings st = web.getSettings();
        st.setJavaScriptEnabled(true);
        st.setDomStorageEnabled(true);
        st.setDatabaseEnabled(true);
        st.setMediaPlaybackRequiresUserGesture(false);
        st.setAllowFileAccess(false);
        st.setAllowContentAccess(true);
        st.setTextZoom(100);
        st.setOffscreenPreRaster(true); // desplazamiento más fluido
        st.setSupportMultipleWindows(false);
        st.setUserAgentString(st.getUserAgentString() + " ArmoniaAndroid/7.2");

        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                if (HOST.equals(u.getHost())) return asset(u.getPath());
                return null;
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView v, String url) {
                Uri u = Uri.parse(url);
                if (HOST.equals(u.getHost())) return false;
                try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception ignored) { }
                return true;
            }

            @Override
            public void onPageFinished(WebView v, String url) {
                loaded = true;
                if (pendingShared != null) { deliver(pendingShared); pendingShared = null; }
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onPermissionRequest(PermissionRequest req) {
                boolean audio = false;
                for (String s : req.getResources()) if (PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(s)) audio = true;
                if (!audio) { req.deny(); return; }
                if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) {
                    req.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});
                } else {
                    pendingPerm = req;
                    requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, 7);
                }
            }

            @Override
            public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (fileCb != null) fileCb.onReceiveValue(null);
                fileCb = cb;
                Intent i = new Intent(Intent.ACTION_GET_CONTENT);
                i.addCategory(Intent.CATEGORY_OPENABLE);
                i.setType("*/*");
                try { startActivityForResult(Intent.createChooser(i, "Abrir archivo"), 9); }
                catch (Exception e) { fileCb = null; return false; }
                return true;
            }
        });
        web.addJavascriptInterface(new Bridge(), "AndroidBridge");
        if (saved != null) web.restoreState(saved);
        if (web.getUrl() == null) web.loadUrl(START);
        handleIntent(getIntent());
    }

    WebResourceResponse asset(String path) {
        if (path == null || path.equals("/") || path.isEmpty()) path = "/index.html";
        if (path.contains("..")) return notFound();
        try {
            InputStream is = getAssets().open("www" + path);
            Map<String, String> hd = new HashMap<String, String>();
            hd.put("Cache-Control", "no-cache");
            hd.put("Access-Control-Allow-Origin", "https://" + HOST);
            return new WebResourceResponse(mime(path), "UTF-8", 200, "OK", hd, is);
        } catch (IOException e) {
            return notFound();
        }
    }

    WebResourceResponse notFound() {
        return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found", new HashMap<String, String>(), new java.io.ByteArrayInputStream(new byte[0]));
    }

    static String mime(String p) {
        p = p.toLowerCase();
        if (p.endsWith(".html")) return "text/html";
        if (p.endsWith(".js")) return "application/javascript";
        if (p.endsWith(".css")) return "text/css";
        if (p.endsWith(".woff2")) return "font/woff2";
        if (p.endsWith(".png")) return "image/png";
        if (p.endsWith(".svg")) return "image/svg+xml";
        if (p.endsWith(".json") || p.endsWith(".armonia")) return "application/json";
        return "application/octet-stream";
    }

    @Override
    public void onRequestPermissionsResult(int code, String[] perms, int[] res) {
        if (code == 7 && pendingPerm != null) {
            if (res.length > 0 && res[0] == PackageManager.PERMISSION_GRANTED) pendingPerm.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});
            else pendingPerm.deny();
            pendingPerm = null;
        }
    }

    @Override
    protected void onActivityResult(int code, int result, Intent data) {
        if (code == 9 && fileCb != null) {
            Uri u = (result == RESULT_OK && data != null) ? data.getData() : null;
            fileCb.onReceiveValue(u != null ? new Uri[]{u} : null);
            fileCb = null;
        }
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        handleIntent(intent);
    }

    /** Abrir una canción compartida (.armonia) desde WhatsApp, Gmail, el gestor de archivos… */
    void handleIntent(final Intent intent) {
        if (intent == null) return;
        final String action = intent.getAction();
        Uri u = null;
        String text = null;
        if (Intent.ACTION_VIEW.equals(action)) u = intent.getData();
        else if (Intent.ACTION_SEND.equals(action)) {
            Object s = intent.getParcelableExtra(Intent.EXTRA_STREAM);
            if (s instanceof Uri) u = (Uri) s;
            else text = intent.getStringExtra(Intent.EXTRA_TEXT);
        }
        if (u == null && text == null) return;
        intent.setAction(null);
        if (text != null) { offer(text); return; }
        final Uri uri = u;
        new Thread(new Runnable() {
            public void run() {
                try {
                    InputStream in = getContentResolver().openInputStream(uri);
                    ByteArrayOutputStream bo = new ByteArrayOutputStream();
                    byte[] buf = new byte[16384];
                    int n;
                    while (in != null && (n = in.read(buf)) > 0) { bo.write(buf, 0, n); if (bo.size() > 8 * 1024 * 1024) break; }
                    if (in != null) in.close();
                    final String t = bo.toString("UTF-8");
                    runOnUiThread(new Runnable() { public void run() { offer(t); } });
                } catch (Exception e) {
                    runOnUiThread(new Runnable() { public void run() { Toast.makeText(MainActivity.this, "No se pudo abrir el archivo", Toast.LENGTH_LONG).show(); } });
                }
            }
        }).start();
    }

    void offer(String text) {
        if (loaded) deliver(text); else pendingShared = text;
    }

    void deliver(String text) {
        web.evaluateJavascript("window.__openShared && window.__openShared(" + JSONObject.quote(text) + ")", null);
    }

    @Override
    public void onBackPressed() {
        web.evaluateJavascript("window.__back ? window.__back() : false", new ValueCallback<String>() {
            public void onReceiveValue(String v) {
                if (!"true".equals(v)) finish();
            }
        });
    }

    @Override
    protected void onPause() {
        web.evaluateJavascript("window.App && App.stopAll && App.stopAll()", null);
        super.onPause();
    }

    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        web.saveState(out);
    }

    void toast(final String s) {
        runOnUiThread(new Runnable() { public void run() { Toast.makeText(MainActivity.this, s, Toast.LENGTH_LONG).show(); } });
    }

    File shareFile(String name, byte[] data) throws IOException {
        File dir = new File(getCacheDir(), "share");
        dir.mkdirs();
        File f = new File(dir, name.replaceAll("[\\\\/:*?\"<>|]", "_"));
        FileOutputStream o = new FileOutputStream(f);
        o.write(data);
        o.close();
        return f;
    }

    /** Puente con la página: guardar, compartir, copiar e imprimir. */
    class Bridge {
        // pantalla encendida mientras suena o se graba
        @JavascriptInterface
        public void keepAwake(final boolean on) {
            runOnUiThread(new Runnable() { public void run() {
                if (on) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            } });
        }

        @JavascriptInterface
        public void save(String name, String mime, String b64) {
            try {
                byte[] data = Base64.decode(b64, Base64.DEFAULT);
                if (Build.VERSION.SDK_INT >= 29) {
                    ContentValues cv = new ContentValues();
                    cv.put("_display_name", name);
                    cv.put("mime_type", mime);
                    cv.put("relative_path", "Download/Armonia");
                    Uri u = getContentResolver().insert(Uri.parse("content://media/external/downloads"), cv);
                    OutputStream os = getContentResolver().openOutputStream(u);
                    os.write(data);
                    os.close();
                    toast("Guardado en Descargas/Armonia: " + name);
                } else {
                    File dir = new File(Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS), "Armonia");
                    if (!dir.mkdirs() && !dir.isDirectory()) dir = getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS);
                    File f = new File(dir, name);
                    FileOutputStream o = new FileOutputStream(f);
                    o.write(data);
                    o.close();
                    toast("Guardado en " + f.getAbsolutePath());
                }
            } catch (Exception e) {
                // si no se puede guardar, se ofrece compartir
                share(name, mime, b64, "");
            }
        }

        @JavascriptInterface
        public void share(String name, String mime, String b64, String text) {
            try {
                shareFile(name, Base64.decode(b64, Base64.DEFAULT));
                Uri u = Uri.parse("content://com.acordes.armonia.studio.files/" + Uri.encode(name.replaceAll("[\\\\/:*?\"<>|]", "_")));
                Intent i = new Intent(Intent.ACTION_SEND);
                i.setType(mime);
                i.putExtra(Intent.EXTRA_STREAM, u);
                i.putExtra(Intent.EXTRA_SUBJECT, name);
                if (text != null && !text.isEmpty()) i.putExtra(Intent.EXTRA_TEXT, text);
                i.setClipData(ClipData.newRawUri(name, u));
                i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                startActivity(Intent.createChooser(i, "Compartir con…"));
            } catch (Exception e) {
                toast("No se pudo compartir: " + e.getMessage());
            }
        }

        @JavascriptInterface
        public void shareText(String title, String text) {
            Intent i = new Intent(Intent.ACTION_SEND);
            i.setType("text/plain");
            i.putExtra(Intent.EXTRA_SUBJECT, title);
            i.putExtra(Intent.EXTRA_TEXT, text);
            startActivity(Intent.createChooser(i, "Compartir con…"));
        }

        @JavascriptInterface
        public void copy(String text) {
            ClipboardManager cm = (ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE);
            cm.setPrimaryClip(ClipData.newPlainText("Armonía", text));
            toast("Copiado al portapapeles");
        }

        @JavascriptInterface
        public void print(final String title, final String html) {
            runOnUiThread(new Runnable() {
                public void run() {
                    printWeb = new WebView(MainActivity.this);
                    printWeb.setWebViewClient(new WebViewClient() {
                        @Override
                        public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                            Uri u = r.getUrl();
                            if (HOST.equals(u.getHost())) return asset(u.getPath());
                            return null;
                        }

                        @Override
                        public void onPageFinished(WebView v, String url) {
                            PrintManager pm = (PrintManager) getSystemService(Context.PRINT_SERVICE);
                            pm.print(title, v.createPrintDocumentAdapter(title), new PrintAttributes.Builder().build());
                        }
                    });
                    printWeb.loadDataWithBaseURL("https://" + HOST + "/", html, "text/html", "UTF-8", null);
                }
            });
        }
    }
}
