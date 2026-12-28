/** Pregled has its own `settings` in the same browser storage, so the names start with `etcode.`. The web version is only for trying the app out during development. */
export const storage = {
  get: async (key: string): Promise<string | null> => globalThis.localStorage?.getItem(`etcode.${key}`) ?? null,
  set: async (key: string, value: string): Promise<void> => globalThis.localStorage?.setItem(`etcode.${key}`, value),
  remove: async (key: string): Promise<void> => globalThis.localStorage?.removeItem(`etcode.${key}`),
};
