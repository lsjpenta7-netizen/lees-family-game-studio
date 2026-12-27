package studio.leefamily.ilseom;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

/** 웹에 올린 일섬 폰 대전을 전체 화면으로 보여 준다. 게임은 항상 웹에서 새로 받는다. */
public class MainActivity extends Activity {
    static final String GAME = "https://lsjpenta7-netizen.github.io/lees-family-game-studio/ilseom/online/";
    private WebView web;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        web = new WebView(this);
        web.setBackgroundColor(0xff170b10);
        setContentView(web);

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setTextZoom(100);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);

        web.addJavascriptInterface(new Bridge(), "IlseomApp");
        web.setWebViewClient(new Client());
        web.loadUrl(address(getIntent()));
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        if (intent.getData() != null) web.loadUrl(address(intent));
    }

    /** ilseom://join?r=123456 으로 열리면 그 방으로 간다. */
    private static String address(Intent intent) {
        Uri u = intent.getData();
        if (u == null || !u.isHierarchical()) return GAME;
        String room = u.getQueryParameter("r");
        return room != null && room.matches("[0-9]{6}") ? GAME + "?r=" + room : GAME;
    }

    @Override
    public void onBackPressed() {
        web.evaluateJavascript("window.ilseomBack?ilseomBack():'exit'", new ValueCallback<String>() {
            @Override
            public void onReceiveValue(String v) {
                if (v == null || v.contains("exit") || v.equals("null")) finish();
            }
        });
    }

    @Override
    protected void onDestroy() {
        web.destroy();
        super.onDestroy();
    }

    /** 게임 페이지가 부르는 기능. */
    private class Bridge {
        @JavascriptInterface
        public int version() {
            return 1;
        }

        @JavascriptInterface
        public void share(final String text) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    Intent i = new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, text);
                    startActivity(Intent.createChooser(i, "링크 보내기"));
                }
            });
        }
    }

    private class Client extends WebViewClient {
        @Override
        public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest req) {
            Uri u = req.getUrl();
            if (u.toString().startsWith(GAME)) return false;
            if ("https".equals(u.getScheme())) {
                try {
                    startActivity(new Intent(Intent.ACTION_VIEW, u));
                } catch (ActivityNotFoundException e) {
                    // 열 앱이 없으면 그대로 둔다
                }
            }
            return true;
        }

        @Override
        public void onReceivedError(WebView view, WebResourceRequest req, WebResourceError err) {
            if (!req.isForMainFrame()) return;
            String html = "<meta name=viewport content='width=device-width'><body style='margin:0;height:100vh;display:grid;place-content:center;gap:20px;"
                    + "text-align:center;background:#170b10;color:#fff4ee;font:700 18px sans-serif'><p>인터넷에 연결되지 않았어요.</p>"
                    + "<a href='" + GAME + "' style='background:#fff4ee;color:#170b10;padding:16px;border-radius:4px;text-decoration:none'>다시 해 보기</a>";
            view.loadDataWithBaseURL(GAME, html, "text/html", "utf-8", GAME);
        }
    }
}
