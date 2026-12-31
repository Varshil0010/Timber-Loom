/**
 * Formatting helpers — currency (INR / en-IN) and dates.
 * No side-effects; safe on both server and client.
 */

const currencyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

/** Format a number as an Indian Rupee string, e.g. ₹89,999 */
export function formatINR(amount: number): string {
  return currencyFormatter.format(amount);
}

/** Compute the discount percentage between original and sale price */
export function discountPct(price: number, salePrice: number): number {
  return Math.round(((price - salePrice) / price) * 100);
}

const dateFormatter = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

/** Format an ISO date string as "12 January 2025" */
export function formatDate(iso: string): string {
  return dateFormatter.format(new Date(iso));
}
