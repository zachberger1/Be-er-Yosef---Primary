'use client';
import Link from 'next/link';
import { useState } from 'react';
import { Menu, X, Instagram, Droplets } from 'lucide-react';
const nav = [['Home', '/'], ['About Us', '/about'], ['Our Locations', '/locations']];
export default function Header() {
    const [open, setOpen] = useState(false);
    return <header className="site-header"><div className="container nav-wrap">
        <Link href="/" className="brand" onClick={() => setOpen(false)}><span className="brand-mark"><Droplets size={24} /></span><span><strong>Be&apos;er Yosef</strong><small>באר יוסף</small></span></Link>
        <nav className={`nav-links ${open ? 'nav-open' : ''}`} aria-label="Main navigation">{nav.map(([label, url]) => <Link key={url} href={url} onClick={() => setOpen(false)}>{label}</Link>)}<a className="nav-instagram" href="https://instagram.com/" target="_blank" rel="noreferrer" aria-label="Instagram"><Instagram size={19} /></a><Link className="button button-nav" href="/donate" onClick={() => setOpen(false)}>Help Us / Donate</Link></nav>
        <button className="menu-toggle" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
    </div></header>
}
