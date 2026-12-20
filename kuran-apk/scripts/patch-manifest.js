// Android ayarlari: mikrofon ve ses dosyasi izni, buyuk bellek, durum cubugu rengi.
const fs = require("fs");
const p = "android/app/src/main/AndroidManifest.xml";
let x = fs.readFileSync(p, "utf8");
const perm = (q, extra) => { if (!x.includes('"' + q + '"')) x = x.replace("</manifest>", '    <uses-permission android:name="' + q + '"' + (extra || "") + ' />\n</manifest>'); };
perm("android.permission.RECORD_AUDIO");
perm("android.permission.MODIFY_AUDIO_SETTINGS");
perm("android.permission.ACCESS_COARSE_LOCATION");
perm("android.permission.ACCESS_FINE_LOCATION");
perm("android.permission.VIBRATE");
perm("android.permission.POST_NOTIFICATIONS");
perm("android.permission.SCHEDULE_EXACT_ALARM");
perm("android.permission.RECEIVE_BOOT_COMPLETED");
perm("android.permission.FOREGROUND_SERVICE");
perm("android.permission.FOREGROUND_SERVICE_MEDIA_PLAYBACK");
perm("android.permission.WAKE_LOCK");
if (!x.includes(".MedyaServis")) x = x.replace("</application>", `    <service android:name=".MedyaServis" android:exported="false" android:foregroundServiceType="mediaPlayback" />
    </application>`);
if (!x.includes(".NamazAlarm")) x = x.replace("</application>", `    <receiver android:name=".NamazAlarm" android:exported="false">
            <intent-filter>
                <action android:name="android.intent.action.BOOT_COMPLETED" />
                <action android:name="android.intent.action.MY_PACKAGE_REPLACED" />
                <action android:name="android.app.action.SCHEDULE_EXACT_ALARM_PERMISSION_STATE_CHANGED" />
            </intent-filter>
        </receiver>
    </application>`);
perm("android.permission.READ_MEDIA_AUDIO");
perm("android.permission.READ_EXTERNAL_STORAGE", ' android:maxSdkVersion="32"');
if (!x.includes("android:largeHeap")) x = x.replace("<application", '<application android:largeHeap="true"');
if (!x.includes("android:requestLegacyExternalStorage")) x = x.replace("<application", '<application android:requestLegacyExternalStorage="true"');
// Renk temasina gore degisen uygulama simgesi: her renk icin bir "activity-alias"
{
  const ICONS = ["@mipmap/ic_k0", "@mipmap/ic_launcher", "@mipmap/ic_k2", "@mipmap/ic_k3", "@mipmap/ic_k4", "@mipmap/ic_k5", "@mipmap/ic_k6", "@mipmap/ic_k7"];
  const ROUND = ICONS.map((v, i) => i == 1 ? "@mipmap/ic_launcher_round" : v);
  if (!x.includes(".Ikon0")) {
    const a = x.indexOf('android:name=".MainActivity"');
    const end = x.indexOf("</activity>", a);
    let act = x.slice(0, end);
    const head = act.slice(0, a), body = act.slice(a);
    const body2 = body.replace(/<intent-filter>\s*<action android:name="android.intent.action.MAIN"\s*\/>\s*<category android:name="android.intent.category.LAUNCHER"\s*\/>\s*<\/intent-filter>/, "");
    if (body2 == body) throw new Error("LAUNCHER intent-filter bulunamadi");
    const aliases = ICONS.map((ic, i) => `
        <activity-alias android:name=".Ikon${i}" android:targetActivity=".MainActivity" android:enabled="${i == 1}" android:exported="true" android:icon="${ic}" android:roundIcon="${ROUND[i]}" android:label="@string/app_name">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity-alias>`).join("");
    x = head + body2 + "</activity>" + aliases + x.slice(end + "</activity>".length);
    console.log("[ikon] 8 renk simgesi eklendi");
  }
}
fs.writeFileSync(p, x);
// Acilista ses dosyalarini okuma izni iste (telefondaki Quran klasorundeki kari paketleri icin)
const jd = "android/app/src/main/java/com/kuran/okuyucu/";
fs.writeFileSync(jd + "AudioFixPlugin.java", `package com.kuran.okuyucu;

import android.content.Context;
import android.media.AudioManager;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

// Mikrofon kapaninca ses modunu normale dondurur (yoksa medya sesi calmaz)
@CapacitorPlugin(name = "AudioFix")
public class AudioFixPlugin extends Plugin {
    @PluginMethod
    public void reset(PluginCall call) {
        try {
            AudioManager am = (AudioManager) getContext().getSystemService(Context.AUDIO_SERVICE);
            if (am != null) am.setMode(AudioManager.MODE_NORMAL);
        } catch (Exception e) { }
        call.resolve();
    }
}
`);

fs.writeFileSync(jd + "NamazAlarm.java", `package com.kuran.okuyucu;

import android.app.AlarmManager;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;
import org.json.JSONArray;
import org.json.JSONObject;

// Namaz vakti bildirimleri: JS 7 gunluk listeyi verir, burada AlarmManager ile kurulur
public class NamazAlarm extends BroadcastReceiver {
    static final String PREF = "namaz", CH = "namaz_vakti";

    @Override
    public void onReceive(Context c, Intent i) {
        String a = i.getAction();
        if (a != null && !"com.kuran.okuyucu.NAMAZ".equals(a)) { schedule(c, null); return; }
        try {
            NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
            if (Build.VERSION.SDK_INT >= 26 && nm.getNotificationChannel(CH) == null) {
                NotificationChannel ch = new NotificationChannel(CH, "Namaz", NotificationManager.IMPORTANCE_HIGH);
                ch.enableVibration(true);
                nm.createNotificationChannel(ch);
            }
            Intent open = c.getPackageManager().getLaunchIntentForPackage(c.getPackageName());
            PendingIntent pi = PendingIntent.getActivity(c, 0, open, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
            androidx.core.app.NotificationCompat.Builder b = new androidx.core.app.NotificationCompat.Builder(c, CH)
                .setSmallIcon(c.getApplicationInfo().icon)
                .setContentTitle(i.getStringExtra("ti"))
                .setContentText(i.getStringExtra("tx"))
                .setPriority(androidx.core.app.NotificationCompat.PRIORITY_HIGH)
                .setCategory(androidx.core.app.NotificationCompat.CATEGORY_REMINDER)
                .setDefaults(androidx.core.app.NotificationCompat.DEFAULT_ALL)
                .setAutoCancel(true).setContentIntent(pi);
            nm.notify(i.getIntExtra("id", 1), b.build());
        } catch (Exception e) { }
    }

    static boolean canExact(Context c) {
        if (Build.VERSION.SDK_INT < 31) return true;
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        return am != null && am.canScheduleExactAlarms();
    }

    // json null ise kayitli listeyi yeniden kur (acilis/guncelleme sonrasi)
    static void schedule(Context c, String json) {
        try {
            SharedPreferences sp = c.getSharedPreferences(PREF, Context.MODE_PRIVATE);
            if (json != null) sp.edit().putString("list", json).apply(); else json = sp.getString("list", "[]");
            AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
            int old = sp.getInt("n", 0);
            for (int k = 0; k < old; k++) {
                PendingIntent p = PendingIntent.getBroadcast(c, 7000 + k, new Intent(c, NamazAlarm.class).setAction("com.kuran.okuyucu.NAMAZ"), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_NO_CREATE);
                if (p != null) { am.cancel(p); p.cancel(); }
            }
            JSONArray arr = new JSONArray(json);
            long now = System.currentTimeMillis();
            boolean ex = canExact(c);
            int n = 0;
            for (int k = 0; k < arr.length() && n < 60; k++) {
                JSONObject o = arr.getJSONObject(k);
                long t = o.getLong("t");
                if (t <= now) continue;
                Intent it = new Intent(c, NamazAlarm.class).setAction("com.kuran.okuyucu.NAMAZ");
                it.putExtra("ti", o.optString("ti")); it.putExtra("tx", o.optString("tx")); it.putExtra("id", 7000 + n);
                PendingIntent p = PendingIntent.getBroadcast(c, 7000 + n, it, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
                if (ex && Build.VERSION.SDK_INT >= 23) am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, t, p);
                else if (Build.VERSION.SDK_INT >= 23) am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, t, p);
                else am.set(AlarmManager.RTC_WAKEUP, t, p);
                n++;
            }
            sp.edit().putInt("n", n).apply();
        } catch (Exception e) { }
    }
}
`);
fs.writeFileSync(jd + "KDL.java", `package com.kuran.okuyucu;

import android.content.Context;
import android.webkit.JavascriptInterface;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;

// Kari seslerini uygulamanin kendi klasorune indirir (internetsiz dinlemek icin)
public class KDL {
    private final Context ctx;
    private final AtomicInteger done = new AtomicInteger(0);
    private final AtomicInteger fail = new AtomicInteger(0);
    private volatile int total = 0;
    private volatile boolean running = false;
    private volatile boolean stop = false;
    private volatile String err = "";
    private volatile String cur = "";

    public KDL(Context c) { ctx = c; }

    // Ekran kenar bosluklari (durum cubugu / alt gezinme cubugu), CSS piksel olarak
    static volatile float insTop = 0, insBottom = 0;

    @JavascriptInterface
    public String insets() { return insTop + "," + insBottom; }

    // Calan ayetten sonraki ayetleri onceden indir (gecici klasor, en fazla ~400 dosya)
    private static final ExecutorService PF = Executors.newSingleThreadExecutor();
    private static final java.util.Set<String> PFQ = java.util.Collections.synchronizedSet(new java.util.HashSet<String>());
    private File cdir(String id) { return new File(new File(ctx.getCacheDir(), "qc"), id.replaceAll("[^A-Za-z0-9_.-]", "")); }

    @JavascriptInterface
    public String cbase() { return new File(ctx.getCacheDir(), "qc").getAbsolutePath(); }

    // 0 = yok, 1 = indirilmis karide var, 2 = gecici klasorde var
    @JavascriptInterface
    public int has(String id, String f) {
        File a = new File(dir(id), f + ".mp3");
        if (a.exists() && a.length() > 1000) return 1;
        File b = new File(cdir(id), f + ".mp3");
        return (b.exists() && b.length() > 1000) ? 2 : 0;
    }

    @JavascriptInterface
    public void prefetch(final String id, String names) {
        for (final String n : names.split(",")) {
            if (n.length() == 0 || has(id, n) > 0) continue;
            final String key = id + "/" + n;
            if (!PFQ.add(key)) continue;
            PF.submit(new Runnable() { public void run() {
                try {
                    File d = cdir(id); d.mkdirs();
                    File f = new File(d, n + ".mp3");
                    for (int t = 0; t < 3 && !(f.exists() && f.length() > 1000); t++) {
                        if (get(aurl(id, n, t), f)) break;
                        try { Thread.sleep(1500); } catch (InterruptedException e) { }
                    }
                    trim();
                } finally { PFQ.remove(key); }
            }});
        }
    }

    // ayni dosyalarin daha hizli aynasi (quranicaudio); denemeler sunucular arasinda donusur
    static final java.util.Set<String> MIRR = new java.util.HashSet<String>(java.util.Arrays.asList("Alafasy_128kbps","Abdul_Basit_Murattal_192kbps","Husary_128kbps","Minshawy_Murattal_128kbps","Abdurrahmaan_As-Sudais_192kbps","Saood_ash-Shuraym_128kbps","Yasser_Ad-Dussary_128kbps","Abu_Bakr_Ash-Shaatree_128kbps","Ghamadi_40kbps","Hudhaify_128kbps","Muhammad_Ayyoub_128kbps","Muhammad_Jibreel_128kbps","Abdullah_Basfar_192kbps","Hani_Rifai_192kbps","Mohammad_al_Tablaway_128kbps","Yaser_Salamah_128kbps","Abdul_Basit_Mujawwad_128kbps","Husary_128kbps_Mujawwad","Minshawy_Mujawwad_192kbps","Husary_Muallim_128kbps","Ayman_Sowaid_64kbps"));
    static String aurl(String id, String n, int t) {
        boolean m = MIRR.contains(id);
        String b = (m && t % 2 == 0) ? "https://mirrors.quranicaudio.com/everyayah/" : "https://everyayah.com/data/";
        return b + id + "/" + n + ".mp3";
    }

    private void trim() {
        File root = new File(ctx.getCacheDir(), "qc");
        java.util.List<File> all = new java.util.ArrayList<File>();
        File[] ds = root.listFiles();
        if (ds == null) return;
        for (File d : ds) { File[] fs = d.listFiles(); if (fs != null) for (File f : fs) all.add(f); }
        if (all.size() <= 400) return;
        java.util.Collections.sort(all, new java.util.Comparator<File>() { public int compare(File a, File b) { return Long.compare(a.lastModified(), b.lastModified()); } });
        for (int i = 0; i < all.size() - 400; i++) all.get(i).delete();
    }

    // Dis baglantiyi (Telegram kanali vb.) telefonun kendi uygulamasinda ac
    @JavascriptInterface
    public void openUrl(String u) {
        try {
            if (u == null || !(u.startsWith("https://") || u.startsWith("http://") || u.startsWith("tg://") || u.startsWith("mailto:"))) return;
            android.content.Intent it = new android.content.Intent(android.content.Intent.ACTION_VIEW, android.net.Uri.parse(u));
            it.addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK);
            ctx.startActivity(it);
        } catch (Exception e) {}
    }

    // Google Play'in kendi puanlama penceresi (In-App Review). Play'den kurulmamissa hicbir sey gostermez.
    @JavascriptInterface
    public void askReview() {
        if (!(ctx instanceof android.app.Activity)) return;
        final android.app.Activity a = (android.app.Activity) ctx;
        a.runOnUiThread(new Runnable() { public void run() {
            try {
                final com.google.android.play.core.review.ReviewManager m = com.google.android.play.core.review.ReviewManagerFactory.create(a);
                m.requestReviewFlow().addOnCompleteListener(new com.google.android.gms.tasks.OnCompleteListener<com.google.android.play.core.review.ReviewInfo>() {
                    public void onComplete(com.google.android.gms.tasks.Task<com.google.android.play.core.review.ReviewInfo> t) {
                        if (t.isSuccessful()) m.launchReviewFlow(a, t.getResult());
                    }
                });
            } catch (Throwable e) { }
        } });
    }

    // Tesbih ses tuslari
    @JavascriptInterface
    public void volKeys(boolean on) { MainActivity.VOL = on; }

    // Namaz bildirimleri
    @JavascriptInterface
    public void setAlarms(String json) { NamazAlarm.schedule(ctx, json); }

    @JavascriptInterface
    public boolean canExact() { return NamazAlarm.canExact(ctx); }

    @JavascriptInterface
    public void askExact() {
        try {
            if (android.os.Build.VERSION.SDK_INT >= 31) {
                android.content.Intent it = new android.content.Intent(android.provider.Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM, android.net.Uri.parse("package:" + ctx.getPackageName()));
                it.addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK);
                ctx.startActivity(it);
            }
        } catch (Exception e) { }
    }

    @JavascriptInterface
    public void askNotif() {
        try {
            if (android.os.Build.VERSION.SDK_INT >= 33 && ctx instanceof android.app.Activity
                && androidx.core.content.ContextCompat.checkSelfPermission(ctx, "android.permission.POST_NOTIFICATIONS") != android.content.pm.PackageManager.PERMISSION_GRANTED) {
                final android.app.Activity a = (android.app.Activity) ctx;
                a.runOnUiThread(new Runnable() { public void run() { androidx.core.app.ActivityCompat.requestPermissions(a, new String[]{"android.permission.POST_NOTIFICATIONS"}, 88); } });
            }
        } catch (Exception e) { }
    }

    // Konum servisi (GPS) acik mi
    @JavascriptInterface
    public boolean locOn() {
        try {
            android.location.LocationManager lm = (android.location.LocationManager) ctx.getSystemService(Context.LOCATION_SERVICE);
            if (lm == null) return true;
            if (android.os.Build.VERSION.SDK_INT >= 28) return lm.isLocationEnabled();
            return lm.isProviderEnabled(android.location.LocationManager.GPS_PROVIDER) || lm.isProviderEnabled(android.location.LocationManager.NETWORK_PROVIDER);
        } catch (Exception e) { return true; }
    }

    // Konum kapaliysa sistemin "Konumu ac" penceresini goster
    @JavascriptInterface
    public void askLoc() {
        if (!(ctx instanceof MainActivity)) return;
        final MainActivity a = (MainActivity) ctx;
        a.runOnUiThread(new Runnable() { public void run() { a.askLoc(); } });
    }

    // Sure dinlenirken ekran kapanmasin
    // Bildirim ve kilit ekraninda oynat/duraklat/kapat (arka planda calarken)
    @JavascriptInterface
    public void mediaOn(String title, String text, boolean playing) {
        try {
            android.content.Intent it = new android.content.Intent(ctx, MedyaServis.class);
            it.setAction(MedyaServis.SHOW); it.putExtra("t", title); it.putExtra("x", text); it.putExtra("p", playing);
            if (android.os.Build.VERSION.SDK_INT >= 26) ctx.startForegroundService(it); else ctx.startService(it);
        } catch (Throwable e) { }
    }

    @JavascriptInterface
    public void mediaOff() {
        try { ctx.stopService(new android.content.Intent(ctx, MedyaServis.class)); } catch (Throwable e) { }
    }

    @JavascriptInterface
    public void keepOn(final boolean on) {
        if (!(ctx instanceof android.app.Activity)) return;
        final android.app.Activity a = (android.app.Activity) ctx;
        a.runOnUiThread(new Runnable() { public void run() {
            if (on) a.getWindow().addFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            else a.getWindow().clearFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        }});
    }

    // Uygulama simgesinin rengi: uygulamadan cikinca uygulanir (MainActivity.onStop)
    @JavascriptInterface
    public void icon(int i) {
        if (i < 0 || i > 7) return;
        ctx.getSharedPreferences("kuran", 0).edit().putInt("ikon", i).apply();
    }

    // Durum ve gezinme cubugu simge rengi (true = koyu simgeler)
    @JavascriptInterface
    public void bars(final boolean darkStatusIcons, final boolean darkNavIcons) {
        if (!(ctx instanceof android.app.Activity)) return;
        final android.app.Activity a = (android.app.Activity) ctx;
        a.runOnUiThread(new Runnable() { public void run() {
            try {
                androidx.core.view.WindowInsetsControllerCompat w = androidx.core.view.WindowCompat.getInsetsController(a.getWindow(), a.getWindow().getDecorView());
                w.setAppearanceLightStatusBars(darkStatusIcons);
                w.setAppearanceLightNavigationBars(darkNavIcons);
            } catch (Exception e) { }
        }});
    }

    private File dir(String id) { return new File(new File(ctx.getFilesDir(), "q"), id.replaceAll("[^A-Za-z0-9_.-]", "")); }

    @JavascriptInterface
    public String base() { return new File(ctx.getFilesDir(), "q").getAbsolutePath(); }

    @JavascriptInterface
    public int count(String id) {
        String[] l = dir(id).list();
        if (l == null) return 0;
        int n = 0;
        for (String s : l) if (s.endsWith(".mp3")) n++;
        return n;
    }

    @JavascriptInterface
    public String status() {
        return done.get() + "," + fail.get() + "," + total + "," + (running ? 1 : 0) + "," + err.replace(",", " ") + "," + cur;
    }

    @JavascriptInterface
    public void stop() { stop = true; }

    @JavascriptInterface
    public boolean del(String id) {
        if (running && id.equals(cur)) return false;
        File d = dir(id);
        File[] l = d.listFiles();
        if (l != null) for (File f : l) f.delete();
        return d.delete();
    }

    @JavascriptInterface
    public boolean start(final String id, String names) {
        if (running) return false;
        final String[] list = names.split(",");
        final File d = dir(id);
        d.mkdirs();
        running = true; stop = false; err = ""; cur = id;
        total = list.length; done.set(0); fail.set(0);
        new Thread(new Runnable() { public void run() {
            ExecutorService ex = Executors.newFixedThreadPool(4);
            for (final String n : list) {
                final File f = new File(d, n + ".mp3");
                if (f.exists() && f.length() > 1000) { done.incrementAndGet(); continue; }
                ex.submit(new Runnable() { public void run() {
                    if (stop) return;
                    for (int t = 0; t < 3 && !stop; t++) {
                        if (get(aurl(id, n, t), f)) { done.incrementAndGet(); return; }
                        try { Thread.sleep(800); } catch (InterruptedException e) { }
                    }
                    if (fail.incrementAndGet() > 40) stop = true;
                }});
            }
            ex.shutdown();
            try { ex.awaitTermination(3, TimeUnit.DAYS); } catch (InterruptedException e) { }
            running = false;
        }}).start();
        return true;
    }

    private boolean get(String u, File f) {
        HttpURLConnection c = null;
        File tmp = new File(f.getPath() + ".part");
        try {
            c = (HttpURLConnection) new URL(u).openConnection();
            c.setConnectTimeout(20000);
            c.setReadTimeout(30000);
            c.setInstanceFollowRedirects(true);
            c.setRequestProperty("User-Agent", "Mozilla/5.0 (Linux; Android) Kuran");
            int code = c.getResponseCode();
            if (code != 200) { err = "HTTP " + code; return false; }
            InputStream in = c.getInputStream();
            FileOutputStream out = new FileOutputStream(tmp);
            byte[] b = new byte[32768];
            int r;
            while ((r = in.read(b)) > 0) out.write(b, 0, r);
            out.close();
            in.close();
            if (tmp.length() < 1000) { tmp.delete(); err = "bos dosya"; return false; }
            return tmp.renameTo(f);
        } catch (Exception e) {
            err = e.getClass().getSimpleName();
            tmp.delete();
            return false;
        } finally {
            if (c != null) c.disconnect();
        }
    }
}
`);
fs.writeFileSync(jd + "MedyaServis.java", `package com.kuran.okuyucu;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.media.session.MediaSession;
import android.media.session.PlaybackState;
import android.os.Build;
import android.os.IBinder;
import android.os.PowerManager;

// Arka planda calarken: on plan hizmeti, bildirimde ve kilit ekraninda oynat/duraklat ve kapat dugmeleri
public class MedyaServis extends Service {
    static final String SHOW = "goster", TOGGLE = "dur", STOP = "kapat", CH = "medya";
    private MediaSession ms;
    private PowerManager.WakeLock wl;
    private String title = "", text = "";
    private boolean playing = true;

    @Override public IBinder onBind(Intent i) { return null; }

    static void js(final String a) {
        final MainActivity m = MainActivity.ME;
        if (m == null) return;
        m.runOnUiThread(new Runnable() { public void run() {
            try { m.getBridge().getWebView().evaluateJavascript("window.__media&&window.__media('" + a + "')", null); } catch (Exception e) { }
        } });
    }

    @Override
    public int onStartCommand(Intent it, int flags, int id) {
        String a = it == null ? null : it.getAction();
        if (TOGGLE.equals(a)) { js("toggle"); return START_NOT_STICKY; }
        if (STOP.equals(a)) { js("stop"); stopSelf(); return START_NOT_STICKY; }
        if (it != null) { title = it.getStringExtra("t"); text = it.getStringExtra("x"); playing = it.getBooleanExtra("p", true); }
        if (title == null) title = ""; if (text == null) text = "";
        show();
        return START_NOT_STICKY;
    }

    private PendingIntent pi(String a, int rc) {
        Intent i = new Intent(this, MedyaServis.class); i.setAction(a);
        return PendingIntent.getService(this, rc, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    private void show() {
        NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
        if (Build.VERSION.SDK_INT >= 26 && nm.getNotificationChannel(CH) == null) {
            NotificationChannel c = new NotificationChannel(CH, "Oynatma", NotificationManager.IMPORTANCE_LOW);
            c.setShowBadge(false); nm.createNotificationChannel(c);
        }
        if (ms == null) {
            ms = new MediaSession(this, "kuran");
            ms.setCallback(new MediaSession.Callback() {
                @Override public void onPlay() { js("toggle"); }
                @Override public void onPause() { js("toggle"); }
                @Override public void onStop() { js("stop"); }
            });
            ms.setActive(true);
        }
        ms.setPlaybackState(new PlaybackState.Builder()
            .setActions(PlaybackState.ACTION_PLAY | PlaybackState.ACTION_PAUSE | PlaybackState.ACTION_PLAY_PAUSE | PlaybackState.ACTION_STOP)
            .setState(playing ? PlaybackState.STATE_PLAYING : PlaybackState.STATE_PAUSED, PlaybackState.PLAYBACK_POSITION_UNKNOWN, 1f).build());
        ms.setMetadata(new android.media.MediaMetadata.Builder()
            .putString(android.media.MediaMetadata.METADATA_KEY_TITLE, title)
            .putString(android.media.MediaMetadata.METADATA_KEY_ARTIST, text).build());
        Intent open = getPackageManager().getLaunchIntentForPackage(getPackageName());
        PendingIntent po = open == null ? null : PendingIntent.getActivity(this, 0, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(this, CH) : new Notification.Builder(this);
        b.setSmallIcon(getApplicationInfo().icon).setContentTitle(title).setContentText(text).setOngoing(playing)
         .setVisibility(Notification.VISIBILITY_PUBLIC).setShowWhen(false).setContentIntent(po)
         .addAction(new Notification.Action.Builder(playing ? android.R.drawable.ic_media_pause : android.R.drawable.ic_media_play, playing ? "Pause" : "Play", pi(TOGGLE, 1)).build())
         .addAction(new Notification.Action.Builder(android.R.drawable.ic_menu_close_clear_cancel, "Close", pi(STOP, 2)).build())
         .setStyle(new Notification.MediaStyle().setMediaSession(ms.getSessionToken()).setShowActionsInCompactView(0, 1))
         .setDeleteIntent(pi(STOP, 3));
        Notification n = b.build();
        try {
            if (Build.VERSION.SDK_INT >= 29) startForeground(7, n, android.content.pm.ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK);
            else startForeground(7, n);
        } catch (Throwable e) { try { nm.notify(7, n); } catch (Throwable x) { } }
        if (!playing) { try { if (Build.VERSION.SDK_INT >= 24) stopForeground(STOP_FOREGROUND_DETACH); nm.notify(7, n); } catch (Throwable e) { } }
        try {
            if (wl == null) { PowerManager pm = (PowerManager) getSystemService(Context.POWER_SERVICE); wl = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "kuran:oynat"); wl.setReferenceCounted(false); }
            if (playing) wl.acquire(3 * 60 * 60 * 1000L); else if (wl.isHeld()) wl.release();
        } catch (Throwable e) { }
    }

    @Override
    public void onDestroy() {
        try { if (wl != null && wl.isHeld()) wl.release(); } catch (Throwable e) { }
        try { if (ms != null) { ms.setActive(false); ms.release(); } } catch (Throwable e) { }
        try { ((NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE)).cancel(7); } catch (Throwable e) { }
        super.onDestroy();
    }

    @Override
    public void onTaskRemoved(Intent i) { js("stop"); stopSelf(); }
}
`);
fs.writeFileSync(jd + "MainActivity.java", `package com.kuran.okuyucu;

import android.Manifest;
import android.content.Context;
import android.content.pm.PackageManager;
import android.media.AudioManager;
import android.os.Build;
import android.os.Bundle;
import android.graphics.Color;
import android.view.View;
import android.webkit.WebView;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    static MainActivity ME;
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(AudioFixPlugin.class);
        super.onCreate(savedInstanceState);
        ME = this;
        try { getBridge().getWebView().addJavascriptInterface(new KDL(this), "KDL"); } catch (Exception e) { }
        edgeToEdge();
        String p = Build.VERSION.SDK_INT >= 33 ? "android.permission.READ_MEDIA_AUDIO" : Manifest.permission.READ_EXTERNAL_STORAGE;
        if (ContextCompat.checkSelfPermission(this, p) != PackageManager.PERMISSION_GRANTED) {
            ActivityCompat.requestPermissions(this, new String[]{p}, 42);
        }
    }

    // Android 15/16: uygulama ekranin tamamini kullanir; bosluklar sayfaya CSS olarak verilir
    private void edgeToEdge() {
        try {
            WindowCompat.setDecorFitsSystemWindows(getWindow(), false);
            getWindow().setStatusBarColor(Color.TRANSPARENT);
            getWindow().setNavigationBarColor(Color.TRANSPARENT);
            if (Build.VERSION.SDK_INT >= 29) { getWindow().setNavigationBarContrastEnforced(false); getWindow().setStatusBarContrastEnforced(false); }
            final WebView wv = getBridge().getWebView();
            final float d = getResources().getDisplayMetrics().density;
            ViewCompat.setOnApplyWindowInsetsListener(wv, new androidx.core.view.OnApplyWindowInsetsListener() {
                public WindowInsetsCompat onApplyWindowInsets(View v, WindowInsetsCompat ins) {
                    Insets b = ins.getInsets(WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout());
                    Insets k = ins.getInsets(WindowInsetsCompat.Type.ime());
                    boolean kb = k.bottom > b.bottom;
                    v.setPadding(b.left, 0, b.right, kb ? k.bottom : 0);
                    KDL.insTop = b.top / d;
                    KDL.insBottom = kb ? 0 : b.bottom / d;
                    wv.evaluateJavascript("window.__ins&&window.__ins()", null);
                    return WindowInsetsCompat.CONSUMED;
                }
            });
            ViewCompat.requestApplyInsets(wv);
        } catch (Exception e) { }
    }

    // Kible pusulasi: konum kapaliysa tek dokunusla acma penceresi (Google Play hizmetleri), yoksa ayarlar
    public void askLoc() {
        try {
            com.google.android.gms.location.LocationRequest req = new com.google.android.gms.location.LocationRequest.Builder(com.google.android.gms.location.Priority.PRIORITY_BALANCED_POWER_ACCURACY, 10000).build();
            com.google.android.gms.location.LocationSettingsRequest lsr = new com.google.android.gms.location.LocationSettingsRequest.Builder().addLocationRequest(req).setAlwaysShow(true).build();
            final MainActivity self = this;
            com.google.android.gms.location.LocationServices.getSettingsClient(this).checkLocationSettings(lsr)
                .addOnSuccessListener(new com.google.android.gms.tasks.OnSuccessListener<com.google.android.gms.location.LocationSettingsResponse>() {
                    public void onSuccess(com.google.android.gms.location.LocationSettingsResponse r) { self.locJs(1); }
                })
                .addOnFailureListener(new com.google.android.gms.tasks.OnFailureListener() {
                    public void onFailure(Exception e) {
                        if (e instanceof com.google.android.gms.common.api.ResolvableApiException) {
                            try { ((com.google.android.gms.common.api.ResolvableApiException) e).startResolutionForResult(self, 77); return; } catch (Exception x) { }
                        }
                        self.locSettings();
                    }
                });
        } catch (Throwable t) { locSettings(); }
    }

    void locSettings() {
        try {
            android.content.Intent it = new android.content.Intent(android.provider.Settings.ACTION_LOCATION_SOURCE_SETTINGS);
            startActivity(it);
        } catch (Exception e) { }
    }

    void locJs(int ok) {
        try { getBridge().getWebView().evaluateJavascript("window.__locOk&&window.__locOk(" + ok + ")", null); } catch (Exception e) { }
    }

    @Override
    public void onActivityResult(int requestCode, int resultCode, android.content.Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == 77) locJs(resultCode == RESULT_OK ? 1 : 0);
    }

    // Tesbih: ses tuslariyla sayma (sadece tesbih ekrani acikken)
    public static volatile boolean VOL = false;

    @Override
    public boolean dispatchKeyEvent(android.view.KeyEvent e) {
        int k = e.getKeyCode();
        if (VOL && (k == android.view.KeyEvent.KEYCODE_VOLUME_UP || k == android.view.KeyEvent.KEYCODE_VOLUME_DOWN)) {
            if (e.getAction() == android.view.KeyEvent.ACTION_DOWN && e.getRepeatCount() == 0) {
                try { getBridge().getWebView().evaluateJavascript("window.__vol&&window.__vol()", null); } catch (Exception x) { }
            }
            return true;
        }
        return super.dispatchKeyEvent(e);
    }

    @Override
    public void onDestroy() {
        try { stopService(new android.content.Intent(this, MedyaServis.class)); } catch (Exception e) { }
        if (ME == this) ME = null;
        super.onDestroy();
    }

    @Override
    public void onStop() {
        super.onStop();
        try {
            android.content.SharedPreferences sp = getSharedPreferences("kuran", 0);
            int want = sp.getInt("ikon", 1), cur = sp.getInt("ikonCur", 1);
            if (want == cur) return;
            PackageManager pm = getPackageManager();
            String pk = getPackageName();
            pm.setComponentEnabledSetting(new android.content.ComponentName(pk, pk + ".Ikon" + want), PackageManager.COMPONENT_ENABLED_STATE_ENABLED, PackageManager.DONT_KILL_APP);
            pm.setComponentEnabledSetting(new android.content.ComponentName(pk, pk + ".Ikon" + cur), PackageManager.COMPONENT_ENABLED_STATE_DISABLED, PackageManager.DONT_KILL_APP);
            sp.edit().putInt("ikonCur", want).apply();
        } catch (Exception e) { }
    }

    @Override
    public void onResume() {
        super.onResume();
        try {
            AudioManager am = (AudioManager) getSystemService(Context.AUDIO_SERVICE);
            if (am != null) am.setMode(AudioManager.MODE_NORMAL);
        } catch (Exception e) { }
    }
}
`);
// Uygulama simgesi (logo)
(function cp(src, dst) {
  if (!fs.existsSync(src)) return;
  for (const f of fs.readdirSync(src)) {
    const a = src + "/" + f, b = dst + "/" + f;
    if (fs.statSync(a).isDirectory()) { fs.mkdirSync(b, { recursive: true }); cp(a, b); } else fs.copyFileSync(a, b);
  }
})("icons/res", "android/app/src/main/res");
const bg = "android/app/src/main/res/values/ic_launcher_background.xml";
if (fs.existsSync(bg)) fs.writeFileSync(bg, fs.readFileSync(bg, "utf8").replace(/#[0-9A-Fa-f]{6}/, "#2B9DF2"));
const c = "android/app/src/main/res/values/colors.xml";
if (fs.existsSync(c)) fs.writeFileSync(c, fs.readFileSync(c, "utf8").replace(/#303F9F/gi, "#2f5a35").replace(/#3F51B5/gi, "#53955a"));
console.log("[manifest] tamam");
// Sabit imza: her derleme ayni imzayla ciksin ki eski surumun ustune kurulabilsin
{
  const g = "android/app/build.gradle";
  let t = fs.readFileSync(g, "utf8");
  const vc = Math.floor(Date.now() / 60000) - 29000000;
  t = t.replace(/versionCode\s*=?\s*\d+/, "versionCode = " + vc).replace(/versionName\s*=?\s*"[^"]*"/, 'versionName = "1.3.' + vc + '"');
  if (!t.includes("signingConfigs.kuran")) t += `
android {
    signingConfigs {
        kuran {
            storeFile = file("../../kuran.keystore")
            storePassword = "kuran2026"
            keyAlias = "kuran"
            keyPassword = "kuran2026"
            enableV1Signing = true
            enableV2Signing = true
        }
        upload {
            storeFile = file(System.getenv("UPLOAD_KS") ?: "../../kuran.keystore")
            storePassword = System.getenv("UPLOAD_PASS") ?: "kuran2026"
            keyAlias = System.getenv("UPLOAD_ALIAS") ?: "kuran"
            keyPassword = System.getenv("UPLOAD_PASS") ?: "kuran2026"
        }
    }
    buildTypes {
        debug { signingConfig = signingConfigs.kuran }
        release { signingConfig = signingConfigs.upload }
    }
}
`;
  if (!t.includes("play-services-location")) t += `
dependencies {
    implementation "com.google.android.gms:play-services-location:21.3.0"
    implementation "com.google.android.play:review:2.0.2"
}
`;
  fs.writeFileSync(g, t);
  console.log("[imza] sabit imza, versionCode " + vc);
}

// Uygulama adi telefonun diline gore: "Kuranim" anlaminda
{
  const N = { "": "My Quran", tr: "Kuranım", uz: "Qur'onim", "b+uz+Cyrl": "Қуръоним", ru: "Мой Коран", en: "My Quran",
    az: "Quranım", kk: "Құраным", tg: "Қуръони ман", ar: "قرآني", fa: "قرآن من", ur: "میرا قرآن",
    id: "Al-Qur'anku", ms: "Al-Quranku", fr: "Mon Coran", de: "Mein Koran", es: "Mi Corán", bs: "Moj Kur'an", sq: "Kurani im",
    bn: "আমার কুরআন", hi: "मेरा क़ुरआन", uk: "Мій Коран", tt: "Минем Коръән" };
  const esc = s => s.replace(/\\/g, "\\\\").replace(/'/g, "\\'").replace(/"/g, '\\"');
  const res = "android/app/src/main/res";
  for (const [q, name] of Object.entries(N)) {
    const dir = res + "/values" + (q ? "-" + q : "");
    fs.mkdirSync(dir, { recursive: true });
    const f = dir + "/strings.xml";
    if (!q && fs.existsSync(f)) {
      let s = fs.readFileSync(f, "utf8");
      s = s.replace(/<string name="app_name">[\s\S]*?<\/string>/, '<string name="app_name">' + esc(name) + '</string>')
           .replace(/<string name="title_activity_main">[\s\S]*?<\/string>/, '<string name="title_activity_main">' + esc(name) + '</string>');
      fs.writeFileSync(f, s);
    } else {
      fs.writeFileSync(f, '<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <string name="app_name">' + esc(name) + '</string>\n    <string name="title_activity_main">' + esc(name) + '</string>\n</resources>\n');
    }
  }
  if (!x.includes('android:label="@string/app_name"')) console.log("[ad] uyari: manifest app_name kullanmiyor");
  console.log("[ad] uygulama adi " + Object.keys(N).length + " dilde");
}
