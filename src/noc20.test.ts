import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { occurs } from './repeat.ts';
import { csv, type Moved, readMoved, ready, rrule, slug, todoistDate } from './selidba.ts';
import { words } from './i18n.ts';
import { COUNTS } from './words.ts';

const now = new Date(2027, 0, 4, 11, 20), read = (s: string) => readMoved(s, now) as Moved, go = (s: string, lists = true) => ready(read(s), [], [], now, lists);
test('tabela: navodnici, tačka-zarez i novi red u polju', () => { assert.deepEqual(csv('a,b\n"x, ""y""\nz",2\r\n'), [['a', 'b'], ['x, "y"\nz', '2']]); assert.deepEqual(csv('a;b\n1;2,5'), [['a', 'b'], ['1', '2,5']]); });
test('Todoist', () => {
  const m = read('TYPE,CONTENT,DESCRIPTION,PRIORITY,INDENT,AUTHOR,RESPONSIBLE,DATE,DATE_LANG,TIMEZONE\nsection,Kuća i bašta,,,,,,,,\ntask,Plati struju @račun,"Račun, januar",1,1,A,,Jan 20 15:30,en,\ntask,Uzmi uplatnicu,,4,2,A,,,en,\ntask,Duboko,,4,3,A,,,en,\n,,,,,,,,,\ntask,Zalij cveće,,4,1,A,,every monday at 9am,en,\ntask,Jednog dana,,4,1,A,,,en,\ntask,Čudno,,4,1,A,,every 3rd friday after payday,en,'), r = ready(m, [], [], now, true);
  assert.equal(m.from, 'Todoist'); assert.deepEqual(r.tasks.map(t => [t.title, t.date, t.time, t.steps?.length, t.every]), [['Plati struju #račun #kuća-i-bašta', '2027-01-20', '15:30', 2, undefined], ['Zalij cveće #kuća-i-bašta', '2027-01-04', '09:00', undefined, [1]]]);
  assert.equal(r.lost, 1); assert.deepEqual(r.notes, ['Kuća i bašta\n[ ] Jednog dana\n[ ] Čudno (every 3rd friday after payday)']); assert.equal(r.tasks.find(t => t.title.startsWith('Plati struju'))!.info, 'Račun, januar');
});
test('datumi rečima', () => {
  for (const [s, date, time] of [['2027-02-01', '2027-02-01'], ['5 Mar', '2027-03-05'], ['Dec 31', '2027-12-31'], ['Jan 2', '2028-01-02'], ['21 Okt. 2027 um 8:05', '2027-10-21', '08:05'], ['tomorrow 12am', '2027-01-05', '00:00'], ['friday', '2027-01-08'], ['today at 12pm', '2027-01-04', '12:00']] as const) assert.deepEqual([todoistDate(s, now).date, todoistDate(s, now).time], [date, time], s);
  assert.deepEqual(todoistDate('every 2 weeks', now).rule, { every: [1], rep: { u: 'n', n: 2 } }); assert.deepEqual(todoistDate('jeden Tag', now).rule?.every?.length, 7); assert.deepEqual(todoistDate('every mon, thu', now).rule?.every, [1, 4]); assert.equal(todoistDate('every 15th', now).date, '2027-01-15'); assert.equal(todoistDate('Feb 31', now).date, undefined); assert.equal(todoistDate('kad stignem', now).lost, 'kad stignem');
});
test('TickTick: uvod pre zaglavlja, koraci, završeno, beleška i ceo dan', () => {
  const r = go('\uFEFF"Date: 2027-01-03+0000"\n"Version: 7.1"\n"Status: \n0 Normal\n1 Completed\n2 Archived"\n"Folder Name","List Name","Title","Kind","Tags","Content","Is Check list","Start Date","Due Date","Reminder","Repeat","Priority","Status","Is All Day","taskId","parentId"\n"","Inbox","Kupi karte","CHECKLIST","put, more","▪Cena▫Sedište","Y","","2027-01-06T12:00:00+0000","","","5","0","false","1",""\n"","Posao","Gotovo već","TEXT","","","N","","","","","0","2","","2",""\n"","Posao","Ideje","NOTE","","Prva\nDruga","N","","","","","0","0","","3",""\n"","Posao","Dete","TEXT","","","N","","","","","0","0","","4","1"\n"","Posao","Kasni","TEXT","","","N","","2027-01-01T12:00:00+0000","","RRULE:FREQ=MONTHLY;INTERVAL=1","0","0","true","5",""');
  const d = new Date(Date.UTC(2027, 0, 6, 12)); assert.equal(r.tasks[0].time, `${String(d.getHours()).padStart(2, '0')}:00`); assert.equal(r.tasks[0].title, 'Kupi karte #put #more'); assert.deepEqual(r.tasks[0].steps, [{ t: 'Cena', on: '2027-01-04' }, { t: 'Sedište' }, { t: 'Dete' }]);
  assert.deepEqual([r.tasks[1].title, r.tasks[1].time, r.tasks[1].rep, r.tasks[1].date], ['Kasni #posao', undefined, { u: 'm', n: 1 }, '2027-01-01']); assert.deepEqual(r.notes, ['Ideje\nPrva\nDruga']); assert.equal(r.late, 0);
});
test('Google Tasks, Trello i Keep', () => {
  const g = go(JSON.stringify({ kind: 'tasks#taskLists', items: [{ kind: 'tasks#tasks', title: 'My Tasks', items: [{ id: 'a', title: 'Zubar', due: '2027-01-09T00:00:00Z', status: 'needsAction' }, { id: 'b', parent: 'a', title: 'Knjižica', status: 'completed' }, { id: 'c', title: 'Staro', status: 'completed' }, { id: 'd', title: 'Kasni', due: '2026-12-01T00:00:00Z', status: 'needsAction' }, { id: 'e', parent: 'a', title: 'Zovi dan ranije', due: '2027-01-08T00:00:00Z', status: 'needsAction' }] }] }));
  assert.deepEqual(g.tasks.map(t => [t.title, t.date]), [['Zubar', '2027-01-09'], ['Kasni', '2027-01-04'], ['Zovi dan ranije (Zubar)', '2027-01-08']]); assert.equal(g.tasks[0].steps?.[0].on, '2027-01-04'); assert.equal(g.late, 1);
  const t = go(JSON.stringify({ name: 'Tabla', lists: [{ id: 'l', name: 'Za rad' }, { id: 'm', name: 'Done' }], cards: [{ id: 'c', idList: 'l', name: 'Ponuda', desc: '', due: null }, { id: 'd', idList: 'm', name: 'Ranije' }], checklists: [{ idCard: 'c', checkItems: [{ name: 'Cena', state: 'complete' }] }] }));
  assert.deepEqual([t.tasks.length, t.notes], [0, ['Za rad\n[ ] Ponuda\n[x] Cena']]);
  assert.deepEqual(go(JSON.stringify({ title: 'Put', listContent: [{ text: 'Pasoš', isChecked: true }, { text: 'Punjač', isChecked: false }] })).notes, ['Put\n[x] Pasoš\n[ ] Punjač']);
});
test('kalendar', () => {
  const ev = (...l: string[]) => ['BEGIN:VEVENT', ...l, 'END:VEVENT'].join('\r\n'), r = go(['BEGIN:VCALENDAR', ev('SUMMARY:Ručak\\, Ana', 'DTSTART;TZID="Europe/Belgrade:x":20270110T130000', 'BEGIN:VALARM', 'SUMMARY:x', 'END:VALARM'), ev('SUMMARY:Prošlo', 'DTSTART;VALUE=DATE:20250101'), ev('SUMMARY:Rođen', ' dan', 'DTSTART;VALUE=DATE:20200229', 'RRULE:FREQ=YEARLY'), ev('SUMMARY:Kurs', 'DTSTART:20270101T180000', 'RRULE:FREQ=WEEKLY;COUNT=3', 'EXDATE:20270108T180000'), ev('SUMMARY:Joga', 'DTSTART:20270105T180000', 'RRULE:FREQ=WEEKLY;BYDAY=TU,TH', 'EXDATE:20270112T180000'), ev('SUMMARY:Prvi ponedeljak', 'DTSTART:20270201T180000', 'RRULE:FREQ=MONTHLY;BYDAY=1MO'), 'BEGIN:VTODO\nSUMMARY:Porez\nDUE;VALUE=DATE:20270201\nEND:VTODO', 'END:VCALENDAR'].join('\r\n'));
  assert.deepEqual(r.tasks.map(t => [t.title, t.date, t.time]), [['Ručak, Ana', '2027-01-10', '13:00'], ['Rođendan', '2020-02-29', undefined], ['Kurs', '2027-01-01', '18:00'], ['Joga', '2027-01-05', '18:00'], ['Prvi ponedeljak', '2027-02-01', '18:00'], ['Porez', '2027-02-01', undefined]]);
  assert.deepEqual([r.past, r.lost], [1, 0]); const yoga = { ...r.tasks[3], id: 'j' }; assert.equal(occurs(yoga, '2027-01-07'), true); assert.equal(occurs(yoga, '2027-01-12'), false); assert.equal(occurs({ ...r.tasks[1], id: 'r' }, '2027-02-28'), true);
  assert.deepEqual(r.tasks[2].kraj, '2027-01-15'); assert.deepEqual(rrule('FREQ=MONTHLY;BYDAY=MO;BYSETPOS=1', '2027-01-04'), { rep: { u: 'm', n: 1, nth: 1 } }); assert.equal(rrule('FREQ=MONTHLY;BYDAY=MO,TU,WE,TH,FR;BYSETPOS=1', '2027-01-04'), null); assert.deepEqual(rrule('FREQ=MONTHLY;BYMONTHDAY=-1', '2027-01-31'), { rep: { u: 'm', n: 1, last: true } });
});
test('obična tabela, duplikati, nepoznat fajl i dugačke beleške', () => {
  const s = 'Naziv;Datum;Vreme;Lista\nPošta;15.1.2027;9:30;Kuća\nBanka;;;\nRođendan;1/2/2027;;', r = go(s, false); assert.deepEqual(r.tasks.map(t => [t.title, t.date, t.time]), [['Pošta', '2027-01-15', '09:30']]); assert.equal(r.lost, 1); // 1/2 može da bude i januar i februar
  const again = ready(read(s), [{ title: 'pošta', date: '2027-01-15' }], r.notes, now, false); assert.deepEqual([again.tasks.length, again.notes.length, again.twice], [0, 0, 2]);
  for (const bad of ['', 'zdravo', '{"a":1}', '[1,2]', '{loše', 'a,b\n1,2']) assert.equal(readMoved(bad, now), null, bad); assert.equal(readMoved('PK\u0003\u0004', now), 'zip');
  const big = go(`title\n${Array.from({ length: 300 }, (_, i) => `Obaveza broj ${i} sa dugim nazivom`).join('\n')}`); assert.ok(big.notes.length > 2); assert.ok(big.notes.every(n => n.length <= 4000)); assert.equal(big.notes.join('\n').match(/\[ \]/g)!.length, 300);
  const many = go(`title,due\n${Array.from({ length: 520 }, (_, i) => `t${i},2027-01-09`).join('\n')}`); assert.deepEqual([many.tasks.length, many.over], [500, 20]); assert.equal(slug('Kuća & Bašta! '), 'kuća-bašta');
});
test('uputstva za izvoz imaju prevod', () => { const s = readFileSync(new URL('./SelidbaSheet.tsx', import.meta.url), 'utf8'); for (const m of s.matchAll(/^ {2}\['([^']+)', '([^']+)'\],$/gm)) assert.ok(words().has(m[2]), m[2]); });
test('svaki oblik množine ima prevod', () => {
  const dir = new URL('./', import.meta.url), miss: string[] = [];
  for (const f of ['../App.tsx', ...readdirSync(dir).filter(q => /\.tsx?$/.test(q) && !/test|demo/.test(q)), 'screens/Agenda.tsx', 'screens/Brief.tsx', 'screens/Assistant.tsx']) for (const m of readFileSync(new URL(f, dir), 'utf8').matchAll(/plural\([^'`\n]*?, '([^']+)', '[^']+', '[^']+'\)/g)) if (!(m[1] in COUNTS)) miss.push(`${f}: ${m[1]}`);
  assert.deepEqual([...new Set(miss)], ['brief.ts: je', 'glas.ts: sat']); // glagol, i srpski glas koji čita sate
});
