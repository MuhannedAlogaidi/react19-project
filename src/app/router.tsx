import { IS_PREVIEW } from '@/lib/config';
import { createBrowserRouter, createHashRouter } from 'react-router';
import { routes } from './routes';

// The hosted preview is a single static page, so it routes with the URL hash.
export const router = IS_PREVIEW ? createHashRouter(routes) : createBrowserRouter(routes);
