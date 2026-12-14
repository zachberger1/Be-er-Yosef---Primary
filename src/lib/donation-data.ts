import 'server-only';
import { supabase } from './supabase-browser';
import { DEFAULT_SUGGESTED_AMOUNTS } from './donation-config';

// Server-side reads for the donate page. These use the public (anon) key,
// so Row Level Security applies: only publicly visible locations are returned.

export type DonatableLocation = {
  id: string;
  name: string;
  address: string;
};

export type DonatableLocationsResult =
  | { ok: true; locations: DonatableLocation[] }
  | { ok: false; locations: [] };

/** Every location that can currently receive donations, straight from Supabase. No hardcoded list, no fallback. */
export async function getDonatableLocations(): Promise<DonatableLocationsResult> {
  if (!supabase) return { ok: false, locations: [] };

  const { data, error } = await supabase
    .from('locations')
    .select('id,name,address')
    .eq('show_publicly', true)
    .neq('status', 'inactive')
    .order('sort_order', { ascending: true });

  if (error || !data) {
    console.error('[Donate] Could not load locations:', error?.message);
    return { ok: false, locations: [] };
  }

  return {
    ok: true,
    locations: data.map((row) => ({
      id: String(row.id),
      name: String(row.name ?? ''),
      address: String(row.address ?? ''),
    })),
  };
}

/** Suggested amounts (whole shekels) from site_settings, e.g. [18, 36, 72, 180]. */
export async function getSuggestedAmounts(): Promise<number[]> {
  if (!supabase) return DEFAULT_SUGGESTED_AMOUNTS;

  const { data, error } = await supabase
    .from('site_settings')
    .select('suggested_donation_amounts')
    .eq('id', 1)
    .maybeSingle();

  const amounts = (data?.suggested_donation_amounts ?? []) as unknown[];
  const valid = amounts.map(Number).filter((n) => Number.isInteger(n) && n > 0);

  if (error || valid.length === 0) return DEFAULT_SUGGESTED_AMOUNTS;
  return valid;
}
