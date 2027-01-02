package rs.mrrobot.telefon

import android.Manifest
import android.app.AlarmManager
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.Typeface
import android.net.Uri
import android.os.Build
import android.provider.Settings
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import androidx.core.content.ContextCompat
import androidx.core.graphics.drawable.IconCompat
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import org.json.JSONArray
import org.json.JSONObject

/**
 * Pregled na dnu zaključanog ekrana. To je "Live Update" obaveštenje: Samsung ga prikazuje u Now Bar-u, a telefoni pre Androida 16
 * kao stalno obaveštenje. Aplikacija ostavi stavke za naredna dva dana, a sat telefona ih menja i dok je zatvorena.
 */
object Traka {
  private const val CHANNEL = "traka"
  private const val NOTE = 7301
  const val NEXT = "rs.mrrobot.telefon.NEXT"
  const val CLOSED = "rs.mrrobot.telefon.CLOSED"
  private const val HALF_DAY = 12 * 3600_000L

  private fun prefs(c: Context) = c.getSharedPreferences("traka", Context.MODE_PRIVATE)
  private fun broadcast(c: Context, action: String) =
    PendingIntent.getBroadcast(c, 0, Intent(c, TrakaReceiver::class.java).setAction(action), PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)
  private fun open(c: Context, screen: String): PendingIntent = PendingIntent.getActivity(
    c, 0, Intent(Intent.ACTION_VIEW, Uri.parse("pregled://$screen")).setPackage(c.packageName).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK),
    PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)

  fun show(c: Context, entries: String) {
    prefs(c).edit().putString("entries", entries).apply()
    refresh(c)
  }

  fun hide(c: Context) {
    prefs(c).edit().clear().apply()
    c.getSystemService(AlarmManager::class.java).cancel(broadcast(c, NEXT))
    NotificationManagerCompat.from(c).cancel(NOTE)
  }

  /** Skinuto obaveštenje se ne vraća odmah, nego tek u sledećem delu dana. */
  fun closed(c: Context) = prefs(c).edit().putString("closedSlot", current(c)?.optString("slot")).putLong("closedAt", System.currentTimeMillis()).apply()

  private fun list(c: Context): List<JSONObject> = try {
    val a = JSONArray(prefs(c).getString("entries", null) ?: "[]")
    List(a.length()) { a.getJSONObject(it) }
  } catch (e: Exception) { emptyList() }
  private fun current(c: Context): JSONObject? = list(c).lastOrNull { it.getLong("at") <= System.currentTimeMillis() }

  fun refresh(c: Context) {
    val now = System.currentTimeMillis()
    val all = list(c)
    val e = all.lastOrNull { it.getLong("at") <= now }
    all.firstOrNull { it.getLong("at") > now }?.let { c.getSystemService(AlarmManager::class.java).set(AlarmManager.RTC, it.getLong("at"), broadcast(c, NEXT)) }
    val p = prefs(c)
    val closed = e != null && p.getString("closedSlot", null) == e.optString("slot") && now - p.getLong("closedAt", 0) < HALF_DAY
    // Stavka bez naslova znači da su podaci zastareli.
    if (e == null || closed || e.optString("title").isEmpty()) return NotificationManagerCompat.from(c).cancel(NOTE)
    if (Build.VERSION.SDK_INT >= 33 && ContextCompat.checkSelfPermission(c, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) return
    NotificationManagerCompat.from(c).notify(NOTE, build(c, e))
  }

  /** Da li telefon ovoj aplikaciji dozvoljava "Live Update" obaveštenja. */
  fun live(c: Context) = Build.VERSION.SDK_INT >= 36 && c.getSystemService(NotificationManager::class.java).canPostPromotedNotifications()

  /** Temperatura kao sličica. Telefon od sličice uzima samo oblik, a boju bira sam. */
  private fun number(text: String): IconCompat {
    val size = 96f; val bitmap = Bitmap.createBitmap(size.toInt(), size.toInt(), Bitmap.Config.ARGB_8888)
    val paint = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = Color.WHITE; typeface = Typeface.create("sans-serif-condensed", Typeface.BOLD); textAlign = Paint.Align.CENTER; textSize = 84f }
    val wide = paint.measureText(text)
    if (wide > size) paint.textSize *= size / wide
    Canvas(bitmap).drawText(text, size / 2, size / 2 - (paint.ascent() + paint.descent()) / 2, paint)
    return IconCompat.createWithBitmap(bitmap)
  }

  private fun base(c: Context, e: JSONObject): NotificationCompat.Builder {
    // U Now Bar-u temperatura piše pored sličice vremena. Gde toga nema, sama temperatura je sličica pored sata. Bez prognoze ostaje znak aplikacije.
    val chip = e.optString("chip")
    val weather = e.optString("icon").takeIf { it.isNotEmpty() }?.let { c.resources.getIdentifier(it, "drawable", c.packageName) } ?: 0
    val icon = if (weather != 0) weather else c.resources.getIdentifier("notification_icon", "drawable", c.packageName)
    val color = try { Color.parseColor(e.optString("color")) } catch (x: IllegalArgumentException) { 0xFFE4F91C.toInt() }
    val b = NotificationCompat.Builder(c, CHANNEL)
    if (chip.isNotEmpty() && !live(c)) b.setSmallIcon(number(chip)) else b.setSmallIcon(if (icon != 0) icon else c.applicationInfo.icon)
    // Temperatura nije tajna, pa ide i u verziju za zaključan ekran na kome je sadržaj sakriven.
    b.extras.putBoolean("android.requestPromotedOngoing", true)
    if (chip.isNotEmpty()) b.extras.putCharSequence("android.shortCriticalText", chip)
    return b
      .setColor(color)
      .setContentTitle(e.getString("title"))
      .setShowWhen(false)
      .setOngoing(true)
      .setOnlyAlertOnce(true)
      .setCategory(NotificationCompat.CATEGORY_STATUS)
      .setContentIntent(open(c, "pregled"))
  }

  private fun build(c: Context, e: JSONObject): Notification {
    // Zvuk i vibracija su isključeni, ali važnost ostaje obična: tiha obaveštenja telefon ume da sakrije sa zaključanog ekrana.
    c.getSystemService(NotificationManager::class.java).createNotificationChannel(
      NotificationChannel(CHANNEL, e.optString("channel").ifEmpty { "Traka na zaključanom ekranu" }, NotificationManager.IMPORTANCE_DEFAULT).apply { setSound(null, null); enableVibration(false); setShowBadge(false) })
    val b = base(c, e)
      .setContentText(e.optString("text"))
      .setStyle(NotificationCompat.BigTextStyle().bigText(e.optString("more").ifEmpty { e.optString("text") }))
      .setDeleteIntent(broadcast(c, CLOSED))
      .addAction(0, e.optString("tasks").ifEmpty { "Obaveze" }, open(c, "obaveze"))
      .addAction(0, e.optString("ask").ifEmpty { "Pitaj AI" }, open(c, "asistent"))
      // Ako telefon krije osetljiva obaveštenja, na zaključanom ekranu ostaje samo vreme, bez obaveza.
      .setVisibility(NotificationCompat.VISIBILITY_PRIVATE)
      .setPublicVersion(base(c, e).build())
    val photo = e.optString("photo").takeIf { it.isNotEmpty() }?.let { c.resources.getIdentifier(it, "drawable", c.packageName) } ?: 0
    if (photo != 0) b.setLargeIcon(BitmapFactory.decodeResource(c.resources, photo, BitmapFactory.Options().apply { inSampleSize = 4 }))
    return b.build()
  }
}

class TrakaReceiver : BroadcastReceiver() {
  override fun onReceive(c: Context, i: Intent) = if (i.action == Traka.CLOSED) Traka.closed(c) else Traka.refresh(c)
}

class TrakaModule : Module() {
  private val context: Context get() = appContext.reactContext ?: throw Exceptions.ReactContextLost()

  override fun definition() = ModuleDefinition {
    Name("Traka")
    Function("show") { entries: String -> Traka.show(context, entries) }
    Function("hide") { Traka.hide(context) }
    Function("state") {
      val notes = NotificationManagerCompat.from(context).areNotificationsEnabled()
      mapOf("notes" to notes, "live" to Traka.live(context), "sdk" to Build.VERSION.SDK_INT, "samsung" to Build.MANUFACTURER.equals("samsung", true))
    }
    Function("settings") {
      val go = { action: String -> context.startActivity(Intent(action).putExtra(Settings.EXTRA_APP_PACKAGE, context.packageName).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)) }
      try { go("android.settings.APP_NOTIFICATION_PROMOTION_SETTINGS") } catch (e: Exception) { go(Settings.ACTION_APP_NOTIFICATION_SETTINGS) }
    }
    // Dok opcije za programere nisu otključane, telefon ih ne otvara, pa se otvara stranica na kojoj se otključavaju.
    Function("developer") {
      val on = Settings.Global.getInt(context.contentResolver, Settings.Global.DEVELOPMENT_SETTINGS_ENABLED, 0) == 1
      val go = { action: String -> context.startActivity(Intent(action).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)) }
      try { go(if (on) Settings.ACTION_APPLICATION_DEVELOPMENT_SETTINGS else Settings.ACTION_DEVICE_INFO_SETTINGS) } catch (e: Exception) { go(Settings.ACTION_SETTINGS) }
      on
    }
  }
}
