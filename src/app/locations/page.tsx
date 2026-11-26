import LocationCard from "@/../src/components/LocationCard";
import SectionTitle from "@/../src/components/SectionTitle";
import { locations } from "@/../src/lib/locations";

export default function LocationsPage(){return <><section className="page-hero page-hero-locations"><div className="container page-hero-content"><span className="section-eyebrow section-eyebrow-light">OUR WATER STATIONS</span><h1>Closer to water.<br/><span>Along the way.</span></h1><p>Each location brings free filtered water a little closer to the people who need it.</p></div></section><section className="section section-off"><div className="container"><SectionTitle eyebrow="OUR LOCATIONS" title="Every stop starts with community." description="Explore current and planned stations, and help us bring clean water to the next stop."/><div className="locations-grid locations-grid-all">{locations.map(location=><LocationCard key={location.id} location={location}/>)}</div></div></section></>}
