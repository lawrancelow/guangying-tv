package tv.guangying;
import android.app.Activity;import android.content.Intent;import android.net.Uri;import android.os.*;import android.view.*;import android.webkit.*;import android.widget.*;
public class MainActivity extends Activity{
 static final String HOME=BuildInfo.HOME;WebView w;FrameLayout root;View full;WebChromeClient.CustomViewCallback cb;
 @Override protected void onCreate(Bundle b){super.onCreate(b);getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
  root=new FrameLayout(this);w=new WebView(this);w.setBackgroundColor(0xFF0B1619);root.addView(w);setContentView(root);
  WebSettings s=w.getSettings();s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);s.setMediaPlaybackRequiresUserGesture(false);s.setSupportMultipleWindows(true);s.setAllowFileAccess(false);s.setUseWideViewPort(true);s.setLoadWithOverviewMode(true);
  CookieManager.getInstance().setAcceptThirdPartyCookies(w,true);
  w.setWebViewClient(new WebViewClient(){
   @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){if(!r.isForMainFrame()||r.getUrl().toString().startsWith(HOME))return false;open(r.getUrl());return true;}
   @Override public void onReceivedError(WebView v,WebResourceRequest r,WebResourceError e){if(r.isForMainFrame())offline();}});
  w.setWebChromeClient(new WebChromeClient(){
   @Override public boolean onCreateWindow(WebView v,boolean d,boolean u,Message m){WebView t=new WebView(MainActivity.this);t.setWebViewClient(new WebViewClient(){@Override public boolean shouldOverrideUrlLoading(WebView x,WebResourceRequest r){open(r.getUrl());x.destroy();return true;}});((WebView.WebViewTransport)m.obj).setWebView(t);m.sendToTarget();return true;}
   @Override public void onShowCustomView(View v,CustomViewCallback c){full=v;cb=c;root.addView(v);}
   @Override public void onHideCustomView(){if(full!=null){root.removeView(full);full=null;cb.onCustomViewHidden();}}});
  if(b==null||w.restoreState(b)==null)w.loadUrl(HOME);w.requestFocus();}
 void open(Uri u){if(!"https".equals(u.getScheme()))return;try{startActivity(new Intent(Intent.ACTION_VIEW,u));}catch(Exception e){Toast.makeText(this,"這台電視沒有可開啟的程式",Toast.LENGTH_LONG).show();}}
 void offline(){w.loadDataWithBaseURL(null,"<body style='background:#0b1619;color:#edf1ee;font:28px sans-serif;padding:15%'>連不上網路。請檢查電視的網路，再按遙控器確認鍵重試。<br><br><a href='"+HOME+"' autofocus style='color:#f4b942'>重試</a>","text/html","utf-8",null);}
 @Override public boolean dispatchKeyEvent(KeyEvent e){int k=e.getKeyCode();
  if(k==KeyEvent.KEYCODE_BACK){if(e.getAction()==KeyEvent.ACTION_UP){if(full!=null)w.getWebChromeClient().onHideCustomView();else w.evaluateJavascript("window.tvBack?tvBack():false",r->{if(!"true".equals(r))finish();});}return true;}
  if(e.getAction()==KeyEvent.ACTION_DOWN&&(k==KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE||k==KeyEvent.KEYCODE_MEDIA_PLAY||k==KeyEvent.KEYCODE_MEDIA_PAUSE)){w.evaluateJavascript("document.dispatchEvent(new KeyboardEvent('keydown',{key:'MediaPlayPause',bubbles:true}))",null);return true;}
  return super.dispatchKeyEvent(e);}
 @Override protected void onPause(){super.onPause();w.evaluateJavascript("window.dispatchEvent(new Event('pagehide'))",null);w.onPause();}
 @Override protected void onResume(){super.onResume();w.onResume();}
 @Override protected void onSaveInstanceState(Bundle b){super.onSaveInstanceState(b);w.saveState(b);}
}
