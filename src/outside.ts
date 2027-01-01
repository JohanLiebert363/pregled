// Sve što se vidi van aplikacije: widgeti, traka na zaključanom ekranu i zakazana obaveštenja.
import { updateAssistantWidget } from './asistentWidget';
import { barEntries } from './bar';
import type { CalEvent, Task, Weather } from './brief';
import type { Special } from './dates';
import { accentOf, widgetLook } from './look';
import { plan, reschedule } from './notify';
import { type Habit, habitsWidget } from './navike';
import { refreshTools } from './alatiWidgetStore';
import { updateDayWidget } from './rezimeWidget';
import type { Bill } from './racuni';
import { award, EMPTY, POENI, type Score, streakNow } from './poeni';
import { loadStored, type Settings } from './store';
import { updateBar } from './telefon';
import { updateWidgets } from './widget';
import { loadDues } from './rokoviStore';
import { widgetEntries } from './widgetData';
import { weatherWidget } from './widgetWeather';

/** Niz sa telefona, i sa kvačicama koje glavni ekran još nije upisao. */
export const streakFor = (tasks: Task[], now: Date) => loadStored<Score>(POENI, EMPTY).then(v => streakNow(award(v, tasks, {}, now), now)).catch(() => undefined);
/** Da li je glavni ekran napravljen. Ako jeste, on osvežava sve ovo, a prozor sa widgeta mu to prepusti. */
export const home = { on: false };
export function refreshOutside(s: Settings, w: Weather | null, events: CalEvent[], tasks: Task[], dates: Special[], bills: Bill[], habits: Habit[]) {
  const now = new Date(), entries = widgetEntries(s, w, events, tasks, now), look = widgetLook(s);
  updateBar(s.bar && s.started ? barEntries(entries, accentOf(s.look.accent).fill) : null);
  updateAssistantWidget(s, w); void updateDayWidget({ s, w, entries });
  updateWidgets({ entries, look }, weatherWidget(w, s.place.name, now, look), habitsWidget(habits, look)); void refreshTools(look).catch(() => {});
  void Promise.all([streakFor(tasks, now), loadDues().catch(() => undefined)]).then(([n, dues]) => reschedule(s.notify ? plan(s, w, events, tasks, now, dates, bills, n, dues) : []));
}
