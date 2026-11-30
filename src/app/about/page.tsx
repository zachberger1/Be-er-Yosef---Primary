import Link from 'next/link';
import { ArrowUpRight, Droplets } from 'lucide-react';

export default function AboutPage() {
    return (
        <>
            <section className="page-hero page-hero-about">
                <div className="container page-hero-content">
                    <span className="section-eyebrow section-eyebrow-light">ABOUT BE&apos;ER YOSEF</span>
                    <h1>
                        Clean water.
                        <br />
                        <span>Everyday kindness.</span>
                    </h1>
                    <p>
                        We believe access to refreshing drinking water should be simple, convenient, and free.
                    </p>
                </div>
            </section>

            <section className="section section-white">
                <div className="container about-lead">
                    <div>
                        <span className="section-eyebrow">OUR PURPOSE</span>
                        <h2>A practical way to care for people in the middle of their day.</h2>
                    </div>
                    <div>
                        <p>
                            Be&apos;er Yosef is a charitable initiative dedicated to installing accessible
                            drinking-water filtration systems at busy bus stations and public transportation
                            locations throughout Jerusalem.
                        </p>
                        <p>
                            Our goal is to make clean, filtered drinking water easy to access for commuters,
                            students, families, and anyone passing through—without charge.
                        </p>
                    </div>
                </div>
            </section>

            <section className="section section-ice">
                <div className="container about-story-grid">
                    <div className="about-photo">
                        <img
                            src="https://images.unsplash.com/photo-1437482078695-73f0e9b8a3c8?auto=format&fit=crop&w=1400&q=85"
                            alt="Water flowing in nature"
                        />
                    </div>
                    <div className="about-story">
                        <span className="section-eyebrow">WHERE IT ALL STARTED</span>
                        <h2>It starts with noticing a need.</h2>
                        <p>
                            Our vision grew from a simple observation: people spend time waiting and traveling,
                            and having access to water can make that moment a little easier.
                        </p>
                        <p>
                            We wanted to turn that observation into something tangible—a reliable source of
                            filtered water in public places, supported by a community that believes small acts of
                            generosity matter.
                        </p>
                    </div>
                </div>
            </section>

            <section className="section section-white">
                <div className="container vision-block">
                    <div className="vision-icon">
                        <Droplets size={32} />
                    </div>
                    <span className="section-eyebrow">LOOKING AHEAD</span>
                    <h2>From Jerusalem, and hopefully beyond.</h2>
                    <p>
                        We are beginning in Jerusalem, with the hope of expanding to other cities in the
                        future. As we grow, our focus remains the same: practical kindness, accessible water,
                        and a project shaped by community support.
                    </p>
                    <Link href="/locations" className="text-link">
                        See our locations <ArrowUpRight size={18} />
                    </Link>
                </div>
            </section>

            <section className="closing-cta">
                <div className="container closing-inner">
                    <div>
                        <span className="section-eyebrow section-eyebrow-light">JOIN THE MISSION</span>
                        <h2>Help us make it happen.</h2>
                        <p>Your support helps bring filtered water to more people.</p>
                    </div>
                    <Link href="/donate" className="button button-white">
                        Donate today <ArrowUpRight size={18} />
                    </Link>
                </div>
            </section>
        </>
    );
}