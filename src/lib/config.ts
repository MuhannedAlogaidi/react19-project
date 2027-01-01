/** True for the self-contained hosted preview build (`vite build --mode preview`). */
export const IS_PREVIEW = import.meta.env.MODE === 'preview';

/** True for the end-to-end test build (`vite build --mode e2e`). */
export const IS_E2E = import.meta.env.MODE === 'e2e';

/** The preview and E2E builds answer API calls from the in-page mock API. */
export const USE_PAGE_MOCKS = IS_PREVIEW || IS_E2E;

/** Origin of the API. Empty means "same origin as the app". */
export const API_ORIGIN = import.meta.env.VITE_API_URL?.trim() ?? '';

/** Origin the in-page mock API answers on in the preview and E2E builds. */
export const MOCK_ORIGIN = 'https://mock.api';
