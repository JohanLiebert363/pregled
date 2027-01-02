package rs.mrrobot.telefon

import android.content.Context
import android.hardware.Sensor
import android.hardware.SensorEvent
import android.hardware.SensorEventListener
import android.hardware.SensorManager
import android.os.SystemClock
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

/** Osvetljenje oko telefona u luksima. Senzor radi samo dok ga aplikacija sluša i ne traži dozvolu. */
class SvetloModule : Module(), SensorEventListener {
  private val manager get() = appContext.reactContext?.getSystemService(Context.SENSOR_SERVICE) as? SensorManager
  private var last = 0L

  override fun definition() = ModuleDefinition {
    Name("Svetlo")
    Events("onLight")
    Function("has") { manager?.getDefaultSensor(Sensor.TYPE_LIGHT) != null }
    OnStartObserving {
      last = 0L
      manager?.let { m -> m.getDefaultSensor(Sensor.TYPE_LIGHT)?.let { m.registerListener(this@SvetloModule, it, SensorManager.SENSOR_DELAY_NORMAL) } }
    }
    OnStopObserving { manager?.unregisterListener(this@SvetloModule) }
    OnDestroy { manager?.unregisterListener(this@SvetloModule) }
  }

  override fun onSensorChanged(e: SensorEvent) {
    val now = SystemClock.elapsedRealtime()
    if (last != 0L && now - last < 400) return
    last = now
    sendEvent("onLight", mapOf("lux" to e.values[0].toDouble()))
  }
  override fun onAccuracyChanged(sensor: Sensor?, accuracy: Int) = Unit
}
