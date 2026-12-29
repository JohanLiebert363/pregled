package rs.mrrobot.telefon

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.res.ColorStateList
import android.content.res.Configuration
import android.graphics.Color
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.util.TypedValue
import android.widget.RemoteViews
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.security.MessageDigest
import java.util.Calendar
import java.util.UUID
import org.json.JSONObject

/** Widget za asistenta. Reči i izgled šalje aplikacija, a ovde se crta, jer se tema menja i kad je ona zatvorena. */
class AsistentWidget : AppWidgetProvider() {
  override fun onUpdate(context: Context, manager: AppWidgetManager, ids: IntArray) = ids.forEach { manager.updateAppWidget(it, draw(context, manager.getAppWidgetOptions(it))) }
  override fun onAppWidgetOptionsChanged(context: Context, manager: AppWidgetManager, id: Int, options: Bundle) = manager.updateAppWidget(id, draw(context, options))

  companion object {
    private val TEXTS = intArrayOf(R.id.asistent_rec1, R.id.asistent_rec2, R.id.asistent_rec3, R.id.asistent_rec4)
    private fun prefs(c: Context) = c.getSharedPreferences("asistent_widget", Context.MODE_PRIVATE)

    /** Ključ koji dokazuje da je slušanje traženo sa ovog widgeta, a ne iz tuđe veze. */
    fun key(c: Context): String = prefs(c).getString("kljuc", null) ?: UUID.randomUUID().toString().also { prefs(c).edit().putString("kljuc", it).apply() }

    fun save(c: Context, data: String) {
      if (prefs(c).getString("izgled", null) == data) return
      prefs(c).edit().putString("izgled", data).apply()
      val manager = AppWidgetManager.getInstance(c)
      manager.getAppWidgetIds(ComponentName(c, AsistentWidget::class.java)).forEach { manager.updateAppWidget(it, draw(c, manager.getAppWidgetOptions(it))) }
    }

    private fun open(c: Context, query: String): PendingIntent = PendingIntent.getActivity(
      c, 0, Intent(Intent.ACTION_VIEW, Uri.parse("pregled://asistent?$query")).setPackage(c.packageName).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK),
      PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)

    private fun dark(c: Context, d: JSONObject): Boolean = when (d.optString("mode")) {
      "light" -> false
      "dark" -> true
      "sys" -> c.resources.configuration.uiMode and Configuration.UI_MODE_NIGHT_MASK == Configuration.UI_MODE_NIGHT_YES
      else -> { // od izlaska do zalaska sunca je svetla, a bez prognoze od 7 do 19
        val now = System.currentTimeMillis()
        val sun = d.optJSONArray("sun")
        val today = (0 until (sun?.length() ?: 0)).mapNotNull { sun?.optJSONArray(it) }.firstOrNull { sameDay(it.optLong(0), now) }
        if (today != null) now < today.optLong(0) || now >= today.optLong(1) else Calendar.getInstance().get(Calendar.HOUR_OF_DAY).let { it < 7 || it >= 19 }
      }
    }
    private fun sameDay(a: Long, b: Long): Boolean {
      val x = Calendar.getInstance().apply { timeInMillis = a }
      val y = Calendar.getInstance().apply { timeInMillis = b }
      return x.get(Calendar.YEAR) == y.get(Calendar.YEAR) && x.get(Calendar.DAY_OF_YEAR) == y.get(Calendar.DAY_OF_YEAR)
    }
    private fun color(s: String, other: Int): Int = try { if (s.isEmpty()) other else Color.parseColor(s) } catch (e: IllegalArgumentException) { other }

    private fun draw(c: Context, options: Bundle): RemoteViews {
      val d = try { JSONObject(prefs(c).getString("izgled", null) ?: "{}") } catch (e: org.json.JSONException) { JSONObject() }
      // Uspravan telefon: najmanja širina i najveća visina.
      val w = options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 0).let { if (it > 0) it else 300 }
      val h = options.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, 0).let { if (it > 0) it else 150 }
      val small = w < 150
      val v = RemoteViews(c.packageName, if (small) R.layout.asistent_widget_dugme else if (h < 104) R.layout.asistent_widget_red else R.layout.asistent_widget)
      val dark = dark(c, d)
      val on = if (dark) Color.WHITE else Color.parseColor("#121214")
      val accent = color(d.optString("accent"), Color.parseColor("#E4F91C"))
      val ink = if (0.299 * Color.red(accent) + 0.587 * Color.green(accent) + 0.114 * Color.blue(accent) > 130) Color.parseColor("#101102") else Color.WHITE

      v.setInt(R.id.asistent_podloga, "setColorFilter", if (dark) Color.parseColor("#161618") else Color.WHITE)
      v.setInt(R.id.asistent_podloga, "setImageAlpha", d.optInt("back", 255))
      v.setInt(R.id.asistent_krug, "setColorFilter", accent)
      v.setInt(R.id.asistent_mikrofon, "setColorFilter", ink)
      v.setContentDescription(R.id.asistent_govori, d.optString("talk").ifEmpty { "Govori" })
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
        v.setViewOutlinePreferredRadius(android.R.id.background, d.optInt("round", 24).toFloat(), TypedValue.COMPLEX_UNIT_DIP)
        val glow = d.optString("glow")
        if (glow.isNotEmpty()) v.setColorStateList(R.id.asistent_sjaj, "setIndeterminateTintList", ColorStateList.valueOf(color(glow, accent)))
      } else { // stariji Android ne seče uglove, pa se sjaj odmakne od njih
        val gap = (14 * c.resources.displayMetrics.density).toInt()
        v.setViewPadding(R.id.asistent_sjaj, gap, 0, gap, 0)
      }

      v.setOnClickPendingIntent(android.R.id.background, open(c, "pisi=1"))
      v.setOnClickPendingIntent(R.id.asistent_govori, open(c, "govori=${key(c)}"))
      if (small) return v
      v.setOnClickPendingIntent(R.id.asistent_pitaj, open(c, "pisi=1"))
      val says = d.optJSONArray("says")
      TEXTS.forEachIndexed { i, id ->
        val text = says?.optString(i).orEmpty()
        if (text.isNotEmpty()) v.setTextViewText(id, text)
        v.setTextColor(id, on)
        // Prva rečenica je pitanje, a ostale su primeri: dodir ih upiše u polje, a šalje ih tek korisnik.
        v.setOnClickPendingIntent(id, open(c, if (i > 0 && text.isNotEmpty()) "upit=${Uri.encode(text)}" else "pisi=1"))
      }
      if (h >= 104) {
        v.setInt(R.id.asistent_polje, "setColorFilter", if (dark) Color.BLACK else Color.WHITE)
        v.setInt(R.id.asistent_polje, "setImageAlpha", if (dark) 110 else 170)
        v.setTextColor(R.id.asistent_nagovestaj, on)
        d.optString("hint").let { if (it.isNotEmpty()) v.setTextViewText(R.id.asistent_nagovestaj, it) }
      }
      return v
    }
  }
}

class AsistentWidgetModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("AsistentWidget")
    Function("update") { data: String -> appContext.reactContext?.let { AsistentWidget.save(it, data) } }
    Function("check") { key: String -> appContext.reactContext?.let { MessageDigest.isEqual(AsistentWidget.key(it).toByteArray(), key.toByteArray()) } ?: false }
  }
}
