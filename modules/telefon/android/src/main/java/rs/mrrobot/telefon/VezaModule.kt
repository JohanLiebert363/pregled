package rs.mrrobot.telefon

import expo.modules.kotlin.functions.Coroutine
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.io.IOException
import java.net.InetSocketAddress
import java.net.Socket
import java.util.concurrent.ConcurrentHashMap
import java.util.concurrent.atomic.AtomicInteger
import javax.net.ssl.HttpsURLConnection
import javax.net.ssl.SSLSocket
import javax.net.ssl.SSLSocketFactory
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

/**
 * Veza sa serverom za poštu, uvek preko TLS-a na portu 993. Protokol je u src/imap.ts, a ovde prolaze samo bajtovi:
 * svaki znak teksta je jedan bajt. Ništa se ne upisuje u dnevnik.
 */
class VezaModule : Module() {
  private val open = ConcurrentHashMap<Int, SSLSocket>()
  private val count = AtomicInteger()

  override fun definition() = ModuleDefinition {
    Name("Veza")

    AsyncFunction("open") Coroutine { host: String -> withContext(Dispatchers.IO) { connect(host) } }

    // Prazan tekst znači da je server zatvorio vezu.
    AsyncFunction("read") Coroutine { id: Int ->
      withContext(Dispatchers.IO) {
        val part = ByteArray(16 * 1024)
        val n = socket(id).inputStream.read(part)
        if (n < 0) "" else String(part, 0, n, Charsets.ISO_8859_1)
      }
    }

    AsyncFunction("write") Coroutine { id: Int, data: String ->
      withContext(Dispatchers.IO) {
        socket(id).outputStream.run { write(data.toByteArray(Charsets.ISO_8859_1)); flush() }
      }
    }

    Function("close") { id: Int -> shut(open.remove(id)) }

    OnDestroy { open.keys.toList().forEach { shut(open.remove(it)) } }
  }

  private fun socket(id: Int) = open[id] ?: throw IOException("Veza je zatvorena")

  private fun connect(host: String): Int {
    val plain = Socket()
    try {
      plain.connect(InetSocketAddress(host, PORT), WAIT)
      plain.soTimeout = WAIT
      val tls = (SSLSocketFactory.getDefault() as SSLSocketFactory).createSocket(plain, host, PORT, true) as SSLSocket
      // Bez ovoga bi SSLSocket prihvatio ispravan sertifikat nekog drugog servera.
      tls.sslParameters = tls.sslParameters.apply { endpointIdentificationAlgorithm = "HTTPS" }
      tls.startHandshake()
      if (!HttpsURLConnection.getDefaultHostnameVerifier().verify(host, tls.session)) throw IOException("Sertifikat nije za ovaj server")
      return count.incrementAndGet().also { open[it] = tls }
    } catch (e: Exception) {
      shut(plain)
      throw e
    }
  }

  // Zatvaranje šalje poslednji TLS zapis, a to je rad sa mrežom i ne sme na glavnu nit.
  private fun shut(s: Socket?) {
    if (s != null) Thread { try { s.close() } catch (e: Exception) { } }.start()
  }

  private companion object {
    const val PORT = 993
    const val WAIT = 20_000
  }
}
