package tv.guangying;
import android.app.Activity;import android.content.Intent;import android.net.Uri;import android.os.*;import android.view.*;import android.webkit.*;import android.widget.*;
public class MainActivity extends Activity{
 static final String HOME=BuildInfo.HOME;WebView w;FrameLayout root;View full;WebChromeClient.CustomViewCallback cb;View dot;boolean cur,eat;float cx,cy;
 public class TV{@JavascriptInterface public void cursor(){runOnUiThread(()->cursorOn());}
  @JavascriptInterface public void openSite(String u){Uri x=Uri.parse(u);if(ok(x))runOnUiThread(()->siteOpen(u));}
  @JavascriptInterface public void openHongguo(){runOnUiThread(()->{Intent i=getPackageManager().getLeanbackLaunchIntentForPackage("com.phoenix.read");if(i==null)i=getPackageManager().getLaunchIntentForPackage("com.phoenix.read");if(i!=null)startActivity(i);else siteOpen("https://hongguoduanju.com/download");});}}
 WebView site;
 static boolean ok(Uri u){String h=u.getHost();return "https".equals(u.getScheme())&&h!=null&&(h.equals("hongguoduanju.com")||h.endsWith(".hongguoduanju.com"));}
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
  w.addJavascriptInterface(new TV(),"TVApp");
  if(b==null||w.restoreState(b)==null)w.loadUrl(HOME);w.requestFocus();}
 void siteOpen(String u){siteClose();site=new WebView(this);site.setBackgroundColor(0xFF111111);WebSettings s=site.getSettings();s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);s.setMediaPlaybackRequiresUserGesture(false);s.setAllowFileAccess(false);s.setUseWideViewPort(true);s.setLoadWithOverviewMode(true);
  s.setUserAgentString(s.getUserAgentString().replaceFirst("\\([^)]*\\)","(X11; Linux x86_64)").replace("Version/4.0 ","").replace(" Mobile ",""+" "));
  site.setWebViewClient(new WebViewClient(){@Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){return r.isForMainFrame()&&!ok(r.getUrl());}});site.setWebChromeClient(new WebChromeClient(){@Override public void onShowCustomView(View v,CustomViewCallback c){full=v;cb=c;root.addView(v);if(dot!=null)dot.bringToFront();}@Override public void onHideCustomView(){if(full!=null){root.removeView(full);full=null;cb.onCustomViewHidden();}}});
  root.addView(site);site.loadUrl(u);cursorOn();cx=root.getWidth()*.5f;cy=root.getHeight()*.5f;place();Toast.makeText(this,"方向鍵移動游標，確認鍵點擊，移到上下邊緣可捲動，返回鍵退出",Toast.LENGTH_LONG).show();}
 void siteClose(){if(site!=null){root.removeView(site);site.destroy();site=null;cursorOff();w.requestFocus();w.evaluateJavascript("window.siteClosed&&siteClosed()",null);}}
 void wheel(float d){long t=SystemClock.uptimeMillis();MotionEvent.PointerProperties p=new MotionEvent.PointerProperties();p.id=0;p.toolType=MotionEvent.TOOL_TYPE_MOUSE;MotionEvent.PointerCoords c=new MotionEvent.PointerCoords();c.x=cx;c.y=root.getHeight()*.5f;c.setAxisValue(MotionEvent.AXIS_VSCROLL,d);MotionEvent m=MotionEvent.obtain(t,t,MotionEvent.ACTION_SCROLL,1,new MotionEvent.PointerProperties[]{p},new MotionEvent.PointerCoords[]{c},0,0,1,1,0,0,InputDevice.SOURCE_MOUSE,0);site.dispatchGenericMotionEvent(m);m.recycle();}
 void cursorOn(){if(dot==null){dot=new View(this);android.graphics.drawable.GradientDrawable g=new android.graphics.drawable.GradientDrawable();g.setShape(android.graphics.drawable.GradientDrawable.OVAL);g.setColor(0xCCF4B942);g.setStroke(4,0xFF1B1403);dot.setBackground(g);int d=root.getWidth()/48;root.addView(dot,new FrameLayout.LayoutParams(d,d));cx=root.getWidth()*.93f;cy=root.getHeight()*.88f;}cur=true;dot.setVisibility(View.VISIBLE);dot.bringToFront();place();}
 void cursorOff(){cur=false;if(dot!=null)dot.setVisibility(View.GONE);}
 void place(){int r=root.getWidth()/96;cx=Math.max(r,Math.min(root.getWidth()-r,cx));cy=Math.max(r,Math.min(root.getHeight()-r,cy));dot.setTranslationX(cx-r);dot.setTranslationY(cy-r);}
 void tap(){long t=SystemClock.uptimeMillis();dot.setVisibility(View.GONE);for(int a=0;a<2;a++){MotionEvent m=MotionEvent.obtain(t,t+a*60,a==0?MotionEvent.ACTION_DOWN:MotionEvent.ACTION_UP,cx,cy,0);m.setSource(InputDevice.SOURCE_TOUCHSCREEN);root.dispatchTouchEvent(m);m.recycle();}dot.setVisibility(View.VISIBLE);}
 void open(Uri u){if(!"https".equals(u.getScheme()))return;try{startActivity(new Intent(Intent.ACTION_VIEW,u));}catch(Exception e){Toast.makeText(this,"這台電視沒有可開啟的程式",Toast.LENGTH_LONG).show();}}
 void offline(){w.loadDataWithBaseURL(null,"<body style='background:#0b1619;color:#edf1ee;font:28px sans-serif;padding:15%'>連不上網路。請檢查電視的網路，再按遙控器確認鍵重試。<br><br><a href='"+HOME+"' autofocus style='color:#f4b942'>重試</a>","text/html","utf-8",null);}
 @Override public boolean dispatchKeyEvent(KeyEvent e){int k=e.getKeyCode();
  if(cur){if(e.getAction()!=KeyEvent.ACTION_DOWN)return true;float st=root.getWidth()*(e.getRepeatCount()>4?.03f:.012f);
   if(k==KeyEvent.KEYCODE_BACK){eat=true;if(site==null)cursorOff();else if(full!=null)site.getWebChromeClient().onHideCustomView();else if(site.canGoBack())site.goBack();else siteClose();}else if(k==KeyEvent.KEYCODE_DPAD_CENTER||k==KeyEvent.KEYCODE_ENTER){if(e.getRepeatCount()==0)tap();}
   else if(k==KeyEvent.KEYCODE_DPAD_LEFT)cx-=st;else if(k==KeyEvent.KEYCODE_DPAD_RIGHT)cx+=st;else if(k==KeyEvent.KEYCODE_DPAD_UP)cy-=st;else if(k==KeyEvent.KEYCODE_DPAD_DOWN)cy+=st;else return super.dispatchKeyEvent(e);
   if(cur){if(site!=null&&full==null){if(k==KeyEvent.KEYCODE_DPAD_DOWN&&cy>=root.getHeight()*.97f)wheel(-1);if(k==KeyEvent.KEYCODE_DPAD_UP&&cy<=root.getHeight()*.03f)wheel(1);}place();}return true;}
  if(eat&&k==KeyEvent.KEYCODE_BACK){if(e.getAction()==KeyEvent.ACTION_UP)eat=false;return true;}
  if(k==KeyEvent.KEYCODE_BACK){if(e.getAction()==KeyEvent.ACTION_UP){if(full!=null)w.getWebChromeClient().onHideCustomView();else w.evaluateJavascript("window.tvBack?tvBack():false",r->{if(!"true".equals(r))finish();});}return true;}
  if(e.getAction()==KeyEvent.ACTION_DOWN&&(k==KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE||k==KeyEvent.KEYCODE_MEDIA_PLAY||k==KeyEvent.KEYCODE_MEDIA_PAUSE)){w.evaluateJavascript("document.dispatchEvent(new KeyboardEvent('keydown',{key:'MediaPlayPause',bubbles:true}))",null);return true;}
  return super.dispatchKeyEvent(e);}
 @Override protected void onPause(){super.onPause();if(site!=null)site.onPause();w.evaluateJavascript("window.dispatchEvent(new Event('pagehide'))",null);w.onPause();}
 @Override protected void onResume(){super.onResume();if(site!=null)site.onResume();w.onResume();}
 @Override protected void onSaveInstanceState(Bundle b){super.onSaveInstanceState(b);w.saveState(b);}
}
