import { installStorageShim } from './storageShim';

describe('installStorageShim', () => {
  const original = Object.getOwnPropertyDescriptor(window, 'localStorage');
  afterEach(() => {
    if (original) Object.defineProperty(window, 'localStorage', original);
    else Reflect.deleteProperty(window, 'localStorage');
  });

  it('leaves working storage alone', () => {
    const before = window.localStorage;
    installStorageShim();
    expect(window.localStorage).toBe(before);
  });

  it('installs an in-memory storage when reading localStorage throws', () => {
    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      get() {
        throw new DOMException('sandboxed', 'SecurityError');
      },
    });
    installStorageShim();
    const store = window.localStorage;
    store.setItem('a', '1');
    expect(store.getItem('a')).toBe('1');
    expect(store.length).toBe(1);
    expect(store.key(0)).toBe('a');
    store.removeItem('a');
    expect(store.getItem('a')).toBeNull();
    store.setItem('b', '2');
    store.clear();
    expect(store.length).toBe(0);
  });
});
