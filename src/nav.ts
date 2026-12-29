export const NAV = { side: 12, pad: 6, gap: 2, border: 1 };
/** Širine dugmadi u donjoj traci, da uvek stane na ekran. Uz Business ih je šest, pa se na užim telefonima skupe. `on` je najveća širina izabranog, koje pored ikone ima i ime. */
export function navSizes(width: number, n: number) {
  const room = width - 2 * (NAV.side + NAV.pad + NAV.border) - NAV.gap * (n - 1), want = 134;
  const cell = Math.floor(Math.max(Math.min(50, (room - want) / (n - 1)), Math.min(40, room / n))), on = Math.min(150, room - cell * (n - 1));
  return { cell, on, label: on >= 106, pad: on >= 134 ? 15 : 9 };
}
/** Približna širina imena kartice, slova od 15 tačaka. Traka se po njoj crta odmah, bez čekanja na merenje. */
export const labelWidth = (s: string) => [...s].reduce((w, c) => w + (/[iljI]/.test(c) ? 4.2 : /[tfr]/.test(c) ? 6 : /[mwMWжшщюф]/.test(c) ? 12.6 : /[A-ZČĆŽŠĐА-Я]/.test(c) ? 10 : 8.7), 0);
