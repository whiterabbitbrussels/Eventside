import { useRef, useState } from 'react';
import { STANDALONE, localPosterFor } from '../data/site';
import { Button } from './Button';

const REST_SHADOW = '0 20px 40px rgba(0,0,0,0.35)';
const REST_TRANSFORM = 'perspective(1000px) scale(1) rotateX(0deg) rotateY(0deg) translateZ(0px)';

/**
 * Tilt + cursor-following sheen. Written straight to the node rather than
 * through state: this fires on every mousemove and must not re-render the tree.
 */
export function EventCard({ event, fallbackImage, reducedMotion }) {
  const cardRef = useRef(null);
  const glowRef = useRef(null);
  // A downloaded poster wins. Otherwise hotlink it — except in the standalone
  // build, which can't reach electromusicfactory.be at all and so goes straight
  // to the bundled shot rather than waiting on a request that cannot succeed.
  const [src, setSrc] = useState(
    () => localPosterFor(event.id) ?? (STANDALONE ? fallbackImage : event.image)
  );

  const handleMove = (e) => {
    if (reducedMotion) return;
    const card = cardRef.current;
    const rect = card.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;

    card.style.transform =
      `perspective(1000px) scale(1.02) rotateX(${(-py * 12).toFixed(2)}deg) ` +
      `rotateY(${(px * 12).toFixed(2)}deg) translateZ(12px)`;
    card.style.boxShadow =
      `${(-px * 45).toFixed(0)}px ${(35 - py * 35).toFixed(0)}px 70px rgba(0,0,0,0.55)`;

    if (glowRef.current) {
      glowRef.current.style.background =
        `radial-gradient(circle at ${((px + 0.5) * 100).toFixed(0)}% ` +
        `${((py + 0.5) * 100).toFixed(0)}%, rgba(255,255,255,0.12), transparent 60%)`;
    }
  };

  const handleLeave = () => {
    const card = cardRef.current;
    card.style.transform = REST_TRANSFORM;
    card.style.boxShadow = REST_SHADOW;
    if (glowRef.current) glowRef.current.style.background = 'transparent';
  };

  return (
    <div
      className="card"
      ref={cardRef}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
    >
      <div className="card-glow" ref={glowRef} />

      <div className="card-media">
        <img
          src={src}
          alt={`${event.title} — ${event.venue}`}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setSrc(fallbackImage)}
        />
        <div className="card-media-scrim" />
        <div className="card-date">{event.date}</div>
      </div>

      <div className="card-body">
        <h3>{event.title}</h3>
        <div className="card-venue">{event.venue}</div>
        <p className="card-desc">{event.description}</p>
        <p className="card-lineup">{event.lineup}</p>
        <div className="card-actions">
          <Button
            variant="cyan"
            size="md"
            href={event.ticketUrl}
            target="_blank"
            rel="noreferrer"
          >
            Tickets
          </Button>
          <a className="card-fb" href={event.fbUrl} target="_blank" rel="noreferrer">
            Événement Facebook →
          </a>
        </div>
      </div>
    </div>
  );
}
