import json, os, re, statistics as st, time, urllib.error, urllib.request as u
s = open('src/account.ts').read(); base, key = re.search(r"BASE = '([^']+)', KEY = '([^']+)'", s).groups()
def call(path, body=None, token=None, method=None):
    q = u.Request(base + path, None if body is None else json.dumps(body).encode(), {'apikey': key, 'content-type': 'application/json', **({'authorization': f'Bearer {token}'} if token else {})}, method=method)
    return u.urlopen(q, timeout=90)
mail = f"proba-{os.environ['GITHUB_RUN_ID']}@example.com"
for _ in range(60):
    try: token = json.load(call('/auth/v1/token?grant_type=password', {'email': mail, 'password': os.environ['PROBA_SIFRA']}))['access_token']; break
    except urllib.error.HTTPError: time.sleep(10)
else: raise SystemExit('nema naloga')
t = time.time(); call('/functions/v1/ai', token=token, method='GET').read(); print('budjenje', round(time.time() - t, 2))
Q = ['Zašto je nebo plavo?', 'Predloži tri knjige za odmor.', 'Kako da bolje spavam?', 'Šta da kuvam večeras za dvoje?', 'Objasni inflaciju u četiri rečenice.', 'Koje vežbe mogu kod kuće?', 'Daj ideju za rođendanski poklon.', 'Kako da uštedim struju zimi?', 'Šta da obiđem u Budimpešti?', 'Kako se pravi dobra kafa?', 'Kako da učim brže?', 'Šta da ponesem na planinu?']
S = 'Odgovaraj kratko, na srpskom, latinicom. Korisnik se zove Proba i živi u Budimpešti. Danas je utorak, 6 stepeni i oblačno. ' * 6
def ask(kind, q):
    t = time.time(); head = None; text = ''
    try:
        for line in call('/functions/v1/ai', {'vrsta': kind, 'system': S, 'turns': [{'role': 'user', 'text': q}], 'uzivo': True}, token):
            if not line.startswith(b'data:'): continue
            v = json.loads(line[5:]); text += v.get('t', '')
            if 't' in v: head = head or time.time() - t
            if 'error' in v: text += ' GREŠKA'
    except urllib.error.HTTPError as e: print(kind, 'GREŠKA', e.code, e.read()[:200]); return None
    print(kind, 'prve reči', round(head or 0, 2), 'kraj', round(time.time() - t, 2), 'znakova', len(text)); return head, time.time() - t
try:
    for kind, n in (('poruka', 12), ('predlog', 6)):
        r = []
        for q in Q[:n]: r.append(ask(kind, q)); time.sleep(6)
        r = [x for x in r if x and x[0]]
        if r: print('REZULTAT', kind, len(r), 'prve reči medijana', round(st.median(x[0] for x in r), 2), 'kraj medijana', round(st.median(x[1] for x in r), 2))
finally:
    print('nalog obrisan', call('/functions/v1/nalog', token=token, method='DELETE').status)
