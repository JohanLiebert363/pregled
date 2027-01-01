"""Samo za workflow Emulator: ubacuje upis probnih koraka i sna u Android projekat. U izdanju toga nema."""
import pathlib, shutil
m = pathlib.Path('modules/telefon/android/src/main'); f = m / 'AndroidManifest.xml'; s = f.read_text()
shutil.copy('scripts/proba/ProbaZdravlje.kt', m / 'java/rs/mrrobot/telefon/ProbaZdravlje.kt')
s = s.replace('  <queries>', ''.join(f'  <uses-permission android:name="android.permission.health.WRITE_{p}" />\n' for p in ('STEPS', 'SLEEP', 'RESTING_HEART_RATE', 'HEART_RATE_VARIABILITY')) + '  <queries>', 1)
s = s.replace('</application>', '  <receiver android:name=".ProbaZdravlje" android:exported="true" />\n  </application>', 1)
assert 'WRITE_SLEEP' in s and 'ProbaZdravlje' in s; f.write_text(s)
