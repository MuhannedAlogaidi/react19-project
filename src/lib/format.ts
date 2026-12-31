const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const date = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short' });

/** Prices travel as whole cents to avoid rounding errors. */
export const formatPrice = (cents: number) => money.format(cents / 100);

export const formatDateTime = (iso: string) => date.format(new Date(iso));
