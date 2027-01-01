// Podaci za widgete Kupovina i Do plate. Dani su celi brojevi, pa widget sam pređe na nov dan i kad je aplikacija zatvorena.
import { addDays, agenda, dayKey, type Task } from './brief.ts';
import { dayMonth } from './dates.ts';
import { tr } from './i18n.ts';
import type { WidgetLook } from './look.ts';
import { dayNumber } from './navike.ts';
import { left, type Pay, round } from './plata.ts';
import { byShelf } from './police.ts';
import { type Bill, money } from './racuni.ts';
import type { Buy } from './shop.ts';
import type { Spend } from './troskovi.ts';

export type ShopWidget = { list: string[]; /** Uz svaku stavku, da kvačica sa widgeta nađe svoju. */ ids: string[]; /** Koliko ih je ukupno. */ n: number; /** Šta je štiklirano na samom widgetu, i kad. Negativno je skinuta kvačica. */ done?: Record<string, number>; words: { title: string; empty: string }; look?: WidgetLook };
/** Istim redom kao u aplikaciji: po policama kad ih je pet i više. */
export function shopWidget(list: Buy[], flat: boolean, look?: WidgetLook): ShopWidget {
  const open = list.filter(b => !b.done), groups = byShelf(open), l = !flat && open.length >= 5 && groups.length > 1 ? groups.flatMap(g => g.items) : open;
  return { list: l.slice(0, 20).map(b => b.title.slice(0, 60)), ids: l.slice(0, 20).map(b => b.id), n: l.length, words: { title: tr('Kupovina'), empty: tr('Spisak je prazan.') }, look };
}
export type PayWidget = { /** Po danu: veliki broj, naslov iznad, red ispod i stanje. */ days: { d: number; n: string; top: string; sub: string; s: 'ok' | 'over' | 'bad' }[]; words: { title: string; empty: string }; look?: WidgetLook };
/** Unapred za deset dana, kao da se u međuvremenu ništa ne potroši. */
export function payWidget(p: Pay, spends: Spend[], bills: Bill[], now: Date, look?: WidgetLook): PayWidget {
  const days = Array.from({ length: 10 }, (_, i) => { const at = i ? new Date(addDays(now, i).setHours(9, 0, 0, 0)) : now, q = left(p, spends, bills, at); if (!q) return null; const s = q.left < 0 ? 'bad' as const : q.today < 0 ? 'over' as const : 'ok' as const;
    return { d: dayNumber(dayKey(at)), n: money(Math.abs(Math.trunc(round(s === 'bad' ? q.left : q.today, p.cur))), p.cur), top: s === 'bad' ? tr('Nedostaje') : s === 'over' ? tr('Previše danas') : tr('Danas još'), sub: tr`Plata: ${dayMonth(q.next)}`, s }; }).filter(q => q !== null);
  return { days, words: { title: tr('Do plate'), empty: tr('Dodirni i upiši platu.') }, look };
}
export type TodoWidget = { /** Unapred za tri dana, da se posle ponoći sam prebaci. `i` je obaveza i dan, `h` vreme. */ days: { d: number; l: { i: string; t: string; h?: string }[] }[]; /** Šta je štiklirano na samom widgetu, i kad. Negativno je skinuta kvačica. */ done?: Record<string, number>; words: { title: string; empty: string }; look?: WidgetLook };
/** Šta je ostalo za danas, zajedno sa onim od ranije, pa naredna dva dana. Obaveze su već raširene po danima. */
export function todoWidget(tasks: Task[], now: Date, look?: WidgetLook): TodoWidget {
  const days = Array.from({ length: 3 }, (_, i) => { const key = dayKey(addDays(now, i)); return { d: dayNumber(key), l: agenda([], tasks, key, true).filter(r => r.task && !r.task.done).slice(0, 14).map(r => ({ i: `${r.task!.id} ${r.task!.date}`, t: r.title.slice(0, 60), ...(r.time && { h: r.time }) })) }; });
  return { days, words: { title: tr('Danas'), empty: tr('Slobodan dan.') }, look };
}
