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
import android.view.View
import android.widget.RemoteViews
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import kotlin.math.ceil
import org.json.JSONArray
import org.json.JSONException
import org.json.JSONObject

/**
 * Widget „Rezime dana": prva strana je dan rečima, bez slika, a posle pet sekundi smenjuju je rezime i važna pošta, sa istim sjajem kao pri dnu aplikacije.
 * Strane smenjuje sam početni ekran (ViewFlipper), pa aplikacija za to ne mora da radi. Reči šalje aplikacija za 48 sati unapred, a ovde se bira stavka za sadašnji trenutak.
 */
open class RezimeWidget : AppWidgetProvider() {
  override fun onUpdate(context: Context, manager: AppWidgetManager, ids: IntArray) = ids.forEach { manager.updateAppWidget(it, draw(context, manager.getAppWidgetOptions(it))) }
  override fun onAppWidgetOptionsChanged(context: Context, manager: AppWidgetManager, id: Int, options: Bundle) = manager.updateAppWidget(id, draw(context, options))

  companion object {
    private const val ROW = 26
    private fun prefs(c: Context) = c.getSharedPreferences("rezime_widget", Context.MODE_PRIVATE)
    private fun ids(c: Context) = AppWidgetManager.getInstance(c).getAppWidgetIds(ComponentName(c.packageName, "rs.mrrobot.pregled.RezimeDanaProvider"))

    fun placed(c: Context): Boolean = ids(c).isNotEmpty()
    fun save(c: Context, data: String) {
      // Bez polja „mail" pošta nije ni čitana, pa ostaje ono što je već bilo na widgetu.
      val next = JSONObject(data)
      if (!next.has("mail")) next.put("mail", try { JSONObject(prefs(c).getString("dan", null) ?: "{}").optString("mail") } catch (e: JSONException) { "" })
      prefs(c).edit().putString("dan", next.toString()).apply()
      val manager = AppWidgetManager.getInstance(c)
      ids(c).forEach { manager.updateAppWidget(it, draw(c, manager.getAppWidgetOptions(it))) }
    }

    private fun color(s: String, other: Int): Int = try { if (s.isEmpty()) other else Color.parseColor(s) } catch (e: IllegalArgumentException) { other }
    private fun JSONArray?.texts(): List<String> = (0 until (this?.length() ?: 0)).map { this!!.optString(it) }.filter { it.isNotBlank() }
    private fun JSONArray?.objects(): List<JSONObject> = (0 until (this?.length() ?: 0)).mapNotNull { this!!.optJSONObject(it) }

    private fun open(c: Context, page: String): PendingIntent = PendingIntent.getActivity(
      c, 0, Intent(Intent.ACTION_VIEW, Uri.parse("pregled://$page")).setPackage(c.packageName).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK), PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)

    /** Najveća slova sa kojima ceo tekst staje, i koliko redova ima. Reč se ne lomi na pola. */
    private fun fit(text: String, width: Int, height: Int, sizes: IntArray, scale: Float): Pair<Int, Int> {
      val word = text.split(' ').maxOfOrNull { it.length } ?: 0
      fun lines(f: Int) = ceil(text.length / maxOf(1.0, Math.floor(width / (f * scale * 0.54)))).toInt()
      val f = sizes.firstOrNull { lines(it) * it * scale * 1.22 <= height && word * it * scale * 0.56 <= width } ?: sizes.last()
      return f to maxOf(1, minOf(lines(f) + 1, (height / (f * scale * 1.22)).toInt()))
    }

    private fun draw(c: Context, options: Bundle): RemoteViews {
      val d = try { JSONObject(prefs(c).getString("dan", null) ?: "{}") } catch (e: JSONException) { JSONObject() }
      // Uspravan telefon: najmanja širina i najveća visina.
      val w = options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 0).let { if (it > 0) it else 320 }
      val h = options.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, 0).let { if (it > 0) it else 150 }
      val now = System.currentTimeMillis()
      val entries = d.optJSONArray("entries").objects()
      val e = entries.lastOrNull { it.optLong("min") * 60_000 <= now } ?: entries.firstOrNull() ?: JSONObject()
      val dark = when (d.optString("mode")) {
        "light" -> false
        "dark" -> true
        "sys" -> c.resources.configuration.uiMode and Configuration.UI_MODE_NIGHT_MASK == Configuration.UI_MODE_NIGHT_YES
        else -> e.optInt("n") == 1 || entries.isEmpty()
      }
      val look = Look(if (dark) Color.WHITE else Color.parseColor("#121214"), if (dark) Color.parseColor("#A6A6AB") else Color.parseColor("#595C63"),
        color(d.optString(if (dark) "acc" else "accL"), Color.parseColor(if (dark) "#E4F91C" else "#5B6600")), d.optString("glow"))

      val v = RemoteViews(c.packageName, R.layout.rezime_widget)
      v.setInt(R.id.rezime_podloga, "setColorFilter", if (dark) Color.parseColor("#0F0F10") else Color.WHITE)
      v.setInt(R.id.rezime_podloga, "setImageAlpha", d.optInt("back", 255))
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) v.setViewOutlinePreferredRadius(android.R.id.background, d.optInt("round", 24).toFloat(), TypedValue.COMPLEX_UNIT_DIP)

      v.removeAllViews(R.id.rezime_strane)
      v.addView(R.id.rezime_strane, day(c, e, look, w, h))
      val ai = d.optJSONObject("ai")
      val fresh = ai != null && now < ai.optLong("until")
      val words = d.optJSONObject("words") ?: JSONObject()
      var count = 1
      (if (fresh) ai!!.optJSONArray("pages") else e.optJSONArray("tip")).texts().take(3).forEach { count++; v.addView(R.id.rezime_strane, page(c, it, words.optString("sum"), "pregled", look, w, h)) }
      d.optString("mail").let { if (it.isNotBlank()) { count++; v.addView(R.id.rezime_strane, page(c, it, words.optString("mail"), "posta", look, w, h)) } }
      if (count < 2) v.setInt(R.id.rezime_strane, "setFlipInterval", 3_600_000) // jedna strana ne treba da trepće
      return v
    }

    private class Look(val on: Int, val soft: Int, val accent: Int, val glow: String)

    private fun RemoteViews.pad(c: Context, id: Int, w: Int, h: Int) {
      val px = c.resources.displayMetrics.density
      val side = ((if (w < 200) 12 else 18) * px).toInt()
      val top = ((if (h < 80) 8 else 14) * px).toInt()
      setViewPadding(id, side, top, side, top)
    }
    private fun RemoteViews.say(id: Int, text: String, color: Int, size: Int, lines: Int) {
      setTextViewText(id, text); setTextColor(id, color); setTextViewTextSize(id, TypedValue.COMPLEX_UNIT_SP, size.toFloat()); setInt(id, "setMaxLines", lines)
    }

    /** Dan rečima: datum i vreme, rečenica, naredne obaveze i koliko je završeno. */
    private fun day(c: Context, e: JSONObject, look: Look, w: Int, h: Int): RemoteViews {
      val scale = c.resources.configuration.fontScale
      val width = w - 2 * (if (w < 200) 12 else 18)
      val height = h - 2 * (if (h < 80) 8 else 14)
      val v = RemoteViews(c.packageName, R.layout.rezime_dan)
      v.pad(c, R.id.rezime_dan, w, h)
      v.setOnClickPendingIntent(R.id.rezime_dan, open(c, "pregled"))
      val weather = if (e.has("t")) "${e.optInt("t")}°${if (w >= 300 && e.optString("w").isNotEmpty()) " ${e.optString("w")}" else ""}" else ""
      val date = e.optString("date").ifEmpty { e.optString("hello") }
      val head = h >= 100 && (date.isNotEmpty() || weather.isNotEmpty())
      val done = e.optString("sum")
      val foot = done.isNotEmpty() && h >= 170
      val lead = e.optString("lead").ifEmpty { "Dodirni da učitaš svoj dan." }.let { if (!head && weather.isNotEmpty()) "${e.optInt("t")}° $it" else it }
      val rows = e.optJSONArray("rows").objects()
      val room = height - (if (head) 24 else 0) - (if (foot) 24 else 0)
      val want = if (rows.isNotEmpty() && room >= 110) room - minOf(rows.size, 2) * ROW - 8 else room
      val (size, lines) = fit(lead, width, want, if (w >= 280) intArrayOf(26, 22, 19, 17, 15, 13) else intArrayOf(19, 17, 15, 13), scale)
      val show = maxOf(0, minOf(rows.size, ((room - lines * size * scale * 1.22 - 8) / ROW).toInt()))

      v.setViewVisibility(R.id.rezime_glava, if (head) View.VISIBLE else View.GONE)
      v.say(R.id.rezime_datum, date, look.soft, 14, 1)
      v.say(R.id.rezime_vreme, weather, look.accent, 15, 1)
      v.say(R.id.rezime_recenica, lead, look.on, size, lines)
      v.setViewVisibility(R.id.rezime_zavrseno, if (foot) View.VISIBLE else View.GONE)
      v.say(R.id.rezime_zavrseno, done, look.soft, 14, 1)
      v.removeAllViews(R.id.rezime_redovi)
      rows.take(show).forEachIndexed { i, r ->
        val row = RemoteViews(c.packageName, R.layout.rezime_red)
        val rest = rows.size - show
        row.say(R.id.rezime_red_vreme, r.optString("time").ifEmpty { "•" }, look.accent, 15, 1)
        row.say(R.id.rezime_red_naslov, r.optString("title"), look.on, 15, 1)
        row.say(R.id.rezime_red_jos, if (rest > 0 && i == show - 1) "+$rest" else "", look.soft, 14, 1)
        v.addView(R.id.rezime_redovi, row)
      }
      return v
    }

    /** Rezime ili pošta, preko sjaja koji se talasa. */
    private fun page(c: Context, text: String, title: String, opens: String, look: Look, w: Int, h: Int): RemoteViews {
      val v = RemoteViews(c.packageName, R.layout.rezime_ai)
      v.pad(c, R.id.rezime_ai_sadrzaj, w, h)
      v.setOnClickPendingIntent(R.id.rezime_ai, open(c, opens))
      val head = h >= 100 && title.isNotEmpty()
      v.setViewVisibility(R.id.rezime_ai_glava, if (head) View.VISIBLE else View.GONE)
      v.setInt(R.id.rezime_iskra, "setColorFilter", look.accent)
      v.say(R.id.rezime_naslov, title, look.soft, 14, 1)
      val (size, lines) = fit(text, w - 2 * (if (w < 200) 12 else 18), h - 2 * (if (h < 80) 8 else 14) - (if (head) 24 else 0), if (w >= 280) intArrayOf(24, 21, 19, 17, 15, 13, 12) else intArrayOf(18, 16, 14, 12), c.resources.configuration.fontScale)
      v.say(R.id.rezime_tekst, text, look.on, size, lines)
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
        if (look.glow.isNotEmpty()) v.setColorStateList(R.id.rezime_sjaj, "setIndeterminateTintList", ColorStateList.valueOf(color(look.glow, look.accent)))
      } else { // stariji Android ne seče uglove, pa se sjaj odmakne od njih
        val gap = (14 * c.resources.displayMetrics.density).toInt()
        v.setViewPadding(R.id.rezime_sjaj, gap, 0, gap, 0)
      }
      return v
    }
  }
}

class RezimeWidgetModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("RezimeWidget")
    Function("update") { data: String -> appContext.reactContext?.let { RezimeWidget.save(it, data) } }
    Function("placed") { appContext.reactContext?.let { RezimeWidget.placed(it) } ?: false }
  }
}
