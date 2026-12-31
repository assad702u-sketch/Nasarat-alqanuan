package com.nafas.app;
import android.appwidget.*; import android.content.Context;
public class Widget extends AppWidgetProvider { @Override public void onUpdate(Context c, AppWidgetManager m, int[] ids) { m.updateAppWidget(ids, Sys.widget(c, Sys.load(c), System.currentTimeMillis())); } }
