import { installStorageShim } from './storageShim';

/**
 * Answers requests from the MSW handlers inside the page, with no service
 * worker. Used by the hosted preview, where a service worker cannot run.
 * MSW loads only after the storage stand-in is in place.
 */
export async function mockFetch(request: Request): Promise<Response> {
  installStorageShim();
  const [{ getResponse }, { handlers }] = await Promise.all([import('msw'), import('./handlers')]);
  const response = await getResponse(handlers, request);
  return response ?? Response.json({ message: 'Not found' }, { status: 404 });
}
