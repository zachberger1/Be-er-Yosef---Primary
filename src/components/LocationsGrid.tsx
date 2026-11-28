'use client';

import { useEffect, useState } from 'react';
import LocationCard from '@/components/LocationCard';
import { locations as fallbackLocations, type LocationItem } from '@/lib/locations';
import { getLocations } from '@/lib/get-locations';

export default function LocationsGrid({ featuredOnly = false }: { featuredOnly?: boolean }) {
  const [items, setItems] = useState<LocationItem[]>(fallbackLocations);
  useEffect(() => {
    let active = true;
    getLocations().then((result) => {
      if (active) setItems(result);
    });
    return () => { active = false; };
  }, []);
  const displayed = featuredOnly ? items.filter((location) => location.isFeatured) : items;
  return <div className={featuredOnly ? 'locations-grid' : 'locations-grid locations-grid-all'}>
    {displayed.map((location) => <LocationCard key={location.id} location={location} />)}
  </div>;
}
