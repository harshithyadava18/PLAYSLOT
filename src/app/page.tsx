"use client";

import Link from "next/link";
import { useState } from "react";
import { CalendarDays, ChevronDown, MapPin, Search, Trophy, Clock3, Star } from "lucide-react";
import { Navbar } from "@/components/Navbar";

const sports = [
  { name: "Football", count: "12 grounds", image: "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&w=700&q=80" },
  { name: "Cricket", count: "8 grounds", image: "https://images.unsplash.com/photo-1531415074968-036ba1b575da?auto=format&fit=crop&w=700&q=80" },
  { name: "Tennis", count: "6 courts", image: "https://images.unsplash.com/photo-1554068865-24cecd4e34b8?auto=format&fit=crop&w=700&q=80" },
  { name: "Basketball", count: "9 courts", image: "https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=700&q=80" },
];

const grounds = [
  { name: "The Arena Sports Hub", place: "Banjara Hills, Hyderabad", sport: "Football · 7-a-side", price: "₹1,200", rating: "4.9", image: "https://images.unsplash.com/photo-1529900748604-07564a03e7a6?auto=format&fit=crop&w=900&q=80" },
  { name: "Crown Cricket Grounds", place: "Gachibowli, Hyderabad", sport: "Cricket · Turf pitch", price: "₹2,400", rating: "4.8", image: "https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?auto=format&fit=crop&w=900&q=80" },
  { name: "Baseline Tennis Club", place: "Jubilee Hills, Hyderabad", sport: "Tennis · Hard court", price: "₹900", rating: "4.7", image: "https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?auto=format&fit=crop&w=900&q=80" },
];

export default function Home() {
  const [sport, setSport] = useState("Football");
  const [location, setLocation] = useState("Hyderabad");
  const [date, setDate] = useState("2026-11-24");

  return (
    <>
      <Navbar />

      <main>
        <section className="hero">
          <div className="hero-grid">
            <div className="hero-copy">
              <div className="eyebrow">
                <span className="eyebrow-dot" />
                Play. Anytime. Anywhere.
              </div>
              <h1>
                Find your perfect <em>playing field.</em>
              </h1>
              <p>
                Discover and book premium sports grounds near you. Great games start with the perfect venue.
              </p>
              <div className="search-panel">
                <div className="search-field">
                  <MapPin size={18} />
                  <div>
                    <label>Location</label>
                    <select value={location} onChange={(e) => setLocation(e.target.value)}>
                      <option>Hyderabad</option>
                      <option>Bangalore</option>
                      <option>Chennai</option>
                    </select>
                  </div>
                </div>
                <div className="search-field">
                  <Trophy size={18} />
                  <div>
                    <label>Sport</label>
                    <select value={sport} onChange={(e) => setSport(e.target.value)}>
                      <option>Football</option>
                      <option>Cricket</option>
                      <option>Tennis</option>
                      <option>Basketball</option>
                    </select>
                  </div>
                </div>
                <div className="search-field">
                  <CalendarDays size={18} />
                  <div>
                    <label>Date</label>
                    <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
                  </div>
                </div>
                <Link
                  className="search-btn"
                  href={`/grounds?sport=${sport}&location=${location}&date=${date}`}
                  aria-label="Search grounds"
                >
                  <Search color="#17200d" size={21} />
                </Link>
              </div>
            </div>
            <div className="hero-image">
              <div className="availability">
                <div className="availability-icon">
                  <Clock3 size={20} />
                </div>
                <div>
                  <strong>Slots available</strong>
                  <span>Today from 5:00 PM</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="section" id="sports">
          <div className="section-head">
            <div>
              <div className="eyebrow">Explore by sport</div>
              <h2>Choose your game</h2>
            </div>
            <Link href="/grounds">
              View all sports <ChevronDown size={14} style={{ verticalAlign: "middle" }} />
            </Link>
          </div>
          <div className="sport-grid">
            {sports.map((s) => (
              <Link
                href={`/grounds?sport=${s.name}`}
                className="sport-card"
                key={s.name}
                style={{ backgroundImage: `url(${s.image})` }}
              >
                <span>{s.count}</span>
                <strong>{s.name}</strong>
              </Link>
            ))}
          </div>
        </section>

        <section className="section" id="grounds">
          <div className="section-head">
            <div>
              <div className="eyebrow">Top-rated near you</div>
              <h2>Popular grounds</h2>
            </div>
            <Link href="/grounds">Explore all grounds →</Link>
          </div>
          <div className="ground-grid">
            {grounds.map((g) => (
              <article className="ground-card" key={g.name}>
                <div className="ground-image" style={{ backgroundImage: `url(${g.image})` }}>
                  <div className="rating">
                    <Star size={12} fill="#e6bb35" color="#e6bb35" /> {g.rating}
                  </div>
                </div>
                <div className="ground-body">
                  <h3>{g.name}</h3>
                  <div className="meta">
                    <MapPin size={13} />
                    {g.place}
                  </div>
                  <div className="meta" style={{ marginTop: 7 }}>
                    {g.sport}
                  </div>
                  <div className="ground-footer">
                    <div className="price">
                      <strong>{g.price}</strong>
                      <span> / hour</span>
                    </div>
                    <Link
                      className="book-mini"
                      href={`/grounds?ground=${encodeURIComponent(g.name)}`}
                      style={{ display: "flex", alignItems: "center", textDecoration: "none" }}
                    >
                      View slots
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>
    </>
  );
}
