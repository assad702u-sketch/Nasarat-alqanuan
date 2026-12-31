package com.nafas.app;
import android.app.*; import android.appwidget.*; import android.content.*; import android.os.*; import android.view.View; import android.widget.RemoteViews; import java.util.TimeZone; import org.json.*;
/** الحفظ، المنبهات، الإشعارات والويدجت. */
final class Sys {
  static final String DUE = "due", TIMER = "timer"; static final Object LOCK = new Object();
  static JSONObject load(Context c) { String t = c.getSharedPreferences("nafas", 0).getString("s", null); try { return t == null ? Core.fresh() : new JSONObject(t); } catch (JSONException e) { try { return Core.fresh(); } catch (JSONException x) { throw new RuntimeException(x); } } }
  static void save(Context c, JSONObject s) { c.getSharedPreferences("nafas", 0).edit().putString("s", s.toString()).commit(); }
  static boolean act(Context c, String a, JSONObject p) { synchronized (LOCK) { JSONObject s = load(c); boolean ok = false; try { ok = Core.act(s, a, p, System.currentTimeMillis()); } catch (JSONException e) { return false; } if (ok) save(c, s); refresh(c, s); return ok; } }
  static PendingIntent rx(Context c, String a) { return PendingIntent.getBroadcast(c, a.hashCode(), new Intent(c, Rx.class).setAction(a), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE); }
  static PendingIntent open(Context c, String go) { return PendingIntent.getActivity(c, go.hashCode(), new Intent(c, MainActivity.class).setAction("open." + go).putExtra("go", go).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE); }
  static void exact(Context c, long t, String a) { AlarmManager m = c.getSystemService(AlarmManager.class); PendingIntent p = rx(c, a); m.cancel(p); if (t <= 0) return;
    if (Build.VERSION.SDK_INT >= 31 && !m.canScheduleExactAlarms()) m.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, t, p); else m.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, t, p); }
  static void channels(Context c) { NotificationManager n = c.getSystemService(NotificationManager.class); NotificationChannel d = new NotificationChannel(DUE, "المواعيد", NotificationManager.IMPORTANCE_HIGH); d.enableVibration(true); n.createNotificationChannel(d); NotificationChannel t = new NotificationChannel(TIMER, "العدّاد الثابت", NotificationManager.IMPORTANCE_LOW); t.setShowBadge(false); n.createNotificationChannel(t); }
  static Notification.Builder note(Context c, String ch, String t, String b) { return new Notification.Builder(c, ch).setSmallIcon(R.drawable.note).setColor(c.getColor(R.color.leaf)).setContentTitle(t).setContentText(b).setContentIntent(open(c, "home")).setVisibility(Notification.VISIBILITY_PRIVATE); }
  static Notification.Action btn(String t, PendingIntent p) { return new Notification.Action.Builder(null, t, p).build(); }
  static void post(Context c, int id, Notification n) { try { c.getSystemService(NotificationManager.class).notify(id, n); } catch (SecurityException ignored) {} }
  /** بيرتّب المنبه والعدّاد الثابت والويدجت حسب الحالة. */
  static void refresh(Context c, JSONObject s) {
    channels(c); long now = System.currentTimeMillis(), al = Core.alarmAt(s, now), next = s.optLong("nextAt"); NotificationManager n = c.getSystemService(NotificationManager.class);
    exact(c, al, "ALARM"); exact(c, Core.weakAt(s, now, TimeZone.getDefault()), "WEAK"); if (now < next || al == 0 && s.optInt("ignored") < 2) n.cancel(1);
    if (al > 0 && now < next) post(c, 2, note(c, TIMER, "للموعد الجاي", "إذا نفسك هلأ، خمس دقايق وبتخف").setOngoing(true).setOnlyAlertOnce(true).setWhen(next).setShowWhen(true).setUsesChronometer(true).setChronometerCountDown(true).addAction(btn("نفسي هلأ", open(c, "urge"))).addAction(btn("بدي أنام", rx(c, "sleep"))).build()); else n.cancel(2);
    AppWidgetManager w = AppWidgetManager.getInstance(c); int[] ids = w.getAppWidgetIds(new ComponentName(c, Widget.class)); if (ids.length > 0) w.updateAppWidget(ids, widget(c, s, now)); }
  static void due(Context c) { synchronized (LOCK) { JSONObject s = load(c); long now = System.currentTimeMillis(), al = Core.alarmAt(s, now); if (al == 0 || now < al - 2000) { refresh(c, s); return; }
    boolean first = s.optInt("ignored") == 0; try { s.put("ignored", s.optInt("ignored") + 1); } catch (JSONException e) { return; } save(c, s); refresh(c, s);
    post(c, 1, note(c, DUE, first ? "صار الموعد" : "لسا الموعد بستناك", "إذا ما نفسك فيها، تخطّاها.").setAutoCancel(true).addAction(btn("تخطّيتها", rx(c, "skip"))).addAction(btn("دخنت", rx(c, "smoke"))).addAction(btn("أجّل ربع ساعة", rx(c, "snooze"))).build()); } }
  static void weak(Context c) { JSONObject s = load(c); if (s.optBoolean("awake") || Core.quit(s)) post(c, 3, note(c, DUE, "هاد الوقت اللي بتضعف فيه عادةً", "جهّز كاسة مي، وإذا إجتك الرغبة اكبس الزر.").setAutoCancel(true).addAction(btn("نفسي هلأ", open(c, "urge"))).build()); refresh(c, s); }
  static RemoteViews widget(Context c, JSONObject s, long now) { RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget); v.setOnClickPendingIntent(R.id.root, open(c, "home")); v.setOnClickPendingIntent(R.id.urge, open(c, "urge")); long next = s.optLong("nextAt"); boolean run = s.optBoolean("setup") && !Core.quit(s) && s.optBoolean("awake") && now < next; String lab = "نَفَس", big = "افتح التطبيق وابدأ";
    if (run) { lab = "باقي للموعد الجاي"; v.setChronometerCountDown(R.id.chr, true); v.setChronometer(R.id.chr, SystemClock.elapsedRealtime() + next - now, null, true); }
    else { v.setChronometer(R.id.chr, SystemClock.elapsedRealtime(), null, false); if (Core.quit(s)) { lab = "بدون تدخين"; big = "يوم " + ((now - Math.max(s.optLong("quitAt"), Core.lastOf(s, "X"))) / Core.DAY + 1); } else if (s.optBoolean("setup")) big = s.optBoolean("awake") ? "صار الموعد" : "نوم الهنا"; }
    v.setTextViewText(R.id.lab, lab); v.setTextViewText(R.id.big, big); v.setViewVisibility(R.id.chr, run ? View.VISIBLE : View.GONE); v.setViewVisibility(R.id.big, run ? View.GONE : View.VISIBLE); return v; }
}
