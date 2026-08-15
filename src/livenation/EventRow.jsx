import { useState } from 'react';
import { eventFallbacks, STANDALONE, localPosterFor } from '../data/site';

const WEEKDAYS = ['DIM.', 'LUN.', 'MAR.', 'MER.', 'JEU.', 'VEN.', 'SAM.'];

/**
 * Weekday derived from `dateLabel` (dd.mm.yyyy) rather than stored separately,
 * so it can never drift out of sync with the date. UTC on purpose: a local
 * midnight would shift the day either side of the timezone.
 */
function weekdayOf(dateLabel) {
  const [d, m, y] = String(dateLabel).split('.').map(Number);
  if (!d || !m || !y) return null;
  return WEEKDAYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
}

const STATUS_LABELS = {
  soldout: 'Complet',
  'few-left': 'Derniers tickets',
  cancelled: 'Annulé',
};

/**
 * The listing row that carries a ticketing site: date block, title and lineup,
 * venue, ticket button — scannable down the left edge.
 *
 * `time` and `status` are optional: they render only when the event carries
 * them, so nothing is asserted about a date until the real value is in
 * src/data/events.js.
 */
export function EventRow({ event, index }) {
  const [src, setSrc] = useState(
    () =>
      localPosterFor(event.id) ??
      (STANDALONE ? eventFallbacks[index % eventFallbacks.length] : event.image)
  );

  const weekday = weekdayOf(event.dateLabel);
  const soldOut = event.status === 'soldout' || event.status === 'cancelled';
  const statusLabel = event.status ? STATUS_LABELS[event.status] : null;

  return (
    <article className="ln-row">
      <div className="ln-row-date">
        {weekday && <span className="ln-row-weekday">{weekday}</span>}
        <span className="ln-row-day">{event.day}</span>
        <span className="ln-row-month">{event.month}</span>
        {event.time && <span className="ln-row-time">{event.time}</span>}
      </div>

      <div className="ln-row-thumb">
        <img
          src={src}
          alt=""
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setSrc(eventFallbacks[index % eventFallbacks.length])}
        />
      </div>

      <div className="ln-row-main">
        <h3 className="ln-row-title">{event.title}</h3>
        <p className="ln-row-lineup">{event.lineup}</p>
      </div>

      <div className="ln-row-venue">
        <span className="ln-row-place">{event.place}</span>
        <span className="ln-row-city">{event.city}</span>
      </div>

      <div className="ln-row-actions">
        {statusLabel && (
          <span className={`ln-badge${soldOut ? ' ln-badge--soldout' : ''}`}>
            {statusLabel}
          </span>
        )}
        {/* A sold-out or cancelled date sends people to the event page, not to
            a checkout that can't sell them anything. */}
        <a
          className="ln-btn ln-btn--primary ln-btn--sm"
          href={soldOut ? event.fbUrl : event.ticketUrl}
          target="_blank"
          rel="noreferrer"
        >
          {soldOut ? 'Infos' : 'Tickets'}
        </a>
        {!soldOut && (
          <a className="ln-row-fb" href={event.fbUrl} target="_blank" rel="noreferrer">
            Infos
          </a>
        )}
      </div>
    </article>
  );
}
