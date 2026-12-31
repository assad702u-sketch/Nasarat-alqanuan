package com.nafas.app;
import java.util.*;
import org.json.*;
/** كل قواعد الخطة. بدون أي اعتماد على أندرويد عشان تنفحص لحالها. الأوقات بالملّي ثانية. */
public final class Core {
  static final long MIN = 60000L, HOUR = 60 * MIN, DAY = 24 * HOUR;
  // كل مرحلة: المدة بين السجاير (دقايق)، كم يوم، أول سيجارة بعد الصحيان (دقايق)، الحد التقريبي باليوم
  static final int[][] STAGES = {{120, 14, 30, 8}, {180, 7, 45, 5}, {240, 7, 60, 4}, {360, 7, 90, 3}};
  static final List<String> REASONS = Arrays.asList("coffee", "food", "angry", "bored", "friends", "other");

  static JSONObject fresh() throws JSONException {
    return new JSONObject().put("v", 1).put("setup", false).put("price", 2.6).put("per", 20).put("base", 20).put("stage", 0)
      .put("awake", false).put("nextAt", 0).put("quitAt", 0).put("dayAt", 0).put("ignored", 0).put("why", "").put("goal", "").put("goalPrice", 0)
      .put("start", 0).put("stageAt", 0).put("stageDays", STAGES[0][1]).put("ev", new JSONArray());
  }
  static boolean quit(JSONObject s) { return s.optLong("quitAt") > 0; }
  static int[] st(JSONObject s) { return STAGES[Math.max(0, Math.min(STAGES.length - 1, s.optInt("stage")))]; }
  static JSONArray ev(JSONObject s) { return s.optJSONArray("ev"); }
  private static void log(JSONObject s, long t, String k, String r) throws JSONException {
    JSONObject e = new JSONObject().put("t", t).put("k", k); if (r != null && !r.isEmpty()) e.put("r", r); ev(s).put(e);
  }
  private static void mark(JSONObject s) throws JSONException { // للتراجع عن آخر كبسة
    s.put("undo", new JSONObject().put("n", ev(s).length()).put("nextAt", s.optLong("nextAt")).put("awake", s.optBoolean("awake")).put("dayAt", s.optLong("dayAt")).put("ignored", s.optInt("ignored")));
  }
  static long lastOf(JSONObject s, String kinds) { JSONArray a = ev(s); for (int i = a.length() - 1; i >= 0; i--) { JSONObject e = a.optJSONObject(i); if (kinds.contains(e.optString("k"))) return e.optLong("t"); } return 0; }

  /** بينفّذ فعل. بيرجّع false إذا ما إله معنى هلأ (مثلاً كبسة مكررة من إشعار قديم). */
  static boolean act(JSONObject s, String a, JSONObject p, long now) throws JSONException {
    if (p == null) p = new JSONObject();
    boolean on = s.optBoolean("setup");
    switch (a) {
      case "setup":
        if (on) return false;
        settings(s, p); s.put("setup", true).put("start", now).put("stageAt", now).put("stage", 0).put("stageDays", STAGES[0][1]).put("awake", true).put("dayAt", now).put("nextAt", now + st(s)[0] * MIN);
        log(s, now, "W", null); s.remove("undo"); return true;
      case "settings": settings(s, p); return true;
      case "wake": {
        if (!on || s.optBoolean("awake")) return false;
        mark(s); long slept = lastOf(s, "N"); boolean nap = slept > 0 && now - slept < 3 * HOUR; // صحية قصيرة مش يوم جديد
        long first = now + st(s)[2] * MIN;
        s.put("awake", true).put("ignored", 0).put("nextAt", nap ? Math.max(first, s.optLong("nextAt")) : first); if (!nap) s.put("dayAt", now);
        log(s, now, "W", null); return true; }
      case "slept": // نسي يكبس «بدي أنام»: يوم جديد من هلأ
        if (!on || quit(s)) return false;
        mark(s); s.put("awake", true).put("ignored", 0).put("dayAt", now).put("nextAt", now + st(s)[2] * MIN); log(s, now, "W", null); return true;
      case "sleep":
        if (!on || !s.optBoolean("awake")) return false;
        mark(s); s.put("awake", false).put("ignored", 0); log(s, now, "N", null); return true;
      case "smoke": {
        if (!on) return false;
        mark(s); if (!s.optBoolean("awake")) { long sl = lastOf(s, "N"); if (now - sl >= 3 * HOUR) s.put("dayAt", now); s.put("awake", true); }
        boolean ok = !quit(s) && now >= s.optLong("nextAt") && now - s.optJSONObject("undo").optLong("nextAt") >= 0 && s.optJSONObject("undo").optBoolean("awake");
        String r = p.optString("r"); log(s, now, ok ? "S" : "X", REASONS.contains(r) ? r : null);
        s.put("nextAt", now + st(s)[0] * MIN).put("ignored", 0); return true; }
      case "skip":
        if (!on || quit(s) || !s.optBoolean("awake") || now < s.optLong("nextAt")) return false;
        mark(s); log(s, now, "K", null); s.put("nextAt", now + st(s)[0] * MIN).put("ignored", 0); return true;
      case "snooze":
        if (!on || quit(s) || !s.optBoolean("awake") || now < s.optLong("nextAt")) return false;
        mark(s); s.put("nextAt", now + 15 * MIN).put("ignored", 0); return true;
      case "urge": if (!on) return false; mark(s); log(s, now, "U", null); return true;
      case "undo": {
        JSONObject u = s.optJSONObject("undo"); if (u == null) return false;
        JSONArray old = ev(s), n = new JSONArray(); for (int i = 0; i < Math.min(old.length(), u.optInt("n")); i++) n.put(old.get(i));
        s.put("ev", n).put("nextAt", u.optLong("nextAt")).put("awake", u.optBoolean("awake")).put("dayAt", u.optLong("dayAt")).put("ignored", 0); s.remove("undo"); return true; }
      case "next": // المرحلة اللي بعدها، أو التوقيف
        if (!on || quit(s)) return false; s.remove("undo");
        if (s.optInt("stage") >= STAGES.length - 1) return stop(s, now);
        s.put("stage", s.optInt("stage") + 1).put("stageAt", now).put("stageDays", st(s)[1]);
        long last = lastOf(s, "SX"); if (s.optBoolean("awake")) s.put("nextAt", Math.max(s.optLong("nextAt"), last + st(s)[0] * MIN)); return true;
      case "repeat": if (!on || quit(s)) return false; s.put("stageAt", now).put("stageDays", 7); return true;
      case "quit": if (!on || quit(s)) return false; s.remove("undo"); return stop(s, now);
      case "resume": // رجعة للخطة بعد زلّة قوية
        if (!on || !quit(s)) return false; s.remove("undo"); s.put("quitAt", 0).put("stage", STAGES.length - 1).put("stageAt", now).put("stageDays", 7).put("ignored", 0).put("nextAt", now + st(s)[0] * MIN); return true;
      default: return false;
    }
  }
  private static boolean stop(JSONObject s, long now) throws JSONException { s.put("quitAt", now).put("ignored", 0); return true; }
  private static double num(JSONObject p, String k, double d, double lo, double hi) { double v = p.optDouble(k, d); return Double.isNaN(v) || Double.isInfinite(v) ? d : Math.max(lo, Math.min(hi, v)); }
  private static String cut(String x) { return x.length() > 300 ? x.substring(0, 300) : x; }
  private static void settings(JSONObject s, JSONObject p) throws JSONException {
    s.put("price", num(p, "price", s.optDouble("price", 2.6), 0, 1000)).put("per", (int) num(p, "per", s.optInt("per", 20), 1, 100)).put("base", (int) num(p, "base", s.optInt("base", 20), 1, 200))
      .put("goalPrice", num(p, "goalPrice", s.optDouble("goalPrice", 0), 0, 1e6));
    if (p.has("why")) s.put("why", cut(p.optString("why"))); if (p.has("goal")) s.put("goal", cut(p.optString("goal")));
  }

  /** التنبيه: أول مرة بالموعد، ثاني مرة بعد 20 دقيقة، وبعدها بيسكت (غالباً نايم). 0 = ولا إشي. */
  static long alarmAt(JSONObject s, long now) {
    if (!s.optBoolean("setup") || quit(s) || !s.optBoolean("awake")) return 0;
    int g = s.optInt("ignored"); return g >= 2 ? 0 : s.optLong("nextAt") + g * 20 * MIN;
  }
  static int hourOf(long t, TimeZone z) { Calendar c = Calendar.getInstance(z); c.setTimeInMillis(t); return c.get(Calendar.HOUR_OF_DAY); }
  static long midnight(long t, int off, TimeZone z) { Calendar c = Calendar.getInstance(z); c.setTimeInMillis(t); c.set(Calendar.HOUR_OF_DAY, 0); c.set(Calendar.MINUTE, 0); c.set(Calendar.SECOND, 0); c.set(Calendar.MILLISECOND, 0); c.add(Calendar.DAY_OF_MONTH, off); return c.getTimeInMillis(); }
  /** أكثر ساعة بيضعف فيها بآخر 14 يوم، أو -1. */
  static int weakHour(JSONObject s, long now, TimeZone z) {
    int[] h = new int[24]; JSONArray a = ev(s); for (int i = 0; i < a.length(); i++) { JSONObject e = a.optJSONObject(i); if (now - e.optLong("t") < 14 * DAY && "XU".contains(e.optString("k"))) h[hourOf(e.optLong("t"), z)]++; }
    int b = 0; for (int i = 1; i < 24; i++) if (h[i] > h[b]) b = i; return h[b] >= 3 ? b : -1;
  }
  static long weakAt(JSONObject s, long now, TimeZone z) {
    int h = s.optBoolean("setup") ? weakHour(s, now, z) : -1; if (h < 0) return 0;
    for (int d = 0; d < 3; d++) { Calendar c = Calendar.getInstance(z); c.setTimeInMillis(midnight(now, d, z)); c.set(Calendar.HOUR_OF_DAY, h); long t = c.getTimeInMillis() - 5 * MIN; if (t > now) return t; } return 0;
  }

  /** كل إشي بتعرضه الشاشة. */
  static JSONObject view(JSONObject s, long now, TimeZone z) throws JSONException {
    JSONObject v = new JSONObject(s.toString()); v.remove("ev"); v.remove("undo"); JSONArray a = ev(s);
    int smoked = 0, today = 0, urges = 0, skips = 0; JSONObject why = new JSONObject(); int[] hrs = new int[24]; long dayAt = s.optLong("dayAt"); int days = 14; int[] ds = new int[days]; long[] edge = new long[days + 1]; for (int i = 0; i <= days; i++) edge[i] = midnight(now, i - days + 1, z);
    for (int i = 0; i < a.length(); i++) { JSONObject e = a.optJSONObject(i); long t = e.optLong("t"); String k = e.optString("k");
      if (k.equals("S") || k.equals("X")) { smoked++; if (t >= dayAt) today++; hrs[hourOf(t, z)]++; for (int d = 0; d < days; d++) if (t >= edge[d] && t < edge[d + 1]) ds[d]++; }
      if (k.equals("X") && e.has("r")) why.put(e.optString("r"), why.optInt(e.optString("r")) + 1); if (k.equals("U")) urges++; if (k.equals("K")) skips++; }
    double el = s.optBoolean("setup") ? Math.max(0, now - s.optLong("start")) / (double) DAY : 0, avoided = Math.max(0, el * s.optInt("base") - smoked), unit = s.optDouble("price") / Math.max(1, s.optInt("per"));
    int first = -1; for (int d = 0; d < days; d++) if (edge[d + 1] > s.optLong("start")) { first = d; break; }
    JSONArray dj = new JSONArray(), hj = new JSONArray(), sj = new JSONArray(); for (int d = 0; d < days; d++) dj.put(new JSONObject().put("t", edge[d]).put("n", first >= 0 && d >= first ? ds[d] : -1)); for (int h : hrs) hj.put(h); for (int[] x : STAGES) sj.put(new JSONArray(x));
    long stageEnd = midnight(s.optLong("stageAt"), s.optInt("stageDays"), z), clean = Math.max(s.optLong("quitAt"), lastOf(s, "X"));
    long act = 0; if (a.length() > 0) act = a.optJSONObject(a.length() - 1).optLong("t");
    return v.put("now", now).put("smoked", smoked).put("today", today).put("urges", urges).put("skips", skips).put("reasons", why).put("days", dj).put("hours", hj).put("stages", sj).put("avoided", avoided).put("saved", avoided * unit).put("unit", unit)
      .put("cap", st(s)[3]).put("gap", st(s)[0]).put("first", st(s)[2]).put("ready", s.optBoolean("setup") && !quit(s) && now >= stageEnd).put("stageEnd", stageEnd).put("isQuit", quit(s)).put("cleanAt", quit(s) ? clean : 0).put("canUndo", s.has("undo")).put("weak", weakHour(s, now, z))
      .put("askSleep", s.optBoolean("awake") && now - Math.max(act, s.optLong("nextAt")) > 5 * HOUR);
  }
  /** نسخة احتياطية: بنقبل بس اللي بنعرفه. */
  static JSONObject restore(String txt, long now) throws JSONException {
    JSONObject in = new JSONObject(txt); if (in.optInt("v") != 1 || !in.optBoolean("setup") || in.optJSONArray("ev") == null || in.optLong("start") <= 0 || in.optLong("start") > now) throw new JSONException("bad");
    JSONObject s = fresh(); settings(s, in); s.put("setup", true); for (String k : new String[]{"start", "stageAt", "quitAt", "dayAt"}) s.put(k, Math.max(0, Math.min(now, in.optLong(k))));
    s.put("stage", Math.max(0, Math.min(STAGES.length - 1, in.optInt("stage")))).put("stageDays", Math.max(1, Math.min(60, in.optInt("stageDays", 7)))).put("awake", in.optBoolean("awake")).put("nextAt", Math.min(now + DAY, Math.max(0, in.optLong("nextAt"))));
    JSONArray a = in.getJSONArray("ev"); for (int i = 0; i < a.length(); i++) { JSONObject e = a.optJSONObject(i); if (e == null) continue; String k = e.optString("k"), r = e.optString("r"); long t = e.optLong("t"); if (k.length() == 1 && "SXKUWN".contains(k) && t > 0 && t <= now) log(s, t, k, REASONS.contains(r) ? r : null); }
    return s;
  }
}
