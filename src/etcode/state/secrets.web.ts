/** Browsers have no safe place for keys, so on the web they are forgotten when the page closes. */
const memory = new Map<string, string>();

export const secrets = {
  get: async (name: string): Promise<string | null> => memory.get(name) ?? null,
  set: async (name: string, value: string): Promise<void> => void memory.set(name, value),
  remove: async (name: string): Promise<void> => void memory.delete(name),
};
