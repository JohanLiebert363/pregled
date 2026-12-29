package rs.mrrobot.telefon

import android.app.ActivityManager
import android.app.AlarmManager
import android.app.AppOpsManager
import android.app.usage.UsageEvents
import android.app.usage.UsageStatsManager
import android.bluetooth.BluetoothDevice
import android.bluetooth.BluetoothManager
import android.content.ContentUris
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.content.pm.PackageManager
import android.net.Uri
import android.os.BatteryManager
import android.os.Build
import android.os.PowerManager
import android.os.Process
import android.provider.MediaStore
import android.provider.Settings
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.time.LocalDate
import java.time.LocalTime
import java.time.ZoneId

/** Vreme uz ekran, baterije i fotografije na današnji dan. Samo čita, tek uz dozvolu, i ništa ne čuva ni ne šalje. */
class UredjajModule : Module() {
  private val c: Context get() = requireNotNull(appContext.reactContext)
  private val zone get() = ZoneId.systemDefault()

  private fun usageAllowed(): Boolean {
    val ops = c.getSystemService(Context.APP_OPS_SERVICE) as AppOpsManager
    @Suppress("DEPRECATION")
    return ops.checkOpNoThrow(AppOpsManager.OPSTR_GET_USAGE_STATS, Process.myUid(), c.packageName) == AppOpsManager.MODE_ALLOWED
  }

  /** Koliko je koja aplikacija bila na ekranu. Broji se od prikazivanja do sklanjanja ili gašenja ekrana. */
  private fun screen(from: Long, to: Long): Map<String, Long> {
    val sum = HashMap<String, Long>()
    val events = (c.getSystemService(Context.USAGE_STATS_SERVICE) as UsageStatsManager).queryEvents(from, to) ?: return sum
    var now: String? = null
    var since = from
    fun close(at: Long) { now?.let { sum[it] = (sum[it] ?: 0L) + (at - since).coerceAtLeast(0L) }; now = null }
    val e = UsageEvents.Event()
    while (events.hasNextEvent()) {
      events.getNextEvent(e)
      when (e.eventType) {
        1 -> { close(e.timeStamp); now = e.packageName; since = e.timeStamp } // aktivnost je na ekranu
        2 -> if (e.packageName == now) close(e.timeStamp)
        16, 17, 26 -> close(e.timeStamp) // ekran ugašen, zaključan ili telefon isključen
      }
    }
    close(to)
    val home = c.packageManager.queryIntentActivities(Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_HOME), PackageManager.MATCH_DEFAULT_ONLY).map { it.activityInfo.packageName }
    return sum - home.toSet() - "com.android.systemui"
  }
  private fun label(pkg: String): String = try { c.packageManager.getApplicationLabel(c.packageManager.getApplicationInfo(pkg, 0)).toString() } catch (e: PackageManager.NameNotFoundException) { "" }

  private fun batteries(): List<Map<String, Any>> {
    val out = ArrayList<Map<String, Any>>()
    val own = c.registerReceiver(null, IntentFilter(Intent.ACTION_BATTERY_CHANGED))
    val level = own?.getIntExtra(BatteryManager.EXTRA_LEVEL, -1) ?: -1
    val scale = own?.getIntExtra(BatteryManager.EXTRA_SCALE, 100) ?: 100
    if (level >= 0 && scale > 0) out.add(mapOf("name" to "", "level" to level * 100 / scale, "phone" to true))
    if (Build.VERSION.SDK_INT >= 31 && c.checkSelfPermission("android.permission.BLUETOOTH_CONNECT") != PackageManager.PERMISSION_GRANTED) return out
    try {
      val all = (c.getSystemService(Context.BLUETOOTH_SERVICE) as? BluetoothManager)?.adapter?.bondedDevices.orEmpty()
      for (d in all) {
        // Android ovo nema među javnim funkcijama. Ako je telefon ne da, uređaj se samo ne prikaže.
        val power = try { BluetoothDevice::class.java.getMethod("getBatteryLevel").invoke(d) as? Int ?: -1 } catch (e: ReflectiveOperationException) { -1 }
        if (power in 0..100) out.add(mapOf("name" to (d.name ?: "Bluetooth").take(40), "level" to power, "phone" to false))
      }
    } catch (e: SecurityException) { return out }
    return out
  }

  /** Fotografije snimljene kamerom istog dana ranijih godina. */
  private fun memories(): List<Map<String, Any>> {
    if (Build.VERSION.SDK_INT < 33) return emptyList()
    val out = ArrayList<Map<String, Any>>()
    val today = LocalDate.now(zone)
    for (back in 1L..12L) {
      val day = today.minusYears(back)
      if (day.dayOfMonth != today.dayOfMonth) continue // 29. februar
      val from = day.atStartOfDay(zone).toInstant().toEpochMilli()
      val to = day.plusDays(1).atStartOfDay(zone).toInstant().toEpochMilli()
      c.contentResolver.query(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, arrayOf(MediaStore.Images.Media._ID),
        "${MediaStore.Images.Media.DATE_TAKEN} >= ? AND ${MediaStore.Images.Media.DATE_TAKEN} < ? AND ${MediaStore.Images.Media.RELATIVE_PATH} LIKE 'DCIM/%'",
        arrayOf(from.toString(), to.toString()), "${MediaStore.Images.Media.DATE_TAKEN} ASC")?.use { q ->
        var n = 0
        while (q.moveToNext() && n++ < 6) out.add(mapOf("uri" to ContentUris.withAppendedId(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, q.getLong(0)).toString(), "year" to day.year))
      }
      if (out.size >= 12) break
    }
    return out
  }

  override fun definition() = ModuleDefinition {
    Name("Uredjaj")
    Function("usageAllowed") { usageAllowed() }
    // Da li telefon sme da odloži ili ugasi podsetnike i widgete.
    Function("reminders") {
      val alarms = c.getSystemService(Context.ALARM_SERVICE) as AlarmManager
      val power = c.getSystemService(Context.POWER_SERVICE) as PowerManager
      val apps = c.getSystemService(Context.ACTIVITY_SERVICE) as ActivityManager
      mapOf(
        "exact" to (Build.VERSION.SDK_INT < Build.VERSION_CODES.S || alarms.canScheduleExactAlarms()),
        "awake" to (power.isIgnoringBatteryOptimizations(c.packageName) && !(Build.VERSION.SDK_INT >= Build.VERSION_CODES.P && apps.isBackgroundRestricted)),
      )
    }
    /** Dozvola za tačno vreme. Od Androida 14 je korisnik uključuje sam. */
    Function("exactSettings") {
      try {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) c.startActivity(Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM, Uri.fromParts("package", c.packageName, null)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
        true
      } catch (e: Exception) { false }
    }
    Function("usageSettings") {
      fun open(i: Intent) = try { c.startActivity(i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); true } catch (e: Exception) { false }
      open(Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS, Uri.fromParts("package", c.packageName, null))) || open(Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS))
    }
    /** Otvara jednu od poznatih aplikacija. Nijedna druga ne može da se pokrene odavde. */
    Function("launch") { name: String ->
      val i = APPS[name]?.let { c.packageManager.getLaunchIntentForPackage(it) }
      try { if (i != null) c.startActivity(i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); i != null } catch (e: Exception) { false }
    }
    AsyncFunction("usage") {
      if (!usageAllowed()) return@AsyncFunction null
      val now = System.currentTimeMillis()
      val day = LocalDate.now(zone)
      val today = screen(day.atStartOfDay(zone).toInstant().toEpochMilli(), now)
      val before = screen(day.minusDays(1).atStartOfDay(zone).toInstant().toEpochMilli(), day.minusDays(1).atTime(LocalTime.now(zone)).atZone(zone).toInstant().toEpochMilli())
      mapOf("total" to today.values.sum().toDouble(), "before" to before.values.sum().toDouble(),
        "top" to today.entries.sortedByDescending { it.value }.map { label(it.key) to it.value }.filter { it.first.isNotEmpty() && it.second >= 60_000 }.take(4).map { mapOf("name" to it.first, "ms" to it.second.toDouble()) })
    }
    AsyncFunction("batteries") { batteries() }
    AsyncFunction("memories") { try { memories() } catch (e: SecurityException) { emptyList() } }
  }

  private companion object { val APPS = mapOf("kuca" to "com.samsung.android.oneconnect", "gemini" to "com.google.android.apps.bard") }
}
