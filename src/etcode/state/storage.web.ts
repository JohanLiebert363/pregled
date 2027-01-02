/** Pregled has its own `settings` in the same browser storage, so the names start with `etcode.`. The web version is only for trying the app out during development. */
const get = (key: string): string | null => globalThis.localStorage?.getItem(`etcode.${key}`) ?? null;
const set = (key: string, value: string): void => globalThis.localStorage?.setItem(`etcode.${key}`, value);
const remove = (key: string): void => globalThis.localStorage?.removeItem(`etcode.${key}`);
export const storage = {
  get: async (key: string): Promise<string | null> => get(key),
  set: async (key: string, value: string): Promise<void> => set(key, value),
  remove: async (key: string): Promise<void> => remove(key),
  read: async (keys: string[]): Promise<(string | null)[]> => keys.map(get),
  write: async (rows: [string, string][]): Promise<void> => rows.forEach(([key, value]) => set(key, value)),
  clear: async (keys: string[]): Promise<void> => keys.forEach(remove),
};
