package rs.mrrobot.telefon

import android.app.Notification
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.pm.ApplicationInfo
import android.net.Uri
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.os.PowerManager
import android.provider.Settings
import android.service.notification.NotificationListenerService
import android.service.notification.StatusBarNotification
import android.util.Log
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import com.facebook.react.ReactApplication
import com.facebook.react.ReactInstanceEventListener
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.ReactContext
import com.facebook.react.bridge.UiThreadUtil
import com.facebook.react.jstasks.HeadlessJsTaskConfig
import com.facebook.react.jstasks.HeadlessJsTaskContext
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.security.MessageDigest
import org.json.JSONArray
import org.json.JSONObject

/**
 * Čita obaveštenja aplikacija za poruke i mejl, da bi se dogovor iz njih upisao u raspored, a plaćanje karticom u troškove. Radi samo kad korisnik
 * to uključi u Pregledu i još dozvoli u podešavanjima Androida. Tekst čeka u privatnom prostoru aplikacije dok ga ona
 * ne obradi, pa se briše. Ništa se ne upisuje u dnevnik.
 */
class PorukeSlusalac : NotificationListenerService() {
  private val main = Handler(Looper.getMainLooper())
  private val start = Runnable { wake(applicationContext) }

  override fun onNotificationPosted(sbn: StatusBarNotification?) {
    try { if (sbn != null && read(sbn)) { main.removeCallbacks(start); main.postDelayed(start, 1500) } } // više poruka zaredom budi aplikaciju jednom
    catch (e: RuntimeException) { Log.w(TAG, "Obaveštenje nije pročitano: ${e.javaClass.simpleName}") }
  }

  private fun read(sbn: StatusBarNotification): Boolean {
    val n = sbn.notification ?: return false
    val plans = Red.on(this); val bank = Red.bank(this)
    if (sbn.packageName == packageName || !(plans || bank)) return false
    if (n.flags and (Notification.FLAG_ONGOING_EVENT or Notification.FLAG_FOREGROUND_SERVICE or Notification.FLAG_GROUP_SUMMARY) != 0) return false
    if (bank && payment(sbn, n)) return true
    if (!plans) return false
    if (n.category == Notification.CATEGORY_MISSED_CALL || (sbn.packageName in PHONE && n.category != Notification.CATEGORY_CALL)) {
      val title = n.extras.getCharSequence(Notification.EXTRA_TITLE)?.toString().orEmpty()
      val text = n.extras.getCharSequence(Notification.EXTRA_TEXT)?.toString().orEmpty()
      Red.heard(this, title, sbn.postTime); Red.heard(this, text, sbn.postTime)
      return Red.add(this, label(sbn.packageName, n), title, text, sbn.postTime, "poziv")
    }
    val style = NotificationCompat.MessagingStyle.extractMessagingStyleFromNotification(n)
    val mail = n.category == Notification.CATEGORY_EMAIL || sbn.packageName in MAIL
    if (style == null && !mail && n.category != Notification.CATEGORY_MESSAGE && sbn.packageName !in CHAT) return false
    val app = label(sbn.packageName, n)
    val title = n.extras.getCharSequence(Notification.EXTRA_TITLE)?.toString().orEmpty()
    if (style != null) {
      val me = style.user.name?.toString()
      val group = style.conversationTitle?.toString()
      // Obaveštenje nosi i ranije poruke iz razgovora. Uzimaju se tri poslednje, a već viđene preskače Red.
      return style.messages.takeLast(3).count { m ->
        val person = m.person ?: return@count false // bez imena je ono što je poslao korisnik
        val from = person.name?.toString().orEmpty()
        if (me != null && from == me) return@count false
        if (group.isNullOrBlank()) Red.heard(this, from.ifEmpty { title }, m.timestamp)
        Red.add(this, app, listOf(from.ifEmpty { title }, group).filter { !it.isNullOrBlank() }.distinct().joinToString(", "), m.text?.toString().orEmpty(), m.timestamp, "poruka")
      } > 0
    }
    val text = (n.extras.getCharSequence(Notification.EXTRA_BIG_TEXT) ?: n.extras.getCharSequence(Notification.EXTRA_TEXT))?.toString().orEmpty()
    return Red.add(this, app, title, text, sbn.postTime, if (mail) "mejl" else "poruka")
  }

  /** Plaćanje karticom: SMS ili Viber poruka banke, njena aplikacija ili novčanik. Bez iznosa i reči o plaćanju ništa se ne čuva. */
  private fun payment(sbn: StatusBarNotification, n: Notification): Boolean {
    val pkg = sbn.packageName
    if (pkg in MAIL || (pkg in CHAT && pkg !in BANKED) || pkg in PHONE) return false
    val last = NotificationCompat.MessagingStyle.extractMessagingStyleFromNotification(n)?.messages?.lastOrNull()
    if (last != null && last.person == null) return false // to je napisao korisnik
    val title = n.extras.getCharSequence(Notification.EXTRA_TITLE)?.toString().orEmpty()
    val text = last?.text?.toString() ?: (n.extras.getCharSequence(Notification.EXTRA_BIG_TEXT) ?: n.extras.getCharSequence(Notification.EXTRA_TEXT))?.toString().orEmpty()
    if (!SUM.containsMatchIn(text) || !(pkg in WALLET || PAID.containsMatchIn("$title $text"))) return false
    return Red.add(this, WALLET[pkg] ?: label(pkg, n), title, text, last?.timestamp ?: sbn.postTime, "placanje")
  }

  private fun label(pkg: String, n: Notification): String = NAMES[pkg] ?: try {
    @Suppress("DEPRECATION")
    val info = n.extras.getParcelable<ApplicationInfo>("android.appInfo") ?: packageManager.getApplicationInfo(pkg, 0)
    packageManager.getApplicationLabel(info).toString().takeIf { it != pkg }.orEmpty()
  } catch (e: Exception) { "" }

  companion object {
    private const val TAG = "PregledPoruke"
    private val MAIL = setOf("com.google.android.gm", "com.microsoft.office.outlook", "com.samsung.android.email.provider", "com.yahoo.mobile.client.android.mail", "ch.protonmail.android", "me.bluemail.mail", "com.readdle.spark", "net.thunderbird.android", "com.fsck.k9")
    private val NAMES = mapOf(
      "com.whatsapp" to "WhatsApp", "com.whatsapp.w4b" to "WhatsApp", "com.viber.voip" to "Viber", "org.telegram.messenger" to "Telegram", "com.facebook.orca" to "Messenger",
      "com.instagram.android" to "Instagram", "org.thoughtcrime.securesms" to "Signal", "com.snapchat.android" to "Snapchat", "com.discord" to "Discord", "com.google.android.gm" to "Gmail", "com.microsoft.office.outlook" to "Outlook",
      "com.google.android.apps.messaging" to "SMS", "com.samsung.android.messaging" to "SMS", "com.android.mms" to "SMS", "com.android.messaging" to "SMS")
    private val PHONE = setOf("com.samsung.android.dialer", "com.google.android.dialer", "com.android.dialer", "com.android.server.telecom", "com.samsung.android.incallui")
    private val CHAT = NAMES.keys - MAIL
    /** Aplikacije za poruke kroz koje se javljaju i banke. */
    private val BANKED = setOf("com.google.android.apps.messaging", "com.samsung.android.messaging", "com.android.mms", "com.android.messaging", "com.viber.voip")
    private val WALLET = mapOf("com.google.android.apps.walletnfcrel" to "Google Wallet", "com.samsung.android.spay" to "Samsung Wallet", "com.samsung.android.spaylite" to "Samsung Wallet")
    private val SUM = Regex("(?:\\d\\s?(?:€|\\$|rsd|din|дин|eur|evr|bam|km|huf|ft|usd))|(?:(?:€|\\$|rsd|eur|bam|huf|usd)\\s?\\d)", RegexOption.IGNORE_CASE)
    private val PAID = Regex("pla[cć]en|pla[cć]anj|platili|kupovin|transakcij|napla[cć]en|tere[cć]en|zadu[zž]en|kartic|плаћ|плаћањ|картиц|куповин|трансакциј|purchase|paid|payment|spent|charged|transaction|\\bcard\\b|zahlung|bezahlt|karte|abbuchung|v[aá]s[aá]rl[aá]s|fizet|k[aá]rtya|terhel[eé]s", RegexOption.IGNORE_CASE)

    /** Pokreće obradu u JavaScript-u, i kad aplikacija nije otvorena. */
    fun wake(c: Context) {
      val host = (c as? ReactApplication)?.reactHost ?: return
      try { // telefon sme da zaspi tek kad se poruka obradi
        (c.getSystemService(Context.POWER_SERVICE) as PowerManager).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "$TAG:citanje").acquire(20_000)
      } catch (e: SecurityException) { Log.w(TAG, "Bez dozvole za buđenje") }
      val run = { context: ReactContext -> UiThreadUtil.runOnUiThread { HeadlessJsTaskContext.getInstance(context).startTask(HeadlessJsTaskConfig("poruke", Arguments.createMap(), 60_000, true)) }; Unit }
      val ready = host.currentReactContext
      if (ready != null) { run(ready); return }
      host.addReactInstanceEventListener(object : ReactInstanceEventListener {
        override fun onReactContextInitialized(context: ReactContext) { host.removeReactInstanceEventListener(this); run(context) }
      })
      host.start()
    }
  }
}

/** Poruke koje čekaju obradu. Čuva se i otisak viđenih, jer aplikacije isto obaveštenje šalju više puta. */
internal object Red {
  private const val MOST = 50
  private val HINT = Regex("\\d|noon|midnight|tomorrow|tonight|today|\\w+day\\b|podne|pono[cć]|sutra|danas|ve[cč]eras|ponedelj|utor|sred|[cč]etvrt|petak|petk|subot|nedelj|подне|поноћ|сутра|данас|вечерас|понедељ|утор|сред|четврт|пет|субот|недељ|morgen|heute|mittag|\\w+tag\\b|holnap|\\bma\\b|d[eé]l|hétf|kedd|szerd|csüt|pént|szomb|vasárn|paket|pošilj|posilj|isporu|kurir|пакет|пошиљ|parcel|package|deliver|courier|shipment|sendung|liefer|csomag|futár", RegexOption.IGNORE_CASE)
  private fun prefs(c: Context) = c.getSharedPreferences("poruke", Context.MODE_PRIVATE)
  fun on(c: Context) = prefs(c).getBoolean("on", false)
  fun bank(c: Context) = prefs(c).getBoolean("banka", false)
  /** Kad se nešto isključi, briše se i ono što čeka na obradu. */
  @Synchronized
  fun turn(c: Context, on: Boolean, bank: Boolean) { val less = (on(c) && !on) || (bank(c) && !bank); prefs(c).edit().apply { if (less) remove("red"); if (!on) { remove("ljudi"); if (!bank) remove("seen") } }.putBoolean("on", on).putBoolean("banka", bank).apply() }

  @Synchronized
  fun add(c: Context, app: String, from: String, text: String, at: Long, kind: String): Boolean {
    if (kind == "poziv") { if (from.isBlank()) return false } else if (text.isBlank() || (kind != "placanje" && !HINT.containsMatchIn(text))) return false
    val id = MessageDigest.getInstance("SHA-256").digest("$app|$from|${text.take(2000)}|${if (kind == "mejl") 0 else at}".toByteArray()).take(8).joinToString("") { "%02x".format(it) }
    val p = prefs(c)
    val seen = p.getString("seen", "").orEmpty().split(',').filter { it.isNotEmpty() }
    if (id in seen) return false
    val list = JSONArray(p.getString("red", "[]"))
    while (list.length() >= MOST) list.remove(0)
    list.put(JSONObject().put("app", app.take(40)).put("from", from.take(80)).put("text", text.take(2000)).put("at", at).put("kind", kind))
    p.edit().putString("red", list.toString()).putString("seen", (seen + id).takeLast(200).joinToString(",")).commit()
    return true
  }
  /** Ljudi sa kojima korisnik želi da ostane u kontaktu. Pamti se samo kad im je stigla poslednja poruka, i ni za koga drugog. */
  @Synchronized
  fun people(c: Context, names: List<String>): String {
    val old = JSONObject(prefs(c).getString("ljudi", "{}").orEmpty().ifEmpty { "{}" }); val now = JSONObject()
    names.take(50).map { it.trim().lowercase() }.filter { it.isNotEmpty() }.forEach { now.put(it, old.optLong(it, 0L)) }
    prefs(c).edit().putString("ljudi", now.toString()).apply(); return now.toString()
  }
  @Synchronized
  fun heard(c: Context, name: String, at: Long) {
    val key = name.trim().lowercase(); if (key.isEmpty()) return
    val all = JSONObject(prefs(c).getString("ljudi", "{}").orEmpty().ifEmpty { "{}" })
    if (all.has(key) && at > all.getLong(key)) prefs(c).edit().putString("ljudi", all.put(key, at).toString()).apply()
  }
  /** Vraća ono što čeka i briše ga. */
  @Synchronized
  fun take(c: Context): String { val p = prefs(c); val all = p.getString("red", "[]") ?: "[]"; if (all != "[]") p.edit().remove("red").commit(); return all }
}

class PorukeModule : Module() {
  private val c: Context get() = requireNotNull(appContext.reactContext)
  private fun open(i: Intent): Boolean = try { c.startActivity(i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); true } catch (e: Exception) { false }

  override fun definition() = ModuleDefinition {
    Name("Poruke")
    /** Da li je Android dozvolio čitanje obaveštenja. */
    Function("allowed") { NotificationManagerCompat.getEnabledListenerPackages(c).contains(c.packageName) }
    Function("turn") { on: Boolean, bank: Boolean -> Red.turn(c, on, bank) }
    Function("take") { Red.take(c) }
    Function("people") { names: List<String> -> Red.people(c, names) }
    Function("settings") {
      val me = ComponentName(c, PorukeSlusalac::class.java).flattenToString()
      (Build.VERSION.SDK_INT >= 30 && open(Intent(Settings.ACTION_NOTIFICATION_LISTENER_DETAIL_SETTINGS).putExtra(Settings.EXTRA_NOTIFICATION_LISTENER_COMPONENT_NAME, me))) || open(Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS))
    }
    /** Stranica aplikacije, gde se dozvoljavaju ograničena podešavanja. */
    Function("info") { open(Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.fromParts("package", c.packageName, null))) }
    /** Ono što je druga aplikacija podelila. Svaki ključ važi jednom. */
    Function("shared") { key: String -> Deljeno.take(c, key) }
  }
}
