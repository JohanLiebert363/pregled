// Šta piše na dnu zaključanog ekrana. Iste stavke kao na widgetu, samo kraće.
import { tr } from './i18n.ts';
import type { WidgetEntry } from './widgetData';

/** `chip` stoji pored sata na vrhu ekrana, `more` se vidi kad se obaveštenje raširi. Prazan `title` sklanja traku. */
export type BarEntry = { at: number; slot: string; title: string; text: string; more: string; chip: string; photo: string; /** Sličica vremena pored sata. */ icon: string; color: string; /** Natpisi koje Android kod sam ne zna. */ tasks?: string; ask?: string; channel?: string };

export function barEntries(entries: WidgetEntry[], color = '#E4F91C'): BarEntry[] {
  return entries.map((e, i) => {
    const at = e.min * 60e3, r = e.rows[0], evening = e.slot === 'vece' && new Date(at).getHours() >= 4;
    if (i === entries.length - 1) return { at, slot: e.slot, title: '', text: '', more: '', chip: '', photo: '', icon: '', color }; // kraj podataka
    const next = r && [evening ? tr('Sutra') : '', r.time, r.title].filter(Boolean).join(' ');
    return {
      at, slot: e.slot, title: e.t === undefined ? e.hello : `${e.t}° ${e.w}`, text: next || e.lead,
      more: [e.lead, ...e.rows.slice(0, 3).map(x => [x.time, x.title].filter(Boolean).join(' '))].join('\n'),
      chip: e.t === undefined ? '' : `${e.t}°`, photo: e.p ?? '', icon: e.i ?? '', color, tasks: tr('Obaveze'), ask: tr('Pitaj AI'), channel: tr('Traka na zaključanom ekranu'),
    };
  });
}
