import { TOAST_MS, toast, useToastStore } from './toastStore';

describe('toast store', () => {
  it('shows a message once, keeps at most three, and hides them after a while', () => {
    vi.useFakeTimers();
    const first = toast('One');
    expect(toast('One')).toBe(first);
    toast('Two', 'ok');
    toast('Three', 'error');
    toast('Four');
    expect(useToastStore.getState().toasts.map((t) => t.message)).toEqual(['Two', 'Three', 'Four']);
    vi.advanceTimersByTime(TOAST_MS);
    expect(useToastStore.getState().toasts).toEqual([]);
    vi.useRealTimers();
  });
});
