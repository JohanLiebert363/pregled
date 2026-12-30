// Sve što se vidi van aplikacije: widgeti, traka na zaključanom ekranu i zakazana obaveštenja.
import { updateAssistantWidget } from './asistentWidget';
import { barEntries } from './bar';
import type { CalEvent, Task, Weather } from './brief';
import type { Special } from './dates';
import { accentOf, widgetLook } from './look';
import { plan, reschedule } from './notify';
import { type Habit, habitsWidget } from './navike';
import { updateDayWidget } from './rezimeWidget';
import type { Bill } from './racuni';
import type { Settings } from './store';
import { updateBar } from './telefon';
import { updateWidgets } from './widget';
import { widgetEntries } from './widgetData';
import { weatherWidget } from './widgetWeather';

/** Da li je glavni ekran napravljen. Ako jeste, on osvežava sve ovo, a prozor sa widgeta mu to prepusti. */
export const home = { on: false };
export function refreshOutside(s: Settings, w: Weather | null, events: CalEvent[], tasks: Task[], dates: Special[], bills: Bill[], habits: Habit[]) {
  const now = new Date(), entries = widgetEntries(s, w, events, tasks, now), look = widgetLook(s);
  updateBar(s.bar && s.started ? barEntries(entries, accentOf(s.look.accent).fill) : null);
  updateAssistantWidget(s, w); void updateDayWidget({ s, w, entries });
  updateWidgets({ entries, look }, weatherWidget(w, s.place.name, now, look), habitsWidget(habits, look));
  void reschedule(s.notify ? plan(s, w, events, tasks, now, dates, bills) : []);
}
