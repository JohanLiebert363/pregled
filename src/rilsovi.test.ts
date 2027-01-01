import assert from 'node:assert/strict';
import { brojke } from './posaoBrojke.ts';
import type { Lead } from './posao.ts';
import type { Doc, Job } from './poslovi.ts';
import { afterEach, test } from 'node:test';
import { readFileSync } from 'node:fs';
import { type CalEvent, dayKey, type Task } from './brief.ts';
import { bump, type Counter, parseCount, runOf } from './brojaci.ts';
import { enter, type Goal, pace, parseGoal, partOf, readNumber, show, valueOf } from './ciljevi.ts';
import { closed, FRESH, medals, pickTop, plantOf, ringsOf, SEED, setEasy, topOf, water } from './danas.ts';
import { feel, lighten, NO_ENERGY, night, setEnergy, shiftDays } from './energija.ts';
import { setLang, words } from './i18n.ts';
import { digits, sum, waveOf, worthOf } from './igre.ts';
import { addCup, bedAt, curve, dropCup, inBody, lastCup, NO_COFFEE } from './kofein.ts';
import { addPill, dropPill, NO_PILLS, take, takenToday, tookAt } from './lekovi.ts';
import { offers, WISHES, type Wish } from './pomeri.ts';
import { behind, blocksOf, clashes, freeFrom, lanes, late, moveTask, pairs, shiftAll, snap, undo } from './raspored.ts';
import { addRun, beats, bestRuns, type Log, lastTime, muscleAge, NO_LOG, parseRun, parseSet, putSets, sayTempo, tempo, weekKm } from './trening.ts';
import { entries } from './upis.ts';
import { edgesOf, layout, near, onMap } from './veze.ts';

afterEach(() => setLang('sr'));
const now = new Date(2026, 11, 31, 9, 0), D = '2026-12-31', J = '2027-01-01', T = (id: string, p: Partial<Task> = {}): Task => ({ id, title: id, date: D, done: false, ...p });
const at = (h: number, m = 0) => new Date(2026, 11, 31, h, m).getTime(), E = (id: string, a: number, b: number, p: Partial<CalEvent> = {}): CalEvent => ({ id, title: id, start: a, end: b, allDay: false, ...p });

test('raspored: blokovi, preklapanja, kolone i slobodno mesto', () => {
  const b = blocksOf([E('zubar', at(10), at(11)), E('ceo', at(0), at(0), { allDay: true }), E('nocni', at(23), new Date(2027, 0, 1, 2).getTime())], [T('a', { time: '10:30', len: 60 }), T('bez'), T('c', { time: '12:00', len: 30, done: true }), T('d', { time: '11:45', len: 30 })], D);
  assert.deepEqual(b.map(q => [q.id, q.from, q.to]), [['ezubar', 600, 660], ['ta', 630, 690], ['td', 705, 735], ['tc', 720, 750], ['enocni', 1380, 1440]]);
  assert.deepEqual(clashes(b[1], b), [{ id: 'ezubar', title: 'zubar', min: 30 }]); assert.deepEqual(pairs(b).map(p => [p.a.id, p.b.id, p.min]), [['ezubar', 'ta', 30]]); // završeno ne smeta
  const l = lanes(b); assert.deepEqual([l.get('ezubar'), l.get('ta'), l.get('enocni')], [{ at: 0, of: 2 }, { at: 1, of: 2 }, { at: 0, of: 1 }]);
  assert.equal(freeFrom(60, 600, b, 'ta'), 735); assert.equal(freeFrom(60, 1380, b), null); assert.deepEqual([snap(607, 30), snap(608, 30), snap(-50, 30), snap(1439, 40)], [600, 615, 0, 1395]);
});
test('raspored: pomeranje običnog i ponavljanog', () => {
  const a = T('a', { time: '10:00', slozeno: true }); assert.deepEqual(moveTask([a], a, J, 555, 'n'), [T('a', { time: '09:15', date: J })]);
  const r = T('r', { time: '08:00', every: [0, 1, 2, 3, 4, 5, 6] }), l = moveTask([r], { ...r, id: `r@${D}` }, D, 600, 'n'); assert.equal(l.length, 2); assert.deepEqual(l[0].skip, [D]); assert.deepEqual([l[1].id, l[1].time, l[1].every], ['n', '10:00', undefined]);
});
test('zaspao sam: pomera od sada, oko kalendara, i vraća se', () => {
  const l = [T('a', { time: '07:00', len: 30 }), T('b', { time: '08:00', len: 60 }), T('c', { time: '20:00', len: 30 }), T('g', { time: '08:30', done: true })], p = late([E('x', at(10), at(11))], l, now);
  assert.equal(behind(l, now), true); assert.equal(behind([l[2]], now), false); assert.deepEqual(p.moved.map(m => [m.task.id, m.was, m.from]), [['a', 420, 555], ['b', 480, 660]]); assert.deepEqual(p.left, []);
  const after = shiftAll(l, p, now, 'n'); assert.deepEqual(after.map(t => t.time), ['09:15', '11:00', '20:00', '08:30']); const user = after.map(t => (t.id === 'a' ? { ...t, done: true } : t)), back = undo(user, l, after); assert.deepEqual(back.map(t => [t.time, t.done]), [['09:15', true], ['08:00', false], ['20:00', false], ['08:30', true]]);
  const nocu = late([], [T('a', { time: '10:00', len: 120 })], new Date(2026, 11, 31, 22, 0)); assert.deepEqual(nocu.left.map(t => t.id), ['a']); assert.deepEqual(shiftAll([T('a', { time: '10:00', len: 120 })], nocu, new Date(2026, 11, 31, 22), 'n')[0].date, J);
});
test('moj dan: tri najvažnije, krugovi, biljka i medalje', () => {
  const l = ['a', 'b', 'c', 'd'].map(i => T(i)); let t = FRESH; for (const q of l) t = pickTop(t, q.id, D, l); assert.deepEqual(t.top, ['a', 'b', 'c']); assert.deepEqual(topOf(t, l, J), []); assert.deepEqual(pickTop(t, 'd', D, l.slice(1)).top, ['b', 'c', 'd']); assert.deepEqual(pickTop(t, 'a', D, l).top, ['b', 'c']);
  const f = { done: 2, all: 4, water: 4, waterGoal: 8, focus: 25, sleep: 450, steps: null, stepsGoal: 6000 }, r = ringsOf(f, t, D); assert.deepEqual(r.map(q => [q.id, q.n, q.goal]), [['obaveze', 2, 4], ['voda', 4, 8], ['fokus', 25, 25], ['san', 7.5, 8]]); assert.equal(closed(r), 1); assert.equal(closed(ringsOf(f, setEasy(t, D), D)), 3);
  const h = [{ id: 'h', title: 'h', days: [D, '2026-12-30'] }]; let g = water(SEED, now, 2, h); assert.equal(g.days[D], 3); assert.equal(water(g, now, 2, h), g); assert.deepEqual(water(g, now, 0, []).days, {});
  g = { days: { '2026-12-30': 11, [D]: 3 } }; assert.deepEqual([plantOf(g).grown, plantOf(g).stage, plantOf(g).left, plantOf(g).kind], [1, 1, 10, 1]); assert.deepEqual(medals(h, now).map(m => +m.on), [0, 0, 1, 1, 0, 0, 0]);
});
test('energija: lakši dan čuva zakazano i najvažnije', () => {
  const l = [T('zubar', { time: '12:00' }), T('dugo', { len: 120 }), T('kratko', { len: 10 }), T('vazno', { len: 90 }), T('sutra', { date: J, len: 60 }), T('ponavlja', { every: [0, 1, 2, 3, 4, 5, 6] })], p = lighten(l, 15, ['vazno'], now);
  assert.deepEqual(p.move.map(m => m.task.id), ['dugo', 'kratko']); assert.ok(p.move.every(m => m.to > D)); assert.deepEqual(p.keep.map(t => t.id.split('@')[0]), ['zubar', 'vazno', 'ponavlja']); assert.equal(p.move[0].to !== J, true); assert.deepEqual(lighten(l, 90, [], now).move, []);
  const s = [T('s', { time: '15:00', slozeno: true })]; assert.deepEqual(shiftDays(s, [{ task: s[0], to: J }]), [T('s', { date: J })]);
  for (const [q, n] of [['umoran sam', 20], ['Baš sam umorna danas', 20], ['tired', 20], ['müde', 20], ['fáradt vagyok', 20], ['puna sam energije', 90], ['umoran pas', null], ['kupi energetsko piće', null]] as const) assert.equal(feel(q), n, q);
  assert.equal(setEnergy(NO_ENERGY, 140, now).days[D], 100); assert.deepEqual(night([T('x', { date: J, time: '07:30' })], [], 23 * 60, now), { wake: new Date(2027, 0, 1, 6, 30).getTime(), sleep: 450, first: new Date(2027, 0, 1, 7, 30).getTime() }); assert.equal(night([], [], 1470, now).sleep, 450);
});
test('kofein: poluraspad, leganje i poslednja šolja', () => {
  const c = addCup(NO_COFFEE, 'kafa', at(8)); assert.equal(Math.round(inBody(c.list, at(13)) * 10) / 10, 47.5); assert.equal(inBody(c.list, at(7)), 0); assert.equal(bedAt(c, now), at(23)); assert.equal(dropCup(c, at(8)).list.length, 0);
  const k = curve(c, now); assert.equal(k[0].t, at(6)); assert.ok(k.at(-1)!.t >= at(23)); const t = lastCup(c, now)!; assert.ok(t > at(16) && t < at(18)); assert.ok(inBody(addCup(c, 'kafa', t).list, at(23)) <= 50.1); assert.equal(lastCup({ ...c, list: [1, 2, 3, 4].map(i => ({ t: at(20) + i, mg: 95, k: 'kafa' as const })) }, new Date(at(21))), null);
  assert.equal(bedAt({ ...c, bed: 1500 }, new Date(2027, 0, 1, 0, 30)), new Date(2027, 0, 1, 1, 0).getTime());
});
test('brojači, ciljevi i vitamini', () => {
  let c: Counter = { id: 'c', title: 'Čitanje', unit: 'strana', goal: 10, step: 1, days: { '2026-12-30': 12, '2026-12-29': 10 } }; assert.equal(runOf(c, now), 2); c = bump(c, 15, now); assert.equal(runOf(c, now), 3); assert.equal(bump(c, -99, now).days[D], undefined);
  assert.deepEqual([parseCount('citanje 12 strana', [c]), parseCount('čitanje 5', [c]), parseCount('čitanje 5 km', [c]), parseCount('trening 5', [c])], [{ id: 'c', n: 12 }, { id: 'c', n: 5 }, null, null]);
  let g: Goal = { id: 'g', title: 'Zarada', unit: 'EUR', target: 1000, start: 0, month: true, log: [{ d: '2026-11-02', v: 400 }] }; g = enter(enter(g, 300, now), 200, now); assert.equal(valueOf(g, now), 500); assert.deepEqual(pace(g, now), { left: 500, days: 1, daily: 500 }); const k: Goal = { id: 'k', title: 'Kilaža', unit: 'kg', target: 75, start: 85, log: [] }; assert.equal(partOf(enter(k, 80, now), now), 0.5); assert.equal(enter(enter(k, 80, now), 79, now).log.length, 1);
  assert.deepEqual(['12.4k', '5.000', '1.250,50', '82,5', '82.5', 'x'].map(readNumber), [12400, 5000, 1250.5, 82.5, 82.5, null]); assert.equal(parseGoal('zarada 5000 eur', [g])?.v, 5000); assert.equal(parseGoal('zarada 5000 kg', [g]), null); assert.equal(show(12500.5), '12.500,5');
  let p = addPill(NO_PILLS, 'vitamin D', 'd'); assert.equal(addPill(p, 'Vitamin d', 'e'), p); p = take(p, 'd', now); assert.equal(tookAt(p, 'd', D), '09:00'); assert.equal(takenToday(p, now), 1); assert.equal(takenToday(take(p, 'd', now), now), 0); assert.equal(dropPill(p, 'd').list.length, 0);
});
test('trening: upis, prošli put, mišići i trčanje', () => {
  const set = (s: string) => { const r = parseSet(s, NO_LOG); return r && [r.move.id, r.sets.length, r.sets[0].kg, r.sets[0].n]; }; assert.deepEqual(['čučanj 60x8', 'sklekovi 3x15', 'zgibovi 10', 'benc 60x8', 'sklekovi 999', 'kupi 3 jaja', 'čučanj 60'].map(set), [['cucanj', 1, 60, 8], ['sklek', 3, 0, 15], ['zgib', 1, 0, 10], null, ['sklek', 1, 0, 999], null, null]);
  let l: Log = putSets(NO_LOG, '2026-12-28', 'cucanj', [{ kg: 60, n: 8 }]); l = putSets(l, D, 'sklek', [{ kg: 0, n: 10 }]); assert.deepEqual(lastTime(l, 'cucanj', D)?.sets, [{ kg: 60, n: 8 }]); assert.equal(lastTime(l, 'cucanj', '2026-12-28'), null); assert.deepEqual([beats({ kg: 62.5, n: 8 }, { kg: 60, n: 8 }), beats({ kg: 60, n: 7 }, { kg: 60, n: 8 }), beats({ kg: 0, n: 11 }, { kg: 0, n: 10 })], [true, false, true]);
  assert.deepEqual([muscleAge(l, now).butine, muscleAge(l, now).grudi, muscleAge(l, now).ledja], [3, 0, undefined]); assert.deepEqual(putSets(l, D, 'sklek', []).days[D], undefined);
  assert.deepEqual([parseRun('trčao sam 5 km za 27 min'), parseRun('trčanje 5,2 km 27:30'), parseRun('run 3 km 15'), parseRun('trčanje u 18h'), parseRun('trčanje 50 km 10 min')], [{ km: 5, min: 27 }, { km: 5.2, min: 27.5 }, { km: 3, min: 15 }, null, null]);
  l = addRun(addRun(l, { id: '1', d: D, km: 5, min: 25 }), { id: '2', d: '2026-12-20', km: 10, min: 60 }); assert.equal(sayTempo(tempo(l.runs![1])), '5:00 /km'); assert.deepEqual([bestRuns(l)?.fast.id, bestRuns(l)?.far.id, weekKm(l, now), bestRuns(NO_LOG)], ['1', '2', 5, null]);
});
test('igre: tačan odgovor je uvek ponuđen', () => {
  for (let w = 1; w < 9; w++) for (let i = 0; i < 60; i++) { const q = sum(w); assert.equal(new Set(q.options).size, 4); assert.ok(q.options.includes(q.answer) && q.options.every(o => o >= 0)); } assert.deepEqual([waveOf(0), waveOf(5), worthOf(0, 1), worthOf(9000, 2)], [1, 2, 10, 6]); assert.match(digits(9), /^[1-9]\d{8}$/);
});
test('veze među beleškama i mapa', () => {
  const n = [{ id: 'a', text: 'Kuhinja\nplan', at: 1 }, { id: 'b', text: 'Majstor\nradi za kuhinja, zove se Pera', at: 2 }, { id: 'c', text: 'Put\n[[Majstor]]', at: 3 }, { id: 'd', text: 'Sama', at: 4 }]; assert.deepEqual(edgesOf(n), [['a', 'b'], ['b', 'c']]); assert.deepEqual(near(n, 'b').map(z => z.id), ['a', 'c']);
  const m = onMap(n), p = layout(m.notes.map(z => z.id), m.edges); assert.equal(p.size, 4); for (const q of p.values()) assert.ok(q.x >= 0 && q.x <= 1 && q.y >= 0 && q.y <= 1); assert.deepEqual(layout(m.notes.map(z => z.id), m.edges), p);
});
test('više stvari u jednom redu', () => {
  const known = { goals: [], log: NO_LOG, counters: [{ id: 'c', title: 'Čitanje', unit: 'strana', goal: 10, step: 1, days: {} }] }, e = (s: string) => entries(s, now, D, known)?.map(q => (q.kind === 'radnja' ? q.a.id : q.kind)) ?? null;
  assert.deepEqual(e('umoran sam, nazovi mamu'), ['energija', 'zapisi']); assert.deepEqual(e('odmoran sam, čitanje 5, nazovi mamu, čučanj 70x5'), ['energija', 'brojac', 'zapisi', 'serija']); assert.equal(e('umoran sam, šta da radim?'), null); assert.equal(e('kupi hleb, nazovi mamu'), null);
  assert.deepEqual(e('trening u 18, popio sam dve čaše vode, čučanj 60x8'), ['zapisi', 'voda', 'serija']); assert.deepEqual(e('umoran sam, pozovi mamu u 19'), ['energija', 'zapisi']); assert.deepEqual(e('čitanje 12'), ['brojac']); assert.deepEqual(e('trčanje 5 km 27 min'), ['trcanje']);
  assert.equal(e('zubar u 10, poneti knjižicu'), null); assert.equal(e('kupi mleko'), null); assert.equal(e('zubar u petak u 10'), null);
});
test('po meri: ponuda za svaku želju', () => { for (const w of Object.keys(WISHES) as Wish[]) assert.equal(offers([w], 'redovno', 1000, 'EUR').length, 1, w); assert.deepEqual(offers(['zarada'], 'jako', null, ''), []); });
test('svaki tekst na ekranima iz rilsova ima prevod', () => {
  const dir = new URL('./', import.meta.url), miss: string[] = [];
  for (const f of ['teretana.ts', 'PlanTreninga.tsx', 'IzvodSheet.tsx', 'novosti.ts', 'NovostiSheet.tsx', 'redosled.ts', 'napolju.ts', 'slobodan.ts', 'NapoljuSheet.tsx', 'SlobodanSheet.tsx', 'filteri.ts', 'PametneSheet.tsx', 'pozajmljeno.ts', 'krug.ts', 'PozajmljenoSheet.tsx', 'KrugSheet.tsx', 'rok.ts', 'BiljkeSheet.tsx', 'BezSheet.tsx', 'biljke.ts', 'bez.ts', 'BilansSheet.tsx', 'UporediSheet.tsx', 'bilans.ts', 'uporedi.ts', 'CrkvaSheet.tsx', 'RodjendaniSheet.tsx', 'crkva.ts', 'vcf.ts', 'IzvozSheet.tsx', 'izvoz.ts', 'TaskSheet.tsx', 'ViseSheet.tsx', 'JednomSheet.tsx', 'ProjektiSheet.tsx', 'TeloSheet.tsx', 'projekti.ts', 'PlataSheet.tsx', 'BrojilaSheet.tsx', 'KlubSheet.tsx', 'QrSheet.tsx', 'ProslavaSheet.tsx', 'TablaSheet.tsx', 'OdmorSheet.tsx', 'SelidbaSheet.tsx', 'RasporedSheet.tsx', 'DanasSheet.tsx', 'EnergijaSheet.tsx', 'KofeinSheet.tsx', 'LekoviSheet.tsx', 'TreningSheet.tsx', 'CiljeviSheet.tsx', 'BrojaciSheet.tsx', 'IgreSheet.tsx', 'MapaSheet.tsx', 'PoMeriSheet.tsx', 'AlatiSheet.tsx', 'ZapisSheet.tsx', 'NizSheet.tsx', '../App.tsx', 'sadrzaj.ts', 'danas.ts', 'screens/PosaoDelovi.tsx', 'PlansSheet.tsx', 'commands.ts', 'HoroskopSheet.tsx', 'CiklusSheet.tsx', 'HranaSheet.tsx', 'TrkaSheet.tsx', 'SpremnostSheet.tsx', 'gps.android.ts', 'MatricaSheet.tsx', 'DugoviSheet.tsx', 'KarticeSheet.tsx', 'PostSheet.tsx', 'notify.ts', 'screens/Agenda.tsx', 'upis.ts', 'SmeneSheet.tsx', 'CasoviSheet.tsx', 'MeniSheet.tsx', 'PoslednjiSheet.tsx', 'AlatiSheet.tsx', 'CekaCard.tsx', 'alati.ts', 'PakSheet.tsx', 'AutoSheet.tsx', 'GarancijeSheet.tsx', 'DisanjeSheet.tsx', 'pak.ts', 'rokovi.ts', 'IzazoviSheet.tsx', 'TajmeriSheet.tsx', 'ZeljeSheet.tsx', 'GledamSheet.tsx', 'MesecSheet.tsx', 'UradjenoSheet.tsx', 'mesecni.ts', 'OstavaSheet.tsx', 'OceneSheet.tsx', 'PismoSheet.tsx', 'OdlukaSheet.tsx', 'RutineSheet.tsx', 'screens/Lists.tsx', 'GodinaSheet.tsx', 'ZnackeSheet.tsx', 'PretplateSheet.tsx', 'MereSheet.tsx', 'NedeljaSheet.tsx', 'PutovanjaSheet.tsx', 'PokloniSheet.tsx', 'MerenjaSheet.tsx', 'KucniSheet.tsx', 'SadSheet.tsx', 'RadnoSheet.tsx', 'StednjaSheet.tsx', 'KreditSheet.tsx', 'DokumentaSheet.tsx', 'HitnoSheet.tsx', 'SvetSheet.tsx', 'MojiCard.tsx', 'BebaSheet.tsx', 'LjubimciSheet.tsx']) for (const m of readFileSync(new URL(f, dir), 'utf8').matchAll(/\btr(?:\('([^']+)'\)|`([^`]+)`)/g)) {
    if (m[2]?.includes('`')) continue; let n = 0; const k = m[1] ?? m[2].replace(/\$\{(?:[^{}]|\{[^{}]*\})*\}/g, () => `{${n++}}`); if (!words().has(k)) miss.push(`${f}: ${k}`); }
  // Ono što se prevodi preko promenljive.
  for (const f of ['teretana.ts', 'novosti.ts', 'redosled.ts', 'napolju.ts', 'slobodan.ts', 'filteri.ts', 'pozajmljeno.ts', 'krug.ts', 'biljke.ts', 'bez.ts', 'crkva.ts', 'projekti.ts', 'telo.ts', 'energija.ts', 'danas.ts', 'pomeri.ts', 'kofein.ts', 'brojaci.ts', 'trening.ts', 'AlatiSheet.tsx', 'CiljeviSheet.tsx', 'SadrzajSheet.tsx', 'horoskop.ts', 'ciklus.ts', 'spremnost.ts', 'HranaSheet.tsx', 'TrkaSheet.tsx', 'liste.ts', 'DugoviSheet.tsx', 'KarticeSheet.tsx', 'poslednji.ts', 'smene.ts', 'alati.ts', 'pak.ts', 'auto.ts', 'disanje.ts', 'izazovi.ts', 'tajmeri.ts', 'gledam.ts', 'GledamSheet.tsx', 'mesecni.ts', 'MesecSheet.tsx', 'ocene.ts', 'pismo.ts', 'rutine.ts', 'godina.ts', 'ZnackeSheet.tsx', 'pretplate.ts', 'mere.ts', 'dnevnik.ts', 'putovanja.ts', 'pokloni.ts', 'merenja.ts', 'odgovori.ts', 'kucni.ts', 'sad.ts', 'radno.ts', 'stednja.ts', 'kredit.ts', 'dokumenta.ts', 'ljubimci.ts', 'recenice.ts', 'pogled.ts', 'zapisi.ts']) for (const m of readFileSync(new URL(f, dir), 'utf8').matchAll(/(?<![\w/.])'([A-ZČĆŠĐŽ][^'\n]{2,})'/gu)) if (!words().has(m[1])) miss.push(`${f}: ${m[1]}`);
  if (process.env.MISS) console.log([...new Set(miss)].join("\n")); assert.deepEqual([...new Set(miss)], []);
});
assert.equal(dayKey(now), D);

test('brojke: uspešnost i naplata po periodu, bez mešanja valuta', () => {
  const at = (d: number) => new Date(now.getTime() - d * 864e5).toISOString();
  const lead = (firma_id: string, faza: string, made: number, closed: number | null) => ({ firma_id, faza, napravljeno: at(made), zatvoreno: closed === null ? null : at(closed), vrednost: 100 }) as unknown as Lead;
  const doc = (firma_id: string, iznos: number, paid: number, vrsta = 'racun') => ({ firma_id, iznos, vrsta, status: 'placen', placeno: at(paid) }) as unknown as Doc;
  const job = (radnik: string, cena: number) => ({ firma_id: 'a', radnik, cena, status: 'gotov', gotovo: at(1) }) as unknown as Job;
  const data = { leads: [lead('a', 'dobijen', 6, 2), lead('a', 'dobijen', 4, 2), lead('a', 'izgubljen', 9, 3), lead('a', 'nov', 1, null), lead('b', 'izgubljen', 3, 1)], docs: [doc('a', 300, 2), doc('a', 200, 40), doc('a', 999, 2, 'ponuda'), doc('b', 50, 2)], jobs: [job('Ana', 10), job(' ana ', 20), job('Iva', 5)] };
  const r = brojke(data, f => (f === 'a' ? 'RSD' : 'EUR'), 'RSD', now, 30);
  assert.deepEqual([r.won, r.lost, r.rate, r.paid, r.paidShift, r.fresh, r.days], [2, 1, 67, 300, 50, 4, 3]);
  assert.deepEqual(r.people, [{ name: 'Ana', n: 2, sum: 30 }, { name: 'Iva', n: 1, sum: 5 }]); assert.equal(r.stages[0].n, 1); assert.equal(r.months.length, 6);
  const none = brojke({ leads: [], docs: [], jobs: [] }, () => 'RSD', 'RSD', now, 30); assert.deepEqual([none.rate, none.paidShift, none.days], [null, null, null]);
});
