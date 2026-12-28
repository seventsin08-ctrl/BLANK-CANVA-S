package com.blankcanvas.studio;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.Intent;
import android.content.res.Configuration;
import android.graphics.Color;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.DocumentsContract;
import android.util.Base64;
import android.view.Display;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.TextView;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

public final class StudioActivity extends Activity {
    private static final int OPEN_IMAGE = 10;
    private static final int SAVE_IMAGE = 11;
    private static final int OPEN_EXPORT_FOLDER = 12;
    private static final int OPEN_IMPORT_FOLDER = 13;
    private static final int EXTERNAL_SCREEN = 14;
    private static final int MAX_IMAGE_BASE64 = 72_000_000;
    private static final String START_PAGE = "https://blankcanvas.invalid/studio/";
    private static final String ICON_CREDIT = "https://www.flaticon.com/uicons";
    private static final String ARTIST_CREDIT = "https://www.tiktok.com/@rain_quill";
    private static final String KO_FI_SUPPORT = "https://ko-fi.com/blackgatesupport";
    private static final String BLACK_GATE_WEBSITE = "https://blackgate-p6k1.onrender.com/";
    private static final String BLACK_GATE_FACEBOOK = "https://www.facebook.com/profile.php?id=61597055002432";
    private static final Pattern DEFERRED_SCRIPT = Pattern.compile(
            "<script src=\"([a-zA-Z0-9./_-]+)\" defer></script>");
    private static final long STARTUP_TIMEOUT_MS = 20_000;
    private final Runnable startupTimeout = this::showStartupFailure;
    private WebView studio;
    private FrameLayout studioFrame;
    private int studioInsetLeft;
    private int studioInsetRight;
    private ValueCallback<Uri[]> imagePicker;
    private File pendingExport;
    private boolean night;
    private boolean focused;
    private boolean usedRendererRetry;
    private boolean showingExternalScreen;
    private boolean playOpeningOnReturn;
    private TimelapseEncoder timelapse;

    @Override
    public void onCreate(Bundle state) {
        super.onCreate(state);
        night = getPreferences(MODE_PRIVATE).getBoolean("night", false);
        if (state != null) {
            String name = state.getString("temporaryExport");
            if (name != null) pendingExport = new File(getCacheDir(), name);
        }
        openStudio(false);
    }

    @Override
    protected void onStart() {
        super.onStart();
        requestFastDisplayMode();
        if (playOpeningOnReturn && studio != null) {
            studio.evaluateJavascript("window.blankCanvasLaunch && window.blankCanvasLaunch()", null);
        }
        playOpeningOnReturn = false;
    }

    private void requestFastDisplayMode() {
        Display display = Build.VERSION.SDK_INT >= 30 ? getDisplay() : getWindowManager().getDefaultDisplay();
        if (display == null) return;
        Display.Mode current = display.getMode();
        Display.Mode fastest = current;
        for (Display.Mode mode : display.getSupportedModes()) {
            if (mode.getPhysicalWidth() == current.getPhysicalWidth() &&
                    mode.getPhysicalHeight() == current.getPhysicalHeight() &&
                    mode.getRefreshRate() > fastest.getRefreshRate()) {
                fastest = mode;
            }
        }
        WindowManager.LayoutParams attributes = getWindow().getAttributes();
        if (attributes.preferredDisplayModeId != fastest.getModeId()) {
            attributes.preferredDisplayModeId = fastest.getModeId();
            getWindow().setAttributes(attributes);
        }
        if (Build.VERSION.SDK_INT >= 35 && studio != null
                && studio.getRequestedFrameRate() != fastest.getRefreshRate()) {
            studio.setRequestedFrameRate(fastest.getRefreshRate());
        }
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) requestFastDisplayMode();
    }

    @Override
    public void onConfigurationChanged(Configuration configuration) {
        super.onConfigurationChanged(configuration);
        applyChrome();
    }

    @Override
    protected void onStop() {
        playOpeningOnReturn = !showingExternalScreen;
        super.onStop();
    }

    private void openExternalScreen(Intent intent, int request) {
        startActivityForResult(intent, request);
        showingExternalScreen = true;
    }

    private void openStudio(boolean recoveryMode) {
        studio = new WebView(this);
        if (recoveryMode) studio.setLayerType(View.LAYER_TYPE_SOFTWARE, null);
        studio.setBackgroundColor(night ? Color.BLACK : Color.WHITE);
        studio.setOverScrollMode(View.OVER_SCROLL_NEVER);
        WebSettings settings = studio.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setBlockNetworkLoads(true);
        settings.setTextZoom(100);
        settings.setMediaPlaybackRequiresUserGesture(false);
        studio.setWebViewClient(new WebViewClient() {
            @Override
            public void onPageFinished(WebView view, String url) {
                if (view != studio || !START_PAGE.equals(url)) return;
                publishStudioInsets();
                view.evaluateJavascript("document.querySelector('#appPortal[data-screen]') !== null", ready -> {
                    if (view != studio) return;
                    view.removeCallbacks(startupTimeout);
                    if (!"true".equals(ready)) showStartupFailure();
                });
            }

            @Override
            public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
                if (view != studio) return true;
                cancelTimelapse();
                discardStudio();
                focused = false;
                if (!usedRendererRetry) {
                    usedRendererRetry = true;
                    studioRetry();
                } else {
                    showRecovery("The drawing workspace stopped responding. Your saved canvases are still on this device.");
                }
                return true;
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                String url = request.getUrl().toString();
                if (request.isForMainFrame() && request.hasGesture() &&
                        (ICON_CREDIT.equals(url) || ARTIST_CREDIT.equals(url) || KO_FI_SUPPORT.equals(url) ||
                                BLACK_GATE_WEBSITE.equals(url) || BLACK_GATE_FACEBOOK.equals(url))) {
                    try {
                        openExternalScreen(new Intent(Intent.ACTION_VIEW, request.getUrl()), EXTERNAL_SCREEN);
                    } catch (ActivityNotFoundException ignored) {
                        view.evaluateJavascript("showToast('No app is available to open this link.')", null);
                    }
                }
                return !START_PAGE.equals(request.getUrl().toString());
            }
        });
        studio.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback,
                    FileChooserParams params) {
                if (imagePicker != null) imagePicker.onReceiveValue(null);
                imagePicker = callback;
                String mime = "image/*";
                for (String type : params.getAcceptTypes()) {
                    if ("application/json".equals(type)) mime = "application/json";
                }
                Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT)
                        .addCategory(Intent.CATEGORY_OPENABLE).setType(mime);
                addInitialFolder(intent, folder("import"));
                try {
                    openExternalScreen(intent, OPEN_IMAGE);
                } catch (ActivityNotFoundException unavailable) {
                    imagePicker = null;
                    callback.onReceiveValue(null);
                }
                return true;
            }
        });
        studio.addJavascriptInterface(new StudioBridge(), "AndroidStudio");
        studioFrame = new FrameLayout(this);
        studioFrame.addView(studio, new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        if (Build.VERSION.SDK_INT >= 30) {
            studioFrame.setOnApplyWindowInsetsListener((view, insets) -> {
                if (drawsIntoLandscapeCutout()) {
                    Insets bars = insets.getInsets(WindowInsets.Type.systemBars());
                    Insets cutout = insets.getInsetsIgnoringVisibility(WindowInsets.Type.displayCutout());
                    Insets keyboard = insets.getInsets(WindowInsets.Type.ime());
                    view.setPadding(0, Math.max(bars.top, cutout.top), 0,
                            Math.max(keyboard.bottom, Math.max(bars.bottom, cutout.bottom)));
                    setStudioSideInsets(Math.max(bars.left, cutout.left), Math.max(bars.right, cutout.right));
                }
                return insets;
            });
        }
        setContentView(studioFrame);
        requestFastDisplayMode();
        applyChrome();
        studio.postDelayed(startupTimeout, STARTUP_TIMEOUT_MS);
        loadStudio();
    }

    private void discardStudio() {
        if (studio == null) return;
        WebView previous = studio;
        studio = null;
        studioFrame = null;
        studioInsetLeft = studioInsetRight = 0;
        previous.removeCallbacks(startupTimeout);
        imagePicker = null;
        if (previous.getParent() instanceof ViewGroup) ((ViewGroup) previous.getParent()).removeView(previous);
        previous.destroy();
    }

    private void studioRetry() {
        // Schedule the replacement after WebView has finished notifying the old renderer.
        showRecovery("BlankCanvas is reopening the drawing workspace.");
        getWindow().getDecorView().post(() -> {
            if (!isDestroyed() && !isFinishing() && studio == null) openStudio(true);
        });
    }

    private void showRecovery(String message) {
        LinearLayout panel = new LinearLayout(this);
        panel.setOrientation(LinearLayout.VERTICAL);
        panel.setGravity(Gravity.CENTER);
        int inset = (int) (24 * getResources().getDisplayMetrics().density);
        panel.setPadding(inset, inset, inset, inset);
        panel.setBackgroundColor(night ? Color.BLACK : Color.WHITE);
        TextView status = new TextView(this);
        status.setText(message);
        status.setTextSize(16);
        status.setGravity(Gravity.CENTER);
        status.setTextColor(night ? Color.WHITE : Color.BLACK);
        panel.addView(status);
        Button retry = new Button(this);
        retry.setText("Reopen studio");
        retry.setOnClickListener(v -> { if (studio == null) openStudio(true); });
        panel.addView(retry);
        setContentView(panel);
        applyChrome();
    }

    private void loadStudio() {
        try {
            String logo = "data:image/svg+xml;base64," + Base64.encodeToString(
                    readAsset("mark.svg").getBytes(StandardCharsets.UTF_8), Base64.NO_WRAP);
            String artistPortrait = "data:image/webp;base64," + Base64.encodeToString(
                    readAssetBytes("rain-avatar.webp"), Base64.NO_WRAP);
            String supportLogo = "data:image/svg+xml;base64," + Base64.encodeToString(
                    readAssetBytes("vendor/ko-fi.svg"), Base64.NO_WRAP);
            String page = readAsset("index.html")
                    .replace("href=\"mark.svg\"", "href=\"" + logo + "\"")
                    .replace("src=\"mark.svg\"", "src=\"" + logo + "\"")
                    .replace("src=\"rain-avatar.webp\"", "src=\"" + artistPortrait + "\"")
                    .replace("src=\"vendor/ko-fi.svg\"", "src=\"" + supportLogo + "\"")
                    .replace("<link rel=\"stylesheet\" href=\"vendor/uicons-buttons.css\">",
                            "<style>" + readAsset("vendor/uicons-buttons.css") + "</style>")
                    .replace("<link rel=\"stylesheet\" href=\"studio.css\">",
                            "<style>" + readAsset("studio.css") + "</style>")
                    .replace("<link rel=\"stylesheet\" href=\"portal.css\">",
                            "<style>" + readAsset("portal.css") + "</style>")
                    .replace("<link rel=\"stylesheet\" href=\"glass.css\">",
                            "<style>" + readAsset("glass.css") + "</style>");
            studio.loadDataWithBaseURL(START_PAGE, inlineStudioScripts(page), "text/html", "UTF-8", START_PAGE);
        } catch (IOException unavailable) {
            showStartupFailure();
        }
    }

    private void showStartupFailure() {
        if (studio == null || isFinishing() || isDestroyed()) return;
        discardStudio();
        showRecovery("BlankCanvas could not open the drawing workspace. Your saved canvases are still on this device.");
    }

    private String inlineStudioScripts(String page) throws IOException {
        // Blocked network loads make the web entry point the source of truth for script order.
        Matcher tags = DEFERRED_SCRIPT.matcher(page);
        StringBuffer html = new StringBuffer(page.length());
        StringBuilder scripts = new StringBuilder();
        while (tags.find()) {
            scripts.append("<script>").append(readAsset(tags.group(1))).append("</script>\n");
            tags.appendReplacement(html, "");
        }
        tags.appendTail(html);
        int end = html.lastIndexOf("</body>");
        if (end < 0 || scripts.length() == 0) throw new IOException("Missing studio entry point");
        return html.insert(end, scripts).toString();
    }

    private String readAsset(String name) throws IOException {
        return new String(readAssetBytes(name), StandardCharsets.UTF_8);
    }

    private byte[] readAssetBytes(String name) throws IOException {
        try (InputStream input = getAssets().open(name);
                ByteArrayOutputStream output = new ByteArrayOutputStream()) {
            byte[] buffer = new byte[8192];
            int read;
            while ((read = input.read(buffer)) != -1) output.write(buffer, 0, read);
            return output.toByteArray();
        }
    }

    @Override
    protected void onSaveInstanceState(Bundle out) {
        if (pendingExport != null) out.putString("temporaryExport", pendingExport.getName());
        super.onSaveInstanceState(out);
    }

    @Override
    protected void onActivityResult(int request, int result, Intent data) {
        super.onActivityResult(request, result, data);
        showingExternalScreen = false;
        if ((request == OPEN_EXPORT_FOLDER || request == OPEN_IMPORT_FOLDER)
                && result == RESULT_OK && data != null && data.getData() != null) {
            Uri uri = data.getData();
            String key = request == OPEN_EXPORT_FOLDER ? "export" : "import";
            int flags = data.getFlags() & (Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_WRITE_URI_PERMISSION);
            if ((flags & Intent.FLAG_GRANT_READ_URI_PERMISSION) == 0 ||
                    ("export".equals(key) && (flags & Intent.FLAG_GRANT_WRITE_URI_PERMISSION) == 0)) {
                reportExport(false);
            } else {
                try {
                    getContentResolver().takePersistableUriPermission(uri, flags);
                    Uri old = folder(key);
                    getPreferences(MODE_PRIVATE).edit().putString(key + "Folder", uri.toString()).apply();
                    if (old != null && !old.equals(uri)) releaseFolder(old);
                } catch (SecurityException ignored) {
                    reportExport(false);
                }
            }
            notifyFolder();
        }
        if (request == OPEN_IMAGE && imagePicker != null) {
            Uri image = result == RESULT_OK && data != null ? data.getData() : null;
            imagePicker.onReceiveValue(image == null ? null : new Uri[]{image});
            imagePicker = null;
        }
        if (request == SAVE_IMAGE && pendingExport != null) {
            File temporary = pendingExport;
            pendingExport = null;
            Uri destination = result == RESULT_OK && data != null ? data.getData() : null;
            if (destination == null) {
                temporary.delete();
                return;
            }
            new Thread(() -> writeExport(temporary, destination), "blankcanvas-export").start();
        }
    }

    private void writeExport(File temporary, Uri destination) {
        boolean saved = false;
        try (InputStream input = Files.newInputStream(temporary.toPath());
                OutputStream output = getContentResolver().openOutputStream(destination, "wt")) {
            if (output == null) throw new IOException("File provider did not return a stream");
            byte[] buffer = new byte[32768];
            int bytes;
            while ((bytes = input.read(buffer)) != -1) output.write(buffer, 0, bytes);
            output.flush();
            saved = true;
        } catch (IOException | RuntimeException error) {
            saved = false;
        } finally {
            temporary.delete();
        }
        reportExport(saved);
    }

    private void reportExport(boolean success) {
        runOnUiThread(() -> {
            if (!isDestroyed() && studio != null) studio.evaluateJavascript(
                    "window.blankCanvasExportStatus(" + success + ")", null);
        });
    }

    private Uri folder(String key) {
        String value = getPreferences(MODE_PRIVATE).getString(key + "Folder", null);
        return value == null ? null : Uri.parse(value);
    }

    private void releaseFolder(Uri uri) {
        if (uri.equals(folder("import")) || uri.equals(folder("export"))) return;
        try {
            getContentResolver().releasePersistableUriPermission(uri,
                    Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_WRITE_URI_PERMISSION);
        } catch (SecurityException ignored) { }
    }

    private void addInitialFolder(Intent intent, Uri folder) {
        if (folder == null) return;
        try {
            intent.putExtra(DocumentsContract.EXTRA_INITIAL_URI,
                    DocumentsContract.buildDocumentUriUsingTree(folder, DocumentsContract.getTreeDocumentId(folder)));
        } catch (IllegalArgumentException ignored) { }
    }

    private void notifyFolder() {
        if (studio != null) studio.evaluateJavascript("window.blankCanvasFolderChanged && window.blankCanvasFolderChanged()", null);
    }

    private void stageExport(File file, String filename, String mime) {
        Uri tree = folder("export");
        if (tree == null) { showSavePicker(file, filename, mime); return; }
        new Thread(() -> {
            Uri target = null;
            try {
                Uri parent = DocumentsContract.buildDocumentUriUsingTree(tree, DocumentsContract.getTreeDocumentId(tree));
                target = DocumentsContract.createDocument(getContentResolver(), parent, mime, filename);
            } catch (IOException | RuntimeException ignored) { }
            if (target != null) writeExport(file, target);
            else showSavePicker(file, filename, mime);
        }, "blankcanvas-folder").start();
    }

    private void showSavePicker(File ready, String filename, String mime) {
        runOnUiThread(() -> {
            if (pendingExport != null || isDestroyed()) {
                ready.delete();
                reportExport(false);
                return;
            }
            pendingExport = ready;
            Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT)
                    .addCategory(Intent.CATEGORY_OPENABLE).setType(mime)
                    .putExtra(Intent.EXTRA_TITLE, filename);
            try {
                openExternalScreen(intent, SAVE_IMAGE);
            } catch (ActivityNotFoundException unavailable) {
                pendingExport = null;
                ready.delete();
                reportExport(false);
            }
        });
    }

    private synchronized void cancelTimelapse() {
        if (timelapse != null) {
            timelapse.close(false);
            timelapse = null;
        }
    }

    @Override
    public void onBackPressed() {
        if (studio == null) { moveTaskToBack(true); return; }
        studio.evaluateJavascript("window.blankCanvasBack && window.blankCanvasBack()", value -> {
            if (!"true".equals(value)) moveTaskToBack(true);
        });
    }

    @Override
    protected void onDestroy() {
        cancelTimelapse();
        discardStudio();
        super.onDestroy();
    }

    private boolean drawsIntoLandscapeCutout() {
        return studioFrame != null && !focused
                && getResources().getConfiguration().orientation == Configuration.ORIENTATION_LANDSCAPE;
    }

    private void setStudioSideInsets(int left, int right) {
        float density = getResources().getDisplayMetrics().density;
        int leftDp = (int) Math.ceil(left / density);
        int rightDp = (int) Math.ceil(right / density);
        if (leftDp == studioInsetLeft && rightDp == studioInsetRight) return;
        studioInsetLeft = leftDp;
        studioInsetRight = rightDp;
        publishStudioInsets();
    }

    private void publishStudioInsets() {
        if (studio == null) return;
        studio.evaluateJavascript("document.documentElement.style.setProperty('--window-inset-left','"
                + studioInsetLeft + "px');document.documentElement.style.setProperty('--window-inset-right','"
                + studioInsetRight + "px')", null);
    }

    private void applyChrome() {
        getWindow().setStatusBarColor(night ? Color.BLACK : Color.WHITE);
        getWindow().setNavigationBarColor(night ? Color.BLACK : Color.WHITE);
        if (Build.VERSION.SDK_INT >= 30) {
            boolean landscape = drawsIntoLandscapeCutout();
            WindowManager.LayoutParams layout = getWindow().getAttributes();
            int cutoutMode = landscape ? WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES
                    : WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_DEFAULT;
            if (layout.layoutInDisplayCutoutMode != cutoutMode) {
                layout.layoutInDisplayCutoutMode = cutoutMode;
                getWindow().setAttributes(layout);
            }
            getWindow().setDecorFitsSystemWindows(!landscape);
            if (studioFrame != null) {
                studioFrame.setBackgroundColor(night ? Color.BLACK : Color.WHITE);
                if (!landscape) {
                    studioFrame.setPadding(0, 0, 0, 0);
                    setStudioSideInsets(0, 0);
                }
                studioFrame.requestApplyInsets();
            }
            WindowInsetsController controller = getWindow().getInsetsController();
            if (controller == null) return;
            int bars = WindowInsets.Type.systemBars();
            int lights = WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS
                    | WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
            controller.setSystemBarsAppearance(night ? 0 : lights, lights);
            controller.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            if (focused) controller.hide(bars);
            else controller.show(bars);
        } else {
            int flags = night ? 0 : View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR
                    | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
            if (focused) flags |= View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_FULLSCREEN
                    | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY;
            getWindow().getDecorView().setSystemUiVisibility(flags);
        }
    }

    private final class StudioBridge {
        @JavascriptInterface
        public String brushQrWorkerSource() {
            try {
                return readAsset("vendor/jsqr-1.4.0.min.js") + "\n" + readAsset("brush-qr-worker.js");
            } catch (IOException error) {
                return "";
            }
        }

        @JavascriptInterface
        public void setDark(boolean value) {
            runOnUiThread(() -> {
                if (night == value) return;
                night = value;
                getPreferences(MODE_PRIVATE).edit().putBoolean("night", night).apply();
                if (studio != null) studio.setBackgroundColor(night ? Color.BLACK : Color.WHITE);
                applyChrome();
            });
        }

        @JavascriptInterface
        public void setFocus(boolean value) {
            runOnUiThread(() -> { focused = value; applyChrome(); });
        }

        @JavascriptInterface
        public void saveFile(String filename, String mime, String encoded) {
            final String suffix;
            if ("image/png".equals(mime)) suffix = ".png";
            else if ("image/jpeg".equals(mime)) suffix = ".jpg";
            else if ("application/json".equals(mime)) suffix = ".json";
            else if ("image/vnd.adobe.photoshop".equals(mime)) suffix = ".psd";
            else if ("video/mp4".equals(mime)) suffix = ".mp4";
            else {
                reportExport(false);
                return;
            }
            if (encoded == null || encoded.length() > MAX_IMAGE_BASE64) {
                reportExport(false);
                return;
            }
            File temporary = null;
            try {
                temporary = File.createTempFile("canvas-", suffix, getCacheDir());
                try (FileOutputStream output = new FileOutputStream(temporary)) {
                    output.write(Base64.decode(encoded, Base64.DEFAULT));
                }
            } catch (IOException | IllegalArgumentException error) {
                if (temporary != null) temporary.delete();
                reportExport(false);
                return;
            }
            stageExport(temporary, filename, mime);
        }

        @JavascriptInterface
        public String folderPath(String key) {
            if (!"import".equals(key) && !"export".equals(key)) return "";
            Uri uri = folder(key);
            if (uri == null) return "";
            try { return DocumentsContract.getTreeDocumentId(uri).replaceFirst("^primary:", "Internal storage / "); }
            catch (IllegalArgumentException error) { return ""; }
        }

        @JavascriptInterface
        public void chooseFolder(String key) {
            if (!"import".equals(key) && !"export".equals(key)) return;
            runOnUiThread(() -> {
                Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT_TREE)
                        .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION);
                if ("export".equals(key)) intent.addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION);
                addInitialFolder(intent, folder(key));
                try {
                    openExternalScreen(intent, "export".equals(key) ? OPEN_EXPORT_FOLDER : OPEN_IMPORT_FOLDER);
                } catch (ActivityNotFoundException unavailable) { reportExport(false); }
            });
        }

        @JavascriptInterface
        public void clearFolder(String key) {
            if (!"import".equals(key) && !"export".equals(key)) return;
            Uri old = folder(key);
            getPreferences(MODE_PRIVATE).edit().remove(key + "Folder").apply();
            if (old != null) releaseFolder(old);
        }

        @JavascriptInterface
        public void shareImage(String filename, String encoded) {
            if (encoded == null || encoded.length() > MAX_IMAGE_BASE64) { reportExport(false); return; }
            File file = null;
            try {
                long expiry = System.currentTimeMillis() - 86400000L;
                File[] expired = getCacheDir().listFiles((dir, name) -> name.startsWith("share-"));
                if (expired != null) for (File prior : expired) if (prior.lastModified() < expiry) prior.delete();
                file = File.createTempFile("share-", ".png", getCacheDir());
                try (FileOutputStream stream = new FileOutputStream(file)) {
                    stream.write(Base64.decode(encoded, Base64.DEFAULT));
                }
            } catch (IOException | IllegalArgumentException error) {
                if (file != null) file.delete();
                reportExport(false);
                return;
            }
            Uri uri = new Uri.Builder().scheme("content").authority(getPackageName() + ".artwork")
                    .appendPath(file.getName()).appendQueryParameter("name", filename).build();
            runOnUiThread(() -> {
                Intent send = new Intent(Intent.ACTION_SEND).setType("image/png")
                        .putExtra(Intent.EXTRA_STREAM, uri).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                send.setClipData(ClipData.newUri(getContentResolver(), filename, uri));
                try { openExternalScreen(Intent.createChooser(send, "Share artwork"), EXTERNAL_SCREEN); }
                catch (ActivityNotFoundException unavailable) { reportExport(false); }
            });
        }

        @JavascriptInterface
        public boolean startTimelapse(int width, int height, int rate) {
            synchronized (StudioActivity.this) {
                if (timelapse != null || width < 2 || height < 2 || width > 600 || height > 600 ||
                        width % 2 != 0 || height % 2 != 0 || rate < 1 || rate > 24) return false;
                try {
                    File file = File.createTempFile("timelapse-", ".mp4", getCacheDir());
                    timelapse = new TimelapseEncoder(file, width, height, rate);
                    return true;
                } catch (IOException | RuntimeException problem) { return false; }
            }
        }

        @JavascriptInterface
        public boolean addTimelapseFrame(String png) {
            synchronized (StudioActivity.this) {
                if (timelapse == null) return false;
                try { timelapse.write(png); return true; }
                catch (IOException | RuntimeException problem) { cancelTimelapse(); return false; }
            }
        }

        @JavascriptInterface
        public void finishTimelapse(String filename) {
            synchronized (StudioActivity.this) {
                if (timelapse == null) { reportExport(false); return; }
                try { stageExport(timelapse.finish(), filename, "video/mp4"); }
                catch (IOException | RuntimeException problem) { reportExport(false); }
                finally { timelapse = null; }
            }
        }

        @JavascriptInterface
        public void cancelTimelapse() { StudioActivity.this.cancelTimelapse(); }
    }
}
