// Widgeti Kupovina i Do plate, iz onoga što je na telefonu. Zove ga i glavni ekran i osvežavanje u pozadini.
import { payWidget, shopWidget } from './alatiWidget';
import type { WidgetLook } from './look';
import { NO_PAY, type Pay, PLATA } from './plata';
import { type Bought, KUPLJENO, NO_BOUGHT } from './police';
import type { Bill } from './racuni';
import type { Buy } from './shop';
import { loadStored } from './store';
import { type Spend, SPENDS } from './troskovi';
import { updateToolWidgets, widgetSupported } from './widget';

export async function refreshTools(look: WidgetLook): Promise<void> {
  if (!widgetSupported) return; const [shop, log, pay, spends, bills] = await Promise.all([loadStored<Buy[]>('kupovina', []), loadStored<Bought>(KUPLJENO, NO_BOUGHT), loadStored<Pay>(PLATA, NO_PAY), loadStored<Spend[]>(SPENDS, []), loadStored<Bill[]>('racuni', [])]);
  updateToolWidgets(shopWidget(shop, !!log.flat, look), payWidget(pay, spends, bills, new Date(), look));
}
