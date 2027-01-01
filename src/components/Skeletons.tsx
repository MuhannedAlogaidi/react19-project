/** Grey placeholder shapes shown while a page's data loads. */
function Block({ className }: { className: string }) {
  return <span className={`skeleton ${className}`} aria-hidden="true" />;
}

export function CardGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: fixed placeholder list
        <div key={i} className="card">
          <Block className="skeleton--art" />
          <Block className="skeleton--line" />
          <Block className="skeleton--short" />
        </div>
      ))}
    </div>
  );
}

export function ListSkeleton({ count = 3 }: { count?: number }) {
  return (
    <ul className="lines" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: fixed placeholder list
        <li key={i} className="line">
          <Block className="skeleton--line" />
          <Block className="skeleton--short" />
        </li>
      ))}
    </ul>
  );
}

/** A whole page while it loads, with a label for screen readers. */
export function PageSkeleton({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="page" aria-busy="true">
      <output className="sr-only">{label}</output>
      {children}
    </div>
  );
}

/** Shown on the very first load, before the app's data is ready. */
export function AppSkeleton() {
  return (
    <div className="app">
      <div className="app__header">
        <span className="app__brand">React 19 App</span>
      </div>
      <div className="app__main">
        <PageSkeleton label="Loading…">
          <Block className="skeleton--title" />
          <CardGridSkeleton count={4} />
        </PageSkeleton>
      </div>
    </div>
  );
}
