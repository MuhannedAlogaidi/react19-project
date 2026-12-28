import { SESSION_KEY, sessionStore } from './session';

const session = { token: 't-1', user: { id: 'u1', email: 'a@b.co', name: 'A' } };

describe('sessionStore', () => {
  it('saves and restores token and user together', () => {
    sessionStore.write(session);
    expect(sessionStore.read()).toEqual(session);
  });

  it('treats a token without a user as no session and clears it', () => {
    localStorage.setItem(SESSION_KEY, JSON.stringify({ token: 't-1' }));
    expect(sessionStore.read()).toBeNull();
    expect(localStorage.getItem(SESSION_KEY)).toBeNull();
  });

  it('clears unreadable data', () => {
    localStorage.setItem(SESSION_KEY, '{not json');
    expect(sessionStore.read()).toBeNull();
    expect(localStorage.getItem(SESSION_KEY)).toBeNull();
  });

  it('tells subscribers about changes until they unsubscribe', () => {
    const listener = vi.fn();
    const unsubscribe = sessionStore.subscribe(listener);
    sessionStore.write(session);
    sessionStore.clear();
    unsubscribe();
    sessionStore.write(session);
    expect(listener.mock.calls).toEqual([[session], [null]]);
  });
});

describe('sessionStore without localStorage', () => {
  it('keeps the session in memory when storage throws', () => {
    const fail = () => {
      throw new DOMException('blocked', 'SecurityError');
    };
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(fail);
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(fail);
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(fail);
    sessionStore.write(session);
    expect(sessionStore.read()).toEqual(session);
    sessionStore.clear();
    expect(sessionStore.read()).toBeNull();
  });
});
