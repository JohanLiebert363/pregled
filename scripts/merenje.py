"""Meri staru i novu verziju na istom emulatoru, naizmenično. Koristi pomoćne funkcije iz emulator.py."""
import re, statistics as st, time
src = open('scripts/emulator.py').read(); exec(src[:src.index("print(sh('install'")])
shell('settings put global hide_error_dialogs 1'); shell('cmd alarm set-timezone Europe/Belgrade')
R = {'staro': [], 'novo': []}; J = {'staro': [], 'novo': []}; M = {'staro': [], 'novo': []}
def otvori():
    shell(f'am force-stop {PKG}'); time.sleep(2)
    m = re.search(r'TotalTime: (\d+)', shell(f'am start -W -n {PKG}/.MainActivity')); time.sleep(5); return int(m[1]) if m else None
for krug in range(3):
    for ime in (['staro', 'novo'] if krug % 2 == 0 else ['novo', 'staro']):
        shell(f'pm uninstall {PKG}'); print(ime, sh('install', '-r', f'{ime}.apk').decode().strip())
        for p in ['ACCESS_COARSE_LOCATION', 'READ_CALENDAR', 'WRITE_CALENDAR', 'POST_NOTIFICATIONS', 'RECORD_AUDIO']: shell(f'pm grant {PKG} android.permission.{p}')
        shell(f'am start -W -n {PKG}/.MainActivity'); time.sleep(8); tap('^Wait$', tries=1); tap('^Kreni$'); tap('^No thanks$', tries=2); time.sleep(20); tap('^Nastavi bez naloga$'); time.sleep(6)
        for _ in range(2): otvori()
        t = [otvori() for _ in range(8)]; R[ime] += [x for x in t if x]; print(krug, ime, 'otvaranje', t, flush=True); shot(f'{ime}{krug}')
        shell(f'dumpsys gfxinfo {PKG} reset')
        for _ in range(4): shell('input swipe 540 1800 540 500 250'); time.sleep(.7); shell('input swipe 540 500 540 1800 250'); time.sleep(.7)
        g = shell(f'dumpsys gfxinfo {PKG}'); j = re.search(r'Janky frames: \d+ \(([\d.]+)%\)', g); p90 = re.search(r'90th percentile: (\d+)ms', g); J[ime].append((float(j[1]) if j else None, int(p90[1]) if p90 else None))
        k = re.search(r'TOTAL PSS:\s+(\d+)', shell(f'dumpsys meminfo {PKG}')); M[ime].append(int(k[1]) // 1024 if k else None)
for ime in R: print('REZULTAT', ime, 'medijana', st.median(R[ime]), 'ms od', len(R[ime]), 'raspon', min(R[ime]), max(R[ime]), 'seckanje', J[ime], 'MB', M[ime], flush=True)
