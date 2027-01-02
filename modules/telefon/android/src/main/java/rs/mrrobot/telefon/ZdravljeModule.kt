package rs.mrrobot.telefon

import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import androidx.activity.ComponentActivity
import androidx.activity.result.ActivityResultLauncher
import androidx.health.connect.client.HealthConnectClient
import androidx.health.connect.client.PermissionController
import androidx.health.connect.client.permission.HealthPermission
import androidx.health.connect.client.records.HeartRateRecord
import androidx.health.connect.client.records.HeartRateVariabilityRmssdRecord
import androidx.health.connect.client.records.RestingHeartRateRecord
import androidx.health.connect.client.records.SleepSessionRecord
import androidx.health.connect.client.records.StepsRecord
import androidx.health.connect.client.request.AggregateGroupByDurationRequest
import androidx.health.connect.client.request.AggregateGroupByPeriodRequest
import androidx.health.connect.client.request.ReadRecordsRequest
import androidx.health.connect.client.time.TimeRangeFilter
import expo.modules.kotlin.Promise
import expo.modules.kotlin.exception.CodedException
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.functions.Coroutine
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.time.Duration
import java.time.Instant
import java.time.LocalDate
import java.time.LocalDateTime
import java.time.LocalTime
import java.time.Period
import java.time.ZoneId
import java.util.UUID

/** Koraci i san iz Health Connect-a, gde ih upisuju Samsung Health, sat ili sam telefon. Samo čita i ništa ne čuva. */
class ZdravljeModule : Module() {
  private val context: Context get() = appContext.reactContext ?: throw Exceptions.ReactContextLost()
  private val client get() = HealthConnectClient.getOrCreate(context)

  private val steps = HealthPermission.getReadPermission(StepsRecord::class)
  private val sleep = HealthPermission.getReadPermission(SleepSessionRecord::class)
  private val names = mapOf(steps to "koraci", sleep to "san")

  // Puls se traži posebno, tek kad korisnik uključi Spremnost.
  private val hrv = HealthPermission.getReadPermission(HeartRateVariabilityRmssdRecord::class)
  private val resting = HealthPermission.getReadPermission(RestingHeartRateRecord::class)
  private val pulse = HealthPermission.getReadPermission(HeartRateRecord::class)
  private val heart = mapOf(hrv to "hrv", resting to "mirovanje", pulse to "puls")

  override fun definition() = ModuleDefinition {
    Name("Zdravlje")

    // Do Androida 13 je Health Connect posebna aplikacija, a od Androida 14 deo telefona.
    Function("state") {
      when (HealthConnectClient.getSdkStatus(context)) {
        HealthConnectClient.SDK_AVAILABLE -> "ima"
        HealthConnectClient.SDK_UNAVAILABLE_PROVIDER_UPDATE_REQUIRED -> "instaliraj"
        else -> "nema"
      }
    }

    AsyncFunction("granted") Coroutine { ->
      allowed().mapNotNull { names[it] }
    }

    AsyncFunction("ask") { promise: Promise -> request(names, promise) }
    AsyncFunction("askHeart") { promise: Promise -> request(names + heart, promise) }

    // Varijabilnost pulsa i puls u mirovanju, po danu buđenja. null znači da nije dozvoljeno.
    AsyncFunction("readHeart") Coroutine { days: Int ->
      val can = client.permissionController.getGrantedPermissions()
      val from = LocalDate.now().minusDays((days - 1).toLong())
      mapOf(
        "hrv" to if (hrv in can) readHrv(from) else null,
        "rest" to if (resting in can || pulse in can) readRest(from, resting in can, pulse in can) else null
      )
    }

    // Koraci po danima i spavanja. Čita se samo ono što je dozvoljeno.
    AsyncFunction("read") Coroutine { days: Int ->
      val can = allowed()
      val now = LocalDateTime.now()
      val from = now.toLocalDate().minusDays((days - 1).toLong())
      mapOf(
        "steps" to if (steps in can) readSteps(from, now) else null,
        "sleep" to if (sleep in can) readSleep(from) else null
      )
    }

    Function("settings") {
      val action = if (Build.VERSION.SDK_INT >= 34) "android.health.connect.action.HEALTH_HOME_SETTINGS" else "androidx.health.ACTION_HEALTH_CONNECT_SETTINGS"
      context.startActivity(Intent(action).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
    }

    Function("install") {
      val page = "market://details?id=com.google.android.apps.healthdata&url=healthconnect%3A%2F%2Fonboarding"
      context.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(page)).setPackage("com.android.vending").addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
    }

    AsyncFunction("revoke") Coroutine { ->
      client.permissionController.revokeAllPermissions()
    }
  }

  private fun request(wanted: Map<String, String>, promise: Promise) {
    val activity = appContext.throwingActivity as? ComponentActivity
    if (activity == null) {
      promise.reject(CodedException("ERR_ZDRAVLJE", "Nema prozora za dozvolu", null))
      return
    }
    activity.runOnUiThread {
      var launcher: ActivityResultLauncher<Set<String>>? = null
      try {
        launcher = activity.activityResultRegistry.register("zdravlje-${UUID.randomUUID()}", PermissionController.createRequestPermissionResultContract()) { given ->
          launcher?.unregister()
          promise.resolve(given.mapNotNull { wanted[it] })
        }
        launcher.launch(wanted.keys)
      } catch (e: Exception) {
        launcher?.unregister()
        promise.reject(CodedException("ERR_ZDRAVLJE", "Prozor za dozvolu nije otvoren", e))
      }
    }
  }

  private suspend fun allowed(): Set<String> = client.permissionController.getGrantedPermissions().intersect(names.keys)

  /** Zbir preko `aggregate` ne broji iste korake dvaput kad ih upišu i telefon i sat. */
  private suspend fun readSteps(from: LocalDate, now: LocalDateTime): List<Map<String, Any>> {
    val sums = client.aggregateGroupByPeriod(
      AggregateGroupByPeriodRequest(setOf(StepsRecord.COUNT_TOTAL), TimeRangeFilter.between(from.atStartOfDay(), now), Period.ofDays(1))
    ).mapNotNull { part -> part.result[StepsRecord.COUNT_TOTAL]?.let { part.startTime.toLocalDate() to it } }
    return sums.ifEmpty { stepsByApp(from, now) }.map { (day, count) -> mapOf("day" to day.toString(), "count" to count.toDouble()) }
  }

  /** Zbir računa samo aplikacije sa spiska prioriteta u Health Connect-u. Ako su sve van njega, uzima se aplikacija koja je tog dana izbrojala najviše, jer bi sabiranje iste korake brojalo dvaput. */
  private suspend fun stepsByApp(from: LocalDate, now: LocalDateTime): List<Pair<LocalDate, Long>> {
    val sums = mutableMapOf<LocalDate, MutableMap<String, Long>>()
    var page: String? = null
    do {
      val part = client.readRecords(ReadRecordsRequest(StepsRecord::class, TimeRangeFilter.between(from.atStartOfDay(), now), pageToken = page))
      for (r in part.records) {
        val day = r.startTime.atZone(r.startZoneOffset ?: ZoneId.systemDefault()).toLocalDate()
        if (!day.isBefore(from)) sums.getOrPut(day) { mutableMapOf() }.merge(r.metadata.dataOrigin.packageName, r.count, Long::plus)
      }
      page = part.pageToken
    } while (page != null)
    return sums.toSortedMap().map { (day, apps) -> day to apps.values.max() }
  }

  private suspend fun readSleep(from: LocalDate): List<Map<String, Any>> {
    val start = from.minusDays(1).atTime(LocalTime.NOON).atZone(ZoneId.systemDefault()).toInstant()
    val out = mutableListOf<Map<String, Any>>()
    var page: String? = null
    do {
      val part = client.readRecords(ReadRecordsRequest(SleepSessionRecord::class, TimeRangeFilter.between(start, Instant.now()), pageToken = page))
      for (r in part.records) {
        out += mapOf(
          "start" to r.startTime.toEpochMilli().toDouble(),
          "end" to r.endTime.toEpochMilli().toDouble(),
          "app" to r.metadata.dataOrigin.packageName,
          "stages" to r.stages.map { mapOf("kind" to kind(it.stage), "start" to it.startTime.toEpochMilli().toDouble(), "end" to it.endTime.toEpochMilli().toDouble()) }
        )
      }
      page = part.pageToken
    } while (page != null)
    return out
  }

  /** Prosek izmerenog od ponoći do 11 h, jer sat meri dok se spava. */
  private suspend fun readHrv(from: LocalDate): List<Map<String, Any>> {
    val zone = ZoneId.systemDefault()
    val all = mutableMapOf<LocalDate, MutableList<Double>>()
    var page: String? = null
    do {
      val part = client.readRecords(ReadRecordsRequest(HeartRateVariabilityRmssdRecord::class, TimeRangeFilter.between(from.atStartOfDay(zone).toInstant(), Instant.now()), pageToken = page))
      for (r in part.records) {
        val at = r.time.atZone(zone)
        if (at.hour < 11) all.getOrPut(at.toLocalDate()) { mutableListOf() }.add(r.heartRateVariabilityMillis)
      }
      page = part.pageToken
    } while (page != null)
    return all.toSortedMap().map { (day, l) -> mapOf("day" to day.toString(), "ms" to l.average()) }
  }

  /** Puls u mirovanju koji upiše sat. Ako ga ne upisuje, uzima se prosek od 2 do 6 ujutru. Te dve mere se ne mešaju, jer nisu uporedive. */
  private suspend fun readRest(from: LocalDate, own: Boolean, night: Boolean): List<Map<String, Any>> {
    val zone = ZoneId.systemDefault()
    if (own) {
      val sums = client.aggregateGroupByPeriod(
        AggregateGroupByPeriodRequest(setOf(RestingHeartRateRecord.BPM_AVG), TimeRangeFilter.between(from.atStartOfDay(), LocalDateTime.now()), Period.ofDays(1))
      ).mapNotNull { part -> part.result[RestingHeartRateRecord.BPM_AVG]?.let { mapOf("day" to part.startTime.toLocalDate().toString(), "bpm" to it.toDouble()) } }
      if (sums.isNotEmpty() || !night) return sums
    }
    return client.aggregateGroupByDuration(
      AggregateGroupByDurationRequest(setOf(HeartRateRecord.BPM_AVG), TimeRangeFilter.between(from.atTime(2, 0).atZone(zone).toInstant(), Instant.now()), Duration.ofHours(4))
    ).mapNotNull { part ->
      val at = part.startTime.atZone(zone)
      part.result[HeartRateRecord.BPM_AVG]?.takeIf { at.hour in 1..3 }?.let { mapOf("day" to at.toLocalDate().toString(), "bpm" to it.toDouble()) }
    }
  }

  private fun kind(stage: Int) = when (stage) {
    SleepSessionRecord.STAGE_TYPE_AWAKE, SleepSessionRecord.STAGE_TYPE_AWAKE_IN_BED, SleepSessionRecord.STAGE_TYPE_OUT_OF_BED -> "budan"
    SleepSessionRecord.STAGE_TYPE_DEEP -> "dubok"
    SleepSessionRecord.STAGE_TYPE_REM -> "rem"
    SleepSessionRecord.STAGE_TYPE_LIGHT -> "lagan"
    else -> "san"
  }
}
