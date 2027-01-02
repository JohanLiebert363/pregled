// Widgeti iz alata, iz onoga što je na telefonu. Zove ga i glavni ekran i osvežavanje u pozadini.
import type { Task } from "./brief";
import { credit } from "./dugmadStore";
import { expand } from "./repeat";
import type { Special } from "./dates";
import { NO_WATER, VODA, type Water } from "./voda";
import {
  datesWidget,
  payWidget,
  shopWidget,
  todoWidget,
  waterWidget,
} from "./alatiWidget";
import type { WidgetLook } from "./look";
import { NO_PAY, type Pay, PLATA } from "./plata";
import {
  fresh,
  habitTaps,
  shopTaps,
  tickHabits,
  tickShop,
  tickTasks,
  tickWater,
  waterTaps,
} from "./dodiri";
import { type Habit, habitsWidget } from "./navike";
import { bought, type Bought, KUPLJENO, NO_BOUGHT } from "./police";
import type { Bill } from "./racuni";
import type { Buy } from "./shop";
import { change, loadStored } from "./store";
import { type Spend, SPENDS } from "./troskovi";
import { updateToolWidgets, widgetState, widgetSupported } from "./widget";

const seen = new Set<string>();
/** Kvačice sa widgeta prelaze u spiskove. Vraća da li je bilo novih. */
export async function takeTaps(): Promise<boolean> {
  const buys = fresh(shopTaps(widgetState("KupovinaWidget")), seen, "k"),
    ticks = fresh(habitTaps(widgetState("NavikeWidget")), seen, "n"),
    todos = fresh(shopTaps(widgetState("ObavezeWidget")), seen, "o"),
    cups = fresh(waterTaps(widgetState("VodaWidget")), seen, "v"),
    now = new Date();
  if (Object.keys(buys).length) {
    let l: Buy[] = [];
    await change<Buy[]>("kupovina", [], (v) => {
      l = v.filter((b) => !b.done && buys[b.id] > 0);
      return tickShop(v, buys);
    });
    if (l.length)
      await change<Bought>(KUPLJENO, NO_BOUGHT, (v) =>
        l.reduce((a, b) => bought(a, b.title, now), v),
      );
  }
  if (Object.keys(ticks).length)
    await change<Habit[]>("navike", [], (v) => tickHabits(v, ticks));
  if (Object.keys(todos).length) {
    await change<Task[]>("tasks", [], (v) => tickTasks(v, todos, now));
    await credit(now);
  }
  if (Object.keys(cups).length)
    await change<Water>(VODA, NO_WATER, (v) => tickWater(v, cups));
  return (
    Object.keys(cups).length +
      Object.keys(buys).length +
      Object.keys(ticks).length +
      Object.keys(todos).length >
    0
  );
}
export async function refreshTools(look: WidgetLook): Promise<void> {
  if (!widgetSupported) return;
  // Crtanje briše dodire sa widgeta, pa se pre njega još jednom gleda da li je neki stigao u međuvremenu.
  for (let i = 0; i < 4; i++) {
    await takeTaps();
    const [shop, log, pay, spends, bills, habits, tasks, water, dates] =
      await Promise.all([
        loadStored<Buy[]>("kupovina", []),
        loadStored<Bought>(KUPLJENO, NO_BOUGHT),
        loadStored<Pay>(PLATA, NO_PAY),
        loadStored<Spend[]>(SPENDS, []),
        loadStored<Bill[]>("racuni", []),
        loadStored<Habit[]>("navike", []),
        loadStored<Task[]>("tasks", []),
        loadStored<Water>(VODA, NO_WATER),
        loadStored<Special[]>("datumi", []),
      ]);
    if ((await takeTaps()) && i < 3) continue;
    updateToolWidgets(
      shopWidget(shop, !!log.flat, look),
      payWidget(pay, spends, bills, new Date(), look),
      habitsWidget(habits, look),
      todoWidget(expand(tasks, new Date()), new Date(), look),
      waterWidget(water, new Date(), look),
      datesWidget(dates, new Date(), look),
    );
    return;
  }
}
