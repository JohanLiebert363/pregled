package rs.mrrobot.telefon

import android.net.Uri
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

/** Čita i piše fajl koji je korisnik izabrao u sistemskom prozoru. Dozvola za fajlove zato nije potrebna. */
class KopijaModule : Module() {
  private val files get() = (appContext.reactContext ?: throw Exceptions.ReactContextLost()).contentResolver

  override fun definition() = ModuleDefinition {
    Name("Kopija")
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
        String(bytes)
      }
    }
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

  private companion object { const val MAX = 50 * 1024 * 1024 }
}
