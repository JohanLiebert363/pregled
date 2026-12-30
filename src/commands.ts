// Šta asistent ume da uradi. Isto važi u aplikaciji i u prozoru koji otvara widget.
import { Linking } from 'react-native';
import { aboutUser, commandRule, knowsHealth, mayShareDay } from './ai';
import { type Action, clock, understand } from './assistant';
import { addDays, agenda, agendaLine, type CalEvent, dayKey, dayName, type Task, type Weather, weatherLine } from './brief';
import { dayMonth, inDays, type Special, upcoming } from './dates';
import { MAX_MEMORY, toRemember } from './etcode/core/personal';
import type { Message } from './etcode/core/types';
import { askOnce, describe, getState, load as loadAI, updateSettings } from './etcode/state/store';
import { inLanguage, low, tr } from './i18n';
import { alarmSupported, askModel, openCalculator } from './phone';
import { repeating, repeatLabel } from './repeat';
import type { Line } from './screens/Assistant';
import { addItems, type Buy } from './shop';
import { change, loadStored, type Settings } from './store';
import { addSpend, parseSpend, type Spend, spendAnswer, SPENDS } from './troskovi';
import { money } from './racuni';
import { type Health, healthAnswer } from './zdravlje';

type Deps = {
  settings: Settings; lines: Line[]; weather: Weather | null; allEvents: CalEvent[]; tasks: Task[]; shop: Buy[]; dates: Special[]; health: Health | null; /** Poslednji odgovor sadrži podatke o zdravlju. */ own: { current: boolean };
  push: (t: Omit<Task, 'id'>) => void; addDate: (d: Omit<Special, 'id'>) => void; setShop: (f: (l: Buy[]) => Buy[]) => void; ring: (at: number) => Promise<string>; /** Rečeno je „alarm" bez vremena. */ pickAlarm: () => string; news: () => void;
};

export function commands(d: Deps) {
  const act = async (a: Action): Promise<string> => {
    const n = new Date(), target = 'tomorrow' in a && a.tomorrow ? addDays(n, 1) : n, k = dayKey(target), here = k === dayKey(n);
    switch (a.id) {
      case 'alarm':
        if (!alarmSupported) return tr('iPhone ne dozvoljava aplikacijama da naviju alarm. Navij ga u aplikaciji Sat.');
        if (a.late) return tr('Alarm mogu da navijem samo za narednih 24 sata.');
        if (a.at === null) return d.pickAlarm();
        return d.ring(a.at);
      case 'zapisi': {
        if (!a.task) return tr('Reci i šta da zapišem, na primer: dodaj sutra u 18h trening.');
        d.push(a.task); const on = a.task.date;
        if (repeating(a.task)) return tr`Zapisano: ${a.task.title}, ${low(repeatLabel(a.task))}${a.task.time ? tr` u ${a.task.time}` : ''}.`;
        return tr`Zapisano: ${a.task.title}, ${on === dayKey(n) ? tr('danas') : on === dayKey(addDays(n, 1)) ? tr('sutra') : on === dayKey(addDays(n, 2)) ? tr('prekosutra') : on > dayKey(addDays(n, 7)) ? dayMonth(on) : low(dayName(on))}${a.task.time ? tr` u ${a.task.time}` : ''}.`;
      }
      case 'kupi':
        if (!a.items.length) return tr('Reci šta da dodam, na primer: dodaj mleko i hleb na spisak.');
        d.setShop(l => addItems(l, a.items, Date.now())); return tr`Na spisku je: ${a.items.join(', ')}.`;
      case 'spisak': { const left = d.shop.filter(b => !b.done); return left.length ? tr`Treba da kupiš: ${left.map(b => b.title).join(', ')}.` : tr('Spisak za kupovinu je prazan.'); }
      case 'datum': {
        if (!a.date) return tr('Reci i datum, na primer: dodaj rođendan Ane 12. marta.');
        d.addDate(a.date); const [next] = upcoming([{ ...a.date, id: '' }], n); return next ? tr`Zapisano: ${a.date.title}, ${dayMonth(next.key)}, ${inDays(next.days)}.` : tr('Taj datum je prošao.');
      }
      case 'datumi': { const next = upcoming(d.dates, n).slice(0, 3); return next.length ? `${next.map(q => `${q.s.title} ${inDays(q.days)}`).join(', ')}.` : tr('Još nema upisanih datuma.'); }
      case 'sat': return tr`Sada je ${clock(n.getTime())}.`;
      case 'vreme': { const day = d.weather?.days.find(x => x.key === k); return day ? weatherLine(day, here ? n.getTime() : 0, !here) : tr('Prognoza još nije učitana.'); }
      case 'obaveze': {
        const open = agenda(d.allEvents, d.tasks, k, here).filter(r => !r.task?.done && (!r.time || !here || r.at > n.getTime()));
        return open.length ? `${here ? tr('Danas') : tr('Sutra')}: ${open.slice(0, 5).map(r => (r.time ? tr`${r.title} u ${r.time}` : r.title)).join(', ')}.` : agendaLine([], here ? 'dan' : 'vece', n.getTime());
      }
      // Troškovi ne idu AI-ju: `own` izostavlja ovaj odgovor iz razgovora koji on dobija.
      case 'trosak': {
        d.own.current = true; let s: Omit<Spend, 'id'> | null = null;
        await change<Spend[]>(SPENDS, [], l => { s = parseSpend(a.text, n, l.at(-1)?.cur); return s ? addSpend(l, { ...s, id: `${Date.now()}` }) : l; });
        const got = s as Omit<Spend, 'id'> | null; return got ? tr`Upisan trošak: ${got.title}, ${money(got.amount, got.cur)}.` : tr('Reci šta i koliko, na primer: potrošio sam 500 dinara na gorivo.');
      }
      case 'troskovi': d.own.current = true; return spendAnswer(await loadStored<Spend[]>(SPENDS, []), d.settings.limit, n, a.today ? 'danas' : 'mesec');
      case 'zdravlje': d.own.current = true; return healthAnswer(d.health, d.settings.steps, a.what);
      case 'vesti': d.news(); return tr('Otvaram vesti.');
      case 'kalkulator': if (!alarmSupported) return tr('iPhone ne dozvoljava aplikacijama da otvore kalkulator.'); await openCalculator(); return tr('Otvaram kalkulator.');
      case 'otvori': await Linking.openURL(a.url); return tr`Otvaram ${a.name}.`;
    }
  };
  const command = async (text: string, onText?: (piece: string) => void, stop?: AbortSignal): Promise<string> => {
    d.own.current = false;
    const a = understand(text, new Date(), dayKey(new Date()));
    if (a) return act(a);
    await loadAI();
    const keep = toRemember(text);
    if (keep) { const m = getState().settings.memory; updateSettings({ memory: [...m.filter(x => x !== keep), keep].slice(-MAX_MEMORY) }); return tr`Zapamtio sam: ${keep}`; }
    const ai = getState();
    if (ai.keys[ai.settings.provider]) { // O danu zna samo ako je to dozvoljeno.
      d.own.current = knowsHealth(); // Odgovori sa podacima o zdravlju, i pitanja ispred njih, ne idu AI-ju na internetu.
      const open = d.own.current ? d.lines : d.lines.filter((l, i) => !l.own && !d.lines[i + 1]?.own);
      const before = open.slice(-8).map((l): Message => (l.me ? { role: 'user', text: l.text, display: l.text } : { role: 'assistant', text: l.text, toolCalls: [], provider: ai.settings.provider, model: '' }));
      while (before.length && before[0].role !== 'user') before.shift();
      try { return await askOnce([`Ti si lični asistent u aplikaciji Pregled. Odgovori kratko, najviše četiri rečenice, ${inLanguage()}, bez oblikovanja teksta. Prilagodi odgovor onome što znaš o korisniku.`, commandRule(), aboutUser(mayShareDay())].filter(Boolean).join('\n\n'), text, before, false, onText, stop); }
      catch (e) { if (stop?.aborted) return ''; if (!d.settings.ollama.trim()) return tr`AI nije odgovorio. ${describe(e)}`; }
    }
    if (!d.settings.ollama.trim()) return tr('Tu komandu ne znam. Mogu alarm, vreme, obaveze, spisak za kupovinu, datume, vesti, kalkulator, YouTube, Gmail, GitHub i berzu. Za ostala pitanja uključi lični AI.');
    try { const m = await askModel(d.settings.ollama, text); return m.action ? await act(m.action) : m.answer || tr('Tu komandu ne znam.'); }
    catch (e) { if (e instanceof Error && e.message === 'adresa') return tr('Adresa računara u podešavanjima nije ispravna. Treba adresa iz tvoje mreže, na primer 192.168.1.5.'); return tr('Model na računaru se ne javlja. Proveri da li je Ollama uključena i da li ste na istoj mreži.'); }
  };
  /** Radnja koju je AI predložio, tek kad je korisnik potvrdi dugmetom. */
  const doIt = async (text: string) => { const a = understand(text, new Date(), dayKey(new Date())); try { return a ? await act(a) : tr('Tu komandu ne znam.'); } catch { return tr('Nije uspelo. Pokušaj ponovo.'); } };
  return { command, doIt };
}
