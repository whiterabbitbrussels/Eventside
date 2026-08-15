import { useMemo, useState } from 'react';
import { events } from '../data/events';
import { nav, social, logoUrl } from '../data/site';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { useScrollY } from '../hooks/useScrollY';
import { Carousel } from './Carousel';
import { EventRow } from './EventRow';
import './ln.css';

const ALL = 'Toutes les villes';

function Logo() {
  // No inversion here: this variant's bar is white by design, and the EMF mark
  // is black on transparent, so it sits on it as supplied. `logoInvert` in
  // site.js still applies to the original dark design.
  if (logoUrl) {
    return (
      <img
        className="ln-logo-mark"
        src={logoUrl}
        alt="Electro Music Factory"
        referrerPolicy="no-referrer"
      />
    );
  }
  return (
    <span className="ln-logo-fallback">
      EMF
      <span className="ln-logo-full">Electro Music Factory</span>
    </span>
  );
}

export default function LNApp() {
  const reducedMotion = usePrefersReducedMotion();
  const scrollY = useScrollY();
  const [city, setCity] = useState(ALL);
  const [query, setQuery] = useState('');

  const cities = useMemo(
    () => [ALL, ...Array.from(new Set(events.map((e) => e.city)))],
    []
  );

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return events.filter((e) => {
      const matchesCity = city === ALL || e.city === city;
      const matchesQuery =
        !q ||
        [e.title, e.lineup, e.place, e.city].some((f) => f.toLowerCase().includes(q));
      return matchesCity && matchesQuery;
    });
  }, [city, query]);

  return (
    <div className="ln">
      <div className="ln-topbar">
        <span>Wallonie · Belgique</span>
        <div className="ln-topbar-links">
          <a href={social.playlist} target="_blank" rel="noreferrer">
            Retro Addict Playlist
          </a>
          <a href={social.facebook} target="_blank" rel="noreferrer">
            Facebook
          </a>
          <a href={social.instagram} target="_blank" rel="noreferrer">
            Instagram
          </a>
        </div>
      </div>

      <header className={`ln-header${scrollY > 40 ? ' is-stuck' : ''}`}>
        <a className="ln-logo" href="#top">
          <Logo />
        </a>

        <nav className="ln-nav">
          <a href="#events">Événements</a>
          {nav.slice(1).map((item) => (
            <a key={item.label} href={item.href}>
              {item.label}
            </a>
          ))}
        </nav>

        <div className="ln-header-actions">
          <label className="ln-search">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-3.5-3.5" />
            </svg>
            <input
              type="search"
              placeholder="Artiste, ville, salle…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Rechercher un événement"
            />
          </label>
          <a className="ln-btn ln-btn--primary ln-btn--sm" href="#events">
            Tickets
          </a>
        </div>
      </header>

      <main id="top">
        <Carousel reducedMotion={reducedMotion} />

        <section className="ln-section" id="events">
          <div className="ln-section-head">
            <div>
              <h2>Toutes les dates</h2>
              <p className="ln-section-sub">
                {visible.length} {visible.length === 1 ? 'événement' : 'événements'}
                {city !== ALL ? ` à ${city}` : ' en Wallonie'}
              </p>
            </div>
            <div className="ln-filters" role="group" aria-label="Filtrer par ville">
              {cities.map((c) => (
                <button
                  key={c}
                  className={`ln-chip${c === city ? ' is-active' : ''}`}
                  onClick={() => setCity(c)}
                  aria-pressed={c === city}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div className="ln-rows">
            {visible.map((event, i) => (
              <EventRow key={event.id} event={event} index={i} />
            ))}
            {visible.length === 0 && (
              <p className="ln-empty">
                Aucun événement ne correspond. Essayez une autre ville ou effacez la
                recherche.
              </p>
            )}
          </div>
        </section>

        <section className="ln-newsletter">
          <div className="ln-newsletter-inner">
            <div>
              <h2>Accès prévente</h2>
              <p>
                Inscrivez-vous pour accéder aux préventes en avant-première, avant
                l'ouverture de la billetterie — plus les annonces et les line-ups
                complets.
              </p>
            </div>
            <form
              className="ln-newsletter-form"
              onSubmit={(e) => {
                e.preventDefault();
              }}
            >
              <input type="email" placeholder="votre@email.be" aria-label="Votre email" required />
              <button className="ln-btn ln-btn--primary" type="submit">
                S'inscrire
              </button>
            </form>
          </div>
        </section>
      </main>

      <footer className="ln-footer">
        <div className="ln-footer-cols">
          <div>
            <h3>Electro Music Factory</h3>
            <p>
              Les plus grandes nuits électro de Wallonie. Retro Addict, Furax 30 ans,
              Coone et bien d'autres.
            </p>
          </div>
          <div>
            <h3>Événements</h3>
            {events.map((e) => (
              <a key={e.id} href="#events">
                {e.title} — {e.city}
              </a>
            ))}
          </div>
          <div>
            <h3>Infos</h3>
            <a href="#">Memories</a>
            <a href="#">Cashless</a>
            <a href="#">Contact</a>
            <a href="#">Salles</a>
          </div>
          <div>
            <h3>Suivez-nous</h3>
            <a href={social.facebook} target="_blank" rel="noreferrer">
              Facebook
            </a>
            <a href={social.instagram} target="_blank" rel="noreferrer">
              Instagram
            </a>
            <a href={social.youtube} target="_blank" rel="noreferrer">
              YouTube
            </a>
            <a href={social.playlist} target="_blank" rel="noreferrer">
              Spotify
            </a>
          </div>
        </div>
        <div className="ln-footer-legal">
          <span>© 2026 Electro Music Factory — Tous droits réservés</span>
          <span>Billetterie officielle · Eventside</span>
        </div>
      </footer>
    </div>
  );
}
