import { locations as fallbackLocations, mapSupabaseLocation, type LocationItem, type SupabaseLocationRow } from './locations';
import { supabase } from './supabase-browser';
import { agorotToShekels } from './donation-config';

/** Fetch public location records. If configuration is missing or a query fails, return Stage 3 sample data. */
export async function getLocations(): Promise<LocationItem[]> {
  if (!supabase) return fallbackLocations;

  const { data, error } = await supabase
    .from('locations')
    .select('id,slug,name,address,description,image_url,goal_amount,status,is_featured,show_in_slideshow,show_publicly,sort_order')
    .eq('show_publicly', true)
    .neq('status', 'inactive')
    .order('sort_order', { ascending: true });

  if (error || !data || data.length === 0) return fallbackLocations;

  // public_location_totals() returns verified (paid) location donations in AGOROT.
  // Convert to whole shekels so they compare with goal_amount.
  let raisedByLocation: Record<string, number> = {};
  const totalsResult = await supabase.rpc('public_location_totals');
  if (!totalsResult.error && Array.isArray(totalsResult.data)) {
    raisedByLocation = Object.fromEntries(
      totalsResult.data.map((row: { location_id: string; total_raised: number | string }) => [
        row.location_id,
        agorotToShekels(Number(row.total_raised) || 0),
      ]),
    );
  }

  return (data as SupabaseLocationRow[]).map((row) => mapSupabaseLocation(row, raisedByLocation[row.id] ?? 0));
}
