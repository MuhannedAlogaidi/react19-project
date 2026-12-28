import { Link } from 'react-router';

export function NotFoundPage() {
  return (
    <section className="page" aria-labelledby="not-found-title">
      <h1 id="not-found-title">Page not found</h1>
      <p>There is no page at this address.</p>
      <Link to="/" className="button">
        Go home
      </Link>
    </section>
  );
}
