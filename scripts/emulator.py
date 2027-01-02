"""Proba na emulatoru: slike ekrana i widgeta idu u folder proba/."""
import os, re, sqlite3, subprocess, sys, time
import xml.etree.ElementTree as ET
PKG = 'rs.mrrobot.pregled'
os.makedirs('proba', exist_ok=True)
def sh(*a, **k): return subprocess.run(['adb', *a], capture_output=True, timeout=90, **k).stdout
def shell(c): return sh('shell', c).decode(errors='replace')
def shot(n): open(f'proba/{n}.png', 'wb').write(sh('exec-out', 'screencap', '-p')); print('slika', n, flush=True)
def nodes():
    shell('rm -f /sdcard/u.xml; uiautomator dump /sdcard/u.xml') # stara slika ekrana ne sme da ostane kad nova ne uspe
    # predlozi na tastaturi liče na dugmad, zato je preskačemo
    try: return [n for n in ET.fromstring(sh('exec-out', 'cat', '/sdcard/u.xml')).iter('node') if 'inputmethod' not in (n.get('package') or '')]
    except ET.ParseError: return []
def mid(n):
    a = list(map(int, re.findall(r'\d+', n.get('bounds')))); return (a[0] + a[2]) // 2, (a[1] + a[3]) // 2
def find(rx, tries=6, last=False):
    for _ in range(tries):
        hit = [n for n in nodes() if re.search(rx, n.get('text') or '') or re.search(rx, n.get('content-desc') or '')]
        if hit: return hit[-1 if last else 0]
        time.sleep(2)
# Dugme koje mora da postoji, a nije nađeno, obara probu na kraju. Ranije je svaki sledeći korak dodirivao prazno, a proba je ipak bila zelena.
# `tries` se zadaje samo kad dugme sme i da izostane. Takav dodir obara probu samo uz `mora=True`.
propusti = []
def propust(sta): propusti.append(sta); print('PROPUST:', sta, flush=True)
def zavrsi(razlog=None):
    for q in propusti: print(f'::error title=Proba na emulatoru::{q}', flush=True)
    if razlog or propusti: sys.exit(razlog or f'Proba nije prošla, propusta: {len(propusti)}')
def tap(rx, mora=None, **k):
    n = find(rx, **k); print('dodir', rx, 'ok' if n is not None else 'NIJE NAĐENO', flush=True)
    if n is None:
        if mora or (mora is None and 'tries' not in k): propust(f'nema dugmeta {rx}')
        return False
    x, y = mid(n); shell(f'input tap {x} {y}'); time.sleep(2); return True

def nadji(rx, last=True, mora=True):
    # Donju ivicu pokriva traka sa karticama, pa se sadržaj prvo podigne.
    for _ in range(16 if mora else 7): # Sadržaj pregleda je dugačak, a dugme koje ne mora da postoji ne vredi dugo tražiti
        n = find(rx, tries=1, last=last)
        if n is not None and mid(n)[1] < 1950: break
        shell('input swipe 540 1500 540 950 400'); time.sleep(1)
    return tap(rx, last=last, tries=2, mora=mora)

# Prva štiklirana obaveza dana otvori proslavu niza preko celog ekrana. Dok se ne zatvori, pokriva sve ostalo.
def proslava():
    n = find('^Dalje$|^Next$', tries=3); print('Proslava niza, prikazana:', n is not None, flush=True)
    if n is None: return
    shot('q0_proslava'); x, y = mid(n); shell(f'input tap {x} {y}'); time.sleep(2); print('Proslava niza, zatvorena:', find('^Dalje$|^Next$', tries=1) is None, flush=True)

def pokret(k): [shell(f'settings put global {n}_scale {k}') for n in ('animator_duration', 'transition_animation')]; time.sleep(2)
def snimi(ime, s, usred=None):
    film = subprocess.Popen(['adb', 'shell', f'screenrecord --time-limit {s} /sdcard/{ime}.mp4']); time.sleep(2)
    if usred: usred()
    film.wait(timeout=90); time.sleep(1); sh('pull', f'/sdcard/{ime}.mp4', f'proba/{ime}.mp4')
# Dok se ekran kreće, `uiautomator` ne ume da ga pročita. Zato se mesta dodira nađu dok sve stoji, pa se isti dodiri ponove sa uključenim pokretima.
def pokreti():
    def dodirni(mesta, pauza): [(shell(f'input tap {x} {y}'), time.sleep(pauza)) for x, y in mesta]
    def red(): return [mid(n) for n in nodes() if n.get('checkable') == 'true' and mid(n)[1] < 1950]
    tap('^Pregled$', last=True); kartice = []
    for t in ('Vreme', 'Asistent', 'Obaveze', 'Vesti', 'Pregled'):
        n = find(f'^{t}$', last=True)
        if n is None: return print('Pokreti, kartica nije nađena:', t)
        kartice.append(mid(n)); dodirni(kartice[-1:], 2)
    pokret(1); snimi('pokreti', 16, lambda: dodirni(kartice, 2)); pokret(0)
    tap('^Obaveze$', last=True); tap('^Obaveze$', tries=1); shell('input swipe 540 700 540 1900 200'); time.sleep(1)
    for t in ('Zalij%scvece', 'Vrati%sknjigu', 'Pozovi%smamu'): tap('^Nova obaveza$|^Dodaj: sutra'); shell(f"input text '{t}'"); shell('input keyevent ENTER'); time.sleep(2)
    if 'mInputShown=true' in shell('dumpsys input_method'): shell('input keyevent BACK'); time.sleep(2)
    kvadratici = red(); dodirni(kvadratici[:1], 2); proslava(); dodirni(kvadratici[:1], 1); dodirni(kvadratici, 1); time.sleep(3); shot('q1_sve_gotovo'); obrisi = [mid(n) for n in nodes() if (n.get('content-desc') or '').startswith('Obriši: ')]; dodirni(kvadratici, 1); time.sleep(1); shot('q2_nista')
    print('Pokreti, obaveza:', len(kvadratici), '| brisanje:', len(obrisi), flush=True); pokret(1)
    snimi('spisak', 18, lambda: (dodirni(kvadratici, 1.2), time.sleep(3), dodirni(obrisi[:1], 2))); shot('q3_obrisano'); pokret(0); time.sleep(1); print('Pokreti, posle brisanja:', len(red()), flush=True)
    n = find('^Tvoja nedelja$', last=True)
    if n is not None: x, y = mid(n); pokret(1); snimi('prozor', 8, lambda: dodirni([(x, y)], 1)); shot('q4_nedelja'); pokret(0); tap('^Gotovo$')
    shell(f'am force-stop {PKG}'); pokret(1); snimi('start', 12, lambda: shell(f'monkey -p {PKG} -c android.intent.category.LAUNCHER 1')); shot('q5_start'); pokret(0); time.sleep(3)

def picker():
    for y in (1000, 1790, 1790):  # niže je prazno i kad su widgeti već postavljeni
        shell('input keyevent HOME'); time.sleep(2)
        shell(f'input swipe 540 {y} 540 {y} 1500'); time.sleep(2)
        if tap('^Widgets$', tries=2): time.sleep(3); return True
    return False
def dodaj(k, name):
    if not picker(): shot(f'x_meni_{k}'); return False
    if tap('^Search', tries=3): shell('input text Pregled'); time.sleep(3)
    tap('^Pregled$', tries=3); time.sleep(3)  # poslednji je polje za pretragu
    if k == 0: shot('8_birac')
    # naziv widgeta stoji ispod sličice; "Pregled" je i ime aplikacije i ime widgeta, pa uzimamo poslednji
    for i in range(12):
        hit = [n for n in nodes() if 'EditText' not in (n.get('class') or '') and (n.get('text') or '') == name or (n.get('content-desc') or '').startswith(name)]
        if len(hit) > (1 if name == 'Pregled' else 0): break
        row = [n for n in nodes() if 'EditText' not in (n.get('class') or '') and re.search('^Pregled', n.get('text') or '')]
        if i == 0 and row: x, y = mid(row[0]); shell(f'input tap {x} {y}'); time.sleep(2)  # na novijem Androidu red aplikacije treba još jednom dodirnuti
        else: shell('input swipe 540 1300 540 800 500'); time.sleep(1)
    if not hit: shot(f'x_naziv_{k}'); return False
    x, y = mid(hit[-1]); shell(f'input tap {x} {y}'); time.sleep(2)
    ok = tap('^Add', tries=2)
    if not ok:
        shot(f'x_dodaj_{k}'); shell('uiautomator dump /sdcard/u.xml'); open(f'proba/x_dodaj_{k}.xml', 'wb').write(sh('exec-out', 'cat', '/sdcard/u.xml'))
        shell(f'input draganddrop {x} {y - 120} 540 900 2500'); time.sleep(3)
    time.sleep(6); return ok
def okvir(ime):
    n = [q for q in nodes() if (q.get('content-desc') or '') == ime]
    return list(map(int, re.findall(r'\d+', n[0].get('bounds')))) if n else None
def nadji_widget(ime): # početni ekran se pokrene ponovo, jer trajanje animacija pročita samo tada
    dom = shell('cmd package resolve-activity --brief -a android.intent.action.MAIN -c android.intent.category.HOME').split()[-1].split('/')[0]
    shell(f'am force-stop {dom}'); shell('input keyevent HOME'); time.sleep(8); a = okvir(ime)
    for _ in range(5):
        if a: break
        shell('input swipe 900 1100 150 1100 200'); time.sleep(2); a = okvir(ime)
    return a
# Rezime dana: prva strana je dan, a posle pet sekundi mora da se pojavi druga, sa sjajem koji se pomera.
def rezime():
    pokret(1); a = nadji_widget('Rezime dana')
    if not a: return print('Rezime dana: NIJE NAĐEN')
    snimi('rezime', 16); time.sleep(1); vidjeno = []
    for i in range(6):
        shot(f'z{i}_rezime'); vidjeno.append(' / '.join(n.get('text') for n in nodes() if n.get('text') and a[1] <= mid(n)[1] <= a[3] and a[0] <= mid(n)[0] <= a[2])); time.sleep(1.5)
    pokret(0); print('Rezime dana, okvir:', a, '| različitih strana:', len(set(vidjeno)), flush=True); [print('  strana:', t[:300], flush=True) for t in dict.fromkeys(vidjeno)]
# Glas: da li telefon daje glasove i da li proba krene. Emulator nema srpski, pa je poruka o tome u redu.
def glas():
    shell('monkey -p %s -c android.intent.category.LAUNCHER 1' % PKG); time.sleep(6); tap('^Gotovo$', tries=1); tap('^Pregled$', last=True); shell('input swipe 540 700 540 1900 200'); time.sleep(1); tap('^Podešavanja$'); time.sleep(2); tap('^Glas$'); time.sleep(6); shot('g1_glas')
    red = lambda: [n for n in nodes() if n.get('checkable') == 'true']
    print('Glas, čitač:', shell('settings get secure tts_default_synth').strip(), '| redova:', len(red()), [n.get('text') for n in nodes() if n.get('text')][2:14], flush=True)
    prvi = find('dodirni da ga preuzmeš$', tries=1)
    if prvi is not None: x, y = mid(prvi); shell(f'input tap {x} {y}'); time.sleep(40); shot('g1b_preuzet'); print('Glas posle preuzimanja:', [n.get('text') for n in nodes() if n.get('text')][2:14], flush=True)
    # Engleski glas emulator sigurno ima, pa se na njemu proverava samo čitanje.
    tap('^Gotovo$'); tap('^Podešavanja$'); nadji('^English$'); time.sleep(2); shell('input swipe 540 500 540 2000 200'); shell('input swipe 540 500 540 2000 200'); time.sleep(1); tap('^Voice$'); time.sleep(5); shot('g1c_engleski'); print('Glas, engleski:', [n.get('text') for n in nodes() if n.get('text')][2:16], flush=True)
    tap('^Best on this phone$'); time.sleep(1); print('Glas, čita engleski:', re.findall(r'.*USAGE_MEDIA.*started.*|.*state:started.*', shell('dumpsys audio'))[:2], flush=True); tap('^Done$'); tap('^Settings$', tries=2); nadji('^Srpski$'); time.sleep(2); tap('^Gotovo$'); tap('^Podešavanja$'); tap('^Glas$'); time.sleep(3)
    nadji('^Brže$'); time.sleep(2); shot('g2_brze'); print('Glas, čita:', 'com.google.android.tts' in shell('dumpsys audio | grep -A3 "AudioPlaybackConfiguration"') or 'state:started' in shell('dumpsys audio'), flush=True); tap('^Obično$', tries=1); tap('^Gotovo$')

print(sh('install', '-r', 'android/app/build/outputs/apk/release/app-release.apk').decode())
for p in ['ACCESS_COARSE_LOCATION', 'READ_CALENDAR', 'WRITE_CALENDAR', 'POST_NOTIFICATIONS', 'RECORD_AUDIO']: shell(f'pm grant {PKG} android.permission.{p}')
shell('cmd alarm set-timezone Europe/Belgrade')
shell('settings put global hide_error_dialogs 1')  # početni ekran emulatora ume da zapne pa mu prozor prekrije aplikaciju
open('proba/mreza.txt', 'w').write(shell('ping -c 2 pmiavaszqutzktwzsaez.supabase.co 2>&1; ping -c 2 n1info.rs 2>&1; dumpsys connectivity | grep -i validated | head -5'))
shell('logcat -c'); shell(f'monkey -p {PKG} -c android.intent.category.LAUNCHER 1'); time.sleep(12)
tap('^Wait$', tries=1); shot('1_dobrodoslica'); started = tap('^Kreni$'); tap('^No thanks$', tries=3); time.sleep(15); shot('2_pregled'); print('Prvo otvaranje bez pitanja:', find('^Napravi novi nalog$', tries=1) is None and find('^Tvoj dan$|^Sutra te čeka$', tries=3) is not None, flush=True)
def sakrij():
    if 'mInputShown=true' in shell('dumpsys input_method'): shell('input keyevent 111')
    time.sleep(2)
def kucaj(tekst): # cela rečenica odjednom stiže brže nego što spori emulator stigne da je prikaže, pa se slova gube
    for d in re.findall(r'(?:%s|.){1,3}', tekst): shell(f"input text '{d}'"); time.sleep(0.3)
def upisi(polje, tekst): tap(polje); time.sleep(1); kucaj(tekst); time.sleep(1); shell('input keyevent ENTER'); time.sleep(2); spusti() # Nazad samo dok je tastatura tu, jer bi Escape zatvorio prozor
def popuni(polje, tekst): tap(polje, last=True); time.sleep(1); kucaj(tekst); time.sleep(1); spusti() # polje obrasca: posle ENTER-a fokus pređe na „Gotovo”, pa bi otpuštanje tastera zatvorilo prozor
def spusti(): # Escape bi zatvorio i prozor za prijavu, a Nazad prvo spusti samo tastaturu
    stanje = shell("dumpsys input_method | grep -oE 'mInputShown=(true|false)|mImeWindowVis=[0-9a-fx]+|mIsInputViewShown=(true|false)' | sort -u").split(); prozor = shell("dumpsys window InputMethod | grep -oE 'isVisible=(true|false)' | sort -u").split()
    print('tastatura:', stanje, prozor, flush=True)
    if 'mInputShown=true' in stanje and 'isVisible=false' not in prozor: shell('input keyevent BACK') # skrivena tastatura ume da ostane „prikazana”, a Nazad bi tada zatvorio prozor
    time.sleep(2)
# Troškovi, fokus i dnevnik. Probna verzija ima sve iz plana Pro. Plaćanje stiže kao pravi SMS i kao obaveštenje neke druge aplikacije, i kad Pregled nije u memoriji.
def otvori(sta): shell(f'am start -a android.intent.action.VIEW -d pregled://{sta} {PKG}'); time.sleep(4)
def tekstovi(rx): return [t for n in nodes() for t in {n.get('text') or '', n.get('content-desc') or ''} if t and re.search(rx, t)][:14]
def pitaj(q): tap('^Komanda$|^Pitaj bilo|^Ili upi'); shell(f"input text '{q}'"); time.sleep(1); tap('^Pošalji$')
def dalje(): tap('^Dalje$', tries=2); time.sleep(1) # slavlje prve završene obaveze pokriva ceo ekran
def nase(): return shell(f"dumpsys notification --noredact | grep -A60 'pkg={PKG}' | grep -E 'android.title=|android.text='")
def obavestenja(): return shell(f"dumpsys notification --noredact | grep -A60 'pkg={PKG}' | grep -E 'android.(title|text)=.*(limit|Limit|Potro|Fokus|Pauza)'").strip()[:500]
def ugasi(): # uključeno čitanje obaveštenja drži proces, pa `am kill` ne uspe
    p = shell(f'pidof {PKG}').strip(); shell(f'kill -9 {p}') if p else None; time.sleep(1); print('Ugašen proces:', p, '-> sada:', shell(f'pidof {PKG}').strip() or 'nema', flush=True)
def objavi(ko, oznaka, tekst): # `adb root` je uključen, a obaveštenje sme da objavi samo korisnik `shell`
    return shell(f'''su 2000 cmd notification post -t '{ko}' {oznaka} '{tekst}' 2>&1''').strip()
def troskovi():
    # krug fokusa se menja svake sekunde, pa taj ekran uiautomator ne ume da pročita: vidi se sa slika
    sh('root'); time.sleep(5); sh('wait-for-device')
    print('Troškovi, dozvola:', shell(f'cmd notification allow_listener {PKG}/rs.mrrobot.telefon.PorukeSlusalac').strip() or 'ok'); otvori('troskovi'); upisi('^Novi trošak$|^Dodaj: kafa', 'gorivo%s4000'); print('Trošak upisan:', tekstovi('RSD|Gorivo'), flush=True); shot('t1_troskovi')
    nadji('^Postavi mesečni limit$|^Limit i plaćanja sa kartice$'); time.sleep(1); tap('^Mesečni limit$', last=True); shell("input text '6000'"); time.sleep(1); spusti(); tap('^Sačuvaj limit$'); time.sleep(2); print('Limit sačuvan:', tekstovi('^Ostalo je'), flush=True); nadji('^Limit i plaćanja sa kartice$'); time.sleep(1); nadji('^Upisuj plaćanja sama$'); time.sleep(3); shot('t2_limit'); print('Plaćanja, prekidač:', [(n.get('content-desc') or n.get('text'), n.get('checked')) for n in nodes() if n.get('checkable') == 'true'], flush=True)
    tap('^Gotovo$'); time.sleep(1); shell('input keyevent HOME'); time.sleep(2)
    print('SMS:', sh('emu', 'sms', 'send', '0641234567', 'Placanje karticom 1.250,00 RSD MAXI BEOGRAD. Raspolozivo 20.000,00 RSD').decode().strip()); time.sleep(15); print('Obaveštenje o limitu, 80%:', obavestenja(), flush=True)
    ugasi(); time.sleep(3); ziva = shell(f'pidof {PKG}').strip(); print('Banka:', objavi('Banka', 'proba', 'Uspesno placanje 990,00 RSD na prodajnom mestu LIDL')); time.sleep(20); print('Drugo plaćanje, posle gašenja (pid pre:', ziva or 'ugašena', '):', obavestenja(), flush=True)
    objavi('Prodavnica', 'reklama', 'Akcija! Plati karticom i ustedi 500 RSD'); time.sleep(6)
    otvori('troskovi'); shell('input swipe 540 1700 540 900 400'); time.sleep(1); print('Troškovi posle plaćanja:', tekstovi('RSD|Maxi|MAXI|Lidl|LIDL|iz poruke'), flush=True); shot('t3_placanja'); shell('input swipe 540 700 540 1900 200'); time.sleep(1); shot('t4_vrh'); tap('^Pregled$', last=True); nadji('^Svi troškovi$'); time.sleep(1); print('Kartica na pregledu vodi u Troškove:', find('^Ovaj mesec$', tries=2) is not None, flush=True)
    otvori('fokus'); shot('f1_fokus'); nadji('^15 min$'); nadji('^Počni$'); time.sleep(4); shot('f2_ide'); print('Fokus, zakazan kraj:', len(re.findall(r'\*walarm\*:.*notif', shell(f'dumpsys alarm | grep -i -A3 {PKG}'))), flush=True)
    shell('input keyevent HOME'); time.sleep(3); ugasi(); time.sleep(20); ugasi(); otvori('fokus'); time.sleep(3); shot('f3_posle_gasenja'); shell('input tap 153 1278'); time.sleep(1); print('Fokus prekinut:', find('^Počni$', tries=2) is not None); tap('^Gotovo$')
    otvori('dnevnik'); tap('^Dobar$'); time.sleep(1); tap('^Rečenica o danu$', last=True); shell("input text 'lep%sdan'"); time.sleep(1); spusti(); shot('d1_dnevnik'); tap('^Gotovo$'); time.sleep(1); ugasi(); otvori('dnevnik'); print('Dnevnik sačuvan:', find('lep dan', tries=2) is not None, tekstovi('Prosek|Upiši još|lep'), flush=True); shell('input swipe 540 1700 540 900 400'); time.sleep(1); shot('d2_dnevnik'); tap('^Gotovo$')

# Beleške, koraci, pretraga i voda. Posle gašenja aplikacije sve mora da ostane.
def novo():
    def ima(sta, rx, **k): n = find(rx, tries=3, **k) is not None; print(sta + ':', n, flush=True); n or propust(sta)
    otvori('beleske'); upisi('^Nova beleška$|^Dodaj: šifra', 'Sifra%skapije%s4512'); ima('Beleška upisana', '^Sifra kapije 4512$'); shot('n1_beleske')
    tap('^Napiši dužu belešku$'); time.sleep(1); tap('^Tekst beleške$', last=True); shell("input text 'Mere%sza%szavese'"); time.sleep(1); spusti(); nadji('^Zakači na vrh$'); ima('Beleška zakačena', '^Otkači$'); shot('n2_beleska'); tap('^Gotovo$')
    otvori('obaveze'); tap('^Obaveze$', tries=2); shell('input swipe 540 700 540 1900 200'); time.sleep(1); upisi('^Nova obaveza$|^Dodaj: sutra', 'Spakuj%sse'); nadji('^Spakuj se$', last=False); time.sleep(1)
    nadji('^Novi korak$'); shell("input text 'Pasos'"); shell('input keyevent ENTER'); time.sleep(1); shell("input text 'Punjac'"); time.sleep(1); spusti(); shot('n3_koraci'); nadji('^Sačuvaj$'); time.sleep(1)
    nadji('^Koraci: 0 od 2$'); tap('^Pasos$'); ima('Korak štikliran', '^Koraci: 1 od 2$'); shot('n4_spisak')
    otvori('voda'); tap('^Dodaj čašu$'); tap('^Dodaj čašu$'); ima('Voda, dve čaše', '^Čaše: 2 od 8$'); shot('n5_voda'); tap('^Gotovo$')
    ugasi(); otvori('trazi'); tap('^Šta tražiš$', last=True); shell("input text 'pasos'"); time.sleep(1); spusti(); ima('Pretraga nalazi korak', '^Spakuj se$'); shot('n6_pretraga'); tap('^Spakuj se$', last=True); ima('Pretraga otvara obavezu', '^Izmeni obavezu$'); shell('input keyevent BACK'); time.sleep(1)
    otvori('beleske'); ima('Beleške posle gašenja', '^Mere za zavese$'); otvori('pregled'); shell('input swipe 540 700 540 1900 200'); nadji('^Dodaj čašu$'); shot('n7_kartica'); ima('Voda na pregledu', '^Čaše: 3 od 8$')

# Završi dan, šabloni, statistika navike i izveštaj u PDF-u. Probna verzija ima sve iz plana Pro.
def dodatno():
    def ima(sta, rx, **k): n = find(rx, tries=3, **k) is not None; print(sta + ':', n, flush=True); n or propust(sta)
    otvori('sabloni'); tap('^Jutarnja rutina'); time.sleep(1); shot('k1_sablon'); nadji('^Sačuvaj$'); ima('Šablon sačuvan', '^Upiši$'); tap('^Upiši$'); time.sleep(2)
    ugasi(); otvori('obaveze'); tap('^Obaveze$', tries=2); shell('input swipe 540 700 540 1900 200'); time.sleep(1); ima('Obaveze iz šablona posle gašenja', '^Istezanje$'); shot('k2_upisano')
    otvori('kraj'); ima('Završi dan nudi nezavršeno', '^Istezanje$'); ima('Sutra, broj stavki', '^3 stavke'); shot('k3_kraj'); nadji(r'^Potvrdi \(3\)$'); time.sleep(2)
    ugasi(); otvori('kraj'); ima('Sve je prebačeno na sutra', '^Ništa nije ostalo'); shot('k4_gotovo'); tap('^Gotovo$')
    otvori('sabloni'); ima('Šablon posle gašenja', '^Upiši$'); tap('^Gotovo$')
    otvori('navike'); upisi('^Nova navika$|^Dodaj: ', 'Citanje'); shot('k5_navike'); nadji('^Citanje', last=False); time.sleep(1); nadji('^Istorija i statistika'); ima('Statistika navike', '^Poslednjih 26 nedelja$'); shot('k6_statistika'); tap('^Gotovo$')
    otvori('troskovi'); upisi('^Novi trošak$|^Dodaj: kafa', 'gorivo%s4000'); nadji('^Izveštaj u PDF-u$'); time.sleep(6); shot('k7_pdf')
    vrh = shell('dumpsys activity activities | grep -E "topResumedActivity|ResumedActivity"').strip()[:300]; print('Deljenje izveštaja:', vrh, flush=True); 'hooser' in vrh or 'esolver' in vrh or propust('Izveštaj u PDF-u nije otvorio deljenje'); shell('input keyevent BACK')
    otvori('dnevnik'); nadji('^Godina u bojama$'); shell('input swipe 540 1600 540 800 400'); time.sleep(1); shot('k8_godina')

# Alati po uzoru na druge aplikacije: moj dan, raspored, energija, trening, kofein, vitamini, brojači, ciljevi, igre i više upisa u jednom redu.
def rilsovi():
    def ima(sta, rx, **k): n = find(rx, tries=3, **k) is not None; print(sta + ':', n, flush=True); n or propust(sta)
    danas = shell('date +%H:%M').strip(); print('Vreme na telefonu:', danas, flush=True)
    otvori('alati'); ima('Alati', '^Moj dan'); shot('r1_alati')
    otvori('lekovi'); upisi('^Nov vitamin ili lek$|^Dodaj: vitamin D', 'Magnezijum'); tap('^Magnezijum$', last=True); ima('Vitamin uzet, sa vremenom', '^Uzeto u '); shot('r2_lekovi')
    otvori('trening'); upisi('^Nova serija$|^Dodaj: čučanj', 'cucanj%s60x8'); ima('Serija upisana', '60 kg'); upisi('^Nova serija$|^Dodaj: čučanj', 'trcanje%s5%skm%s27%smin'); shot('r3_trening'); nadji('^Trčanje$', mora=False); shell('input swipe 540 1700 540 700 400'); time.sleep(1); ima('Trčanje upisano', '5 km, 27 min'); shot('r4_misici')
    otvori('kofein'); tap('^Kafa', last=True); time.sleep(1); ima('Kofein posle kafe', 'u telu kad legneš|^Kofein u telu'); shot('r5_kofein')
    otvori('brojaci'); tap('^Čitanje'); time.sleep(1); ima('Brojač napravljen', '^Obriši'); shot('r6_brojaci')
    otvori('obaveze'); tap('^Obaveze$', tries=2); shell('input swipe 540 700 540 1900 200'); time.sleep(1); upisi('^Nova obaveza$|^Dodaj: sutra', 'umoran%ssam,%scitanje%s12,%snazovi%smamu'); time.sleep(1); ima('Obaveza iz reda sa više upisa', '(?i)^nazovi mamu$'); shot('r7_vise')
    otvori('energija'); ima('Energija posle „umoran sam”', '^Malo snage'); shot('r8_energija'); otvori('brojaci'); ima('Brojač posle reda', '12'); shot('r9_brojac')
    otvori('raspored'); ima('Obaveza bez vremena', '(?i)^nazovi mamu, '); tap('(?i)^nazovi mamu, ', last=True); time.sleep(1); shot('r10_raspored'); rucica = find('(?i)^Pomeri: nazovi mamu', tries=2)
    if rucica is None: print('Ručica se ne vidi, možda danas nema mesta', flush=True)
    else:
        x, y = mid(rucica)
        if y > 1900: shell('input swipe 540 1700 540 900 400'); time.sleep(1); x, y = mid(find('(?i)^Pomeri: nazovi mamu'))
        pre = tekstovi('(?i)nazovi mamu'); shell(f'input swipe {x} {y} {x} {y - 250} 900'); time.sleep(2); posle = tekstovi('(?i)nazovi mamu'); print('Prevlačenje:', pre, '->', posle, flush=True); pre != posle or propust('Prevlačenje u rasporedu'); shot('r11_prevuceno')
    otvori('ciljevi'); shot('r12_ciljevi'); otvori('pomeri'); ima('Po meri', '^Šta ti je važno'); shot('r13_pomeri'); otvori('igre'); tap('^Igraj$'); time.sleep(3); shot('r14_igra')
    ugasi(); otvori('lekovi'); ima('Vitamin posle gašenja', '^Uzeto u '); otvori('danas'); ima('Moj dan', '^Tri najvažnije$'); shot('r15_danas')
    otvori('pregled'); shell('input swipe 540 1500 540 700 400'); time.sleep(1); shot('r16_pregled')

# Godina, značke, pretplate i pretvarač mera.
# Widgeti Kupovina i Do plate na početnom ekranu.
def noc27():
    def ima(sta, rx, **k): n = find(rx, tries=3, **k) is not None; print(sta + ':', n, flush=True); n or propust(sta)
    otvori('kupovina'); upisi('^Nova stavka$|^Dodaj: mleko', 'mleko,hleb,jabuke'); otvori('plata'); popuni('^Plata ili drugi prihod$', '60000'); popuni('^Dan u mesecu kad stiže$', '10'); nadji('^Sačuvaj$'); time.sleep(4)
    dodaj(0, 'Kupovina') or propust('Widget Kupovina'); dodaj(1, 'Do plate') or propust('Widget Do plate'); shell('input keyevent HOME'); time.sleep(4); shot('k1_widgeti')
    for _ in range(4):
        if find('^Kupovina 3$', tries=1) is not None: break
        shell('input swipe 900 1100 150 1100 200'); time.sleep(2)
    ima('Spisak na widgetu', '^Kupovina 3$'); ima('Iznos na widgetu', '^Danas još$|RSD$'); shot('k2_strana'); tap('^Mleko$'); time.sleep(5); ima('Dodir otvara spisak', '^Nova stavka$|^Dodaj: mleko'); shot('k3_otvoreno')

# Kvačica na widgetu dok aplikacija nije u memoriji, pa ista u aplikaciji.
def noc38():
    def ima(sta, rx, **k): n = find(rx, tries=3, **k) is not None; print(sta + ':', n, flush=True); n or propust(sta)
    def kvadrat(ime): n = find(f'^{ime}$', tries=3); b = list(map(int, re.findall(r'\d+', n.get('bounds')))) if n is not None else None; return b and shell(f'input tap {b[0] - 60} {(b[1] + b[3]) // 2}') is not None
    otvori('kupovina'); upisi('^Nova stavka$|^Dodaj: mleko', 'mleko,hleb,jabuke'); otvori('navike'); upisi('^Nova navika$|^Dodaj: čit', 'Setnja'); time.sleep(4)
    dodaj(0, 'Kupovina') or propust('Widget Kupovina'); dodaj(1, 'Navike') or propust('Widget Navike'); shell('input keyevent HOME'); time.sleep(4)
    for ime, glava in (('Hleb', 'Kupovina 2'), ('Setnja', 'Navike 1/1')):
        for _ in range(4):
            if find(f'^{ime}$', tries=1) is not None: break
            shell('input swipe 900 1100 150 1100 200'); time.sleep(2)
        shell(f'am kill {PKG}'); time.sleep(2); shot('x1_pre_' + ime.lower()); kvadrat(ime) or propust('Nema na widgetu: ' + ime); time.sleep(6); shot('x2_posle_' + ime.lower()); ima('Kvačica na widgetu, ' + ime, f'^{glava}$')
    print('Ugašena posle dodira (pid):', shell(f'pidof {PKG}').strip() or 'da', flush=True)
    otvori('kupovina'); time.sleep(4); shot('x3_kupovina'); stik = lambda rx: any(re.search(rx, n.get('content-desc') or '') and n.get('checked') == 'true' for n in nodes()); print('Hleb kupljen u aplikaciji:', stik('Hleb'), flush=True); stik('Hleb') or propust('Hleb nije prenet')
    otvori('navike'); time.sleep(2); shot('x4_navike'); print('Šetnja urađena u aplikaciji:', stik('Setnja'), flush=True); stik('^Setnja$') or propust('Navika nije preneta')

# Obaveza koja se javlja posle završetka, i predah od podsetnika.
def noc40():
    def ima(sta, rx, **k): n = find(rx, tries=3, **k) is not None; print(sta + ':', n, flush=True); n or propust(sta)
    otvori('obaveze'); tap('^Obaveze$', tries=2); shell('input swipe 540 700 540 1900 200'); time.sleep(1); upisi('^Nova obaveza$|^Dodaj: sutra', 'filter%sza%svodu%s30%sdana%sposle%szavrsetka'); time.sleep(6); nadji('^Filter za vodu$', last=False); time.sleep(2); nadji('^Posle završetka$'); ima('Pravilo', '^30 dana posle završetka$'); shot('z1_izmena'); nadji('^Sačuvaj$'); time.sleep(1)
    kv = [n for n in nodes() if 'Filter za vodu' in (n.get('content-desc') or '') and n.get('checkable') == 'true']; print('Kvačica:', len(kv), flush=True)
    if kv: x, y = mid(kv[0]); shell(f'input tap {x} {y}'); time.sleep(3)
    else: propust('Nema kvačice')
    shot('z2_zavrseno'); dalje(); shell('input swipe 540 1800 540 300 200'); time.sleep(1); nadji('^Kasnije$'); shot('z3_kasnije')

# Pametne liste: gotova lista, otvaranje i izmena pravila.
def noc41():
    def ima(sta, rx, **k): n = find(rx, tries=3, **k) is not None; print(sta + ':', n, flush=True); n or propust(sta)
    otvori('obaveze'); tap('^Obaveze$', tries=2); shell('input swipe 540 700 540 1900 200'); time.sleep(1); upisi('^Nova obaveza$|^Dodaj: sutra', 'platiti%sstruju%sdanas'); time.sleep(5); otvori('pametne'); tap('^[+] Danas bez vremena$'); time.sleep(1); ima('Broj', '^Otvori Danas bez vremena'); tap('^Danas bez vremena$'); time.sleep(1); shot('pa1_pravila'); tap('^Otvori Danas bez vremena'); time.sleep(2); ima('U listi', '^Platiti struju$'); ima('Slanje', '^Pošalji spisak$'); shot('pa2_lista')

# Widgeti Voda i Odbrojavanje.
def noc49():
    otvori('datumi'); upisi('^Novi datum$|^Dodaj: ', 'odbrojavaj%sdo%s15.%sjula%smore'); time.sleep(4); dodaj(0, 'Voda') or propust('Widget Voda'); dodaj(1, 'Odbrojavanje') or propust('Widget Odbrojavanje'); shell('input keyevent HOME'); time.sleep(5)
    for _ in range(4):
        if find('^0/8$', tries=1) is not None: break
        shell('input swipe 900 1100 150 1100 200'); time.sleep(2)
    shot('ag1_widgeti'); find('^More$', tries=2) is not None or print('Odbrojavanje nije na istoj strani', flush=True); shell(f'am kill {PKG}'); time.sleep(2)
    for _ in range(2): tap('^[+]$', tries=3) or propust('Dugme na widgetu'); time.sleep(4)
    shot('ag2_dve'); find('^2/8$', tries=3) is not None or propust('Čaše na widgetu'); otvori('voda'); time.sleep(4); shot('ag3_voda'); find('^2$|^2 (od|čaše)|2/8', tries=3) is not None or propust('Čaše u aplikaciji')

# Izvod iz banke kao CSV u starom kodnom rasporedu.
def noc50():
    def ima(sta, rx, **k): n = find(rx, tries=3, **k) is not None; print(sta + ':', n, flush=True); n or propust(sta)
    import datetime; dan = lambda n: (datetime.date.today() - datetime.timedelta(days=n)).strftime('%d.%m.%Y')
    open('proba/izvod.csv', 'wb').write(f'Datum;Opis;Duguje;Potražuje;Valuta\r\n{dan(0)};ČUBURSKA PEKARA;250,00;;RSD\r\n{dan(0)};CVEĆARA RUŽA;1.800,00;;RSD\r\n{dan(0)};ZARADA;;95.000,00;RSD\r\n'.encode('cp1250'))
    subprocess.run(['adb', 'push', 'proba/izvod.csv', '/sdcard/Download/izvod.csv'])
    for n in (1, 2):
        otvori('izvod'); tap('^Izaberi fajl$'); time.sleep(5)
        if find('^izvod.*csv', tries=1) is None: tap('^Show roots$', tries=2); time.sleep(1); tap('^Downloads$', last=True, tries=2); time.sleep(2)
        tap('^izvod.*csv'); time.sleep(4)
        if n == 2: ima('Drugi put nema šta da upiše', '^Sve je već upisano$'); shot('ah3_opet'); return
        ima('Naša slova iz starog fajla', '^Čuburska Pekara$'); shot('ah1_izvod'); tap('^Cvećara Ruža$'); time.sleep(1); tap('^Dom i računi$', last=True); time.sleep(1); nadji('^Upiši i prihode: 1$'); time.sleep(1); nadji('^Upiši .3.$'); time.sleep(3); otvori('troskovi'); time.sleep(2); ima('Trošak iz izvoda', '^Cvećara Ruža'); shot('ah2_troskovi')

# Trening po planu sa odmorom između serija.
def noc48():
    def ima(sta, rx, **k): n = find(rx, tries=3, **k) is not None; print(sta + ':', n, flush=True); n or propust(sta)
    otvori('trening'); nadji('^Celo telo$'); time.sleep(1); shot('af1_plan'); nadji('^Upiši 1[.] seriju$'); time.sleep(1); tap('^(Allow|Dozvoli)$', tries=2); ima('Odmor', '^Preskoči$'); shot('af2_odmor'); tap('^Preskoči$'); time.sleep(1); ima('Druga serija', '^Upiši 2[.] seriju$')
    shell('input swipe 540 700 540 1500 300'); time.sleep(1); shot('af3_dokle')

# Dnevnik: šta je bilo tog dana i večernje pitanje.
def noc47():
    def ima(sta, rx, **k): n = find(rx, tries=3, **k) is not None; print(sta + ':', n, flush=True); n or propust(sta)
    otvori('dnevnik'); tap('^Dobar$') or propust('Lice'); time.sleep(1); nadji('^Šetnja$', last=False); time.sleep(1); shot('ae0_lice'); upisi('^Dodaj svoje$|^Dodaj: pecanje', 'plivanje'); time.sleep(1); ima('Sopstvena reč', '^Plivanje$'); shot('ae1_bilo')
    nadji('^Podseti me uveče'); nadji('^Dodaj vreme$'); time.sleep(1); tap('^(Allow|Dozvoli)$', tries=2); ima('Večernje pitanje', '^Ne podsećaj me$'); shot('ae2_podsetnik')

# Strana „Šta je novo”.
def noc46():
    otvori('novo'); time.sleep(1); find('^Istorija navike', tries=3) is not None or propust('Novine'); shot('ad1_novo'); nadji('^Novi alati$'); time.sleep(1); shot('ad2_alati'); nadji('^Kad mogu$') or propust('Novi alat'); time.sleep(2); find('^Gotovo$', tries=3) is not None or propust('Alat se nije otvorio'); shot('ad3_otvoren')

# Istorija navike: ispravka starog dana i razlog.
def noc45():
    def ima(sta, rx, **k): n = find(rx, tries=3, **k) is not None; print(sta + ':', n, flush=True); n or propust(sta)
    otvori('navike'); upisi('^Nova navika$|^Dodaj: čit', 'Plivanje'); time.sleep(1); nadji('^Plivanje$', last=False); time.sleep(1); nadji('^Istorija i statistika'); time.sleep(2); tap('^Prethodni mesec$') or propust('Prethodni mesec'); time.sleep(1); ima('Prazan mesec', '^Urađeno dana: 0$'); tap('^12[.] ') or propust('Dan'); time.sleep(1); ima('Dan je upisan', '^Urađeno dana: 1$'); shot('ac1_mesec')
    nadji('^Po mesecima$'); time.sleep(1); shot('ac2_statistika')

# Prvi ponedeljak u mesecu i kraj ponavljanja.
def noc44():
    def ima(sta, rx, **k): n = find(rx, tries=3, **k) is not None; print(sta + ':', n, flush=True); n or propust(sta)
    otvori('obaveze'); tap('^Obaveze$', tries=2); upisi('^Nova obaveza$|^Dodaj: sutra', 'svakog%sprvog%sponedeljka%su%smesecu%ssastanak%sstanara'); time.sleep(6); nadji('^Sastanak stanara$', last=False); time.sleep(2); nadji('^Bez kraja$'); ima('Pravilo', '^Prvi ponedeljak u mesecu$'); shot('ab1_pravilo')
    nadji('^Izaberi dan$'); time.sleep(1); shell('input swipe 540 1500 540 900 300'); time.sleep(1); shot('ab2_kraj')

# Redosled kartica na pregledu.
def noc43():
    otvori('obaveze'); upisi('^Nova obaveza$|^Dodaj: sutra', 'platiti%sstruju%sdanas'); time.sleep(1); tap('^Pregled$', last=True); time.sleep(2); shot('aa1_pregled'); shell('input swipe 540 1500 540 700 300'); time.sleep(1); find('^Platiti struju', tries=3) is not None or propust('Obaveze na pregledu')
    shell('input swipe 540 700 540 1900 200'); time.sleep(1); tap('^Podešavanja$'); nadji('^Sadržaj pregleda$'); time.sleep(2); tap('^Redosled$') or propust('Redosled'); time.sleep(1); shot('aa2_redosled')
    nadji('^Vesti, mesto') or propust('Vesti u redosledu'); time.sleep(1); shell('input swipe 540 700 540 1900 200'); time.sleep(1); find('^Vesti, mesto 1', tries=3) is not None or propust('Vesti na vrhu'); shot('aa3_vesti')
    nadji('^Vrati redosled aplikacije$') or propust('Vraćanje redosleda'); time.sleep(1); shot('aa4_vraceno')

# Slobodni termini i najbolje vreme napolju.
def noc42():
    def ima(sta, rx, **k): n = find(rx, tries=3, **k) is not None; print(sta + ':', n, flush=True); n or propust(sta)
    otvori('slobodan'); ima('Dugme', '^Pošalji termine$'); shot('sl1_mogu'); nadji('^I vikend$'); time.sleep(1); shot('sl2_pravila')
    otvori('napolju'); time.sleep(1); shot('sl3_setnja'); tap('^Sušenje veša$'); time.sleep(1); ima('Mesto', '^Mesto: '); shot('sl4_ves')

# Widget Obaveze: kvačica dok aplikacija nije u memoriji.
def noc39():
    def kvadrat(ime): n = find(f'^{ime}$', tries=3); b = list(map(int, re.findall(r'\d+', n.get('bounds')))) if n is not None else None; return b and shell(f'input tap {b[0] - 60} {(b[1] + b[3]) // 2}') is not None
    otvori('obaveze'); tap('^Obaveze$', tries=2); shell('input swipe 540 700 540 1900 200'); time.sleep(1); upisi('^Nova obaveza$|^Dodaj: sutra', 'platiti%sstruju%sdanas'); upisi('^Nova obaveza$|^Dodaj: sutra', 'oprati%sauto%sdanas'); time.sleep(4); shot('y1_obaveze')
    dodaj(0, 'Obaveze') or propust('Widget Obaveze'); shell('input keyevent HOME'); time.sleep(4)
    for _ in range(4):
        if find('^Oprati auto$', tries=1) is not None: break
        shell('input swipe 900 1100 150 1100 200'); time.sleep(2)
    shell(f'am kill {PKG}'); time.sleep(2); shot('y2_pre'); kvadrat('Oprati auto') or propust('Nema obaveze na widgetu'); time.sleep(6); shot('y3_posle')
    find('^Danas 1$', tries=3) is not None or propust('Kvačica na widgetu Obaveze')
    otvori('obaveze'); time.sleep(4); dalje(); tap('^Obaveze$', tries=2); time.sleep(2); shot('y4_aplikacija'); stik = [(n.get('content-desc') or n.get('text') or '') for n in nodes() if n.get('checked') == 'true']; print('Štiklirano u aplikaciji:', stik, flush=True); any('Oprati auto' in q for q in stik) or propust('Obaveza nije preneta')

# Detalji uz obavezu i izvoz u fajl.
def noc30():
    def ima(sta, rx, **k): n = find(rx, tries=3, **k) is not None; print(sta + ':', n, flush=True); n or propust(sta)
    otvori('obaveze'); tap('^Obaveze$', tries=2); shell('input swipe 540 700 540 1900 200'); time.sleep(1); upisi('^Nova obaveza$|^Dodaj: sutra', 'servis%sklime'); nadji('^Servis klime$', last=False); time.sleep(2)
    popuni('^Detalji$|^Detalji: adresa', 'majstor%s0641234567%sponeti%skljuc'); ima('Pozovi', '^Pozovi 0641234567$'); shot('n1_detalji'); nadji('^Sačuvaj$'); time.sleep(2); ima('Detalj u spisku', '^majstor 0641234567|^Majstor 0641234567'); shot('n2_spisak')
    otvori('izvoz'); shot('n3_izvoz'); tap('^Sačuvaj: Obaveze$|^Sačuvaj$'); time.sleep(4); shot('n4_fajl'); tap('^Save$|^SAVE$|^Sačuvaj$', last=True); time.sleep(4); shot('n5_sacuvan')
    f = shell('ls /sdcard/Download /sdcard/Documents').split(); print('Fajlovi:', f, flush=True); any(re.match(r'pregled-obaveze-[\d-]+\.csv$', n) for n in f) or propust('Naziv fajla')

# Krajnji rok obaveze.
def noc34():
    def ima(sta, rx, **k): n = find(rx, tries=3, **k) is not None; print(sta + ':', n, flush=True); n or propust(sta)
    otvori('obaveze'); tap('^Obaveze$', tries=2); shell('input swipe 540 700 540 1900 200'); time.sleep(1); upisi('^Nova obaveza$|^Dodaj: sutra', 'seminarski%ssutra%srok%sza%s3%sdana'); time.sleep(1); ima('Bliži se rok', '^Bliži se rok$'); ima('Rok', '^rok je za 3 dana$'); shot('s1_rok'); tap('^Seminarski$'); time.sleep(2); nadji('^Krajnji rok$'); shot('s2_izmena'); nadji('^1 h$'); nadji('^Sačuvaj$'); time.sleep(1); shot('s3_spisak')

# Dugmad na podsetniku dok aplikacija nije u memoriji: odlaganje za 10 minuta, pa završavanje.
def noc37():
    def sat(n): return shell(f"date -d @$(( $(date +%s) + {n} )) +%H:%M").strip()
    def ceka(sta):
        for _ in range(20):
            if sta in nase(): return True
            time.sleep(6)
        return False
    def dugme(rx, slika): shell('cmd statusbar expand-notifications'); time.sleep(3); tap('^Expand$', tries=1); time.sleep(1); shot(slika); ok = tap(rx, tries=3, last=True); time.sleep(12); shell('cmd statusbar collapse'); return ok
    vrh = lambda: (re.findall(r'topResumedActivity=.*?/(\S+)', shell('dumpsys activity activities')) or ['?'])[0]
    otvori('obaveze'); t = sat(150); upisi('^Nova obaveza$|^Dodaj: sutra', f'zubar%sdanas%su%s{t}'); u = sat(210); upisi('^Nova obaveza$|^Dodaj: sutra', f'lekar%sdanas%su%s{u}'); time.sleep(4); shot('w1_obaveze'); print('Zakazano za', t, u, flush=True)
    shell('input keyevent HOME'); time.sleep(3); shell(f'am kill {PKG}'); time.sleep(2); print('Ugašena (pid):', shell(f'pidof {PKG}').strip() or 'da', flush=True)
    if not ceka('Zakazano za'): propust('Podsetnik nije stigao')
    if not dugme('^Za 10 min$', 'w2_dugmad'): propust('Dugme Za 10 min')
    print('Posle odlaganja, na vrhu je:', vrh(), '| ', nase()[:200], flush=True); budi = shell(f'dumpsys alarm | grep -c "{PKG}"').strip(); print('Zakazano buđenja, redova:', budi, flush=True)
    if 'MainActivity' in vrh(): propust('Odlaganje je otvorilo aplikaciju')
    shell(f'am kill {PKG}')
    if not ceka(f'Zakazano za {u}'): propust('Drugi podsetnik nije stigao')
    if not dugme('^Završeno$', 'w3_zavrseno'): propust('Dugme Završeno')
    if 'MainActivity' in vrh(): propust('Završavanje je otvorilo aplikaciju')
    otvori('obaveze'); time.sleep(2); shot('w4_posle'); gotovo = [n.get('content-desc') for n in nodes() if n.get('checkable') == 'true' and n.get('checked') == 'true']; print('Štiklirano:', gotovo, flush=True)
    if not any('Lekar' in (g or '') for g in gotovo): propust('Lekar nije završen')
    for _ in range(12): time.sleep(60) if 'Odloženo, a' not in nase() else None
    print('Odloženi podsetnik stigao ponovo:', 'Odloženo, a' in nase(), flush=True); 'Odloženo, a' in nase() or propust('Odloženi podsetnik'); shell('cmd statusbar expand-notifications'); time.sleep(3); shot('w5_ponovo'); shell('cmd statusbar collapse')

# Pozajmljene stvari i „Ostani u kontaktu”.
def noc36():
    def ima(sta, rx, **k): n = find(rx, tries=3, **k) is not None; print(sta + ':', n, flush=True); n or propust(sta)
    otvori('pozajmljeno'); upisi('^Šta se pozajmljuje$|^Dodaj: bu', 'busilica,%sMarko%sdo%spetka'); time.sleep(1); ima('Pozajmljeno', '^Busilica$'); ima('Kod koga', '^kod: Marko'); shot('v1_pozajmljeno'); tap('^Busilica$'); time.sleep(1); shot('v2_izmena'); nadji('^Vraćeno$', last=False); time.sleep(1); ima('Vraćeno', '^Ipak nije$|^Nije vraćeno'); shot('v3_vraceno')
    otvori('krug'); upisi('^Ime$|^Dodaj: baka', 'Ana'); time.sleep(1); ima('Razmak', '^14 dana$'); shot('v4_krug'); tap('^Čuli smo se', last=False); time.sleep(1); ima('Razgovor', '^razgovor je bio danas$'); shot('v5_razgovor')

# Navika sa brojem i samo izabranim danima.
def noc35():
    def ima(sta, rx, **k): n = find(rx, tries=3, **k) is not None; print(sta + ':', n, flush=True); n or propust(sta)
    otvori('navike'); upisi('^Nova navika$|^Dodaj: čitanje', 'citanje'); time.sleep(1); tap('^Citanje$'); time.sleep(1); popuni('^Koliko dnevno$', '20%sstrana'); nadji('^Ponedeljak$'); shot('t1_cilj'); nadji('^Citanje, dodaj 5', last=False); time.sleep(1); ima('Upisano', '(^|, )5/20'); shot('t2_upisano')

# Biljke, „Bez toga” i grupe alata.
def noc33():
    def ima(sta, rx, **k): n = find(rx, tries=3, **k) is not None; print(sta + ':', n, flush=True); n or propust(sta)
    otvori('biljke'); nadji('^[+] Fikus$'); time.sleep(1); nadji('^[+] Kaktus$'); time.sleep(1); nadji('^Sve je zaliveno$', last=False); time.sleep(1); ima('Zaliveno', '^Danas niko nije žedan$'); shot('r1_biljke')
    otvori('bez'); tap('^[+] Slatkiši$'); time.sleep(1); ima('Brojanje', '^Bez toga već$'); popuni('^Koliko je koštao jedan dan$', '300'); shot('r2_bez'); tap('^Gotovo$'); time.sleep(1); shot('r3_spisak')
    otvori('alati'); nadji('^Novac$'); time.sleep(1); ima('Grupa novac', '^Do plate'); shot('r4_alati')

# Bilans sa prihodom i poređenje cena.
def noc32():
    def ima(sta, rx, **k): n = find(rx, tries=3, **k) is not None; print(sta + ':', n, flush=True); n or propust(sta)
    otvori('bilans'); upisi('^Novi prihod$|^Dodaj: plata', 'plata%s90000'); ima('Prihod', '^Plata$'); ima('Ostaje', '^90[.]000 RSD$'); shot('p1_bilans'); tap('^Plata$'); time.sleep(1); nadji('^Stiže svakog meseca$'); time.sleep(1); shot('p2_izmena'); nadji('^Sačuvaj$'); time.sleep(1); ima('Mesečni prihod', 'svakog meseca$'); tap('^Prethodni mesec$', tries=2); time.sleep(1); shot('p3_mesec')
    otvori('uporedi'); upisi('^Količina i cena$|^Upiši: 500', '500%sg%s250'); upisi('^Količina i cena$|^Upiši: 500', '1%skg%s400'); ima('Najjeftinije', '^najjeftinije$'); ima('Skuplje', '^25% skuplje'); shot('p4_cene')

# Crkveni kalendar i rođendani iz fajla sa kontaktima.
def noc31():
    def ima(sta, rx, **k): n = find(rx, tries=3, **k) is not None; print(sta + ':', n, flush=True); n or propust(sta)
    otvori('crkva'); tap('^Pravoslavni$'); time.sleep(1); ima('Praznici', '^Narednih sedam dana$'); shot('o1_danas'); popuni('^Nađi praznik ili slavu$', 'nikoljdan'); nadji('^Nikoljdan$'); time.sleep(1); tap('^Ovo je moja slava$'); time.sleep(1); ima('Slava', '^Tvoja slava$|Tvoja slava$'); shot('o2_slava')
    open('proba/kontakti.vcf', 'w').write('BEGIN:VCARD\nVERSION:3.0\nFN:Ana Anić\nBDAY:1998-03-12\nEND:VCARD\nBEGIN:VCARD\nVERSION:3.0\nFN:Marko Savić\nBDAY:--0605\nEND:VCARD\n')
    subprocess.run(['adb', 'push', 'proba/kontakti.vcf', '/sdcard/Download/kontakti.vcf']); otvori('rodjendani'); tap('^Izaberi fajl$'); time.sleep(5); shot('o3_izbor')
    if find('^kontakti.*vcf', tries=1) is None: tap('^Show roots$', tries=2); time.sleep(1); tap('^Downloads$', last=True, tries=2); time.sleep(2)
    tap('^kontakti.*vcf'); time.sleep(4); ima('Pročitani kontakti', '^Ana Anić'); shot('o4_nadjeno'); nadji('^Dodaj .2.$'); time.sleep(2); otvori('datumi'); ima('Rođendan upisan', '^Rođendan: Ana Anić'); shot('o5_datumi')

# Više obaveza odjednom i „Jednog dana”.
def noc29():
    def ima(sta, rx, **k): n = find(rx, tries=3, **k) is not None; print(sta + ':', n, flush=True); n or propust(sta)
    otvori('obaveze'); tap('^Obaveze$', tries=2); shell('input swipe 540 700 540 1900 200'); time.sleep(1)
    for t in ('platiti%sporez%ssutra', 'zvati%smajstora%ssutra'): upisi('^Nova obaveza$|^Dodaj: sutra', t); time.sleep(1)
    otvori('vise'); tap('^Platiti porez$'); tap('^Zvati majstora$'); time.sleep(1); ima('Izabrano', '^Izabrano: 2$'); shot('m1_izbor'); tap('^Drugi dan$'); time.sleep(1); shot('m2_kalendar'); tap('^Danas$', last=True); time.sleep(1); ima('Poruka', '^Sređeno: 2'); shot('m3_pomereno')
    otvori('jednom'); upisi('^Šta bi jednog dana$|^Na primer: naučiti', 'nauciti%sgitaru'); ima('Jednog dana', '^Nauciti gitaru$'); tap('^Nauciti gitaru$'); time.sleep(1); shot('m4_jednom'); tap('^Sutra$'); time.sleep(1); shot('m5_dan')

# Merenje vremena, težina i jedna rečenica za oba.
def noc28():
    def ima(sta, rx, **k): n = find(rx, tries=3, **k) is not None; print(sta + ':', n, flush=True); n or propust(sta)
    otvori('projekti'); tap('^Učenje$'); time.sleep(1); popuni('^Šta još meriš$', 'nemacki'); tap('^Dodaj$', last=True); time.sleep(1); spusti(); tap('^Kreni Učenje$|^Kreni$'); time.sleep(3); ima('Merenje traje', '^Zaustavi$'); shot('l1_meri'); tap('^Otvori Učenje$'); time.sleep(1); ima('Cilj', '^Cilj na nedelju$'); shot('l2_projekat')
    otvori('telo'); upisi('^Danas$|^72,4 kg$', '78,5'); ima('Težina', '^78,5'); shot('l3_telo'); otvori('asistent'); pitaj('zaustavi%smerenje'); time.sleep(3); ima('Zaustavljeno', '^Merenje je zaustavljeno'); shot('l4_asistent')

# Spisak po policama i predlog dana.
def noc26():
    def ima(sta, rx, **k): n = find(rx, tries=3, **k) is not None; print(sta + ':', n, flush=True); n or propust(sta)
    otvori('kupovina'); upisi('^Nova stavka$|^Dodaj: mleko', 'mleko,hleb,jabuke,sampon,pirinac,keks'); ima('Police', '^Voće i povrće$'); ima('Mleko na polici', '^Mleko i jaja$'); shot('j1_police'); tap('^Mleko$', last=True); time.sleep(1); tap('^Po policama$'); time.sleep(1); shot('j2_bez'); otvori('alati'); ima('Predlog dana', '^Probaj danas$'); shot('j3_alati')

# Do plate i brojila.
def noc25():
    def ima(sta, rx, **k): n = find(rx, tries=3, **k) is not None; print(sta + ':', n, flush=True); n or propust(sta)
    otvori('plata'); popuni('^Plata ili drugi prihod$', '60000'); popuni('^Dan u mesecu kad stiže$', '10'); shot('i1_upis'); nadji('^Sačuvaj$'); time.sleep(2); ima('Koliko danas', '^Danas još možeš$'); shot('i2_plata'); nadji('^Koliko sada imaš$'); time.sleep(1); kucaj('20000'); shell('input keyevent ENTER'); time.sleep(2); spusti(); shot('i3_stanje')
    otvori('brojila'); tap('^Struja$'); time.sleep(1); upisi('^Novo stanje$|^Upiši brojke', '12345'); ima('Stanje', '^12[.]345$'); shot('i4_brojilo'); nadji('^Podseti svakog meseca$'); time.sleep(1); shot('i5_podsetnik')

# Klub kartice, QR kod i jedna rečenica za tablu i goste.
def noc24():
    def ima(sta, rx, **k): n = find(rx, tries=3, **k) is not None; print(sta + ':', n, flush=True); n or propust(sta)
    otvori('klub'); tap('^Dodaj karticu$'); time.sleep(1); popuni('^Prodavnica$', 'Apoteka'); popuni('^Broj ispod barkoda$', '4006381333931'); shot('h1_nova'); nadji('^Sačuvaj$'); time.sleep(1); ima('Barkod', '^Barkod$'); shot('h2_kartica'); otvori('klub'); ima('Spisak kartica', '^Apoteka$'); shot('h3_spisak')
    otvori('qr'); popuni('^Ime mreže$', 'Kuca'); popuni('^Lozinka mreže$', 'tajna12345'); time.sleep(1); ima('QR kod', '^QR kod$'); shot('h4_wifi'); nadji('^Sačuvaj za kasnije$'); time.sleep(1); ima('Sačuvan kod', '^Kuca$'); shot('h5_sacuvan')
    otvori('tabla'); popuni('^Nova tabla$', 'kupatilo'); tap('^Dodaj$', last=True); time.sleep(1); otvori('asistent'); pitaj('na%stablu%skupatilo:%skupi%slepak'); time.sleep(3); ima('Upis na tablu', '^Kupatilo: dodato'); shot('h6_upis')

# Tabla i proslava.
def noc23():
    def ima(sta, rx, **k): n = find(rx, tries=3, **k) is not None; print(sta + ':', n, flush=True); n or propust(sta)
    otvori('proslava'); tap('^Nova proslava$'); time.sleep(1); tap('^Slava$'); shot('g1_nova'); nadji('^Sačuvaj$'); time.sleep(2); popuni('^Novi gosti$', 'Petrovici 4, Ana'); tap('^Dodaj$', last=True); time.sleep(1); tap('^Petrovici 4$'); ima('Gosti', '^Dolazi 4 osobe$'); shot('g2_gosti'); tap('^Šta treba$'); time.sleep(1); ima('Poslovi', '^Naruči kolač i žito$'); shot('g3_poslovi'); tap('^Koliko hrane$'); time.sleep(1); ima('Hrana', '^1,5 kg$'); shot('g4_hrana')
    otvori('tabla'); popuni('^Nova tabla$', 'kupatilo'); tap('^Dodaj$', last=True); time.sleep(1); popuni('^Nova kartica$', 'izaberi plocice'); tap('^Dodaj$', last=True); time.sleep(1); tap('^Premesti u: Radi se$'); ima('Kolona', '^Radi se 1$'); tap('^Radi se 1$'); ima('Kartica', '^Izaberi plocice$'); shot('g5_tabla')

# Godišnji odmor: praznici, spajanje dana i zakazan odmor u rasporedu.
def noc22():
    def ima(sta, rx, **k): n = find(rx, tries=3, **k) is not None; print(sta + ':', n, flush=True); n or propust(sta)
    otvori('odmor'); ima('Zemlje', '^Srbija$'); shot('o1_zemlje'); tap('^Srbija$'); time.sleep(2); ima('Ostalo dana', '^20 dana$'); shot('o2_odmor'); nadji('^Uzmi$', last=False); time.sleep(1); ima('Zakazano', '^Zakazano$'); shot('o3_zakazano')
    otvori('odmor'); tap('^Novi odmor$'); time.sleep(1); shot('o4_novi'); tap('^Sačuvaj$'); time.sleep(2); shot('o5_lista'); ima('Obe', '^Troši')

# Pločica, prečice na ikoni i označen tekst.
def noc21():
    def ima(sta, rx, **k): n = find(rx, tries=3, **k) is not None; print(sta + ':', n, flush=True); n or propust(sta)
    otvori('alati'); nadji('^Porodica$'); time.sleep(2); tap('^Gotovo$'); time.sleep(2); p = shell(f'dumpsys shortcut {PKG}'); imena = re.findall(r'shortLabel=([^,]+)', p); print('Prečice:', imena[:8], flush=True); 'Nova obaveza' in imena and 'Beba' in imena or propust('Prečice na ikoni')
    c = f'{PKG}/rs.mrrobot.telefon.NovaObavezaPlocica'; shell('input keyevent HOME'); shell(f'cmd statusbar add-tile {c}'); time.sleep(3); shell('cmd statusbar expand-settings'); time.sleep(3); shot('q1_brza'); shell('cmd statusbar collapse'); time.sleep(1); shell(f'cmd statusbar click-tile {c}'); time.sleep(6); shot('q2_upis')
    shell("input text 'kupi%skarte%ssutra'"); time.sleep(1); shell('input keyevent ENTER'); time.sleep(2); ima('Upis sa pločice', '^Kupi karte$'); shot('q3_upisano')
    shell(f"am start -a android.intent.action.PROCESS_TEXT -t text/plain --es android.intent.extra.PROCESS_TEXT 'sastanak sutra u 10' -n {PKG}/rs.mrrobot.telefon.PodeliActivity"); time.sleep(6); ima('Označen tekst', '(?i)^sastanak$'); shot('q4_tekst'); shell('input keyevent BACK')
    tap('^Gotovo$', tries=1); otvori('pregled'); shell('input swipe 540 700 540 1900 200'); time.sleep(1); tap('^Podešavanja$'); time.sleep(2); [shell('input swipe 540 1800 540 700 250') for _ in range(4)]; time.sleep(1); [shell('input swipe 540 1700 540 800 300') for _ in range(12) if find('^Dodaj pločicu$', tries=1) is None]; nadji('^Dodaj pločicu$'); time.sleep(3); shot('q5_pitanje'); shell('input keyevent BACK')

# Fajl iz druge aplikacije: bira se u sistemskom prozoru, pa se prenosi.
def noc20():
    def ima(sta, rx, **k): n = find(rx, tries=3, **k) is not None; print(sta + ':', n, flush=True); n or propust(sta)
    import datetime; dan = (datetime.date.today() + datetime.timedelta(days=3)).isoformat()
    open('proba/todoist.csv', 'w').write(f'TYPE,CONTENT,DESCRIPTION,PRIORITY,INDENT,DATE\ntask,Plati porez,,1,1,{dan}\ntask,Ponesi licnu kartu,,4,2,\ntask,Zalij cvece,,4,1,every day\ntask,Jednog dana,,4,1,\n')
    subprocess.run(['adb', 'push', 'proba/todoist.csv', '/sdcard/Download/todoist.csv']); otvori('selidba'); ima('Selidba', '^Izvezi obaveze iz stare'); shot('z1_selidba')
    tap('^Izaberi fajl$'); time.sleep(5); shot('z2_izbor')
    if find('^todoist.*csv', tries=1) is None: tap('^Show roots$', tries=2); time.sleep(1); tap('^Downloads$', last=True, tries=2); time.sleep(2); shot('z2b_preuzeto') # tek prebačen fajl ne mora da bude među skorašnjim
    tap('^todoist.*csv'); time.sleep(4); shot('z3_nadjeno'); ima('Pročitan Todoist', '^Todoist$'); ima('Korak uz obavezu', 'korak$'); nadji('^Prenesi .3.$'); time.sleep(2); shot('z4_preneto'); otvori('obaveze'); tap('^Obaveze$', tries=2); nadji('^Plati porez$', last=False); ima('Preneto', '^Plati porez$')

def noc19():
    def ima(sta, rx, **k): n = find(rx, tries=3, **k) is not None; print(sta + ':', n, flush=True); n or propust(sta)
    otvori('beba'); tap('^Leva$'); time.sleep(1); otvori('alati'); nadji('^Porodica$'); time.sleep(2); tap('^Gotovo$'); time.sleep(2); nadji('^Moji alati$'); time.sleep(1); shot('y1_moji'); ima('Stanje alata', '^Beba[.] Obrok pre|^Obrok pre')

def noc18():
    def ima(sta, rx, **k): n = find(rx, tries=3, **k) is not None; print(sta + ':', n, flush=True); n or propust(sta)
    otvori('asistent'); pitaj('beba%s120%sml'); time.sleep(3); ima('Upis bebe', '^Upisano: Fla.ica, 120 ml'); pitaj('kad%sje%sbeba%sjela'); time.sleep(3); ima('Odgovor o bebi', '^Poslednji obrok'); pitaj('koliko%sje%ssati%su%sTokiju'); time.sleep(3); ima('Sat u gradu', '^Tokio: '); shot('x1_recenice'); pitaj('stigla%ssam%sna%sposao'); time.sleep(3); ima('Dolazak', '^Na poslu od'); shot('x2_posao')

def noc17():
    def ima(sta, rx, **k): n = find(rx, tries=3, **k) is not None; print(sta + ':', n, flush=True); n or propust(sta)
    otvori('beba'); x, y = mid(find('^Leva$')); shell(f'input tap {x} {y}'); ima('Vrati u prozoru', '^Vrati$'); ima('Na redu je druga', '^na redu$'); tap('^90 ml$'); tap('^Mokra pelena$'); time.sleep(1); shot('v1_beba'); nadji('^Zaspala je$'); time.sleep(1); ima('San', '^Budna je$'); shot('v2_san')
    otvori('ljubimci'); tap('^Novi ljubimac$'); time.sleep(1); popuni('^Ime$', 'Maza'); tap('^Sačuvaj$'); time.sleep(1); tap('^Danas$', last=False); time.sleep(1); ima('Vakcina', '^Za 365 dana'); shot('v3_ljubimac')
    otvori('alati'); nadji('^Porodica$'); time.sleep(2); ima('Gotov izbor', '^Omiljeni$'); shot('v4_izbor')

def noc16():
    def ima(sta, rx, **k): n = find(rx, tries=3, **k) is not None; print(sta + ':', n, flush=True); n or propust(sta)
    otvori('dokumenta'); tap('^Novi dokument$'); time.sleep(1); tap('^Pasoš$', last=False); time.sleep(1); shot('u1_dokument'); nadji('^Sačuvaj$'); time.sleep(1); ima('Dokument', '^Još 1[12] mesec'); shot('u2_dokumenta')
    otvori('svet'); nadji('^Tokio$'); time.sleep(1); nadji('^Njujork$'); time.sleep(1); otvori('svet'); ima('Svet', r'^[+-]\d+ h'); shot('u3_svet')
    otvori('hitno'); shot('u4_prazno'); tap('^Popuni karticu$'); time.sleep(1); tap('^AB[+]$'); popuni('^Alergije$', 'Penicilin'); shot('u5_uredi'); upisi('^Nova osoba$|^Dodaj: Ana', 'Ana%s0641234567'); otvori('hitno'); tap('^Gotovo$'); time.sleep(1); shot('u6_hitno'); ima('Hitna kartica', '^AB[+]$')

def noc15():
    def ima(sta, rx, **k): n = find(rx, tries=3, **k) is not None; print(sta + ':', n, flush=True); n or propust(sta)
    otvori('kredit'); tap('^Novi kredit$'); time.sleep(1); popuni('^Naziv$', 'Auto'); popuni('^Koliko se pozajmljuje$', '10000'); popuni('^Kamata godi', '6'); shot('t1_nov'); nadji('^Rok u godinama$'); time.sleep(1); kucaj('5'); spusti(); nadji('^Sa.uvaj$'); time.sleep(1); ima('Kredit', '^Pla.eno rata: 1 od 60$|^Pla.eno rata: 0 od 60$'); shot('t2_kredit')
    nadji('^[+] '); time.sleep(1); ima('Ranija otplata', '^Manje kamate'); shot('t3_vise')

def noc14():
    def ima(sta, rx, **k): n = find(rx, tries=3, **k) is not None; print(sta + ':', n, flush=True); n or propust(sta)
    otvori('radno'); upisi('^Upiši dan$|^ju.e 8-16', 'juce%s8-16'); time.sleep(1); shell('date +%d').strip().startswith('01') and tap('^Prethodni mesec$'); ima('Radni dan', '^8 h, 1 (radni )?dan$'); otvori('radno'); tap('^Dolazak na posao$'); time.sleep(1); ima('Na poslu', '^Na poslu od'); shot('s1_radno'); tap('^Kraj posla$'); time.sleep(1)
    otvori('stednja'); tap('^Nova štednja$'); time.sleep(1); popuni('^Za šta štediš$', 'More'); tap('^Koliko želiš da skupiš$'); time.sleep(1); kucaj('1000'); spusti(); shot('s2_nova'); nadji('^Napravi koverte$'); time.sleep(1); tap('^Izvuci kovertu$'); time.sleep(1); tap('^Odvojeno$'); time.sleep(1); ima('Koverta puna', '^Koverte: 1 od 52$'); shot('s3_koverte')

def noc13():
    def ima(sta, rx, **k): n = find(rx, tries=3, **k) is not None; print(sta + ':', n, flush=True); n or propust(sta)
    otvori('kucni'); tap('^Kuhinja$'); time.sleep(1); tap('^[+] Pranje sudova$'); time.sleep(1); ima('Posao dodat', '^Pranje sudova$'); shot('r1_kucni'); tap('^Uradi$'); time.sleep(1); ima('Kuća sređena', '^100%$'); shot('r2_gotovo')
    otvori('sad'); ima('Predlozi', '^Kreni$'); shot('r3_sad'); tap('^Kreni$'); time.sleep(3); shot('r4_tajmer')

def noc12():
    def ima(sta, rx, **k): n = find(rx, tries=3, **k) is not None; print(sta + ':', n, flush=True); n or propust(sta)
    otvori('ostava'); upisi('^Nova namirnica$|^Dodaj: mleko', 'sir'); shot('p1_ostava')
    otvori('asistent'); pitaj('sta%sima%su%sfrizideru'); time.sleep(3); ima('Odgovor iz ostave', '^U ostavi: .*Sir'); shot('p2_odgovor')

def noc11():
    def ima(sta, rx, **k): n = find(rx, tries=3, **k) is not None; print(sta + ':', n, flush=True); n or propust(sta)
    otvori('merenja'); upisi('^Novo merenje$|^Upiši: 128', '134/86%s70'); ima('Pritisak', '^134/86'); upisi('^Novo merenje$|^Upiši: 128', '126/80'); ima('Prosek', '^130/83$'); shot('o1_merenja')
    otvori('pokloni'); upisi('^Nova ideja za poklon$|^Ana: ', 'Ana:%ssal%s2000'); ima('Poklon', '^Sal$'); tap('^Ideja$'); time.sleep(1); ima('Kupljen', '^Kupljen$'); shot('o2_pokloni')
    otvori('putovanja'); tap('^Novi put$'); time.sleep(1); popuni('^Kuda ideš$', 'Bec'); tap('^Sačuvaj$'); time.sleep(1); upisi('^Dodaj u plan$|^Dodaj: u 10h', 'u%s10h%smuzej'); ima('Stavka puta', '^Muzej$'); shot('o3_put')
    otvori('putovanja'); ima('Put sačuvan', '^Bec'); shot('o4_putovanja')

def noc10():
    def ima(sta, rx, **k): n = find(rx, tries=3, **k) is not None; print(sta + ':', n, flush=True); n or propust(sta)
    otvori('nedelja'); shot('n1_nedelja'); tap('^Isplaniraj nedelju$'); time.sleep(1)
    if find('^Šta je ostalo[?]$', tries=2) is not None: shot('n2_ostalo'); tap('^Dalje$'); time.sleep(1)
    ima('Puni dani', '^Koliko je koji dan pun[?]$'); shot('n3_dani'); tap('^Dalje$'); time.sleep(1); popuni('^Cilj 1$', 'Knjiga'); shot('n4_ciljevi'); tap('^Sačuvaj plan$'); time.sleep(1); ima('Cilj sačuvan', '^Knjiga$'); shot('n5_plan')
    otvori('alati'); shot('n6_skorije')

def noc9():
    def ima(sta, rx, **k): n = find(rx, tries=3, **k) is not None; print(sta + ':', n, flush=True); n or propust(sta)
    otvori('racuni'); upisi('^Novi račun$|^Dodaj: ', 'Film%s10%seur%s20.'); otvori('pretplate'); ima('Pretplata godišnje', '^120 EUR$'); tap('^Ne koristim$'); time.sleep(1); ima('Otkazivanje', '^Podseti me da otkažem$'); shot('v1_pretplate')
    otvori('mere'); upisi('^Mera$|^Upiši: 5', '100%sf'); ima('Stepeni', '^37,78$'); shot('v2_mere')
    otvori('godina'); shot('v3_godina'); otvori('znacke'); ima('Značke', '^Na putu$'); shot('v4_znacke')

# Rutine, podsetnik za naviku i upis u alate jednom rečenicom.
def noc8():
    def ima(sta, rx, **k): n = find(rx, tries=3, **k) is not None; print(sta + ':', n, flush=True); n or propust(sta)
    shell(f'pm grant {PKG} android.permission.POST_NOTIFICATIONS'); otvori('rutine'); upisi('^Nova rutina$|^Dodaj: jutro', 'Jutro:voda%s1,zubi%s2'); ima('Rutina', '^Jutro$'); shot('u1_rutine')
    tap('^Kreni$'); time.sleep(2); shot('u2_korak'); shell('input keyevent 3'); time.sleep(65); print('Korak zvoni:', 'Sledeće: Zubi' in nase(), flush=True); 'Sledeće: Zubi' in nase() or propust('Kraj koraka ne zvoni kad je aplikacija zatvorena')
    otvori('rutine'); shot('u3_kasni'); tap('^Gotovo, dalje$'); time.sleep(1); tap('^Završi rutinu$'); time.sleep(1); ima('Rutina gotova', '^Danas je gotovo$'); shot('u4_gotova')
    otvori('asistent'); pitaj('tajmer%s9%smin%stest'); time.sleep(3); otvori('tajmeri'); ima('Tajmer iz rečenice', '^Test$'); shot('u5_tajmer')
    otvori('navike'); upisi('^Nova navika$|^Dodaj: čit', 'Setnja'); tap('^Setnja$', last=False); time.sleep(1); tap('^Dodaj vreme$', last=True); time.sleep(1); ima('Podsetnik za naviku', '^Vreme$|^20:00$'); shot('u6_navika')

# Ostava, ocene, pismo sebi i točak.
def noc7():
    def ima(sta, rx, **k): n = find(rx, tries=3, **k) is not None; print(sta + ':', n, flush=True); n or propust(sta)
    otvori('ostava'); upisi('^Nova namirnica$|^Dodaj: ml', 'Mleko%ssutra'); ima('Namirnica', '^Mleko$'); shot('t1_ostava'); tap('^Kupi opet$'); time.sleep(1); ima('Potrošeno', '^Potrošeno 1'); shot('t2_potroseno')
    otvori('ocene'); upisi('^Nov predmet$|^Dodaj: mat', 'Istorija'); tap('^Istorija'); time.sleep(1); tap('^Dodaj ocenu 4$'); time.sleep(1); tap('^Dodaj ocenu 5$'); time.sleep(1); ima('Prosek', '^4,50$'); shot('t3_ocene')
    otvori('pismo'); tap('^Novo pismo$', last=True); time.sleep(1); tap('^Draga budućnosti$', last=True); shell("input text 'Zdravo'"); spusti(); shot('t4_pismo'); tap('^Zatvori pismo$'); time.sleep(1); ima('Pismo zatvoreno', '^Zatvoreno$'); shot('t5_zatvoreno')
    otvori('odluka'); upisi('^Nov izbor$|^Dodaj: pica', 'Pica,Riba,Salata'); tap('^Okreni$'); time.sleep(5); ima('Točak stao', '^Okreni opet$'); shot('t6_tocak')

# Mesec i istorija urađenog.
def noc6():
    def ima(sta, rx, **k): n = find(rx, tries=3, **k) is not None; print(sta + ':', n, flush=True); n or propust(sta)
    otvori('mesec'); shot('s1_mesec'); upisi('^Nova obaveza za taj dan$|^Dodaj: u 18', 'Kupi%shleb'); ima('Obaveza u danu', '^Kupi hleb$'); shot('s2_dan')
    tap('^Kupi hleb$', last=True); time.sleep(2); shot('s3_izmena'); otvori('mesec'); tap('^Sledeći mesec$'); time.sleep(1); shot('s4_sledeci'); tap('^Navike$', last=True); time.sleep(1); shot('s5_navike')
    otvori('uradjeno'); ima('Urađeno', '^Nađi urađeno$|^Na primer: zubar'); shot('s6_uradjeno')

# Izazovi, tajmeri, lista želja, knjige i serije.
def noc5():
    def ima(sta, rx, **k): n = find(rx, tries=3, **k) is not None; print(sta + ':', n, flush=True); n or propust(sta)
    otvori('izazovi'); tap('Hladan tuš$'); time.sleep(1); tap('^Danas jesam$'); time.sleep(1); ima('Izazov', '^Urađeno$'); shot('r1_izazovi')
    shell(f'pm grant {PKG} android.permission.POST_NOTIFICATIONS'); otvori('tajmeri'); upisi('^Nov tajmer$|^Dodaj: test', '20%ssek%sproba'); shot('r2_tajmeri'); shell('input keyevent 3'); time.sleep(30)
    print('Tajmer zvoni:', 'Vreme je isteklo' in nase(), flush=True); 'Vreme je isteklo' in nase() or propust('Tajmer ne zvoni kad je aplikacija zatvorena')
    otvori('tajmeri'); ima('Tajmer gotov', '^Gotovo$'); shot('r3_tajmer_gotov')
    otvori('zelje'); upisi('^Nova želja$|^Dodaj: slu', 'sat%s9500%sdin'); ima('Želja', '^Odluka za 30 dana'); shot('r4_zelje')
    otvori('gledam'); upisi('^Nov naslov$|^Dodaj: Na', 'Derviš%s400'.replace('š', 's')); tap('^.10$'); time.sleep(1); ima('Knjiga', '^Strana 10 od 400'); shot('r5_knjige')

# Pakovanje, auto, garancije i disanje.
def noc4():
    def ima(sta, rx, **k): n = find(rx, tries=3, **k) is not None; print(sta + ':', n, flush=True); n or propust(sta)
    otvori('pakovanje'); tap('^Nov put$', last=True); time.sleep(1); tap('^Zima$'); shot('p1_put'); tap('^Napravi spisak$'); time.sleep(1); ima('Spisak za put', '^Lična karta$'); tap('^Lična karta$'); time.sleep(1); ima('Spakovano', '^Spakovano 1 od'); shot('p2_spisak')
    otvori('auto'); upisi('^Novo sipanje$|^Dodaj: 45', '45%sl%s8500%sdin%s1000%skm'); upisi('^Novo sipanje$|^Dodaj: 45', '35%sl%s7000%sdin%s1500%skm'); ima('Potrošnja', '^7,0 l na 100'); shot('p3_auto')
    otvori('garancije'); tap('^Nova garancija$', last=True); time.sleep(1); tap('^Šta je kupljeno$', last=True); shell("input text 'Fen'"); spusti(); shot('p4_garancija'); tap('^Sačuvaj$'); time.sleep(1); ima('Garancija upisana', '^Fen$')
    otvori('disanje'); tap('^Kreni$'); time.sleep(3); shot('p5_disanje') # krug se kreće, pa se čita samo slika

# Omiljeni alati, pretraga alata, kartica „Čeka te” i „otvori …” asistentu.
def noc3():
    def ima(sta, rx, **k): n = find(rx, tries=3, **k) is not None; print(sta + ':', n, flush=True); n or propust(sta)
    otvori('poslednji'); tap('Zamena filtera$'); time.sleep(1)
    otvori('post'); shot('o1_post'); tap('^Kreni$'); time.sleep(1)
    otvori('alati'); tap('^Izaberi omiljene$'); time.sleep(1); tap('^Matrica'); time.sleep(1); shot('o2_biranje'); tap('^Sačuvaj$'); time.sleep(1); ima('Omiljeni', '^Omiljeni$'); shot('o3_omiljeni')
    popuni('^Nađi alat$|^Na primer: tr', 'kafa'); ima('Pretraga alata', '^Kofein'); shot('o4_pretraga')
    otvori('asistent'); pitaj('otvori%ssmene'); time.sleep(3); ima('Otvori smene', 'Dve smene'); shot('o5_smene')

# Smene, časovi, meni i „Poslednji put”.
def noc2():
    def ima(sta, rx, **k): n = find(rx, tries=3, **k) is not None; print(sta + ':', n, flush=True); n or propust(sta)
    otvori('smene'); tap('^Dve smene'); time.sleep(1); ima('Smene', '^u mesecu$'); shot('m1_smene')
    otvori('casovi'); upisi('^Nov čas$|^Dodaj: pon', 'pon%s8:00-8:45%smatematika'); ima('Čas upisan', '^Matematika$'); shot('m2_casovi')
    otvori('meni'); tap('^Nov recept$', last=True); time.sleep(1); tap('^Naziv jela$', last=True); shell("input text 'Palacinke'"); tap('^Sastojci', last=True); shell("input text '2%sjaja'"); spusti(); shot('m3_recept'); tap('^Sačuvaj$'); time.sleep(1); tap('Palacinke$'); time.sleep(1); shot('m4_meni'); tap('^Stavi na spisak$'); time.sleep(1)
    otvori('kupovina'); ima('Sastojak na spisku', '2 jaja'); shot('m5_kupovina')
    otvori('poslednji'); tap('Zubar$'); time.sleep(1); tap('^Sada$'); time.sleep(1); ima('Poslednji put', '^Upisano$'); shot('m6_poslednji')
    otvori('obaveze'); time.sleep(1); shot('m7_obaveze')

# Liste, matrica, dugovi, kartice i post.
def noc():
    def ima(sta, rx, **k): n = find(rx, tries=3, **k) is not None; print(sta + ':', n, flush=True); n or propust(sta)
    otvori('obaveze'); upisi('^Nova obaveza$|^Dodaj: sutra', 'platiti%sporez%s#posao'); ima('Lista iznad spiska', '^#posao 1$'); shot('n1_liste')
    upisi('^Nova obaveza$|^Dodaj: sutra', 'Ana%smi%sduguje%s500%sdin'); otvori('dugovi'); ima('Dug iz reda', '^Ana$|duguje ti 500 RSD'); shot('n2_dugovi')
    otvori('matrica'); ima('Obaveza u matrici', '(?i)^platiti porez'); shot('n3_matrica')
    otvori('kartice'); upisi('^Nov špil', 'reci'); time.sleep(1); ima('Špil napravljen', '^Svaki red'); tap('^Svaki red: pitanje - odgovor$'); shell("input text 'pas%s-%sHund'"); time.sleep(1); shot('n4a_upis'); spusti(); shot('n4b_spusteno'); tap('^Dodaj$', last=True); time.sleep(1); tap('^Uči$'); time.sleep(1); tap('^Pokaži odgovor$'); time.sleep(1); ima('Odgovor na kartici', 'Hund'); shot('n4_kartice'); tap('^Znam'); time.sleep(1); ima('Kartice gotove', '^Gotovo za danas$')
    otvori('post'); tap('^Kreni$'); time.sleep(3); tap('^Allow$', tries=2); time.sleep(1); ima('Post traje', '^Završi post$'); shot('n5_post'); print('Kraj posta zakazan:', 'pregled' in shell(f'dumpsys alarm | grep -i {PKG} | head -5'), flush=True)
    ugasi(); otvori('post'); ima('Post posle gašenja', '^Završi post$'); otvori('raspored'); time.sleep(1); shot('n6_raspored')

# Horoskop, ciklus, hrana, trčanje uz GPS (i sa zaključanim ekranom) i spremnost.
def ostalo():
    def ima(sta, rx, **k): n = find(rx, tries=3, **k) is not None; print(sta + ':', n, flush=True); n or propust(sta)
    otvori('horoskop'); tap('^Vaga, '); time.sleep(1); ima('Horoskop', '^Ljubav$'); shot('q1_horoskop')
    otvori('ciklus'); tap('^Počela je danas$'); time.sleep(1); ima('Ciklus, prvi dan', '^Menstruacija$|^1. dan ciklusa'); shot('q2_ciklus')
    otvori('hrana'); upisi('^Šta je na tanjiru$|^Dodaj: 2 jaja', '2%sjaja'); time.sleep(1); ima('Obrok upisan', '^2+ jaja$'); shot('q3_hrana')
    shell(f'pm grant {PKG} android.permission.ACCESS_FINE_LOCATION'); shell(f'pm grant {PKG} android.permission.ACCESS_COARSE_LOCATION'); shell('settings put secure location_mode 3')
    def hodaj(a, b): # oko 11 m u sekundi i po
        for i in range(a, b): sh('emu', 'geo', 'fix', '20.4500', f'{44.8 + i * 0.0001:.5f}'); time.sleep(1.5)
    print('GPS:', sh('emu', 'geo', 'fix', '20.4500', '44.79900'), flush=True); hodaj(0, 2); otvori('trka'); tap('^Kreni$'); time.sleep(3); hodaj(2, 14); shot('q4_trka')
    print('Servis za put:', 'location' in shell(f'dumpsys activity services {PKG}').lower(), flush=True)
    shell('input keyevent 223'); time.sleep(2); hodaj(14, 30); shell('input keyevent 224'); time.sleep(1); shell('wm dismiss-keyguard'); time.sleep(3); shot('q5_trka_zakljucan')
    # Sat na ekranu otkucava, pa `uiautomator` ne ume da ga pročita. Pauza se zato dodiruje po mestu sa slike, a put se čita kad sve stane.
    shell('input tap 205 1498'); time.sleep(2); ima('Pauza', '^Nastavi$'); tap('^Nastavi$', tries=2); time.sleep(1); shell('input tap 205 1498'); time.sleep(2); tap('^Završi$'); time.sleep(3); ima('Trčanje sačuvano', '^put$'); shot('q6_gotovo')
    put = max([float(re.sub('[^0-9,]', '', q).replace(',', '.')) for q in tekstovi('^[0-9]+,[0-9]+ km$')] or [0]); print('Izmeren put:', put, flush=True)
    if not put > 0.05: propust('Trčanje ne meri put')
    elif not put > 0.2: propust('Trčanje ne meri put sa zaključanim ekranom') # do zaključavanja je oko 0,13 km
    print('Servis ugašen:', 'isForeground=true' not in shell(f'dumpsys activity services {PKG}'), flush=True)
    for p in ('WRITE_STEPS', 'WRITE_SLEEP', 'WRITE_RESTING_HEART_RATE', 'WRITE_HEART_RATE_VARIABILITY'): shell(f'pm grant {PKG} android.permission.health.{p}')
    shell(f'am broadcast -n {PKG}/rs.mrrobot.telefon.ProbaZdravlje'); time.sleep(8); print(shell('logcat -d -s ProbaZdravlje')[-400:], flush=True)
    for p in ('READ_STEPS', 'READ_SLEEP'): shell(f'pm grant {PKG} android.permission.health.{p}')
    otvori('spremnost'); tap('^Poveži$', tries=2); time.sleep(2); tap('^Poveži korake i san$', tries=2); time.sleep(4); otvori('spremnost'); time.sleep(3); shot('q7_spremnost')
    tap('^Dodaj puls$'); time.sleep(4); shot('q8_dozvola')
    for _ in range(4):
        if not tap('^Allow all$|^Allow$|^Continue$|^Done$', tries=1, last=True): break
        time.sleep(2)
    if find('^Puls u mirovanju$', tries=3) is None:
        print('Dozvola za puls preko adb-a', flush=True)
        for p in ('READ_HEART_RATE', 'READ_RESTING_HEART_RATE', 'READ_HEART_RATE_VARIABILITY'): shell(f'pm grant {PKG} android.permission.health.{p}')
        otvori('pregled'); otvori('spremnost'); time.sleep(3)
    ima('Spremnost ima broj', '^od 100$|^Spremnost: '); ima('Puls u mirovanju', '^Puls u mirovanju$'); shot('q9_spremnost')

# Baza se prekopira i pročita ovde, jer `grep` na telefonu ne prihvata svaki obrazac, a greška mu se ne vidi.
def prijave():
    os.makedirs('/tmp/baza', exist_ok=True); put = f'/data/data/{PKG}/databases'; print('Baza na telefonu:', shell(f'id -u; ls -l {put} 2>&1').split(), flush=True)
    for q in ('RKStorage', 'RKStorage-wal', 'RKStorage-journal'):
        if os.path.exists(f'/tmp/baza/{q}'): os.remove(f'/tmp/baza/{q}')
        sh('pull', f'{put}/{q}', f'/tmp/baza/{q}')
    try: return [r[0] for r in sqlite3.connect('/tmp/baza/RKStorage').execute("select value from catalystLocalStorage where key = 'greske'")]
    except sqlite3.Error as e: print('Baza nije pročitana:', e, flush=True); return []

# Ekran za greške: namerno bačena greška ne sme da ugasi aplikaciju, a u prijavi ne sme da ostane tekst pod navodnicima.
def greska():
    sh('root'); time.sleep(5); sh('wait-for-device') # bez ovoga adb ne sme da čita bazu aplikacije
    pokret(0); shell(f'am force-stop {PKG}') # dok se kiša kreće, uiautomator ne ume da pročita ekran
    shell(f'monkey -p {PKG} -c android.intent.category.LAUNCHER 1'); time.sleep(6); otvori('proba-greska'); ekran = find('^Nešto je puklo$|^Something broke$', tries=4) is not None; shot('x1_greska')
    baza = prijave(); dobro = any('Proba gre' in q and '[tekst]' in q for q in baza[:1]) and 'Zubar kod Ane' not in baza[0]; print('Prijava greške sačuvana, bez upisanog teksta:', dobro, baza[:1], flush=True)
    if not dobro: propust('Prijava greške nije sačuvana kako treba')
    nazad = tap('^Pokušaj ponovo$|^Try again$', last=True); time.sleep(4); shot('x2_posle_greske'); radi = find('^Podešavanja$|^Settings$', tries=4) is not None; print('Ekran za greške:', ekran, '| posle ponovnog pokušaja radi:', bool(nazad) and radi, flush=True)
    if not (ekran and radi): propust('Ekran za greške ne radi')
if os.environ.get('SAMO') == 'greska': # kratka proba ekrana za greške
    greska(); zavrsi(); sys.exit()
if os.environ.get('SAMO') == 'rilsovi': # kratka proba novih alata
    rilsovi(); open('proba/log.txt', 'w').write(shell('logcat -d')); zavrsi(); sys.exit()
if os.environ.get('SAMO') == 'noc-sve': # sve kratke probe alata iz 2.25 do 2.30, jedna za drugom
    for proba in (noc, noc2, noc3, noc4, noc5, noc6, noc7, noc8, noc9, noc10, noc11, noc12, noc13, noc14, noc15, noc16, noc17, noc18, noc19, noc20, noc21, noc22, noc23, noc24, noc25, noc26, noc27, noc28, noc29, noc30, noc31, noc32, noc33, noc34, noc35, noc36, noc37, noc38, noc39, noc40, noc41, noc42, noc43, noc44, noc45, noc46, noc47, noc48, noc49, noc50, ostalo): print('PROBA', proba.__name__, flush=True); proba()
    open('proba/log.txt', 'w').write(shell('logcat -d')); zavrsi(); sys.exit()
if os.environ.get('SAMO') == 'noc50': # kratka proba izvoda iz banke
    noc50(); open('proba/log.txt', 'w').write(shell('logcat -d')); zavrsi(); sys.exit()
if os.environ.get('SAMO') == 'noc49': # kratka proba widgeta Voda i Odbrojavanje
    noc49(); open('proba/log.txt', 'w').write(shell('logcat -d')); zavrsi(); sys.exit()
if os.environ.get('SAMO') == 'noc48': # kratka proba treninga po planu
    noc48(); open('proba/log.txt', 'w').write(shell('logcat -d')); zavrsi(); sys.exit()
if os.environ.get('SAMO') == 'noc47': # kratka proba dnevnika
    noc47(); open('proba/log.txt', 'w').write(shell('logcat -d')); zavrsi(); sys.exit()
if os.environ.get('SAMO') == 'noc46': # kratka proba novina
    noc46(); open('proba/log.txt', 'w').write(shell('logcat -d')); zavrsi(); sys.exit()
if os.environ.get('SAMO') == 'noc45': # kratka proba istorije navike
    noc45(); open('proba/log.txt', 'w').write(shell('logcat -d')); zavrsi(); sys.exit()
if os.environ.get('SAMO') == 'noc44': # kratka proba ponavljanja
    noc44(); open('proba/log.txt', 'w').write(shell('logcat -d')); zavrsi(); sys.exit()
if os.environ.get('SAMO') == 'noc43': # kratka proba redosleda kartica
    noc43(); open('proba/log.txt', 'w').write(shell('logcat -d')); zavrsi(); sys.exit()
if os.environ.get('SAMO') == 'noc42': # kratka proba slobodnih termina i vremena napolju
    noc42(); open('proba/log.txt', 'w').write(shell('logcat -d')); zavrsi(); sys.exit()
if os.environ.get('SAMO') == 'noc41': # kratka proba pametnih lista
    noc41(); open('proba/log.txt', 'w').write(shell('logcat -d')); zavrsi(); sys.exit()
if os.environ.get('SAMO') == 'noc40': # kratka proba obaveze posle završetka
    noc40(); open('proba/log.txt', 'w').write(shell('logcat -d')); zavrsi(); sys.exit()
if os.environ.get('SAMO') == 'noc39': # kratka proba widgeta Obaveze
    noc39(); open('proba/log.txt', 'w').write(shell('logcat -d')); zavrsi(); sys.exit()
if os.environ.get('SAMO') == 'noc38': # kratka proba kvačica na widgetima
    noc38(); open('proba/log.txt', 'w').write(shell('logcat -d')); zavrsi(); sys.exit()
if os.environ.get('SAMO') == 'noc37': # kratka proba dugmadi na podsetniku
    noc37(); open('proba/log.txt', 'w').write(shell('logcat -d')); zavrsi(); sys.exit()
if os.environ.get('SAMO') == 'noc36': # kratka proba pozajmljenog i kontakata
    noc36(); open('proba/log.txt', 'w').write(shell('logcat -d')); zavrsi(); sys.exit()
if os.environ.get('SAMO') == 'noc35': # kratka proba navika sa brojem
    noc35(); open('proba/log.txt', 'w').write(shell('logcat -d')); zavrsi(); sys.exit()
if os.environ.get('SAMO') == 'noc34': # kratka proba krajnjeg roka
    noc34(); open('proba/log.txt', 'w').write(shell('logcat -d')); zavrsi(); sys.exit()
if os.environ.get('SAMO') == 'noc33': # kratka proba biljaka i brojanja dana
    noc33(); open('proba/log.txt', 'w').write(shell('logcat -d')); zavrsi(); sys.exit()
if os.environ.get('SAMO') == 'noc32': # kratka proba bilansa i cena
    noc32(); open('proba/log.txt', 'w').write(shell('logcat -d')); zavrsi(); sys.exit()
if os.environ.get('SAMO') == 'noc31': # kratka proba crkvenog kalendara i kontakata
    noc31(); open('proba/log.txt', 'w').write(shell('logcat -d')); zavrsi(); sys.exit()
if os.environ.get('SAMO') == 'noc30': # kratka proba detalja i izvoza
    noc30(); open('proba/log.txt', 'w').write(shell('logcat -d')); zavrsi(); sys.exit()
if os.environ.get('SAMO') == 'noc29': # kratka proba izbora više obaveza
    noc29(); open('proba/log.txt', 'w').write(shell('logcat -d')); zavrsi(); sys.exit()
if os.environ.get('SAMO') == 'noc28': # kratka proba merenja vremena i težine
    noc28(); open('proba/log.txt', 'w').write(shell('logcat -d')); zavrsi(); sys.exit()
if os.environ.get('SAMO') == 'noc27': # kratka proba widgeta za kupovinu i platu
    noc27(); open('proba/log.txt', 'w').write(shell('logcat -d')); zavrsi(); sys.exit()
if os.environ.get('SAMO') == 'noc26': # kratka proba polica i predloga
    noc26(); open('proba/log.txt', 'w').write(shell('logcat -d')); zavrsi(); sys.exit()
if os.environ.get('SAMO') == 'noc25': # kratka proba plate i brojila
    noc25(); open('proba/log.txt', 'w').write(shell('logcat -d')); zavrsi(); sys.exit()
if os.environ.get('SAMO') == 'noc24': # kratka proba kartica i kodova
    noc24(); open('proba/log.txt', 'w').write(shell('logcat -d')); zavrsi(); sys.exit()
if os.environ.get('SAMO') == 'noc23': # kratka proba table i proslave
    noc23(); open('proba/log.txt', 'w').write(shell('logcat -d')); zavrsi(); sys.exit()
if os.environ.get('SAMO') == 'noc22': # kratka proba godišnjeg odmora
    noc22(); open('proba/log.txt', 'w').write(shell('logcat -d')); zavrsi(); sys.exit()
if os.environ.get('SAMO') == 'noc21': # kratka proba brzog upisa van aplikacije
    noc21(); open('proba/log.txt', 'w').write(shell('logcat -d')); zavrsi(); sys.exit()
if os.environ.get('SAMO') == 'noc20': # kratka proba prelaska iz druge aplikacije
    noc20(); open('proba/log.txt', 'w').write(shell('logcat -d')); zavrsi(); sys.exit()
if os.environ.get('SAMO') == 'noc19': # kratka proba omiljenih alata na početnom ekranu
    noc19(); open('proba/log.txt', 'w').write(shell('logcat -d')); zavrsi(); sys.exit()
if os.environ.get('SAMO') == 'noc18': # kratka proba upisa i pitanja za novije alate
    noc18(); open('proba/log.txt', 'w').write(shell('logcat -d')); zavrsi(); sys.exit()
if os.environ.get('SAMO') == 'noc17': # kratka proba bebe, ljubimaca i gotovog izbora
    noc17(); open('proba/log.txt', 'w').write(shell('logcat -d')); zavrsi(); sys.exit()
if os.environ.get('SAMO') == 'noc16': # kratka proba dokumenata, sveta i hitne kartice
    noc16(); open('proba/log.txt', 'w').write(shell('logcat -d')); zavrsi(); sys.exit()
if os.environ.get('SAMO') == 'noc15': # kratka proba kredita
    noc15(); open('proba/log.txt', 'w').write(shell('logcat -d')); zavrsi(); sys.exit()
if os.environ.get('SAMO') == 'noc14': # kratka proba radnog vremena i štednje
    noc14(); open('proba/log.txt', 'w').write(shell('logcat -d')); zavrsi(); sys.exit()
if os.environ.get('SAMO') == 'noc13': # kratka proba kuće i predloga
    noc13(); open('proba/log.txt', 'w').write(shell('logcat -d')); zavrsi(); sys.exit()
if os.environ.get('SAMO') == 'noc12': # kratka proba pitanja o alatima
    noc12(); open('proba/log.txt', 'w').write(shell('logcat -d')); zavrsi(); sys.exit()
if os.environ.get('SAMO') == 'noc11': # kratka proba putovanja, poklona i merenja
    noc11(); open('proba/log.txt', 'w').write(shell('logcat -d')); zavrsi(); sys.exit()
if os.environ.get('SAMO') == 'noc10': # kratka proba plana nedelje
    noc10(); open('proba/log.txt', 'w').write(shell('logcat -d')); zavrsi(); sys.exit()
if os.environ.get('SAMO') == 'noc9': # kratka proba godine, znački, pretplata i mera
    noc9(); open('proba/log.txt', 'w').write(shell('logcat -d')); zavrsi(); sys.exit()
if os.environ.get('SAMO') == 'noc8': # kratka proba rutina, podsetnika za naviku i upisa u alate
    noc8(); open('proba/log.txt', 'w').write(shell('logcat -d')); zavrsi(); sys.exit()
if os.environ.get('SAMO') == 'noc7': # kratka proba ostave, ocena, pisma i točka
    noc7(); open('proba/log.txt', 'w').write(shell('logcat -d')); zavrsi(); sys.exit()
if os.environ.get('SAMO') == 'noc6': # kratka proba meseca i istorije
    noc6(); open('proba/log.txt', 'w').write(shell('logcat -d')); zavrsi(); sys.exit()
if os.environ.get('SAMO') == 'noc5': # kratka proba izazova, tajmera, želja i knjiga
    noc5(); open('proba/log.txt', 'w').write(shell('logcat -d')); zavrsi(); sys.exit()
if os.environ.get('SAMO') == 'noc4': # kratka proba pakovanja, auta, garancija i disanja
    noc4(); open('proba/log.txt', 'w').write(shell('logcat -d')); zavrsi(); sys.exit()
if os.environ.get('SAMO') == 'noc3': # kratka proba omiljenih alata i kartice „Čeka te”
    noc3(); open('proba/log.txt', 'w').write(shell('logcat -d')); zavrsi(); sys.exit()
if os.environ.get('SAMO') == 'noc2': # kratka proba smena, časova, menija i „Poslednji put”
    noc2(); open('proba/log.txt', 'w').write(shell('logcat -d')); zavrsi(); sys.exit()
if os.environ.get('SAMO') == 'noc': # kratka proba lista, matrice, dugova, kartica i posta
    noc(); open('proba/log.txt', 'w').write(shell('logcat -d')); zavrsi(); sys.exit()
if os.environ.get('SAMO') == 'ostalo': # kratka proba horoskopa, ciklusa, hrane, trčanja i spremnosti
    ostalo(); open('proba/log.txt', 'w').write(shell('logcat -d')); zavrsi(); sys.exit()
if os.environ.get('SAMO') == 'dodatno': # kratka proba za kraj dana, šablone, statistiku i izveštaj
    dodatno(); open('proba/log.txt', 'w').write(shell('logcat -d')); zavrsi(); sys.exit()
if os.environ.get('SAMO') == 'novo': # kratka proba beleški, koraka, pretrage i vode
    novo(); open('proba/log.txt', 'w').write(shell('logcat -d')); zavrsi(); sys.exit()
if os.environ.get('SAMO') == 'troskovi': # kratka proba troškova, fokusa i dnevnika
    troskovi(); open('proba/log.txt', 'w').write(shell('logcat -d')); zavrsi(); sys.exit()
if os.environ.get('SAMO') == 'rezime': # kratka proba widgeta Rezime dana i glasa
    glas(); print('Dodat:', dodaj(5, 'Rezime dana')); rezime(); open('proba/log.txt', 'w').write(shell('logcat -d')); zavrsi(); sys.exit()
if os.environ.get('SAMO') == 'nalog': # podsetnici, dogovori iz poruka i ceo nalog, bez widgeta i tema: isti kod kao u celoj probi, samo pre ostalog
    ovo = open(os.path.abspath(__file__), encoding='utf-8').read(); exec(ovo[ovo.rindex('\n# Dogovori iz poruka: pravi'):ovo.rindex('\nfor _ in range(2): tap(')], globals()); open('proba/log.txt', 'w').write(shell('logcat -d')); zavrsi(); sys.exit()
if os.environ.get('SAMO') == 'prozor': # kratka proba widgeta Asistent i njegovog prozorčića
    print('Dodat:', dodaj(7, 'Asistent')); ovo = open(os.path.abspath(__file__), encoding='utf-8').read(); exec(ovo[ovo.rindex('\ndef asistent():'):ovo.rindex('\ntry: asistent()')], globals()); asistent(); open('proba/log.txt', 'w').write(shell('logcat -d')); zavrsi(); sys.exit()
if os.environ.get('SAMO') == 'pokreti': # kratka proba, samo snimci pokreta
    pokreti(); open('proba/log.txt', 'w').write(shell('logcat -d')); zavrsi(); sys.exit()
shell('input swipe 540 1800 540 600 400'); time.sleep(2); shot('3_pregled_dole')
tap('Pokušaj ponovo$', tries=1); time.sleep(8); shot('3a_posle_ponovo')
for i, t in enumerate(['Vreme', 'Asistent', 'Obaveze', 'Vesti']): tap(f'^{t}$', last=True); time.sleep(3); shot(f'{4 + i}_{t.lower()}')
# Prst preko donje trake: spusti se na prvu karticu, prevuče do poslednje i tek onda pusti.
def prevuci():
    a, b = find('^Pregled$', last=True), find('^Vesti$', last=True)
    if a is None or b is None: return print('Traka prstom: NIJE NAĐENA')
    (x, y), (x2, _) = mid(a), mid(b); x2 += 50; shell(f'input swipe {x2} {y} {x} {y} 700'); time.sleep(2); shot('8t_prvo'); p = find('^Pregled$', last=True); shell(f'input swipe {x} {y} {x2} {y} 700'); time.sleep(3); shot('8t_drugo'); v = find('^Vesti$', last=True)
    def bira(n, ime): return any(q.get('selected') == 'true' for q in nodes() if ime in ((q.get('content-desc') or ''), (q.get('text') or '')))
    print('Traka prstom, do Vesti:', bira(v, 'Vesti'), flush=True); shell(f'input swipe {x2} {y} {x} {y} 700'); time.sleep(2); print('Traka prstom, nazad na Pregled:', bira(p, 'Pregled'), flush=True)
try: prevuci()
except Exception as e: propust(f'Traka prstom, greška: {type(e).__name__} {e}')
# Koraci i san: upis izmišljenih podataka, pa prava dozvola u Health Connect-u i čitanje. Ako prozor izgleda drugačije, dozvola se da preko adb-a, i to se vidi u ispisu.
def zdravlje():
    for p in ('WRITE_STEPS', 'WRITE_SLEEP'): shell(f'pm grant {PKG} android.permission.health.{p}')
    print('Zdravlje, upis:', shell(f'am broadcast -n {PKG}/rs.mrrobot.telefon.ProbaZdravlje').strip()[-60:]); time.sleep(8); print(shell('logcat -d -s ProbaZdravlje')[-600:])
    tap('^Pregled$', last=True); shell('input swipe 540 700 540 1900 200'); time.sleep(1); print('Zdravlje, ponuda:', nadji('^Poveži$')); time.sleep(2); shot('z1_zdravlje'); tap('^Poveži korake i san$'); time.sleep(4); shot('z2_dozvola')
    tap('^Allow all$', tries=3); time.sleep(1); shot('z2b_dozvola')
    for _ in range(3):
        if find('^Dnevni cilj$', tries=1) is not None or not tap('^(?:Allow|Continue|Next|Done)$', tries=1, last=True): break
        time.sleep(2)
    time.sleep(3); prozorom = find('koraka$', tries=3) is not None; print('Zdravlje, dozvola kroz prozor:', prozorom, flush=True)
    if not prozorom:
        shot('z2c_bez_dozvole')
        for p in ('READ_STEPS', 'READ_SLEEP'): shell(f'pm grant {PKG} android.permission.health.{p}')
        for _ in range(3):
            if find('^Poveži korake i san$', tries=1) is None: shell('input keyevent BACK'); time.sleep(2)
            else: break
        tap('^Poveži korake i san$', tries=2); time.sleep(4)
    shot('z3_koraci'); print('Zdravlje, koraci:', find(r'^6\.432 koraka$', tries=3) is not None, '| san:', find('^7 h 10 min sna$', tries=2) is not None, flush=True)
    for _ in range(2): shell('input swipe 540 1700 540 700 400'); time.sleep(1)
    shot('z4_san'); print('Zdravlje, faze sna:', find('^Dubok san$', tries=2) is not None); tap('^Gotovo$'); time.sleep(2); shot('z5_kartica')
    shell(f'am start -a android.intent.action.VIEW -d pregled://asistent {PKG}'); time.sleep(3); tap('^Komanda$|^Ili upi'); shell('input text koliko%ssam%skoraka%snapravio'); tap('^Po.alji$'); time.sleep(3); shot('z6_asistent'); print('Zdravlje, asistent:', find('Danas je 6.432 koraka', tries=2) is not None, flush=True)
    # Health Connect je otvara po imenu, a ovako nepovezan poziv bez imena Android odbija.
    shell(f'am start -n {PKG}/rs.mrrobot.telefon.ZdravljeRazlogActivity -a androidx.health.ACTION_SHOW_PERMISSIONS_RATIONALE'); time.sleep(3); print('Zdravlje, politika iz Health Connect-a:', find('^Koraci i san$|^Ukratko$', tries=3) is not None); shot('z7_politika'); tap('^Gotovo$', tries=2)
try: zdravlje()
except Exception as e: propust(f'Zdravlje, greška: {type(e).__name__} {e}')
shell(f"am start -a android.intent.action.VIEW -d pregled://vreme {PKG}"); time.sleep(3); shot('7_link_sa_widgeta')
for _ in range(3): shell('input swipe 540 1700 540 500 400'); time.sleep(1)
print('vazduh', find('Kvalitet vazduha', tries=2) is not None); shot('7b_vazduh')
shell(f'am start -a android.intent.action.VIEW -d pregled://etcode {PKG}'); time.sleep(3); shot('7b_etcode_pocetak'); tap('^Choose an AI$'); shot('7c_etcode_podesavanja'); tap('^Add Claude key$'); tap('^Claude key$'); time.sleep(2); shot('7d_etcode_tastatura'); shell('input keyevent 111'); time.sleep(1); shell('input keyevent BACK'); time.sleep(2); shot('7e_etcode_nazad')
shell(f"am start -a android.intent.action.VIEW -d pregled://asistent {PKG}"); time.sleep(3); tap('^Komanda$|^Ili upi'); shell('input text kakvo%sje%svreme%ssutra'); tap('^Po.alji$'); time.sleep(3); shot('7a_vreme_sutra'); tap('^Komanda$|^Ili upi'); shell('input text navij%salarm%su%s7'); tap('^Po.alji$'); time.sleep(6); shot('7a_posle_alarma')
open('proba/alarmi.txt', 'w').write(shell('dumpsys alarm | grep -i -B2 -A8 deskclock'))
shell(f'monkey -p {PKG} -c android.intent.category.LAUNCHER 1'); time.sleep(4); shot('7b_asistent')

# Spisak, datumi i rezervna kopija: fajl se čuva kroz sistemski prozor, pa se podatak obriše i vrati iz kopije.
# Tastatura prekrije donju traku, pa dodir ode njoj.
def u_podesavanja():
    tap('^Gotovo$', tries=1); tap('^Pregled$', last=True); shell('input swipe 540 700 540 1900 200'); time.sleep(1); tap('^Podešavanja$'); time.sleep(2)
    for _ in range(30): # na sporijoj mašini jedan potez pomeri manje
        n = find('^Vrati iz kopije$', tries=1)
        if n is not None and mid(n)[1] < 1950: return
        shell('input swipe 540 1800 540 900 300'); time.sleep(1)
def spisak(ime): # spiskova je šest, pa poslednji nisu u vidnom delu reda
    n = find('^Kupovina$|^Troškovi$', tries=2); y = mid(n)[1] if n is not None else 380
    for a, b in ((0, 0), (900, 200), (200, 900)):
        if a: shell(f'input swipe {a} {y} {b} {y} 300'); time.sleep(1)
        if find(f'^{ime}$', tries=1) is not None: break
    return tap(f'^{ime}$')
sakrij(); tap('^Obaveze$', last=True); spisak('Datumi'); upisi('^Novi datum$|^Dodaj: ro', 'odbrojavaj%sdo%s15.7.%smore'); shot('a1_datumi')
spisak('Kupovina'); upisi('^Nova stavka$|^Dodaj: mleko', 'mleko,hleb'); shot('a2_kupovina')
u_podesavanja(); shot('a3_kopija'); tap('^Sačuvaj kopiju$'); time.sleep(5); shot('a4_prozor'); tap('^(?i:save)$', last=True); time.sleep(4); shot('a5_sacuvano')
print('Kopija sačuvana:', find('^Kopija je sačuvana', tries=2) is not None); tap('^Gotovo$')
tap('^Obaveze$', last=True); spisak('Kupovina'); tap('^Obriši: Mleko$'); time.sleep(1); print('Mleko obrisano:', find('^Mleko$', tries=1) is None)
u_podesavanja(); tap('^Vrati iz kopije$'); time.sleep(5); shot('a6_izbor'); tap('^pregled-.*json'); time.sleep(4); shot('a7_potvrda'); tap('^Vrati ovu kopiju$') or [shell('input keyevent BACK') for _ in range(2)]; time.sleep(12); shot('a8_posle')
tap('^Obaveze$', last=True); spisak('Kupovina'); time.sleep(1); shot('a9_vraceno'); print('Mleko vraćeno:', find('^Mleko$', tries=2) is not None)
open('proba/kopija.txt', 'w').write(shell('cat /sdcard/Download/pregled-*.json /sdcard/Documents/pregled-*.json 2>&1'))

# Dogovori iz poruka: pravi SMS na emulatoru stigne kao obaveštenje aplikacije za poruke, a Pregled od njega napravi obavezu sa podsetnikom. Drugi put aplikacija nije u memoriji.
def poruke():
    ime = f'{PKG}/rs.mrrobot.telefon.PorukeSlusalac'; print('Poruke, dozvola:', shell(f'cmd notification allow_listener {ime}').strip() or 'ok'); time.sleep(2)
    tap('^Gotovo$', tries=1); tap('^Pregled$', last=True); shell('input swipe 540 700 540 1900 200'); time.sleep(1); tap('^Podešavanja$'); nadji('^Dogovori iz poruka'); time.sleep(1); shot('p1_poruke'); tap('^Upisuj dogovore iz poruka$', last=True); time.sleep(3); shot('p2_ukljuceno'); print('Poruke uključene:', find('^Uključeno\\. Jasan', tries=2) is not None)
    tap('^Gotovo$'); time.sleep(1); tap('^Gotovo$', tries=1); shell('input keyevent HOME'); time.sleep(2)
    print('SMS:', sh('emu', 'sms', 'send', '0641234567', 'date my house at 12').decode().strip()); time.sleep(12); shell('cmd statusbar expand-notifications'); time.sleep(3); shot('p3_obavestenje'); shell('cmd statusbar collapse'); print('Poruke, obaveštenje:', nase()[:400], flush=True)
    shell(f'am kill {PKG}'); time.sleep(3); ziva = shell(f'pidof {PKG}').strip(); sh('emu', 'sms', 'send', '0641234567', 'dinner tomorrow at 19:30 at Marija'); time.sleep(20); print('Poruke, posle gašenja (pid pre poruke:', ziva or 'ugašena', '):', nase()[:600], flush=True)
    sh('emu', 'gsm', 'call', '0649998887'); time.sleep(5); sh('emu', 'gsm', 'cancel', '0649998887'); time.sleep(8)
    shell(f'monkey -p {PKG} -c android.intent.category.LAUNCHER 1'); time.sleep(5); tap('^Pregled$', last=True); shot('p4_pregled'); print('Propušten poziv na pregledu:', any(find('^Propušten poziv', tries=1) is not None or shell('input swipe 540 1700 540 1000 300') for _ in range(5))); shot('p4b_poziv')
    tap('^Obaveze$', last=True); time.sleep(2); shot('p5_obaveze'); print('Poruke u obavezama:', [n.get('text') for n in nodes() if re.search('(?i)date|dinner|Marija|0641|12:00|19:30', n.get('text') or '')])
    open('proba/podsetnici.txt', 'w').write(shell(f'dumpsys alarm | grep -A6 {PKG}'))
    shell(f"am start -a android.intent.action.SEND -t text/plain --es android.intent.extra.TEXT 'zubar sutra u 9h' -n {PKG}/rs.mrrobot.telefon.PodeliActivity"); time.sleep(4); shot('p6_podeljeno'); print('Podeljen tekst:', find('(?i)zubar', tries=2) is not None); tap('^Gotovo$')
    shell(f'am start -a android.intent.action.VIEW -d pregled://navike {PKG}'); time.sleep(3); upisi('^Nova navika$|^Dodaj: čit', 'voda'); shot('p7_navike'); shell(f'am start -a android.intent.action.VIEW -d pregled://racuni {PKG}'); time.sleep(3); upisi('^Novi račun$|^Dodaj: struja', 'struja%s4500%sdin%s15.'); shot('p8_racuni'); print('Račun upisan:', find('4\\.500', tries=2) is not None)
# Sadržaj pregleda: vreme uz ekran, baterije i parking, sa dozvolama datim preko adb-a.
def sadrzaj():
    shell(f'appops set {PKG} GET_USAGE_STATS allow'); [shell(f'pm grant {PKG} android.permission.{p}') for p in ('BLUETOOTH_CONNECT', 'ACCESS_FINE_LOCATION')]; sh('emu', 'geo', 'fix', '20.4651', '44.8040')
    tap('^Gotovo$', tries=1); tap('^Pregled$', last=True); shell('input swipe 540 700 540 1900 200'); time.sleep(1); tap('^Podešavanja$'); nadji('^Sadržaj pregleda$'); time.sleep(2); shot('s1_sadrzaj')
    for ime in ('Vreme uz ekran', 'Ovde sam parkirao', 'Baterije slušalica i sata'):
        print('Sadržaj,', ime + ':', nadji(f'^{ime}$')); time.sleep(1)
        if 'parkirao' in ime: tap('^Turn on$', tries=3) # Google pita za tačniju lokaciju
        shot('s2_' + ime.split()[0].lower())
    time.sleep(6); tap('^Gotovo$'); time.sleep(4); shot('s3_pregled'); print('Parking na pregledu:', find('^Auto je parkiran$', tries=2) is not None)
    for _ in range(9):
        if find('^Baterije$', tries=1) is not None: break
        shell('input swipe 540 1700 540 800 400')
    time.sleep(1); shot('s4_dole'); print('Vreme uz ekran:', find('^Vreme uz ekran$', tries=1) is not None, '| baterije:', find('^Ovaj telefon$', tries=1) is not None, [n.get('text') for n in nodes() if re.search(r'(min|%)$', n.get('text') or '')][:8], flush=True)
if os.environ.get('SAMO') == 'sadrzaj': # kratka proba prekidača u Sadržaju pregleda
    sadrzaj(); zavrsi(); sys.exit()
# Provera podsetnika: dozvole iz telefona, pa probno obaveštenje koje mora da stigne.
def podsetnici():
    tap('^Gotovo$', tries=1); tap('^Pregled$', last=True); shell('input swipe 540 700 540 1900 200'); time.sleep(1); tap('^Podešavanja$'); nadji('^Obaveštenja$', mora=False); time.sleep(3); nadji('^Da li podsetnici stižu$'); time.sleep(2); shot('o1_podsetnici')
    print('Podsetnici:', [n.get('text') for n in nodes() if re.search('Uključena|Isključena|Podsetnik stiže|sme da|Štednja|Sledeće|nijedan', n.get('text') or '')], flush=True)
    shell(f'appops set {PKG} SCHEDULE_EXACT_ALARM allow'); nadji('^Pošalji probni podsetnik$'); time.sleep(16); print('Probni podsetnik stigao:', 'Podsetnici rade' in nase(), nase()[:300], flush=True); shot('o2_proba'); tap('^Gotovo$')
try: podsetnici()
except Exception as e: propust(f'Podsetnici, greška: {type(e).__name__} {e}')
try: sadrzaj()
except Exception as e: propust(f'Sadržaj, greška: {type(e).__name__} {e}')
try: poruke()
except Exception as e: propust(f'Poruke, greška: {type(e).__name__} {e}')

# Nalog na pravom Supabase-u: pogrešna lozinka, prijava, drugi korak, AI, Posao i brisanje. Probni nalog se pravi ručno za ovo pokretanje:
# lozinka je slučajna i zna je samo ova mašina, a u bazu se upiše njen bcrypt otisak iz nacrta izdanja `nalog-…`. Proba ga na kraju sama obriše. Ako ga nema, ostaje samo provera pogrešne lozinke.
import base64, hmac, struct
RUN = os.environ.get('GITHUB_RUN_ID', '0'); MEJL, SIFRA = f'proba-{RUN}@example.com', os.environ.get('PROBA_SIFRA', 'nema-lozinke1')
def totp(k):
    h = hmac.new(base64.b32decode(k), struct.pack('>Q', int(time.time()) // 30), 'sha1').digest(); o = h[-1] & 15
    return f"{(struct.unpack('>I', h[o:o + 4])[0] & 0x7fffffff) % 10**6:06d}"
def polje(ime, tekst): nadji(f'^{ime}$'); shell('input keyevent KEYCODE_MOVE_END'); shell('input keyevent ' + ' '.join(['67'] * 30)); time.sleep(1.5); shell(f"input text '{tekst() if callable(tekst) else tekst}'"); time.sleep(1); spusti() # kod važi pola minuta, pa se računa tek kad je polje spremno
def ima(ime, rx, tries=5): ok = find(rx, tries=tries) is not None; print('Nalog,', ime + ':', ok, flush=True); ok or propust(f'Nalog, {ime}: nije na ekranu'); return ok
def desno(rx, y): # dugmad za prikaz klize u stranu, a van ekrana ih `uiautomator` ne vidi
    for _ in range(5):
        n = find(rx, tries=1)
        if n is not None and mid(n)[0] < 1000: break
        shell(f'input swipe 900 {y} 300 {y} 400'); time.sleep(1)
    return tap(rx)
def posao(): # plan Business: firma, klijent i upit na pravom serveru, pa prava veza sa serverom za poštu, sa pogrešnom lozinkom
    spusti() # posle razgovora tastatura stoji preko donje trake
    if not tap('^Posao$', last=True): return print('Nalog, Posao: NIJE NAĐEN')
    time.sleep(4); shot('p1_posao'); nadji('^Dodaj firmu$'); polje('Naziv firme', 'Proba'); tap('^Sačuvaj$'); time.sleep(4); ima('firma', '^Proba(:.*)?$')
    red = find('^Početna$'); y = mid(red)[1] if red is not None else 400
    desno('^Klijenti$', y); tap('^Novi klijent$'); polje('Ime klijenta', 'Petar'); nadji('^Sačuvaj$'); time.sleep(4); shot('p2_klijent'); tap('^Gotovo$', tries=1); ima('klijent', '^Petar$')
    desno('^Novac$', y); shot('p2b_novac'); desno('^Automatika$', y); shot('p2c_automatika'); desno('^Pošta$', y); shot('p3_posta'); tap('^Poveži ovaj nalog$'); time.sleep(2); ima('mejl naloga je upisan', '^' + re.escape(MEJL) + '$'); shot('p3b_nalog'); tap('^Odustani$'); tap('^Drugi mejl$'); polje('Mejl', 'proba.pregled.nepostoji@gmail.com'); polje('Lozinka za aplikacije', 'abcdabcdabcdabcd'); nadji('^Poveži poštu$'); time.sleep(8)
    ima('server za poštu odbio pogrešnu lozinku', 'nije prihvatio mejl ili lozinku'); shot('p4_posta'); tap('^Odustani$')
def pro(): # Složi mi dan, podsetnik dok ne završim, nedelja i cilj, sve uz plan Business
    spusti(); tap('^Obaveze$', last=True); tap('^Obaveze$', tries=1); time.sleep(1)
    for t in ('kupi%shleb', 'operi%sauto', 'pozovi%smajstora'): upisi('^Nova obaveza$|^Dodaj: sutra', t)
    shell('input swipe 540 700 540 1900 200'); time.sleep(1); shot('r1_obaveze'); tap('^Složi mi dan$', last=True); time.sleep(2); shot('r2_slozi'); ima('raspored', '^Predlog rasporeda$'); nadji(r'^Upiši \(\d+\)$'); time.sleep(2)
    ima('raspored upisan', '^Raspored je upisan'); shot('r3_slozeno'); alarma = lambda: len(re.findall(r'\*walarm\*:.*notif', shell(f'dumpsys alarm | grep -i -A3 {PKG}'))); pre = alarma()
    nadji('^(Operi|operi) auto$', last=False); time.sleep(1); nadji('^Dok ne završim'); shot('r4_dok_ne_zavrsim'); ima('podsetnik se ponavlja', '^Podseća ponovo posle'); nadji('^Sačuvaj$'); time.sleep(4); print('Nalog, zakazanih podsetnika:', pre, '->', alarma(), flush=True)
    n = [q for q in nodes() if q.get('checkable') == 'true' and re.search('kupi hleb', q.get('content-desc') or '', re.I)]
    if n: x, y = mid(n[0]); shell(f'input tap {x} {y}'); time.sleep(2); proslava()
    print('Nalog, štiklirano:', bool(n), flush=True); shell('input swipe 540 700 540 1900 200'); time.sleep(1); red = find('^Složi mi dan$', last=True); desno('^Tvoja nedelja$', mid(red)[1] if red is not None else 690); time.sleep(2); ima('izveštaj', '^završenih obaveza$'); shot('r5_nedelja'); tap('^Gotovo$')
    tap('^Cilj u plan$', last=True); polje('Tvoj cilj', 'da%sistrcim%s5%skm'); shot('r6_cilj'); nadji('^Napravi plan$'); time.sleep(15); ima('koraci', '^Koraci$', tries=8); shot('r7_koraci'); nadji(r'^Upiši \(\d+\)$'); time.sleep(3); shot('r8_upisano'); tap('^Gotovo$', tries=1)
def na_lozinku():
    tap('^Već imam nalog$'); polje('Mejl', MEJL); shot('n2_mejl'); tap('^Dalje$')
ima_nalog = False
def nalog():
    tap('^Asistent$', last=True); shot('n1_asistent'); tap('^AI alati$', last=True); shot('n1b_alati'); tap('^Napiši$', last=True); time.sleep(1); ima('planovi', '^Pro$'); shot('n2_planovi'); tap('^Gotovo$'); time.sleep(1); shell('input swipe 540 700 540 1900 300'); time.sleep(1)
    if not tap('^Prijavi se$', last=True): return
    na_lozinku(); polje('Lozinka', 'pogresna1'); tap('^Prijavi se$', last=True); ima('pogrešna lozinka', '^Mejl ili lozinka nisu'); shot('n3_prijava')
    polje('Lozinka', SIFRA); tap('^Prijavi se$', last=True)
    if not ima_nalog: return print('Nalog: PRESKOČENO, nema probnog naloga', flush=True)
    if not ima('prijavljen', '^Plan (Free|Pro|Business)$'): return shot('n4_nalog')
    shot('n4_nalog'); tap('^Uključi prijavu u dva koraka$'); k = find('^([A-Z2-7]{4} ){3}'); shot('n5_dva_koraka')
    if k is None: return print('Nalog, ključ: NIJE NAĐEN')
    kljuc = k.get('text').replace(' ', ''); polje('Kod od 6 cifara', lambda: totp(kljuc)); nadji('^Uključi$'); ima('drugi korak uključen', '^Uključena je'); shot('n6_ukljuceno')
    tap('^Odjavi se$'); time.sleep(3); na_lozinku(); polje('Lozinka', SIFRA); tap('^Prijavi se$', last=True); ima('traži kod', '^Još jedan korak$'); shot('n7_kod')
    time.sleep(31 - time.time() % 30); polje('Kod od 6 cifara', lambda: totp(kljuc)); tap('^Potvrdi$'); ima('prijavljen sa kodom', '^Plan (Free|Pro|Business)$')
    # Uz Pro se povezuje svoj mejl, a kartice Posao nema.
    tap('^Planovi$', last=True); time.sleep(3); nadji('^Pređi na Pro$'); time.sleep(4); tap('^Gotovo$'); shell(f'am start -a android.intent.action.VIEW -d pregled://posta {PKG}'); time.sleep(4); ima('mejl uz Pro', '^Poveži svoj mejl$'); shot('n6b_mejl'); tap('^Drugi mejl$', last=True); time.sleep(2); ima('mejl uz Pro, prijava', '^Tvoj mejl$'); shot('n6c_mejl'); tap('^Odustani$', last=True); tap('^Gotovo$', last=True)
    print('Nalog, Pro nema Posao:', find('^Posao$', tries=1) is None, flush=True); tap('^Podešavanja$'); time.sleep(1); tap('^Nalog$'); time.sleep(2)
    # Probni režim: nalog kreće od Free i sam prelazi na Business.
    tap('^Planovi$', last=True); time.sleep(3); shot('n7_planovi'); nadji('^Pređi na Business$'); time.sleep(4); print('Nalog, prešao na Business:', find('^Pređi na (Free|Pro)$', tries=2) is not None and find('^Pređi na Business$', tries=1) is None, flush=True); shot('n7_business'); tap('^Gotovo$')
    # Prijava mora da preživi gašenje aplikacije.
    shell(f'am force-stop {PKG}'); shell(f'monkey -p {PKG} -c android.intent.category.LAUNCHER 1'); time.sleep(12); tap('^Asistent$', last=True); time.sleep(3)
    ima('ostao prijavljen', '^Pitaj bilo šta$|^Pitaj bilo'); pitaj('zasto%sje%snebo%splavo'); time.sleep(1); shot('n8_ai_stize'); time.sleep(11); shot('n8_ai')
    for i, q in enumerate(['objasni%skako%sradi%sduga%su%spet%srecenica', 'predlozi%stri%sknjige%sza%sodmor']): pitaj(q); time.sleep(8); shot(f'n8_ai{i + 2}')
    tap('^Tvoj AI$'); shot('n9_tvoj_ai'); tap('^Gotovo$')
    try: pro()
    except Exception as e: propust(f'Nalog, pro, greška: {type(e).__name__} {e}')
    posao()
    tap('^Pregled$', last=True); shell('input swipe 540 700 540 1900 200'); time.sleep(1); tap('^Podešavanja$'); tap('^Nalog$'); time.sleep(2); nadji('^Obriši nalog$'); siguran = nadji('^Obriši zauvek$'); time.sleep(4); siguran and ima('obrisan', '^Napravi novi nalog$'); shot('n10_obrisan')
def placanje(): # pravi server: bez prave kupovine nema plana, a oznake kupovina i upis su zatvoreni i za prijavljenog korisnika
    import json, urllib.error, urllib.request
    koren = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); izvor = open(os.path.join(koren, 'src/server.ts'), encoding='utf-8').read()
    baza, kljuc = re.search(r"BASE = '([^']+)', KEY = '([^']+)'", izvor).groups()
    def pitaj(put, telo=None, prolaz=None):
        z = urllib.request.Request(baza + put, headers={'apikey': kljuc, 'content-type': 'application/json', **({'authorization': f'Bearer {prolaz}'} if prolaz else {})}, data=None if telo is None else json.dumps(telo).encode())
        try: o = urllib.request.urlopen(z, timeout=30)
        except urllib.error.HTTPError as e: o = e
        t = o.read().decode()
        try: return o.status, json.loads(t)
        except ValueError: return o.status, t[:80]
    kod, v = pitaj('/auth/v1/token?grant_type=password', {'email': MEJL, 'password': SIFRA})
    if kod != 200: return print('::warning title=Proba na emulatoru::Nema probnog naloga, pa prijavljeni deo (AI, planovi, Posao, brisanje) NIJE proveren', kod, flush=True)
    globals()['ima_nalog'] = True
    p = v['access_token']; lazna = 'a' * 40
    for ime, dobro, (kod, o) in [
        ('bez prijave', (401,), pitaj('/functions/v1/placanje', {})), ('izmišljena kupovina', (200, 503), pitaj('/functions/v1/placanje', {'token': lazna}, p)), ('loša oznaka', (400,), pitaj('/functions/v1/placanje', {'token': '../../x'}, p)),
        ('svoje stanje', (200,), pitaj('/rest/v1/kupovine?select=plan,stanje,istice,obnavlja', None, p)), ('oznaka se ne vidi', (401, 403), pitaj('/rest/v1/kupovine?select=token', None, p)),
        ('upis plana', (401, 403, 404), pitaj('/rest/v1/rpc/kupovina_upisi', {'p_user': v['user']['id'], 'p_token': lazna, 'p_stari': None, 'p_vlasnik': None, 'p_plan': 'business', 'p_stanje': 'aktivna', 'p_istice': '2030-01-01', 'p_obnavlja': True, 'p_proba': False}, p)),
        ('upis pretplate', (401, 403), pitaj('/rest/v1/pretplate', {'user_id': v['user']['id'], 'plan': 'business'}, p)), ('plan', (200,), pitaj('/rest/v1/pretplate?select=plan,do_kada,play', None, p))]:
        print('Plaćanje,', ime + ':', kod in dobro and not (isinstance(o, dict) and o.get('stanje') == 'ok'), kod, str(o)[:90])
try: placanje()
except Exception as e: print('Plaćanje nije provereno', type(e).__name__, e)
try: nalog()
except Exception as e: propust(f'Nalog, greška: {type(e).__name__} {e}')
for _ in range(2): tap('^(Gotovo|Zatvori)$', tries=1)

try: glas()
except Exception as e: propust(f'Glas, greška: {type(e).__name__} {e}')
# Teme: senzor svetla (emulator ume da ga glumi), pa svetla tema koja ostaje i za widgete.
def tema(ime):
    tap('^Gotovo$', tries=1); tap('^Pregled$', last=True); shell('input swipe 540 700 540 1900 200'); time.sleep(1); tap('^Podešavanja$'); time.sleep(2)
    return nadji(f'^{ime}$') # podešavanja su sve duža, pa se teme traže klizanjem
sh('emu', 'sensor', 'set', 'light', '2')
print('Senzor svetla:', tema('Po osvetljenju')); time.sleep(4); shot('b1_mrak'); sh('emu', 'sensor', 'set', 'light', '900'); time.sleep(5); shot('b2_svetlo'); tap('^Gotovo$')
# Proba inače radi bez animacija, pa bi aplikacija poštovala to i mirovala. Usporene su da bi snimak uhvatio sličice.
# Širenje teme od mesta dodira i birač boje. Snimak se posle gleda po sličicama.
tema('Tamna'); n = find('^Svetla$', tries=2); pokret(4)
if n is not None: x, y = mid(n); snimi('tema', 9, lambda: shell(f'input tap {x} {y}'))
pokret(0); tap('^Gotovo$'); pokreti(); tap('^Vreme$', last=True); pokret(1); snimi('nebo', 5); shot('b8_nebo'); pokret(0); tema('Svetla')
print('Birač boje:', nadji('^Sopstvena boja$')); [shell('input swipe 540 1500 540 1000 400') for _ in range(1)]; time.sleep(1); n = find('^Nijansa$', tries=2); f = find('^Jačina boje$', tries=1)
if n is not None and f is not None:
    x, y = mid(n); shell(f'input swipe 200 {y} {x + 160} {y} 500'); time.sleep(1); x, y = mid(f); shell(f'input swipe {x} {y} {x + 330} {y - 120} 500'); time.sleep(2)
shot('b7_birac_boje'); print('Boja izabrana:', '#' in ((q := find('^#[0-9A-F]{6}$', tries=2)) is not None and q.get('text') or '')); tap('^Limeta$')
tema('Svetla'); shell('input swipe 540 1800 540 700 400'); time.sleep(1); shot('b3_widgeti'); tap('^Gotovo$'); time.sleep(2); shot('b4_pregled'); tap('^Vreme$', last=True); time.sleep(3); shot('b5_vreme'); tap('^Asistent$', last=True); time.sleep(2); shot('b6_asistent'); time.sleep(3)

# Jezik: engleski ostaje i za traku i widgete. Izvori vesti se proveravaju odavde.
tap('^Pregled$', last=True); shell('input swipe 540 700 540 1900 200'); time.sleep(1); tap('^Podešavanja$'); time.sleep(2); nadji('^English$'); time.sleep(2); [shell('input swipe 540 500 540 2000 200') for _ in range(2)]; time.sleep(1); shot('c1_jezik')
print('Engleski:', find('^What should I call you$', tries=2) is not None); tap('^Done$'); time.sleep(3); shot('c2_pregled'); tap('^News$', last=True); time.sleep(8); shot('c3_vesti'); time.sleep(2)
import urllib.request
for u in re.findall(r"url: '(https[^']+)'", open('src/data.ts').read()):
    try: print('Vesti', u, len(re.findall(rb'<item[\s>]', urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'okhttp/4.12.0'}), timeout=20).read())))
    except Exception as e: print('Vesti', u, 'GREŠKA', e)

# Traka na zaključanom ekranu: obaveštenje mora da postoji i da ga Android prihvati kao "Live Update".
shell('input keyevent HOME'); time.sleep(2); note = shell('dumpsys notification --noredact')
open('proba/traka.txt', 'w').write('\n'.join(note.split('NotificationRecord')[i] for i in range(1, len(note.split('NotificationRecord'))) if PKG in note.split('NotificationRecord')[i][:200]))
print('Android', shell('getprop ro.build.version.sdk_full').strip(), 'POST_PROMOTED', shell(f'appops get {PKG} | grep -i promoted').strip())
shell('locksettings set-disabled false'); shell('input keyevent SLEEP'); time.sleep(3); shell('input keyevent WAKEUP'); time.sleep(4); shot('8a_zakljucan'); shell('wm dismiss-keyguard'); time.sleep(3)
shell('cmd statusbar expand-notifications'); time.sleep(3); shot('8b_obavestenja'); shell('cmd statusbar collapse'); time.sleep(2)
bar = 'channel=traka' in note; print('Traka:', 'ima' if bar else 'NEMA', '| Live Update:', 'PROMOTED_ONGOING' in note, '| temperatura:', bool(re.search(r'shortCriticalText=String \(-?\d+°\)', note)))
# Telefon koji ne dozvoljava "Live Update": sama temperatura postaje sličica pored sata.
shell(f'appops set {PKG} POST_PROMOTED_NOTIFICATIONS deny'); shell('monkey -p %s -c android.intent.category.LAUNCHER 1' % PKG); time.sleep(12); shell('input keyevent HOME'); time.sleep(3); shot('8c_temperatura')
shell(f'appops set {PKG} POST_PROMOTED_NOTIFICATIONS allow')

added = sum(bool(dodaj(k, name)) for k, name in enumerate(['Vreme sada', 'Vreme malo', 'Pregled', 'Vreme po satima', 'Vreme po danima', 'Rezime dana', 'Navike', 'Asistent']))
shell('input keyevent HOME'); time.sleep(8); shot('9_pocetni_1')
shell('input swipe 900 1100 150 1100 200'); time.sleep(3); shot('9_pocetni_2')
for i in (3, 4, 5): shell('input swipe 150 1790 950 1790 200'); time.sleep(3); shot(f'9_pocetni_{i}')
# Promena veličine: zadrži prst na widgetu, pa povuci donju ivicu: veliki se smanji, mali poraste (desno su susedi, pa tamo nema mesta).
shell('input keyevent HOME'); time.sleep(2)
for ime in ['Vreme sada', 'Vreme malo']:
    a = okvir(ime)
    for strana in range(4):
        if a: break
        shell('input swipe 900 1100 150 1100 200'); time.sleep(2); a = okvir(ime)
    if not a: print('Veličina', ime, 'NIJE NAĐEN'); continue
    x, y = (a[0] + a[2]) // 2, (a[1] + a[3]) // 2; shell(f'input swipe {x} {y} {x} {y} 1300'); time.sleep(2)
    dy = -260 if ime == 'Vreme sada' else 260; shell(f'input swipe {x} {a[3]} {x} {a[3] + dy} 1200'); time.sleep(2); shot(f'd_{ime.split()[1]}_veci'); shell('input keyevent BACK'); time.sleep(3); b = okvir(ime); shot(f'd_{ime.split()[1]}')
    print('Veličina', ime, a, '->', b)
# Asistent: sjaj mora da se pomera i dok se ništa ne dira, a mikrofon da otvori slušanje.
def asistent():
    from PIL import Image, ImageChops, ImageStat
    # Emulator kreće sa ugašenim animacijama, a početni ekran trajanje pročita samo kad napravi widget. Zato se posle uključivanja pokreće ponovo.
    pokret(1); dom = shell('cmd package resolve-activity --brief -a android.intent.action.MAIN -c android.intent.category.HOME').split()[-1].split('/')[0]
    shell(f'am force-stop {dom}'); shell('input keyevent HOME'); time.sleep(8); a = okvir('Asistent')
    for _ in range(5):
        if a: break
        shell('input swipe 900 1100 150 1100 200'); time.sleep(2); a = okvir('Asistent')
    if not a: return print('Asistent widget: NIJE NAĐEN')
    time.sleep(2); shot('e1_asistent'); time.sleep(2); shot('e2_asistent')
    dole = (a[0] + 20, a[3] - 60, a[2] - 20, a[3] - 10); p, q = [Image.open(f'proba/{n}_asistent.png').convert('RGB').crop(dole) for n in ('e1', 'e2')]
    print('Asistent widget, sjaj se pomera:', max(ImageStat.Stat(ImageChops.difference(p, q)).mean) > 2, a); snimi('widget_sjaj', 6)
    x, y = (a[0] + a[2]) // 2, (a[1] + a[3]) // 2; shell(f'input swipe {x} {y} {x} {y} 1300'); time.sleep(1); shell(f'input swipe {x} {a[3]} {x} {a[3] - 240} 1200'); time.sleep(2); shell('input keyevent BACK'); time.sleep(2); shot('e3_nizak')
    # Pitanje iz widgeta: na vrhu mora da bude prozorčić, a ne aplikacija. Jezik je u ovom trenutku engleski.
    shell(f'am kill {PKG}'); time.sleep(3); vrh = lambda: (re.findall(r'topResumedActivity=.*?/(\S+)', shell('dumpsys activity activities')) or ['?'])[0]
    a = okvir('Asistent') or a; shell(f'input tap {(a[0] + a[2]) // 2} {a[3] - 60}'); time.sleep(9); shot('e4a_prozor'); print('Prozor sa widgeta:', vrh())
    # Kad dodir na widget pogodi primer, prozorčić odmah odgovori i tastatura se ne otvori, pa se prvo dodirne polje na dnu.
    if 'mInputShown=true' not in shell('dumpsys input_method'): shell('input tap 480 2040'); time.sleep(3)
    shell('input text what%sdo%si%shave%stoday'); time.sleep(1); shot('e4b_upis')
    # Sjaj u prozorčiću se stalno kreće, pa `uiautomator` tu ne pročita ništa. Dugme se zato traži po boji naglaska na slici, a pitanje se posle proverava u aplikaciji, jer je razgovor zajednički.
    im = Image.open('proba/e4b_upis.png').convert('RGB'); zuto = [(x, y) for y in range(900, 1700, 4) for x in range(860, 1040, 4) if (lambda r, g, b: r > 190 and g > 220 and b < 90)(*im.getpixel((x, y)))]
    zuto = [q for q in zuto if q[1] > max(k[1] for k in zuto) - 100] # najniže žuto je dugme, a iznad mogu da budu oblačić i „Prijavi se“
    if zuto: x, y = (sum(q[i] for q in zuto) // len(zuto) for i in (0, 1)); shell(f'input tap {x} {y}'); print('dodir na Pošalji u prozorčiću', x, y, flush=True)
    else: propust('Prozor sa widgeta: dugme za slanje nije na slici')
    time.sleep(4); shot('e4c_odgovor')
    print('Prozor sa widgeta, odgovor bez aplikacije:', 'PanelActivity' in vrh(), flush=True)
    shell('input keyevent BACK'); time.sleep(1); shell('input keyevent BACK') if 'PanelActivity' in vrh() else None; time.sleep(2); print('Prozor zatvoren, na vrhu je:', vrh()); shot('e4d_zatvoren')
    tap('^Govori$|^Speak$|^Talk$'); time.sleep(5); shot('e4_slusa'); print('Asistent widget, mikrofon:', find('^Slušam$|^Prestani da slušaš$|govor|Listening|Stop listening|[Ss]peech|recognition|[Vv]oice', tries=3) is not None)
    shell(f"am start -a android.intent.action.VIEW -d 'pregled://asistent?govori=pogresan' {PKG}"); time.sleep(3); print('Tuđa veza ne uključuje slušanje:', find('^Slušam$|^Listening$', tries=1) is None); shot('e5_tudja_veza')
    pokret(0); shell(f'am force-stop {PKG}'); time.sleep(2); shell(f"am start -a android.intent.action.VIEW -d 'pregled://asistent' {PKG}"); time.sleep(8); shot('e6_razgovor')
    stiglo = find('(?i)^what do i have today$', tries=4) is not None; print('Pitanje iz prozorčića stoji u razgovoru:', stiglo, flush=True)
    if not stiglo: propust('Pitanje iz prozorčića nije stiglo u razgovor')
try: asistent()
except Exception as e: propust(f'Asistent widget, greška: {type(e).__name__} {e}')
try: rezime()
except Exception as e: propust(f'Rezime dana, greška: {type(e).__name__} {e}')
try: greska()
except Exception as e: propust(f'Ekran za greške, greška: {type(e).__name__} {e}')
log = shell('logcat -d'); open('proba/log.txt', 'w').write('\n'.join(l for l in log.splitlines() if re.search(r'ReactNativeJS|AndroidRuntime|Glance|ExpoWidgets|expo\.modules|pregled', l)))
open('proba/widgeti.txt', 'w').write(shell('dumpsys appwidget | grep -A12 mrrobot'))
print(f'Dodato widgeta: {added}/8')
if added < 8: propust(f'dodato samo {added} od 8 widgeta')
if 'FATAL EXCEPTION' in log and PKG in log.split('FATAL EXCEPTION')[1][:600]: zavrsi('Aplikacija je pukla')
if not bar: zavrsi('Traka se nije pojavila')
if not started: zavrsi('Početni ekran se nije prikazao')
zavrsi()
