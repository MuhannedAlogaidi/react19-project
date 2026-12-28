/** True for the self-contained hosted preview build (`vite build --mode preview`). */
export const IS_PREVIEW = import.meta.env.MODE === 'preview';

/** Origin of the API. Empty means "same origin as the app". */
export const API_ORIGIN = import.meta.env.VITE_API_URL?.trim() ?? '';

/** Origin the in-page mock API answers on in the preview build. */
export const MOCK_ORIGIN = 'https://mock.api';
