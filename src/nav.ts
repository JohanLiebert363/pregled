export const NAV = { side: 12, pad: 6, gap: 2, border: 1 };
/** Širine dugmadi u donjoj traci, da uvek stane na ekran. Uz Business ih je šest, pa se na užim telefonima skupe. `on` je najveća širina izabranog, koje pored ikone ima i ime. */
export function navSizes(width: number, n: number) {
  const room = width - 2 * (NAV.side + NAV.pad + NAV.border) - NAV.gap * (n - 1), want = 134;
  const cell = Math.floor(Math.max(Math.min(50, (room - want) / (n - 1)), Math.min(40, room / n))), on = Math.min(150, room - cell * (n - 1));
  return { cell, on, label: on >= 106, pad: on >= 134 ? 15 : 9 };
}
/** Mesto istaknutog polja (0 je prva kartica, 1.5 je između druge i treće) za prst na `x`. Broji se po ikonama kako su stajale kad je prst spušten, sa izabranom karticom `i`: polje stiže na onu na koju prst pokaže. Traka je na sredini ekrana. */
export function pillAt(x: number, width: number, n: number, cell: number, on: number, i: number) {
  const step = cell + NAV.gap, left = (width - (cell * (n - 1) + on + NAV.gap * (n - 1))) / 2, mid = (j: number) => left + j * step + (j < i ? cell / 2 : j === i ? on / 2 : on - cell / 2);
  if (x <= mid(0)) return 0;
  for (let j = 1; j < n; j++) if (x <= mid(j)) return j - 1 + (x - mid(j - 1)) / (mid(j) - mid(j - 1));
  return n - 1;
}
/** Kartica na kojoj polje staje kad se prst digne. Brz potez ga odnese do sledeće. */
export const landAt = (at: number, speed: number, n: number) => Math.min(n - 1, Math.max(0, Math.round(at + Math.max(-0.6, Math.min(0.6, speed * 0.5)))));
/** Približna širina imena kartice, slova od 15 tačaka. Traka se po njoj crta odmah, bez čekanja na merenje. */
export const labelWidth = (s: string) => [...s].reduce((w, c) => w + (/[iljI]/.test(c) ? 4.2 : /[tfr]/.test(c) ? 6 : /[mwMWжшщюф]/.test(c) ? 12.6 : /[A-ZČĆŽŠĐА-Я]/.test(c) ? 10 : 8.7), 0);
