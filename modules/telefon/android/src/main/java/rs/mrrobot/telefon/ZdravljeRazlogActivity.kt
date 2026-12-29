package rs.mrrobot.telefon

import android.app.Activity
import android.content.Intent
import android.net.Uri
import android.os.Bundle

/** Health Connect pita zašto aplikaciji trebaju podaci. Odgovor je politika privatnosti u samoj aplikaciji. */
class ZdravljeRazlogActivity : Activity() {
  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    startActivity(Intent(Intent.ACTION_VIEW, Uri.parse("pregled://privatnost")).setPackage(packageName).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
    finish()
  }
}
