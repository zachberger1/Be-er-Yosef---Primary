'use client';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { locations as fallbackLocations, type LocationItem } from '@/lib/locations';
import { getLocations } from '@/lib/get-locations';

export default function Slideshow() {
  const [locations, setLocations] = useState<LocationItem[]>(fallbackLocations.filter((location) => location.showInSlideshow));
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => { getLocations().then((result) => setLocations(result.filter((location) => location.showInSlideshow))); }, []);
  const slides = useMemo(() => locations.length ? locations : fallbackLocations, [locations]);
  useEffect(() => {
    if (paused || slides.length <= 1) return;
    const timer = setInterval(() => setActive((value) => (value + 1) % slides.length), 6000);
    return () => clearInterval(timer);
  }, [paused, slides.length]);
  useEffect(() => { setActive((value) => value % slides.length); }, [slides.length]);
  const item = slides[active] ?? slides[0];
  if (!item) return null;
  return <section className="hero-slideshow" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
    <div className="hero-image" style={{ backgroundImage: `url('${item.image}')` }} key={item.id} />
    <div className="hero-overlay" />
    <div className="container hero-content">
      <div className="eyebrow"><span className="eyebrow-dot"/> CLEAN WATER, WHERE IT MATTERS</div>
      <h1>Refresh the journey.<br/><span>One stop at a time.</span></h1>
      <p>Free, filtered drinking water at busy public transportation locations across Jerusalem.</p>
      <div className="hero-actions"><Link href="/locations" className="button button-white">Explore our locations</Link><Link href="/donate" className="button button-outline-light">Help bring water here</Link></div>
      <div className="hero-bottom"><div className="slide-location"><small>FEATURED LOCATION</small><strong>{item.name}</strong><span>{item.address}</span></div>
        <div className="slide-controls"><button onClick={() => setActive((value) => (value + slides.length - 1) % slides.length)} aria-label="Previous slide"><ArrowLeft/></button><div className="slide-dots">{slides.map((loc, index) => <button key={loc.id} aria-label={`Show slide ${index + 1}`} className={index === active ? 'dot-active' : ''} onClick={() => setActive(index)}/>)}</div><button onClick={() => setActive((value) => (value + 1) % slides.length)} aria-label="Next slide"><ArrowRight/></button></div>
      </div>
    </div>
  </section>;
}
