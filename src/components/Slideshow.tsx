'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { locations } from '../lib/locations';

export default function Slideshow() {
    const [active, setActive] = useState(0); const [paused, setPaused] = useState(false);
    useEffect(() => { if (paused) return; const timer = setInterval(() => setActive(v => (v + 1) % locations.length), 6000); return () => clearInterval(timer) }, [paused]);
    const item = locations[active]; return <section className="hero-slideshow" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}><div className="hero-image" style={{ backgroundImage: `url('${item.image}')` }} key={item.id} /><div className="hero-overlay" /><div className="container hero-content"><div className="eyebrow"><span className="eyebrow-dot" /> CLEAN WATER, WHERE IT MATTERS</div><h1>Refresh the journey.<br /><span>One stop at a time.</span></h1><p>Free, filtered drinking water at busy public transportation locations across Jerusalem.</p><div className="hero-actions"><Link href="/locations" className="button button-white">Explore our locations</Link><Link href="/donate" className="button button-outline-light">Help bring water here</Link></div><div className="hero-bottom"><div className="slide-location"><small>FEATURED LOCATION</small><strong>{item.name}</strong><span>{item.address}</span></div><div className="slide-controls"><button onClick={() => setActive(v => (v + locations.length - 1) % locations.length)} aria-label="Previous slide"><ArrowLeft /></button><div className="slide-dots">{locations.map((loc, i) => <button key={loc.id} aria-label={`Show slide ${i + 1}`} className={i === active ? 'dot-active' : ''} onClick={() => setActive(i)} />)}</div><button onClick={() => setActive(v => (v + 1) % locations.length)} aria-label="Next slide"><ArrowRight /></button></div></div></div></section>
}
