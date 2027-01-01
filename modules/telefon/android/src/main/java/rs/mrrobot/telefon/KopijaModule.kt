package rs.mrrobot.telefon

import android.app.Activity
import android.content.Intent
import android.net.Uri
import expo.modules.kotlin.Promise
import expo.modules.kotlin.exception.CodedException
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

/** Čita i piše fajl koji je korisnik izabrao u sistemskom prozoru. Dozvola za fajlove zato nije potrebna. */
class KopijaModule : Module() {
  private val files get() = (appContext.reactContext ?: throw Exceptions.ReactContextLost()).contentResolver

  private var waiting: Promise? = null

  /** Uz pogrešnu vrstu sistem na naziv doda još jedan nastavak. */
  private fun kindOf(name: String) = when (name.substringAfterLast('.')) {
    "csv" -> "text/csv"
    "ics" -> "text/calendar"
    "txt" -> "text/plain"
    else -> "application/json"
  }

  override fun definition() = ModuleDefinition {
    Name("Kopija")
    // Vraća adresu izabranog fajla ili null ako je korisnik odustao. expo-intent-launcher ovde ne
    // pomaže: umesto adrese vraća ceo Intent kao tekst.
    AsyncFunction("choose") { title: String?, promise: Promise ->
      val intent = if (title != null)
        Intent(Intent.ACTION_CREATE_DOCUMENT).setType(kindOf(title)).putExtra(Intent.EXTRA_TITLE, title)
      else Intent(Intent.ACTION_OPEN_DOCUMENT).setType("*/*") // neke aplikacije za fajlove ne prepoznaju .json
      waiting?.resolve(null)
      waiting = null
      try {
        appContext.throwingActivity.startActivityForResult(intent.addCategory(Intent.CATEGORY_OPENABLE), REQUEST)
        waiting = promise
      } catch (e: Exception) {
        promise.reject(CodedException("ERR_KOPIJA", "Izbor fajla nije otvoren", e))
      }
    }
    OnActivityResult { _, result ->
      if (result.requestCode == REQUEST) {
        waiting?.resolve(if (result.resultCode == Activity.RESULT_OK) result.data?.data?.toString() else null)
        waiting = null
      }
    }
    AsyncFunction("write") { uri: String, text: String ->
      // "wt" briše stari sadržaj ako je izabran postojeći fajl.
      val out = files.openOutputStream(chosen(uri), "wt") ?: throw IllegalStateException("Fajl nije otvoren")
      out.use { it.write(text.toByteArray()) }
    }
    AsyncFunction("read") { uri: String ->
      val input = files.openInputStream(chosen(uri)) ?: throw IllegalStateException("Fajl nije otvoren")
      input.use { stream ->
        val bytes = stream.readNBytesCompat(MAX + 1)
        if (bytes.size > MAX) throw IllegalStateException("Fajl je prevelik")
        textOf(bytes)
      }
    }
  }

  /** Izvodi banaka često nisu UTF-8: stariji programi čuvaju windows-1250, a neki UTF-16. */
  private fun textOf(bytes: ByteArray): String {
    val wide = bytes.size > 1 && (bytes[0].toInt() and 0xff).let { a -> val b = bytes[1].toInt() and 0xff; a == 0xff && b == 0xfe || a == 0xfe && b == 0xff }
    if (wide) return String(bytes, Charsets.UTF_16)
    return try { Charsets.UTF_8.newDecoder().decode(java.nio.ByteBuffer.wrap(bytes)).toString() }
    catch (_: java.nio.charset.CharacterCodingException) { String(bytes, java.nio.charset.Charset.forName("windows-1250")) }
  }

  private fun chosen(uri: String): Uri = Uri.parse(uri).also { require(it.scheme == "content") { "Nije izabran fajl" } }

  private fun java.io.InputStream.readNBytesCompat(limit: Int): ByteArray {
    val out = java.io.ByteArrayOutputStream()
    val part = ByteArray(64 * 1024)
    while (out.size() < limit) {
      val n = read(part, 0, minOf(part.size, limit - out.size()))
      if (n < 0) break
      out.write(part, 0, n)
    }
    return out.toByteArray()
  }

  private companion object {
    const val MAX = 50 * 1024 * 1024
    const val REQUEST = 7341
  }
}
