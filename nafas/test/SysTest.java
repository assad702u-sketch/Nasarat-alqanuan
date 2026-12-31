package com.nafas.app;
import static org.junit.Assert.*; import static org.robolectric.Shadows.shadowOf; import android.app.*; import android.content.*; import android.os.*; import java.util.*; import org.json.*; import org.junit.*; import org.junit.runner.RunWith; import org.robolectric.*; import org.robolectric.annotation.Config; import org.robolectric.shadows.*;
@RunWith(RobolectricTestRunner.class) @Config(sdk = {26, 31, 34})
public class SysTest { Context c; NotificationManager n; AlarmManager a;
  @Before public void up() { c = RuntimeEnvironment.getApplication(); n = c.getSystemService(NotificationManager.class); a = c.getSystemService(AlarmManager.class); ShadowAlarmManager.setCanScheduleExactAlarms(true); }
  Long alarm(String act) { for (ShadowAlarmManager.ScheduledAlarm x : shadowOf(a).getScheduledAlarms()) if (act.equals(shadowOf(x.operation).getSavedIntent().getAction())) return x.triggerAtTime; return null; }
  void next(long t) throws Exception { JSONObject s = Sys.load(c); s.put("nextAt", t); Sys.save(c, s); Sys.refresh(c, s); }
  void send(String act) { new Rx().onReceive(c, new Intent(act)); } Notification get(int id) { return shadowOf(n).getNotification(id); }
  @Test public void flow() throws Exception { long now = System.currentTimeMillis(); assertNull(alarm("ALARM")); assertTrue(Sys.act(c, "setup", new JSONObject()));
    assertEquals(now + 2 * Core.HOUR, alarm("ALARM"), 5000); assertNotNull(get(2)); assertNull(get(1)); assertTrue(get(2).extras.getBoolean("android.chronometerCountDown"));
    long due = System.currentTimeMillis() - 1000; next(due); send("ALARM"); assertNotNull("due note", get(1)); assertNull("timer gone", get(2)); assertEquals(3, get(1).actions.length); assertEquals(due + 20 * Core.MIN, (long) alarm("ALARM"));
    send("android.intent.action.BOOT_COMPLETED"); assertNotNull("reboot keeps", alarm("ALARM"));
    send("skip"); assertNull("note cleared", get(1)); assertNotNull(get(2)); send("skip"); assertEquals("double tap", 1, Core.view(Sys.load(c), System.currentTimeMillis(), TimeZone.getDefault()).getInt("skips"));
    next(System.currentTimeMillis() - 21 * Core.MIN); send("ALARM"); send("ALARM"); assertNull("silent after two", alarm("ALARM")); assertNotNull(get(1));
    send("smoke"); assertNotNull(alarm("ALARM")); send("sleep"); assertNull(alarm("ALARM")); assertNull(get(2)); assertNull(get(1)); }
  @Test public void widget() throws Exception { Sys.act(c, "setup", new JSONObject()); android.view.View v = Sys.widget(c, Sys.load(c), System.currentTimeMillis()).apply(c, new android.widget.FrameLayout(c)); assertEquals(0, v.findViewById(R.id.chr).getVisibility()); Sys.act(c, "sleep", null); v = Sys.widget(c, Sys.load(c), System.currentTimeMillis()).apply(c, new android.widget.FrameLayout(c)); assertEquals("نوم الهنا", ((android.widget.TextView) v.findViewById(R.id.big)).getText().toString()); }
  @Test public void screen() { MainActivity m = Robolectric.buildActivity(MainActivity.class).setup().get(); assertNotNull(m.w); MainActivity.Bridge b = m.new Bridge(); assertTrue(b.state().contains("stages")); assertTrue(b.perms().contains("note")); for (String k : new String[]{"note", "exact", "batt", "auto", "test"}) b.ask(k); shadowOf(Looper.getMainLooper()).idle(); m.onBackPressed(); }
  @Test public void noExact() { ShadowAlarmManager.setCanScheduleExactAlarms(false); assertTrue(Sys.act(c, "setup", new JSONObject())); assertNotNull(alarm("ALARM")); }
}
