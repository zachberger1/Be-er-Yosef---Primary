// Shared donation settings and helpers.
// Safe to import from both server and client code — contains no secrets.

/** Stripe currency code (lowercase, as Stripe expects). */
export const DONATION_CURRENCY = 'ils';

/** Used only if the suggested amounts cannot be read from site_settings. */
export const DEFAULT_SUGGESTED_AMOUNTS = [18, 36, 72, 180];

/** Donation limits, in whole shekels. */
export const MIN_DONATION_ILS = 5;
export const MAX_DONATION_ILS = 100000;

/** Maximum length of the "in memory of / in honor of" name. */
export const MAX_DEDICATION_LENGTH = 120;

export type DedicationType = 'in_memory_of' | 'in_honor_of';

export const DEDICATION_LABELS: Record<DedicationType, string> = {
  in_memory_of: 'In memory of',
  in_honor_of: 'In honor of',
};

export function isDedicationType(value: unknown): value is DedicationType {
  return value === 'in_memory_of' || value === 'in_honor_of';
}

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** True if the value looks like a database UUID (it still has to be checked against Supabase). */
export function isUuid(value: unknown): value is string {
  return typeof value === 'string' && UUID_PATTERN.test(value);
}

/** Shekels -> agorot (1 ILS = 100 agorot). Amounts in the database and in Stripe are agorot. */
export function shekelsToAgorot(shekels: number): number {
  return Math.round(shekels * 100);
}

/** Agorot -> shekels. */
export function agorotToShekels(agorot: number): number {
  return agorot / 100;
}

/**
 * A location can receive donations only if it is visible on the website and not inactive.
 * This is the same rule the location cards use, so every "Donate" button leads to a valid location.
 */
export function isDonatableLocation(row: { show_publicly: boolean; status: string }): boolean {
  return row.show_publicly === true && row.status !== 'inactive';
}
