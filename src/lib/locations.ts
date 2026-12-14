export type LocationStatus = 'Active' | 'Upcoming' | 'Completed' | 'Inactive';

export type LocationItem = {
  id: string;
  slug: string;
  name: string;
  address: string;
  description: string;
  status: LocationStatus;
  raised: number;
  goal: number;
  image: string;
  imageAlt: string;
  isFeatured: boolean;
  showInSlideshow: boolean;
  sortOrder: number;
};

// Temporary fallback data is used only if Supabase is not configured or cannot be reached.
export const locations: LocationItem[] = [
  // { id: 'central-station', slug: 'central-station', name: 'Central Bus Station', address: 'Jerusalem, Israel', description: 'Bringing accessible filtered drinking water to travelers on the move.', status: 'Active', raised: 0, goal: 12000, image: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=1400&q=85', imageAlt: 'Public transportation station', isFeatured: true, showInSlideshow: true, sortOrder: 1 },
  // { id: 'city-center', slug: 'city-center', name: 'City Center', address: 'Jerusalem, Israel', description: 'A convenient source of clean water in a busy urban area.', status: 'Upcoming', raised: 0, goal: 10000, image: 'https://images.unsplash.com/photo-1519501025264-65ba15a82390?auto=format&fit=crop&w=1400&q=85', imageAlt: 'City streets', isFeatured: true, showInSlideshow: true, sortOrder: 2 },
  // { id: 'community-stop', slug: 'community-stop', name: 'Community Transit Stop', address: 'Jerusalem, Israel', description: 'Helping commuters and families stay refreshed throughout the day.', status: 'Upcoming', raised: 0, goal: 8000, image: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1400&q=85', imageAlt: 'Community outdoor space', isFeatured: false, showInSlideshow: false, sortOrder: 3 },
];

/** Formats a whole-shekel amount, e.g. 1000 -> "₪1,000". */
export const money = (amount: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'ILS', maximumFractionDigits: 0 }).format(amount);


export type SupabaseLocationRow = {
  id: string;
  slug: string;
  name: string;
  address: string | null;
  description: string | null;
  image_url: string | null;
  goal_amount: number | null;
  status: 'active' | 'upcoming' | 'completed' | 'inactive';
  is_featured: boolean;
  show_in_slideshow: boolean;
  show_publicly: boolean;
  sort_order: number;
};


export function mapSupabaseLocation(row: SupabaseLocationRow, raised = 0): LocationItem {
  const statusMap: Record<SupabaseLocationRow['status'], LocationStatus> = {
    active: 'Active', upcoming: 'Upcoming', completed: 'Completed', inactive: 'Inactive',
  };
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    address: row.address ?? '',
    description: row.description ?? '',
    status: statusMap[row.status],
    raised,
    goal: row.goal_amount ?? 0,
    image: row.image_url ?? '',
    imageAlt: row.name,
    isFeatured: row.is_featured,
    showInSlideshow: row.show_in_slideshow,
    sortOrder: row.sort_order,
  };
}
