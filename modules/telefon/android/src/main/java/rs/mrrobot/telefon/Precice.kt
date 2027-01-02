package rs.mrrobot.telefon

import android.app.PendingIntent
import android.app.StatusBarManager
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.pm.ShortcutInfo
import android.content.pm.ShortcutManager
import android.graphics.drawable.Icon
import android.net.Uri
import android.os.Build
import android.service.quicksettings.Tile
import android.service.quicksettings.TileService
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import org.json.JSONArray

/** Nova obaveza sa pločice u brzim podešavanjima. Pločica ništa ne čita, samo otvara polje za upis. */
class NovaObavezaPlocica : TileService() {
  override fun onStartListening() {
    super.onStartListening()
    val tile = qsTile ?: return
    tile.state = Tile.STATE_INACTIVE
    Precice.label(this)?.let { tile.label = it }
    tile.updateTile()
  }

  @Suppress("DEPRECATION", "StartActivityAndCollapseDeprecated")
  override fun onClick() {
    super.onClick()
    val open = Runnable {
      val intent = Precice.open(this, "dodaj")
      if (Build.VERSION.SDK_INT >= 34) startActivityAndCollapse(PendingIntent.getActivity(this, 41, intent, PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT))
      else startActivityAndCollapse(intent)
    }
    if (isLocked) unlockAndRun(open) else open.run()
  }
}

internal object Precice {
  private val LINK = Regex("^[a-z]{2,20}$")
  private fun prefs(c: Context) = c.getSharedPreferences("precice", Context.MODE_PRIVATE)
  fun open(c: Context, where: String): Intent = Intent(Intent.ACTION_VIEW, Uri.parse("pregled://$where")).setPackage(c.packageName).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
  fun label(c: Context): String? = prefs(c).getString("nova", null)

  /** [{ id, label, icon }], redom kojim treba da stoje. Prva je nova obaveza, i njen naziv ide i na pločicu. */
  fun set(c: Context, data: String) {
    val all = JSONArray(data)
    val m = c.getSystemService(ShortcutManager::class.java) ?: return
    val out = ArrayList<ShortcutInfo>()
    for (i in 0 until minOf(all.length(), m.maxShortcutCountPerActivity, 4)) {
      val q = all.getJSONObject(i)
      val id = q.getString("id")
      val label = q.getString("label").trim()
      if (!LINK.matches(id) || label.isEmpty()) continue
      if (id == "dodaj") prefs(c).edit().putString("nova", label).apply()
      val icon = when (q.optString("icon")) { "plus" -> R.drawable.precica_plus; "glas" -> R.drawable.precica_glas; else -> R.drawable.precica_alat }
      out.add(ShortcutInfo.Builder(c, id).setShortLabel(label).setLongLabel(label).setIcon(Icon.createWithResource(c, icon)).setIntent(open(c, id)).setRank(i).build())
    }
    m.dynamicShortcuts = out
  }
}

class PreciceModule : Module() {
  private val c: Context get() = requireNotNull(appContext.reactContext)

  override fun definition() = ModuleDefinition {
    Name("Precice")
    Function("set") { data: String -> try { Precice.set(c, data); true } catch (e: Exception) { false } }
    /** Od Androida 13 sistem sam pita da li pločica da se doda. Na starijem je korisnik prevlači ručno. */
    // Podaci widgeta onakvi kakve ih je expo-widgets sačuvao, sa kvačicama stavljenim dok aplikacija nije radila.
    Function("widget") { name: String -> c.getSharedPreferences("expo.modules.widgets", Context.MODE_PRIVATE).getString("__expo_widgets_${name}_props", null) }
    Function("canAddTile") { Build.VERSION.SDK_INT >= 33 }
    Function("addTile") {
      if (Build.VERSION.SDK_INT < 33) return@Function false
      try {
        val bar = c.getSystemService(StatusBarManager::class.java)
        val name = Precice.label(c) ?: c.getString(R.string.nova_obaveza)
        bar.requestAddTileService(ComponentName(c, NovaObavezaPlocica::class.java), name, Icon.createWithResource(c, R.drawable.plocica_plus), c.mainExecutor) { }
        true
      } catch (e: Exception) { false }
    }
  }
}
