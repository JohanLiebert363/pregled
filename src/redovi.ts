// Spajanje starih i novih redova, da obrisan red ostane na svom mestu dok se ne skupi. Bez React-a, da može da se proveri.
export type Red<T> = { key: string; el: T; /** Nema ga više, samo se skuplja. */ gone: boolean; /** Dodat posle prvog crtanja, pa se otvori. */ fresh: boolean };

export function merge<T>(was: Red<T>[] | null, now: { key: string; el: T }[]): Red<T>[] {
  const old = new Map(was?.map(r => [r.key, r])), here = new Set(now.map(n => n.key));
  const out = now.map(({ key, el }) => ({ key, el, gone: false, fresh: old.get(key)?.fresh ?? !!was }));
  was?.forEach((r, i) => {
    if (here.has(r.key)) return;
    const at = i ? out.findIndex(o => o.key === was[i - 1].key) + 1 : 0; // iza istog suseda kao pre
    out.splice(at, 0, { ...r, gone: true });
  });
  return out;
}
