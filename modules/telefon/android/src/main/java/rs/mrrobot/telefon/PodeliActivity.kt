package rs.mrrobot.telefon

import android.app.Activity
import android.content.ContentResolver
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.os.Bundle
import java.io.File
import java.io.IOException
import java.util.UUID

/** Stavka „Pregled" u meniju Podeli i „Dodaj u Pregled" kad se označi tekst. Sačuva tekst ili sliku i otvori aplikaciju, koja pre upisa sve pokaže korisniku. */
class PodeliActivity : Activity() {
  override fun onCreate(state: Bundle?) {
    super.onCreate(state)
    val key = try { if (intent?.action == Intent.ACTION_SEND || intent?.action == Intent.ACTION_PROCESS_TEXT) Deljeno.save(this, intent) else null } catch (e: Exception) { null }
    // Kad ništa nije pročitano, aplikacija se otvara sa praznim ključem i to kaže.
    startActivity(Intent(Intent.ACTION_VIEW, Uri.parse("pregled://deljeno?k=${key.orEmpty()}")).setPackage(packageName).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
    finish()
  }
}

internal object Deljeno {
  private const val MAX = 15L * 1024 * 1024
  private fun prefs(c: Context) = c.getSharedPreferences("deljeno", Context.MODE_PRIVATE)
  private fun folder(c: Context) = File(c.cacheDir, "deljeno")

  fun save(c: Context, i: Intent): String? {
    folder(c).deleteRecursively()
    val key = UUID.randomUUID().toString()
    @Suppress("DEPRECATION")
    val uri = if (Build.VERSION.SDK_INT >= 33) i.getParcelableExtra(Intent.EXTRA_STREAM, Uri::class.java) else i.getParcelableExtra<Uri>(Intent.EXTRA_STREAM)
    if (i.type?.startsWith("image/") == true && uri != null) {
      // Samo tuđ sadržaj. Bez ove provere bi druga aplikacija mogla da nam podmetne naš privatni fajl.
      if (uri.scheme != ContentResolver.SCHEME_CONTENT || uri.authority.orEmpty().substringAfter('@').startsWith(c.packageName)) return null
      folder(c).mkdirs()
      val file = File(folder(c), key)
      c.contentResolver.openInputStream(uri)?.use { from -> file.outputStream().use { to ->
        val buffer = ByteArray(64 * 1024)
        var all = 0L
        while (true) { val n = from.read(buffer); if (n < 0) break; all += n; if (all > MAX) { file.delete(); throw IOException("prevelika slika") }; to.write(buffer, 0, n) }
      } } ?: return null
      prefs(c).edit().clear().putString(key, "slika").commit()
      return key
    }
    val text = listOf(i.getStringExtra(Intent.EXTRA_SUBJECT), (i.getCharSequenceExtra(Intent.EXTRA_TEXT) ?: i.getCharSequenceExtra(Intent.EXTRA_PROCESS_TEXT))?.toString()).filter { !it.isNullOrBlank() }.distinct().joinToString("\n")
    if (text.isBlank()) return null
    prefs(c).edit().clear().putString(key, "tekst:${text.take(8000)}").commit()
    return key
  }

  fun take(c: Context, key: String): Map<String, String>? {
    val v = prefs(c).getString(key, null) ?: return null
    prefs(c).edit().clear().commit()
    return if (v == "slika") mapOf("uri" to Uri.fromFile(File(folder(c), key)).toString()) else mapOf("text" to v.removePrefix("tekst:"))
  }
}
