package com.nafas.app;
import android.Manifest; import android.app.*; import android.content.*; import android.content.pm.PackageManager; import android.net.Uri; import android.os.*; import android.provider.Settings; import android.webkit.*; import java.io.*; import java.nio.charset.StandardCharsets; import java.util.TimeZone; import org.json.*;
public class MainActivity extends Activity {
  WebView w; String go = "home"; boolean ready;
  @Override protected void onCreate(Bundle b) { super.onCreate(b); w = new WebView(this); WebSettings s = w.getSettings(); s.setJavaScriptEnabled(true); s.setTextZoom(100); s.setAllowContentAccess(false); s.setSupportZoom(false); w.setBackgroundColor(getColor(R.color.sky)); w.setOverScrollMode(WebView.OVER_SCROLL_NEVER);
    w.addJavascriptInterface(new Bridge(), "App"); w.setWebViewClient(new WebViewClient() { @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return true; } @Override public void onPageFinished(WebView v, String u) { ready = true; js("go('" + go + "')"); } }); setContentView(w); take(getIntent()); w.loadUrl("file:///android_asset/index.html"); Sys.channels(this); }
  void take(Intent i) { String g = i == null ? null : i.getStringExtra("go"); go = "urge".equals(g) ? "urge" : "home"; }
  void js(String x) { if (ready) w.evaluateJavascript(x, null); }
  @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); take(i); js("go('" + go + "')"); }
  @Override protected void onResume() { super.onResume(); w.onResume(); synchronized (Sys.LOCK) { Sys.refresh(this, Sys.load(this)); } js("sync()"); }
  @Override protected void onPause() { w.onPause(); super.onPause(); }
  @Override public void onBackPressed() { w.evaluateJavascript("back()", r -> { if (!"true".equals(r)) moveTaskToBack(true); }); }
  @Override public void onRequestPermissionsResult(int q, String[] p, int[] g) { synchronized (Sys.LOCK) { Sys.refresh(this, Sys.load(this)); } js("sync()"); }
  void start(Intent... all) { for (Intent i : all) try { startActivity(i); return; } catch (ActivityNotFoundException | SecurityException ignored) {} }
  Intent details() { return new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + getPackageName())); }
  @Override protected void onActivityResult(int q, int r, Intent d) { if (r != RESULT_OK || d == null || d.getData() == null) return; boolean ok = false;
    try { if (q == 1) try (OutputStream o = getContentResolver().openOutputStream(d.getData(), "wt")) { o.write(Sys.load(this).toString().getBytes(StandardCharsets.UTF_8)); ok = true; }
      else if (q == 2) try (InputStream i = getContentResolver().openInputStream(d.getData())) { ByteArrayOutputStream o = new ByteArrayOutputStream(); byte[] b = new byte[8192]; int n; while ((n = i.read(b)) > 0 && o.size() < 8000000) o.write(b, 0, n); JSONObject s = Core.restore(o.toString("UTF-8"), System.currentTimeMillis()); synchronized (Sys.LOCK) { Sys.save(this, s); Sys.refresh(this, s); } ok = true; } } catch (Exception ignored) {}
    js("filed(" + q + "," + ok + ")"); }
  final class Bridge {
    @JavascriptInterface public String state() { try { return Core.view(Sys.load(MainActivity.this), System.currentTimeMillis(), TimeZone.getDefault()).toString(); } catch (JSONException e) { return "{}"; } }
    @JavascriptInterface public boolean act(String a, String p) { try { return Sys.act(MainActivity.this, a, new JSONObject(p)); } catch (JSONException e) { return false; } }
    @JavascriptInterface public String perms() { boolean n = getSystemService(NotificationManager.class).areNotificationsEnabled(), e = Build.VERSION.SDK_INT < 31 || getSystemService(AlarmManager.class).canScheduleExactAlarms(), b = getSystemService(PowerManager.class).isIgnoringBatteryOptimizations(getPackageName()); return "{\"note\":" + n + ",\"exact\":" + e + ",\"batt\":" + b + ",\"xiaomi\":" + Build.MANUFACTURER.toLowerCase().matches("xiaomi|redmi|poco") + "}"; }
    @JavascriptInterface public void ask(String k) { runOnUiThread(() -> { switch (k) {
      case "note": if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED && (!getPreferences(0).getBoolean("asked", false) || shouldShowRequestPermissionRationale(Manifest.permission.POST_NOTIFICATIONS))) { getPreferences(0).edit().putBoolean("asked", true).apply(); requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, 5); } else start(new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, getPackageName()), details()); break;
      case "exact": if (Build.VERSION.SDK_INT >= 31) start(new Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM, Uri.parse("package:" + getPackageName())), details()); break;
      case "batt": start(new Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, Uri.parse("package:" + getPackageName())), new Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS), details()); break;
      case "auto": start(new Intent().setComponent(new ComponentName("com.miui.securitycenter", "com.miui.permcenter.autostart.AutoStartManagementActivity")), details()); break;
      case "test": Sys.post(MainActivity.this, 4, Sys.note(MainActivity.this, Sys.DUE, "التنبيهات شغّالة", "هيك رح يوصلك الموعد.").setAutoCancel(true).build()); break; } }); }
    @JavascriptInterface public void file(boolean out) { runOnUiThread(() -> { Intent i = new Intent(out ? Intent.ACTION_CREATE_DOCUMENT : Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType(out ? "application/json" : "*/*"); if (out) i.putExtra(Intent.EXTRA_TITLE, "nafas-backup.json"); try { startActivityForResult(i, out ? 1 : 2); } catch (ActivityNotFoundException e) { js("filed(" + (out ? 1 : 2) + ",false)"); } }); }
    @JavascriptInterface public void buzz(int ms) { getSystemService(Vibrator.class).vibrate(VibrationEffect.createOneShot(Math.max(1, Math.min(ms, 200)), VibrationEffect.DEFAULT_AMPLITUDE)); }
  }
}
