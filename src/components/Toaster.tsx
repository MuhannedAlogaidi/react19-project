import { useToastStore } from '@/features/ui/toastStore';

/** The place toasts appear. Screen readers hear them as they arrive. */
export function Toaster() {
  const toasts = useToastStore((s) => s.toasts);
  const dismiss = useToastStore((s) => s.dismiss);
  return (
    <section className="toasts" aria-label="Notifications" aria-live="polite">
      {toasts.map((t) => (
        <output key={t.id} className={`toast toast--${t.tone}`}>
          <span>{t.message}</span>
          <button
            type="button"
            className="toast__close"
            onClick={() => dismiss(t.id)}
            aria-label="Dismiss"
          >
            ×
          </button>
        </output>
      ))}
    </section>
  );
}
