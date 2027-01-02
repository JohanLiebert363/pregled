import * as SecureStore from 'expo-secure-store';

/** Never moved to another phone by a backup. */
const options: SecureStore.SecureStoreOptions = { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY };

export const secrets = {
  get: (name: string): Promise<string | null> => SecureStore.getItemAsync(`etcode.${name}`, options),
  set: (name: string, value: string): Promise<void> => SecureStore.setItemAsync(`etcode.${name}`, value, options),
  remove: (name: string): Promise<void> => SecureStore.deleteItemAsync(`etcode.${name}`, options),
};
