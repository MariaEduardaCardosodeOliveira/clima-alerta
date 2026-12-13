import AsyncStorage from '@react-native-async-storage/async-storage';

export type Cached<T> = { data: T; savedAt: number };

export async function saveCache<T>(key: string, data: T) {
  await AsyncStorage.setItem(`cache:${key}`, JSON.stringify({ data, savedAt: Date.now() }));
}

export async function readCache<T>(key: string): Promise<Cached<T> | null> {
  const raw = await AsyncStorage.getItem(`cache:${key}`);
  return raw ? (JSON.parse(raw) as Cached<T>) : null;
}

// Busca na rede; se falhar, devolve o que estava guardado e marca offline.
export async function fetchWithCache<T>(key: string, fetcher: () => Promise<T>): Promise<{ data: T | null; savedAt: number | null; offline: boolean }> {
  try {
    const data = await fetcher();
    await saveCache(key, data);
    return { data, savedAt: Date.now(), offline: false };
  } catch {
    const c = await readCache<T>(key);
    return { data: c?.data ?? null, savedAt: c?.savedAt ?? null, offline: true };
  }
}
