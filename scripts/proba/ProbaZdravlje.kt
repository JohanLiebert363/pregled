package rs.mrrobot.telefon

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.util.Log
import androidx.health.connect.client.HealthConnectClient
import androidx.health.connect.client.records.HeartRateVariabilityRmssdRecord
import androidx.health.connect.client.records.RestingHeartRateRecord
import androidx.health.connect.client.records.SleepSessionRecord
import androidx.health.connect.client.records.StepsRecord
import androidx.health.connect.client.records.metadata.Metadata
import java.time.LocalDate
import java.time.ZoneId
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch

/** Samo za probu na emulatoru: upisuje izmišljene korake i san. Nije u izdanju, ubacuje ga workflow Emulator. */
class ProbaZdravlje : BroadcastReceiver() {
  override fun onReceive(context: Context, intent: Intent) {
    val done = goAsync()
    CoroutineScope(Dispatchers.IO).launch {
      try {
        val zone = ZoneId.systemDefault()
        val today = LocalDate.now()
        fun at(back: Long, h: Int, m: Int = 0) = today.minusDays(back).atTime(h, m).atZone(zone)
        val hc = HealthConnectClient.getOrCreate(context)
        val meta = Metadata.manualEntry()
        val records = mutableListOf<androidx.health.connect.client.records.Record>()
        for (d in 1L..6L) records += StepsRecord(at(d, 9).toInstant(), at(d, 9).offset, at(d, 18).toInstant(), at(d, 18).offset, 5000 + d * 700, meta)
        records += StepsRecord(at(0, 0, 1).toInstant(), at(0, 0, 1).offset, at(0, 0, 30).toInstant(), at(0, 0, 30).offset, 6432, meta)
        for (d in 0L..6L) {
          val a = at(d + 1, 23, 10); val b = at(d, 6, 40)
          val parts = listOf(SleepSessionRecord.STAGE_TYPE_LIGHT to 120L, SleepSessionRecord.STAGE_TYPE_DEEP to 90L, SleepSessionRecord.STAGE_TYPE_REM to 60L, SleepSessionRecord.STAGE_TYPE_AWAKE to 20L, SleepSessionRecord.STAGE_TYPE_LIGHT to 160L)
          var t = a.toInstant()
          val stages = parts.map { (k, min) -> val e = t.plusSeconds(min * 60); SleepSessionRecord.Stage(t, e, k).also { t = e } }
          records += SleepSessionRecord(a.toInstant(), a.offset, b.toInstant(), b.offset, meta, null, null, stages)
        }
        for (d in 0L..13L) { val t = at(d, 0, 20); records += RestingHeartRateRecord(t.toInstant(), t.offset, 54 + d % 5, meta); records += HeartRateVariabilityRmssdRecord(t.toInstant(), t.offset, 44.0 + d * 3 % 11, meta) }
        hc.insertRecords(records)
        Log.i("ProbaZdravlje", "upisano ${records.size}")
      } catch (e: Throwable) {
        Log.e("ProbaZdravlje", "nije upisano", e)
      }
      done.finish()
    }
  }
}
