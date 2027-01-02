package rs.mrrobot.telefon

import android.animation.Animator
import android.animation.AnimatorListenerAdapter
import android.animation.ValueAnimator
import android.app.Activity
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.ColorFilter
import android.graphics.Path
import android.graphics.PixelFormat
import android.graphics.drawable.Drawable
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.view.PixelCopy
import android.view.View
import android.view.animation.PathInterpolator
import android.view.inspector.WindowInspector
import expo.modules.kotlin.Promise
import expo.modules.kotlin.functions.Queues
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import kotlin.math.hypot
import kotlin.math.max

/** Slika starog ekrana preko prozora. Krug u njoj raste i otkriva novu temu. Ne prima dodire. */
private class Cover(val host: View, val bitmap: Bitmap) : Drawable() {
  private val hole = Path()
  var x = 0f
  var y = 0f
  var r = 0f
    set(v) { field = v; host.invalidate() }

  init { setBounds(0, 0, host.width, host.height) }
  override fun draw(c: Canvas) {
    c.save()
    if (r > 0f) { hole.rewind(); hole.addCircle(x, y, r, Path.Direction.CW); c.clipOutPath(hole) }
    c.drawBitmap(bitmap, 0f, 0f, null)
    c.restore()
  }
  override fun setAlpha(alpha: Int) = Unit
  override fun setColorFilter(filter: ColorFilter?) = Unit
  @Deprecated("Deprecated in Java")
  override fun getOpacity() = PixelFormat.TRANSLUCENT
}

class TemaModule : Module() {
  private val main = Handler(Looper.getMainLooper())
  private var cover: Cover? = null
  private val forget = Runnable { clear() }

  override fun definition() = ModuleDefinition {
    Name("Tema")
    AsyncFunction("snap") { promise: Promise -> snap(promise) }.runOnQueue(Queues.MAIN)
    AsyncFunction("spread") { x: Double, y: Double -> spread(x, y) }.runOnQueue(Queues.MAIN)
    OnDestroy { main.post(forget) }
  }

  private fun clear() {
    main.removeCallbacks(forget)
    cover?.let { it.host.overlay.remove(it) }
    cover = null
  }

  /** Podešavanja su u posebnom prozoru iznad aplikacije, pa se traži onaj koji je u fokusu. */
  private fun top(activity: Activity): View? {
    val decor = activity.window.decorView
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) return decor.takeIf { it.hasWindowFocus() }
    return WindowInspector.getGlobalWindowViews().lastOrNull { it.isShown && it.hasWindowFocus() }
  }

  private fun snap(promise: Promise) {
    clear()
    val activity = appContext.currentActivity
    val view = activity?.let { top(it) }
    if (activity == null || view == null || view.width == 0 || view.height == 0) return promise.resolve(false)
    fun done(ok: Boolean, bitmap: Bitmap?) {
      if (!ok || bitmap == null || !view.isAttachedToWindow) return promise.resolve(false)
      cover = Cover(view, bitmap).also { view.overlay.add(it) }
      main.postDelayed(forget, 2500) // ako širenje nikad ne krene
      promise.resolve(true)
    }
    try {
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
        PixelCopy.request(PixelCopy.Request.Builder.ofWindow(view).build(), activity.mainExecutor) { done(it.status == PixelCopy.SUCCESS, if (it.status == PixelCopy.SUCCESS) it.bitmap else null) }
      } else if (view === activity.window.decorView) {
        val bitmap = Bitmap.createBitmap(view.width, view.height, Bitmap.Config.ARGB_8888)
        PixelCopy.request(activity.window, bitmap, { done(it == PixelCopy.SUCCESS, bitmap) }, main)
      } else promise.resolve(false)
    } catch (e: IllegalArgumentException) { promise.resolve(false) } // prozor još nema sliku
  }

  private fun spread(x: Double, y: Double) {
    val c = cover ?: return
    val d = c.host.resources.displayMetrics.density
    val w = c.host.width.toFloat()
    val h = c.host.height.toFloat()
    c.x = if (x < 0) w / 2 else x.toFloat() * d
    c.y = if (y < 0) 0f else y.toFloat() * d
    main.removeCallbacks(forget)
    ValueAnimator.ofFloat(1f, hypot(max(c.x, w - c.x), max(c.y, h - c.y))).apply {
      duration = 620
      interpolator = PathInterpolator(0.4f, 0f, 0.2f, 1f)
      addUpdateListener { if (cover === c) c.r = it.animatedValue as Float else cancel() }
      addListener(object : AnimatorListenerAdapter() { override fun onAnimationEnd(animation: Animator) { if (cover === c) clear() } })
      start()
    }
  }
}
