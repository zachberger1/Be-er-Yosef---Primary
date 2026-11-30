
import Link from 'next/link';
import { ArrowUpRight, Droplets, HeartHandshake, Route } from 'lucide-react';
import Slideshow from '@/components/Slideshow';
import SectionTitle from '@/components/SectionTitle';
import LocationsGrid from '@/components/LocationsGrid';

export default function Home() {
    return (
        <>
            <Slideshow />

            <section className="section section-white intro-section">
                <div className="container intro-grid">
                    <div>
                        <span className="section-eyebrow">A SIMPLE IDEA. A REAL IMPACT.</span>
                        <h2>
                            Water should be easy to find—and <em>free to drink.</em>
                        </h2>
                    </div>
                    <div className="intro-copy">
                        <p>
                            Every day, people travel across Jerusalem—to work, school, appointments, and home.
                            Be&apos;er Yosef brings clean, filtered drinking water closer to where those journeys
                            happen.
                        </p>
                        <Link href="/about" className="text-link">
                            Learn about our mission <ArrowUpRight size={18} />
                        </Link>
                    </div>
                </div>
            </section>

            <section className="section section-ice mission-section">
                <div className="container">
                    <SectionTitle
                        eyebrow="OUR MISSION"
                        title="A little refreshment can go a long way."
                        description="We install and maintain accessible water filtration stations at busy bus stops and public transit locations—making it easier for everyone to refill, refresh, and keep moving."
                        align="center"
                    />
                    <div className="mission-grid">
                        <div className="mission-item">
                            <div className="mission-icon">
                                <Droplets />
                            </div>
                            <h3>Clean water</h3>
                            <p>Filtered drinking water made available to the public at no cost.</p>
                        </div>
                        <div className="mission-item">
                            <div className="mission-icon">
                                <Route />
                            </div>
                            <h3>Right where you are</h3>
                            <p>Conveniently located where people wait, commute, and travel.</p>
                        </div>
                        <div className="mission-item">
                            <div className="mission-icon">
                                <HeartHandshake />
                            </div>
                            <h3>Powered by community</h3>
                            <p>Every installation is made possible by people who choose to help.</p>
                        </div>
                    </div>
                </div>
            </section>

            <section className="section section-white story-section">
                <div className="container story-grid">
                    <div className="story-image">
                        <img
                            src="/Firstloction.jpeg"
                            alt="Sunlight over a landscape"
                        />
                        <div className="story-caption"> <strong className='text-' >Our first location</strong> </div>
                    </div>
                    <div className="story-text">
                        <span className="section-eyebrow">WHO WE ARE</span>
                        <h2>
                            Where it all <em>started…</em>
                        </h2>
                        <p>
                            Be&apos;er Yosef began with a simple vision: make clean drinking water available to
                            people in the places they already go. A small act of care, thoughtfully placed, can
                            make a meaningful difference in someone&apos;s day.
                        </p>
                        <p>
                            Starting in Jerusalem, we hope to bring this idea to more communities and more
                            journeys.
                        </p>
                        <Link href="/about" className="text-link">
                            Read our story <ArrowUpRight size={18} />
                        </Link>
                    </div>
                </div>
            </section>

            <section className="section section-off locations-section">
                <div className="container">
                    <div className="section-heading-row">
                        <SectionTitle
                            eyebrow="MAKING IT HAPPEN"
                            title="Water stops. Made possible together."
                            description="See where we're working and help bring the next water station to life."
                        />
                        <Link href="/locations" className="text-link desktop-link">
                            View all locations <ArrowUpRight size={18} />
                        </Link>
                    </div>
                    <LocationsGrid featuredOnly />
                    <div className="mobile-all">
                        <Link href="/locations" className="text-link">
                            View all locations <ArrowUpRight size={18} />
                        </Link>
                    </div>
                </div>
            </section>

            <section className="closing-cta">
                <div className="container closing-inner">
                    <div>
                        <span className="section-eyebrow section-eyebrow-light">BE PART OF THE FLOW</span>
                        <h2>
                            Help make clean water
                            <br />
                            part of every journey.
                        </h2>
                        <p>One contribution can help make a water station possible.</p>
                    </div>
                    <Link href="/donate" className="button button-white">
                        Make a difference <ArrowUpRight size={18} />
                    </Link>
                </div>
            </section>
        </>
    );
}
