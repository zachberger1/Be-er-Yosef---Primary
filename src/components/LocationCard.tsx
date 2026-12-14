import Link from 'next/link';
import { ArrowUpRight, MapPin } from 'lucide-react';
import Progress from './Progress';
import { LocationItem } from '../lib/locations';

export default function LocationCard({ location }: { location: LocationItem }) {
    return (
        <article className="location-card">
            <div className="location-photo">
                {/* Only render the image when the location has one (empty src causes a browser warning). */}
                {location.image && <img src={location.image} alt={location.imageAlt} />}
                <span className={`status status-${location.status.toLowerCase()}`}>
                    {location.status}
                </span>
            </div>

            <div className="location-content">
                <div className="location-heading">
                    <h3>{location.name}</h3>
                    <span className="location-address">
                        <MapPin size={15} />
                        {location.address}
                    </span>
                </div>

                <p>{location.description}</p>

                <Progress raised={location.raised} goal={location.goal} />

                <Link className="text-link" href={`/donate?location=${location.id}`}>
                    Donate to this location <ArrowUpRight size={17} />
                </Link>
            </div>
        </article>
    );
}