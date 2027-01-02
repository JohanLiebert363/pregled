// Mali prozor asistenta koji widget otvara preko početnog ekrana. Crta ga src/Panel.tsx, a ovo je njegov Android okvir:
// providan, bez mesta u spisku nedavnih aplikacija i nedostupan drugim aplikacijama (exported=false).
const { AndroidConfig, withAndroidManifest, withAndroidStyles, withFinalizedMod } = require('expo/config-plugins');
const fs = require('fs'), path = require('path');

const code = name => `package ${name}

import android.os.Bundle
import com.facebook.react.ReactActivity
import com.facebook.react.ReactActivityDelegate
import com.facebook.react.defaults.DefaultNewArchitectureEntryPoint.fabricEnabled
import com.facebook.react.defaults.DefaultReactActivityDelegate
import expo.modules.ReactActivityDelegateWrapper

/** Pravi ga plugins/withPanel.js. */
class PanelActivity : ReactActivity() {
  override fun onCreate(savedInstanceState: Bundle?) = super.onCreate(null)
  override fun getMainComponentName(): String = "panel"
  override fun createReactActivityDelegate(): ReactActivityDelegate = ReactActivityDelegateWrapper(this, BuildConfig.IS_NEW_ARCHITECTURE_ENABLED,
    object : DefaultReactActivityDelegate(this, mainComponentName, fabricEnabled) {
      override fun getLaunchOptions(): Bundle = Bundle().apply {
        putString("nacin", intent?.getStringExtra("nacin").orEmpty())
        putString("upit", intent?.getStringExtra("upit").orEmpty().take(200))
      }
    })

  // Nazad i dodir pored prozora zatvaraju samo njega, a aplikacija ispod ostaje gde je bila.
  @Deprecated("ReactActivity ga još koristi")
  override fun onBackPressed() = finishAndRemoveTask()
  override fun invokeDefaultOnBackPressed() = finishAndRemoveTask()

  // Kad korisnik ode na nešto drugo, prozor ne ostaje da visi. Pitanje za mikrofon ga ne zaustavlja, samo prekrije.
  override fun onStop() {
    super.onStop()
    if (!isChangingConfigurations && !isFinishing) finishAndRemoveTask()
  }
}
`;

module.exports = config => {
  config = withAndroidManifest(config, c => {
    const app = AndroidConfig.Manifest.getMainApplicationOrThrow(c.modResults);
    app.activity = (app.activity ?? []).filter(a => a.$['android:name'] !== '.PanelActivity');
    app.activity.push({ $: {
      'android:name': '.PanelActivity', 'android:exported': 'false', 'android:theme': '@style/PanelTheme', 'android:launchMode': 'singleTask', 'android:taskAffinity': '', 'android:excludeFromRecents': 'true',
      'android:windowSoftInputMode': 'adjustResize', 'android:configChanges': 'keyboard|keyboardHidden|orientation|screenSize|screenLayout|uiMode|smallestScreenSize|assetsPaths',
    } });
    return c;
  });
  config = withAndroidStyles(config, c => {
    const item = (name, value) => ({ $: { name }, _: value });
    c.modResults.resources.style = (c.modResults.resources.style ?? []).filter(s => s.$.name !== 'PanelTheme');
    c.modResults.resources.style.push({ $: { name: 'PanelTheme', parent: 'AppTheme' }, item: [
      item('android:windowIsTranslucent', 'true'), item('android:windowBackground', '@android:color/transparent'), item('android:windowContentOverlay', '@null'), item('android:windowNoTitle', 'true'),
      item('android:backgroundDimEnabled', 'true'), item('android:backgroundDimAmount', '0.45'), item('android:windowAnimationStyle', '@android:style/Animation.Dialog'),
    ] });
    return c;
  });
  return withFinalizedMod(config, ['android', async c => {
    const name = c.android.package, dir = path.join(c.modRequest.platformProjectRoot, 'app/src/main/java', ...name.split('.'));
    fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, 'PanelActivity.kt'), code(name));
    return c;
  }]);
};
