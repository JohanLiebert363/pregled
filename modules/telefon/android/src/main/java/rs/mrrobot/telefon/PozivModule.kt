package rs.mrrobot.telefon

import android.annotation.SuppressLint
import android.provider.Settings
import com.android.installreferrer.api.InstallReferrerClient
import com.android.installreferrer.api.InstallReferrerClient.InstallReferrerResponse
import com.android.installreferrer.api.InstallReferrerStateListener
import expo.modules.kotlin.exception.CodedException
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.functions.Coroutine
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.security.MessageDigest
import kotlin.coroutines.resume
import kotlinx.coroutines.suspendCancellableCoroutine
import kotlinx.coroutines.withTimeoutOrNull

/** Pozivnice: preko kog linka je aplikacija instalirana i otisak telefona, da se isti telefon ne računa dva puta. */
class PozivModule : Module() {
  private val context get() = appContext.reactContext ?: throw Exceptions.ReactContextLost()

  override fun definition() = ModuleDefinition {
    Name("Poziv")

    // Prazno: Google Play na ovom telefonu to ne ume. Greška: trenutno ne odgovara, pa se pita drugi put.
    AsyncFunction("referrer") Coroutine { ->
      val client = InstallReferrerClient.newBuilder(context.applicationContext).build()
      try {
        val code = withTimeoutOrNull(10_000) {
          suspendCancellableCoroutine<Int> { next ->
            client.startConnection(object : InstallReferrerStateListener {
              override fun onInstallReferrerSetupFinished(result: Int) { if (next.isActive) next.resume(result) }
              override fun onInstallReferrerServiceDisconnected() {}
            })
          }
        }
        when (code) {
          InstallReferrerResponse.OK -> client.installReferrer.installReferrer.orEmpty()
          InstallReferrerResponse.FEATURE_NOT_SUPPORTED -> ""
          else -> throw CodedException("ERR_POZIV", "Google Play ${code ?: "bez odgovora"}", null)
        }
      } finally {
        client.endConnection()
      }
    }

    // ANDROID_ID je drugačiji za svaku aplikaciju, a sa telefona izlazi samo njegov otisak.
    @SuppressLint("HardwareIds")
    Function("device") {
      val id = Settings.Secure.getString(context.contentResolver, Settings.Secure.ANDROID_ID).orEmpty()
      if (id.isEmpty()) null else MessageDigest.getInstance("SHA-256").digest("rs.mrrobot.pregled:$id".toByteArray()).joinToString("") { "%02x".format(it) }
    }
  }
}
