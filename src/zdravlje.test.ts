import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { understand } from './assistant.ts';
import { setLang } from './i18n.ts';
import { count, demoHealth, duration, healthAnswer, healthFacts, type Raw, readHealth, stepsText, usualSleep, usualSteps } from './zdravlje.ts';

const now = new Date(2026, 11, 29, 12, 0), at = (d: number, h: number, m = 0) => new Date(2026, 11, d, h, m).getTime();
const sleep = (from: number, to: number, app = 'samsung', stages: { kind: string; start: number; end: number }[] = []) => ({ start: from, end: to, app, stages });
const raw = (r: Partial<Raw>): Raw => ({ steps: null, sleep: null, ...r }), last = (r: Partial<Raw>) => readHealth(raw(r), now).days[6];
afterEach(() => setLang('sr'));

test('san pripada danu buđenja, a dremka se sabira', () => {
  const h = readHealth(raw({ sleep: [sleep(at(28, 23, 10), at(29, 6, 40)), sleep(at(28, 14), at(28, 14, 30)), sleep(at(28, 0, 30), at(28, 7))] }), now);
  assert.equal(h.days[6].sleep?.min, 450); assert.equal(h.days[6].sleep?.from, at(28, 23, 10));
  assert.equal(h.days[5].sleep?.min, 420); assert.equal(h.days[5].sleep?.to, at(28, 7));
  assert.equal(h.days[4].sleep, null);
});
test('isto spavanje iz dve aplikacije ili upisano dvaput se broji jednom, a budno vreme nije san', () => {
  const night = [at(28, 23), at(29, 7)] as const;
  assert.equal(last({ sleep: [sleep(...night), sleep(at(28, 23, 5), at(29, 6, 50), 'sat')] }).sleep?.min, 480);
  assert.equal(last({ sleep: [sleep(...night), sleep(at(29, 1), at(29, 6))] }).sleep?.min, 480);
  const n = last({ sleep: [sleep(...night, 'samsung', [{ kind: 'budan', start: at(29, 3), end: at(29, 3, 30) }, { kind: 'dubok', start: at(29, 1), end: at(29, 2) }, { kind: 'san', start: at(29, 2), end: at(29, 3) }])] }).sleep;
  assert.equal(n?.min, 450); assert.deepEqual(n?.phases, { budan: 30, dubok: 60 });
  assert.equal(last({ sleep: [sleep(at(29, 7), at(29, 7))] }).sleep, null);
});
test('dan bez podatka nije nula, a današnji koraci ne kvare prosek', () => {
  const h = readHealth(raw({ steps: [{ day: '2026-12-27', count: 4000 }, { day: '2026-12-28', count: 8000 }, { day: '2026-12-29', count: 100 }] }), now);
  assert.deepEqual(h.days.map(d => d.steps), [null, null, null, null, 4000, 8000, 100]);
  assert.equal(usualSteps(h), 6000); assert.equal(usualSleep(h), null); assert.deepEqual(h.can, { steps: true, sleep: false });
});
test('brojevi i trajanje', () => {
  assert.equal(duration(450), '7 h 30 min'); assert.equal(duration(420), '7 h'); assert.equal(duration(25), '25 min');
  assert.equal(count(6432), '6.432'); assert.equal(count(999), '999'); assert.equal(stepsText(12001), '12.001 korak'); assert.equal(stepsText(6432), '6.432 koraka');
  setLang('en'); assert.equal(stepsText(1234567), '1,234,567 steps'); assert.equal(stepsText(1), '1 step');
});
test('odgovor asistenta', () => {
  const h = readHealth(raw({ steps: [{ day: '2026-12-28', count: 8000 }, { day: '2026-12-29', count: 6432 }], sleep: [sleep(at(27, 23), at(28, 7)), sleep(at(28, 23), at(29, 6))] }), now);
  assert.equal(healthAnswer(h, 8000, 'koraci'), 'Danas je 6.432 koraka. Do cilja još 1.568. Prosek je 8.000 dnevno.');
  assert.equal(healthAnswer(h, 8000, 'san'), 'San: 7 h. Od 23:00 do 06:00, 1 h kraće nego inače.');
  assert.match(healthAnswer(null, 8000, 'san'), /Prvo poveži/); assert.match(healthAnswer(readHealth(raw({ steps: [] }), now), 8000, 'san'), /Prvo poveži/);
  assert.match(healthAnswer(readHealth(raw({ steps: [], sleep: [] }), now), 8000, 'koraci'), /još nema/);
  assert.equal(healthFacts(null, 8000), ''); assert.match(healthFacts(h, 8000), /6432.*\n.*7 h 0 min/);
});
test('komande za korake i san na svim jezicima, a obaveze i alarm ostaju što su bili', () => {
  const what = (s: string) => { const a = understand(s, now, '2026-12-29'); return a && ('what' in a ? a.what : a.id); };
  assert.equal(what('koliko sam koraka napravio danas'), 'koraci'); assert.equal(what('koliko sam spavala'), 'san'); assert.equal(what('kakav mi je bio san'), 'san');
  assert.equal(what('kako da bolje spavam'), null); assert.equal(what('koji su koraci za instalaciju'), null);
  assert.equal(what('dodaj sutra u 18h šetnja 5000 koraka'), 'zapisi'); assert.equal(what('probudi me sutra u 7'), 'alarm'); assert.equal(what('šta imam danas'), 'obaveze');
  setLang('en'); assert.equal(what('how many steps today'), 'koraci'); assert.equal(what('how did I sleep last night'), 'san'); assert.equal(what('how many hours have I slept'), 'san'); assert.equal(what('what are the steps to install python'), null); assert.equal(what('how can I sleep better'), null);
  setLang('de'); assert.equal(what('Wie viele Schritte habe ich heute'), 'koraci'); assert.equal(what('Wie lange habe ich geschlafen'), 'san');
  setLang('hu'); assert.equal(what('hány lépést tettem ma'), 'koraci'); assert.equal(what('mennyit aludtam'), 'san');
});
test('demo podaci su uredni', () => {
  const h = readHealth(demoHealth(now), now);
  assert.ok(h.days.every(d => d.steps && d.sleep && d.sleep.min > 300 && d.sleep.min < 540));
});
