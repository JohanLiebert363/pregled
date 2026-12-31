import Storage from 'expo-sqlite/kv-store';

export const storage = {
  get: (key: string): Promise<string | null> => Storage.getItem(key),
  set: (key: string, value: string): Promise<void> => Storage.setItem(key, value),
  remove: (key: string): Promise<void> => Storage.removeItem(key),
  read: async (keys: string[]): Promise<(string | null)[]> => (await Storage.multiGet(keys)).map(([, value]) => value),
  /** All of them in one transaction, or none. */
  write: (rows: [string, string][]): Promise<void> => Storage.multiSet(rows),
  clear: (keys: string[]): Promise<void> => Storage.multiRemove(keys),
};
