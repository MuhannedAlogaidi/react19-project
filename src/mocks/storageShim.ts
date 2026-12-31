/**
 * In a sandboxed frame (like the hosted preview) reading `window.localStorage`
 * throws. MSW touches it when it loads, so give the page an in-memory
 * stand-in first. Real storage is left alone wherever it works.
 */
export function installStorageShim() {
  try {
    void window.localStorage;
    return;
  } catch {
    // fall through and install the stand-in
  }
  const data = new Map<string, string>();
  const memoryStorage: Storage = {
    get length() {
      return data.size;
    },
    clear: () => data.clear(),
    getItem: (key) => data.get(key) ?? null,
    key: (index) => [...data.keys()][index] ?? null,
    removeItem: (key) => void data.delete(key),
    setItem: (key, value) => void data.set(key, String(value)),
  };
  Object.defineProperty(window, 'localStorage', { value: memoryStorage, configurable: true });
}
