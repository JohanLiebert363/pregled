package rs.mrrobot.telefon

import com.google.mlkit.genai.common.DownloadStatus
import com.google.mlkit.genai.common.FeatureStatus
import com.google.mlkit.genai.common.GenAiException
import com.google.mlkit.genai.prompt.Candidate
import com.google.mlkit.genai.prompt.Content
import com.google.mlkit.genai.prompt.GenerateContentRequest
import com.google.mlkit.genai.prompt.Generation
import com.google.mlkit.genai.prompt.GenerativeModel
import com.google.mlkit.genai.prompt.SystemInstruction
import com.google.mlkit.genai.prompt.TextPart
import com.google.mlkit.genai.prompt.content
import expo.modules.kotlin.exception.CodedException
import expo.modules.kotlin.functions.Coroutine
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.util.concurrent.ConcurrentHashMap
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.Job
import kotlinx.coroutines.async
import kotlinx.coroutines.supervisorScope

/** Gemini Nano, AI koji je ugrađen u telefon. Poruke ne napuštaju telefon. */
class TelefonAIModule : Module() {
  private var made: GenerativeModel? = null
  private val model: GenerativeModel get() = made ?: Generation.getClient().also { made = it }
  private val jobs = ConcurrentHashMap<String, Job>()

  override fun definition() = ModuleDefinition {
    Name("TelefonAI")
    Events("onText", "onDownload")

    AsyncFunction("status") Coroutine { ->
      try {
        when (model.checkStatus()) {
          FeatureStatus.AVAILABLE -> "ready"
          FeatureStatus.DOWNLOADABLE -> "download"
          FeatureStatus.DOWNLOADING -> "downloading"
          else -> "none"
        }
      } catch (e: Exception) {
        "none"
      }
    }

    // Preuzima model ako ga telefon još nema. Vraća se kad je spreman.
    AsyncFunction("prepare") Coroutine { ->
      try {
        if (model.checkStatus() != FeatureStatus.AVAILABLE) {
          var total = 0L
          model.download().collect { s ->
            when (s) {
              is DownloadStatus.DownloadStarted -> total = s.bytesToDownload
              is DownloadStatus.DownloadProgress -> sendEvent("onDownload", mapOf("done" to s.totalBytesDownloaded.toDouble(), "total" to total.toDouble()))
              is DownloadStatus.DownloadFailed -> throw s.e
              else -> {}
            }
          }
        }
      } catch (e: Exception) {
        throw coded(e)
      }
    }

    AsyncFunction("warm") Coroutine { -> try { model.warmup() } catch (e: Exception) { } }

    AsyncFunction("ask") Coroutine { id: String, system: String, turns: List<Map<String, String>> ->
      supervisorScope {
        val job = async { answer(id, system, turns) }
        jobs[id] = job
        try {
          job.await()
        } catch (e: CancellationException) {
          mapOf("text" to "", "cut" to false)
        } catch (e: Exception) {
          throw coded(e)
        } finally {
          jobs.remove(id)
        }
      }
    }

    Function("stop") { id: String -> jobs[id]?.cancel() }

    OnDestroy {
      jobs.values.forEach { it.cancel() }
      made?.close()
      made = null
    }
  }

  private suspend fun answer(id: String, system: String, turns: List<Map<String, String>>): Map<String, Any> {
    // Prva verzija modela (nano-v2) ne poznaje sistemska uputstva, pa idu uz prvu poruku.
    val old = runCatching { model.getBaseModelName() }.getOrDefault("").contains("v2")
    val limit = model.getTokenLimit()
    var kept = turns
    var request = build(kept, system, old, null)
    var used = model.countTokens(request).totalTokens
    // Najstarije poruke ispadaju dok ne ostane mesta za odgovor.
    while (used + ROOM > limit && kept.size > 2) {
      kept = kept.drop(2)
      request = build(kept, system, old, null)
      used = model.countTokens(request).totalTokens
    }
    if (used + 64 > limit) throw CodedException("LARGE", "Too long", null)
    // Neki modeli dozvoljavaju samo kratke odgovore i odbiju veći broj. Tada važi njihova podrazumevana dužina.
    request = runCatching { build(kept, system, old, minOf(ROOM, limit - used)) }.getOrDefault(request)

    val text = StringBuilder()
    var cut = false
    model.generateContentStream(request).collect { chunk ->
      val c = chunk.candidates.firstOrNull() ?: return@collect
      if (c.text.isNotEmpty()) {
        text.append(c.text)
        sendEvent("onText", mapOf("id" to id, "text" to c.text))
      }
      if (c.finishReason == Candidate.FinishReason.MAX_TOKENS) cut = true
    }
    return mapOf("text" to text.toString(), "cut" to cut)
  }

  private fun build(turns: List<Map<String, String>>, system: String, old: Boolean, most: Int?): GenerateContentRequest {
    val contents = turns.mapIndexed { i, t ->
      val text = t["text"].orEmpty()
      content(if (t["role"] == "model") Content.Role.MODEL else Content.Role.USER) { addPart(TextPart(if (old && i == 0) "$system\n\n$text" else text)) }
    }
    return GenerateContentRequest.Builder(contents).apply {
      if (!old) systemInstruction = SystemInstruction(system)
      if (most != null) maxOutputTokens = most
    }.build()
  }

  private fun coded(e: Exception): CodedException {
    if (e is CodedException) return e
    val code = when ((e as? GenAiException)?.errorCode) {
      GenAiException.ErrorCode.BUSY -> "BUSY"
      GenAiException.ErrorCode.PER_APP_BATTERY_USE_QUOTA_EXCEEDED -> "QUOTA"
      GenAiException.ErrorCode.BACKGROUND_USE_BLOCKED -> "BACKGROUND"
      GenAiException.ErrorCode.REQUEST_TOO_LARGE -> "LARGE"
      GenAiException.ErrorCode.NOT_ENOUGH_DISK_SPACE -> "DISK"
      GenAiException.ErrorCode.REQUEST_PROCESSING_ERROR, GenAiException.ErrorCode.RESPONSE_PROCESSING_ERROR, GenAiException.ErrorCode.RESPONSE_GENERATION_ERROR -> "POLICY"
      else -> "OTHER"
    }
    return CodedException(code, e.message ?: "Unknown", e)
  }

  private companion object {
    /** Mesto za odgovor, u tokenima. */
    const val ROOM = 1024
  }
}
