package rs.mrrobot.telefon

import android.content.ActivityNotFoundException
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.media.AudioAttributes
import android.media.AudioFocusRequest
import android.media.AudioManager
import android.os.Build
import android.os.Bundle
import android.speech.tts.TextToSpeech
import android.speech.tts.UtteranceProgressListener
import expo.modules.kotlin.functions.Coroutine
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.util.concurrent.atomic.AtomicInteger
import kotlin.coroutines.resume
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import kotlinx.coroutines.suspendCancellableCoroutine
import kotlinx.coroutines.withTimeoutOrNull

/**
 * Čita naglas glasom koji telefon već ima. Na Samsungu je podrazumevan Samsungov glas, koji ne ume srpski, pa se prvo traži Google-ov.
 * Rečenice idu jedna po jedna, sa kratkim predahom, a muzika se za to vreme utiša.
 */
class GlasModule : Module() {
  private val context: Context? get() = appContext.reactContext
  private val gate = Mutex()
  private var engine: TextToSpeech? = null
  private val turn = AtomicInteger()
  private var focus: AudioFocusRequest? = null

  override fun definition() = ModuleDefinition {
    Name("Glas")
    Events("onEnd")

    AsyncFunction("voices") Coroutine { ->
      val tts = ready()
      (try { tts?.voices } catch (e: Exception) { null }).orEmpty().filterNotNull()
        .map { mapOf("id" to it.name, "lang" to it.locale.toLanguageTag(), "quality" to it.quality, "net" to it.isNetworkConnectionRequired,
          "later" to (TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED in it.features.orEmpty())) }
    }

    /** Glas koji nije na telefonu čitač preuzme čim se izabere. */
    AsyncFunction("fetch") Coroutine { voice: String ->
      val tts = ready()
      val chosen = try { tts?.voices?.firstOrNull { it?.name == voice } } catch (e: Exception) { null }
      if (tts == null || chosen == null) return@Coroutine false
      turn.incrementAndGet(); tts.stop(); loud()
      tts.setVoice(chosen) == TextToSpeech.SUCCESS && tts.speak(" ", TextToSpeech.QUEUE_FLUSH, null, "0:preuzmi") == TextToSpeech.SUCCESS
    }

    /** Vraća broj čitanja, koji stiže i u `onEnd`, ili 0 ako glas ne može da se pokrene. */
    AsyncFunction("speak") Coroutine { parts: List<String>, voice: String, rate: Double ->
      val tts = ready()
      val chosen = try { tts?.voices?.firstOrNull { it?.name == voice } } catch (e: Exception) { null }
      if (tts == null || chosen == null || parts.isEmpty()) return@Coroutine 0
      val id = turn.incrementAndGet()
      tts.stop()
      if (tts.setVoice(chosen) != TextToSpeech.SUCCESS) return@Coroutine 0
      tts.setSpeechRate(rate.toFloat().coerceIn(0.5f, 2f))
      quiet()
      var ok = true
      parts.forEachIndexed { i, part ->
        if (i > 0) tts.playSilentUtterance(160, TextToSpeech.QUEUE_ADD, "$id:p")
        ok = ok && tts.speak(part, if (i == 0) TextToSpeech.QUEUE_FLUSH else TextToSpeech.QUEUE_ADD, Bundle(), if (i == parts.size - 1) "$id:kraj" else "$id:$i") == TextToSpeech.SUCCESS
      }
      if (!ok) { tts.stop(); loud(); 0 } else id
    }

    Function("stop") {
      turn.incrementAndGet()
      engine?.stop()
      loud()
    }

    /** Podešavanja glasa u telefonu, gde se preuzimaju drugi glasovi. */
    Function("settings") {
      try { context?.startActivity(Intent("com.android.settings.TTS_SETTINGS").addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); context != null } catch (e: ActivityNotFoundException) { false }
    }

    OnDestroy { engine?.shutdown(); engine = null; loud() }
  }

  private suspend fun ready(): TextToSpeech? = gate.withLock {
    engine ?: (start(GOOGLE) ?: start(null))?.also { engine = it }
  }

  private suspend fun start(name: String?): TextToSpeech? {
    val c = context ?: return null
    if (name != null && try { c.packageManager.getPackageInfo(name, 0); false } catch (e: PackageManager.NameNotFoundException) { true }) return null
    var made: TextToSpeech? = null
    val ok = withTimeoutOrNull(8000) {
      suspendCancellableCoroutine<Boolean> { go -> made = TextToSpeech(c, { status -> if (go.isActive) go.resume(status == TextToSpeech.SUCCESS) }, name) }
    } ?: false
    if (!ok) { made?.shutdown(); return null }
    return made?.apply {
      setAudioAttributes(SPEECH)
      setOnUtteranceProgressListener(object : UtteranceProgressListener() {
        override fun onStart(id: String) = Unit
        override fun onDone(id: String) { if (id.endsWith(":kraj")) end(id, false) }
        @Deprecated("Android do 21") override fun onError(id: String) = end(id, true)
        override fun onError(id: String, code: Int) = end(id, true)
      })
    }
  }

  /** Prekinuto čitanje se ne javlja, jer je broj već drugi. */
  private fun end(id: String, failed: Boolean) {
    val n = id.substringBefore(':').toIntOrNull() ?: return
    if (!turn.compareAndSet(n, n + 1)) return
    engine?.stop(); loud()
    sendEvent("onEnd", mapOf("id" to n, "failed" to failed))
  }

  private fun audio() = context?.getSystemService(Context.AUDIO_SERVICE) as? AudioManager
  private fun quiet() {
    loud()
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return
    focus = AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK).setAudioAttributes(SPEECH).build().also { audio()?.requestAudioFocus(it) }
  }
  private fun loud() {
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) focus?.let { audio()?.abandonAudioFocusRequest(it) }
    focus = null
  }

  private companion object {
    const val GOOGLE = "com.google.android.tts"
    val SPEECH: AudioAttributes = AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA).setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build()
  }
}
