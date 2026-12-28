import { getResponse } from 'msw';
import { handlers } from './handlers';

/**
 * Answers requests from the MSW handlers inside the page, with no service
 * worker. Used by the hosted preview, where a service worker cannot run.
 */
export async function mockFetch(request: Request): Promise<Response> {
  const response = await getResponse(handlers, request);
  return response ?? Response.json({ message: 'Not found' }, { status: 404 });
}
