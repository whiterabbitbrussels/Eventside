import { useCallback, useEffect, useRef, useState } from 'react';
import { events } from '../data/events';
import { eventFallbacks, STANDALONE, localPosterFor } from '../data/site';

const INTERVAL = 6000;

function slideImage(event, i) {
  return localPosterFor(event.id) ?? (STANDALONE ? eventFallbacks[i] : event.image);
}

/**
 * Full-height hero carousel: the slides sit on one horizontal track that slides
 * a viewport at a time, auto-advancing with a progress bar, arrows and a dot
 * rail. It stays put entirely under prefers-reduced-motion.
 *
 * Each slide fills the screen twice over: the poster blown up, blurred and
 * dimmed as a backdrop, and the poster itself contained on top of it. These are
 * finished posters — the title, date, venue and line-up are printed into the
 * artwork — so cropping them to fill (or writing over them) loses information.
 * This way the frame is full-bleed and the artwork is still whole.
 *
 * It does NOT pause on hover: the stage covers the viewport, so the pointer is
 * over it most of the time and pausing there read as a carousel that had simply
 * stopped. It still pauses when the tab is hidden.
 */
export function Carousel({ reducedMotion }) {
  const [index, setIndex] = useState(0);
  const [hidden, setHidden] = useState(false);
  // Wrapping from the last slide back to the first moves the track the whole
  // way across every slide in between — a long backwards sweep. That one step
  // is taken without a transition instead, so the loop closes cleanly.
  const [sliding, setSliding] = useState(true);
  const timer = useRef(null);

  const go = useCallback(
    (next) => {
      const target = ((next % events.length) + events.length) % events.length;
      setSliding(Math.abs(target - index) <= 1);
      setIndex(target);
    },
    [index]
  );

  useEffect(() => {
    if (sliding) return undefined;
    // Two frames: one for the browser to commit the jump with transitions off,
    // the next to switch them back on before the following advance.
    let inner;
    const outer = requestAnimationFrame(() => {
      inner = requestAnimationFrame(() => setSliding(true));
    });
    return () => {
      cancelAnimationFrame(outer);
      if (inner) cancelAnimationFrame(inner);
    };
  }, [sliding]);

  const running = !hidden && !reducedMotion;

  useEffect(() => {
    if (!running) return undefined;
    timer.current = setTimeout(() => go(index + 1), INTERVAL);
    return () => clearTimeout(timer.current);
  }, [index, running, go]);

  useEffect(() => {
    const onVisibility = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  const onKeyDown = (e) => {
    if (e.key === 'ArrowLeft') go(index - 1);
    if (e.key === 'ArrowRight') go(index + 1);
  };

  const current = events[index];

  return (
    <section
      className="ln-carousel"
      onKeyDown={onKeyDown}
      tabIndex={0}
      aria-roledescription="carrousel"
      aria-label="Événements à la une"
    >
      <div className="ln-stage">
        <div
          className="ln-track"
          style={{
            transform: `translate3d(-${index * 100}%, 0, 0)`,
            transition: sliding ? undefined : 'none',
          }}
        >
          {events.map((event, i) => {
            const src = slideImage(event, i);
            return (
              <article
                key={event.id}
                className="ln-slide"
                aria-hidden={i !== index}
              >
                <div
                  className="ln-slide-bg"
                  style={{ backgroundImage: `url(${src})` }}
                  aria-hidden="true"
                />
                <img
                  className="ln-slide-img"
                  src={src}
                  alt={`${event.title} — ${event.place}, ${event.city}, ${event.dateLabel}`}
                  loading={i === 0 ? 'eager' : 'lazy'}
                  referrerPolicy="no-referrer"
                />
              </article>
            );
          })}
        </div>

        <button
          className="ln-arrow ln-arrow--prev"
          onClick={() => go(index - 1)}
          aria-label="Événement précédent"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </button>
        <button
          className="ln-arrow ln-arrow--next"
          onClick={() => go(index + 1)}
          aria-label="Événement suivant"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      <div className="ln-slide-bar">
        <div className="ln-slide-meta" key={current.id}>
          <div className="ln-slide-eyebrow">
            {current.dateLabel} · {current.city}
          </div>
          <h2 className="ln-slide-title">{current.title}</h2>
          <div className="ln-slide-venue">{current.place}</div>
        </div>

        <div className="ln-slide-actions">
          <a
            className="ln-btn ln-btn--primary"
            href={current.ticketUrl}
            target="_blank"
            rel="noreferrer"
          >
            Acheter des tickets
          </a>
          <a
            className="ln-btn ln-btn--ghost"
            href={current.fbUrl}
            target="_blank"
            rel="noreferrer"
          >
            Plus d'infos
          </a>
        </div>

        <div className="ln-dots" role="tablist" aria-label="Choisir un événement">
          {events.map((event, i) => (
            <button
              key={event.id}
              className={`ln-dot${i === index ? ' is-active' : ''}`}
              onClick={() => go(i)}
              role="tab"
              aria-selected={i === index}
              aria-label={`${event.title} — ${event.dateLabel}`}
            >
              <span
                className="ln-dot-fill"
                style={
                  i === index && running
                    ? { animationDuration: `${INTERVAL}ms` }
                    : { animation: 'none', width: i === index ? '100%' : '0%' }
                }
              />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
