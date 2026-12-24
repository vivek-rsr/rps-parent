// utils/storage.ts
// One thin wrapper over AsyncStorage. Every key lives in STORAGE_KEYS so
// there are no typos and we can see everything the app persists.

import AsyncStorage from "@react-native-async-storage/async-storage";

export const STORAGE_KEYS = {
  accessToken: "accessToken",
  refreshToken: "refreshToken",
  user: "user",
  selectedStudentId: "selectedStudentId",
  mcqDrafts: "mcqDrafts",
  welcomeSeen: "welcomeSeen",
} as const;

export type StorageKey = (typeof STORAGE_KEYS)[keyof typeof STORAGE_KEYS];

export const storage = {
  // Reads never throw: a failed read is treated as "nothing stored".
  async get(key: StorageKey): Promise<string | null> {
    try {
      return await AsyncStorage.getItem(key);
    } catch {
      return null;
    }
  },

  async set(key: StorageKey, value: string): Promise<void> {
    await AsyncStorage.setItem(key, value);
  },

  async remove(key: StorageKey): Promise<void> {
    await AsyncStorage.removeItem(key);
  },

  async getJSON<T>(key: StorageKey): Promise<T | null> {
    const raw = await this.get(key);
    if (raw == null) return null;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  },

  async setJSON(key: StorageKey, value: unknown): Promise<void> {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  },

  async setMany(entries: [StorageKey, string][]): Promise<void> {
    await AsyncStorage.multiSet(entries);
  },

  async removeMany(keys: StorageKey[]): Promise<void> {
    await AsyncStorage.multiRemove(keys);
  },
};