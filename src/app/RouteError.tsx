import { ApiError } from '@/lib/http';
import { useQueryErrorResetBoundary } from '@tanstack/react-query';
import { Link, isRouteErrorResponse, useRevalidator, useRouteError } from 'react-router';

/** A page's code chunk failed to load, most often because a new version was deployed. */
export function isChunkError(error: unknown) {
  return (
    error instanceof Error &&
    /dynamically imported module|Importing a module script failed|Failed to fetch module/i.test(
      error.message,
    )
  );
}

function describe(error: unknown) {
  if (isRouteErrorResponse(error)) {
    return {
      title: `${error.status} ${error.statusText}`,
      text: 'The page could not be shown. You can go back to the home page and try again.',
      retry: error.status >= 500,
    };
  }
  if (isChunkError(error)) {
    return {
      title: 'A new version is available',
      text: 'Part of the app could not load, most likely because it was updated. Reload the page to get the new version.',
      retry: false,
      reload: true,
    };
  }
  if (error instanceof ApiError && error.status === 0) {
    return { title: 'You seem to be offline', text: error.message, retry: true };
  }
  return {
    title: 'Something went wrong',
    text: 'The page could not be shown. You can try again, or go back to the home page.',
    retry: true,
  };
}

/**
 * Shown in place of a page that failed to load or render. Each route has
 * its own, so the header and the rest of the app keep working.
 */
export function RouteError() {
  const error = useRouteError();
  const revalidator = useRevalidator();
  const { reset } = useQueryErrorResetBoundary();
  const { title, text, retry, reload } = describe(error);

  function tryAgain() {
    // Let failed queries run again, then run the route's loaders again.
    reset();
    void revalidator.revalidate();
  }

  return (
    <section className="page" aria-labelledby="error-title">
      <h1 id="error-title">{title}</h1>
      <p>{text}</p>
      <div className="form__row">
        {retry ? (
          <button
            type="button"
            className="button button--primary"
            onClick={tryAgain}
            disabled={revalidator.state === 'loading'}
          >
            {revalidator.state === 'loading' ? 'Trying again…' : 'Try again'}
          </button>
        ) : null}
        {reload ? (
          <button
            type="button"
            className="button button--primary"
            onClick={() => window.location.reload()}
          >
            Reload
          </button>
        ) : null}
        <Link to="/" className="button">
          Go home
        </Link>
      </div>
    </section>
  );
}
