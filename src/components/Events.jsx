import { events } from '../data/events';
import { eventFallbacks } from '../data/site';
import { EventCard } from './EventCard';

export function Events({ reducedMotion }) {
  return (
    <section className="events" id="events">
      <div className="events-head">
        <h2>Nos événements à venir</h2>
        <span className="events-count">{events.length} dates programmées</span>
      </div>

      <div className="events-grid">
        {events.map((event, i) => (
          <EventCard
            key={event.id}
            event={event}
            fallbackImage={eventFallbacks[i % eventFallbacks.length]}
            reducedMotion={reducedMotion}
          />
        ))}
      </div>
    </section>
  );
}
