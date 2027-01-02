// Widget „Rezime dana": prvo dan rečima, pa posle pet sekundi rezime i važna pošta uz sjaj. Crta ga Android kod u modules/telefon, a ovde se bira šta piše.
import { requireOptionalNativeModule } from 'expo';
import { getAccount } from './account';
import type { Weather } from './brief';
import { tr } from './i18n';
import { accentOf, widgetLook } from './look';
import { splitCommands } from './predlozi';
import { type Letter, mailPage, pages, summaryAsk, summaryEnd, summaryId, summaryRules } from './rezime';
import { change, loadStored, type Settings } from './store';
import type { WidgetEntry } from './widgetData';

const native = requireOptionalNativeModule<{ update(data: string): void; placed(): boolean }>('RezimeWidget');
const KEY = 'ai-rezime';
type Saved = { id: string; text: string } | null;
type Day = { s: Settings; w: Weather | null; entries: WidgetEntry[] };
let last: Day | null = null, /** null: pošta nije ni čitana, pa na widgetu ostaje ono što je bilo. */ mail: string | null = null;

export const dayWidgetPlaced = (): boolean => { try { return native?.placed() ?? false; } catch { return false; } };
/** Pošta ide na widget samo dok je sanduče povezano. Prazan spisak je sklanja. */
export function showMail(items: Letter[]): void { const v = mailPage(items); if (v !== mail) { mail = v; void redrawDayWidget(); } }
export const redrawDayWidget = async (): Promise<void> => { if (last) await updateDayWidget(last); };
export async function updateDayWidget(d: Day): Promise<void> {
  last = d;
  if (!native) return;
  try {
    const now = new Date(), l = widgetLook(d.s), saved = await loadStored<Saved>(KEY, null).catch(() => null);
    // Rezime važi samo za ovaj deo dana i za onoga ko je prijavljen.
    const mine = saved && [summaryId(now), summaryId(now, undefined, getAccount().uid)].includes(saved.id) ? pages(splitCommands(saved.text).say) : [];
    native.update(JSON.stringify({
      entries: d.entries.map(({ min, n, hello, date, sum, lead, t, w, rows, tip }) => ({ min, n, hello, date, sum, lead, t, w, rows, tip: pages(tip ?? '', 2) })),
      mode: l.m, back: parseInt(l.a, 16), round: l.r, acc: l.acc, accL: l.accL, glow: d.s.look.glow === 'naglasak' ? accentOf(d.s.look.accent).onDark : '',
      ...(mine.length ? { ai: { until: summaryEnd(now), pages: mine } } : {}), ...(mail !== null ? { mail } : {}), words: { sum: tr('Rezime dana'), mail: tr('Važna pošta') },
    }));
  } catch (e) { console.warn('Widget nije osvežen', e); }
}

/** Rezime za widget dok je aplikacija zatvorena: jednom po delu dana, samo uz plan, i samo ako je korisnik dozvolio da AI zna njegov dan. */
export async function makeSummary(s: Settings): Promise<void> {
  const now = new Date(), { uid, plan } = getAccount(), id = summaryId(now, undefined, uid);
  if (!uid || plan === 'free' || !s.aiAuto || !s.cards.ai || now.getHours() < 5 || !dayWidgetPlaced()) return;
  if ((await loadStored<Saved>(KEY, null).catch(() => null))?.id === id) return;
  const { askOnce, getState, load } = await import('./etcode/state/store'), { aboutUser, commandRule } = await import('./ai');
  await load(); const { settings } = getState();
  if (settings.provider !== 'pregled' || !settings.day) return;
  const text = await askOnce([`${summaryRules()} ${commandRule()}`, aboutUser(true)].filter(Boolean).join('\n\n'), summaryAsk(now.getHours() >= 17), [], true);
  await change<Saved>(KEY, null, () => ({ id, text }));
}
