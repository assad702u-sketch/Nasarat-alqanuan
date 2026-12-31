package com.nafas.app;
import android.content.*;
public class Rx extends BroadcastReceiver { @Override public void onReceive(Context c, Intent i) { String a = String.valueOf(i.getAction());
  switch (a) { case "ALARM": Sys.due(c); break; case "WEAK": Sys.weak(c); break; case "smoke": case "skip": case "snooze": case "sleep": Sys.act(c, a, null); break; default: synchronized (Sys.LOCK) { Sys.refresh(c, Sys.load(c)); } } } }
