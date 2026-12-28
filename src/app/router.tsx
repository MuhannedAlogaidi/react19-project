import { IS_PREVIEW } from '@/lib/config';
import { createBrowserRouter, createMemoryRouter } from 'react-router';
import { routes } from './routes';

// The hosted preview runs in a sandboxed frame that does not own its URL,
// so it keeps the current page in memory instead of the address bar.
export const router = IS_PREVIEW ? createMemoryRouter(routes) : createBrowserRouter(routes);
