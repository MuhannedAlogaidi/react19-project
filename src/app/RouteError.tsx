import { Link, isRouteErrorResponse, useRouteError } from 'react-router';

export function RouteError() {
  const error = useRouteError();
  const title = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : 'Something went wrong';
  return (
    <section className="page" aria-labelledby="error-title">
      <h1 id="error-title">{title}</h1>
      <p>The page could not be shown. You can go back to the home page and try again.</p>
      <Link to="/" className="button">
        Go home
      </Link>
    </section>
  );
}
