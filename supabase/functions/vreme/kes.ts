/** Mala memorija za odgovore koji su isti za sve. Nikad za lične podatke. Kad više njih istovremeno traži isto, posao se radi jednom.
 * `make` kaže koliko milisekundi odgovor važi, a 0 znači da se ne pamti. Ni greška se ne pamti. Pamti se najviše `max`, a izbacuje ono što najduže nije traženo. */
export function cache<T>(max: number, clock: () => number = Date.now) {
  const kept = new Map<string, { value: T; until: number }>(), going = new Map<string, Promise<T>>();
  return (key: string, make: () => Promise<{ value: T; ms: number }>): Promise<T> => {
    const hit = kept.get(key);
    kept.delete(key);
    if (hit && hit.until > clock()) { kept.set(key, hit); return Promise.resolve(hit.value); }
    const same = going.get(key);
    if (same) return same;
    const job = make().then(({ value, ms }) => {
      if (ms > 0) { kept.set(key, { value, until: clock() + ms }); if (kept.size > max) kept.delete(kept.keys().next().value!); }
      return value;
    }).finally(() => { going.delete(key); });
    going.set(key, job);
    return job;
  };
}
