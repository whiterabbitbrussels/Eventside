import heroMainImg from '../assets/media/hero-main.jpg';
import heroCrowdImg from '../assets/media/hero-crowd.jpg';
import eventFallback1 from '../assets/media/event-fallback-1.jpg';
import eventFallback2 from '../assets/media/event-fallback-2.jpg';
import eventFallback3 from '../assets/media/event-fallback-3.jpg';
import eventFallback4 from '../assets/media/event-fallback-4.jpg';

// The `artifact` build inlines every asset as a data URI so the page works as a
// single self-contained file — see IMPLEMENTATION.md.
const STANDALONE = import.meta.env.MODE === 'artifact';

export const nav = [
  { label: 'Events', href: '#events' },
  { label: 'Memories', href: '#' },
  { label: 'Cashless', href: '#' },
  { label: 'Contact', href: '#' },
];

export const social = {
  facebook: 'https://www.facebook.com/ElectroMusicFactory',
  youtube: 'https://www.youtube.com/@Electro.Music.Factory',
  instagram: 'https://www.instagram.com/electro.music.factory/',
  playlist: 'https://open.spotify.com/playlist/3lSvUSNC5ZHuKwZvib2lbx',
};

// The background clip and its poster frame are imported by Background.jsx, the
// only thing that uses them. Importing them here instead pulled ~670 kB of
// video into the Live Nation bundle too — that variant has no background video
// at all, the carousel replaced it — and in the standalone build that weight is
// inlined as data URIs.
export const media = {
  heroMain: heroMainImg,
  heroCrowd: heroCrowdImg,
};

// Shown when an event's own poster can't be fetched (hotlink blocked, 404,
// or the standalone build, which can't reach electromusicfactory.be at all).
export const eventFallbacks = [
  eventFallback1,
  eventFallback2,
  eventFallback3,
  eventFallback4,
];

// Posters downloaded from the site by `node scripts/fetch-posters.mjs`, named
// after the event id. Resolved at build time, so the directory being empty is
// fine — the cards just fall back to the remote URLs. Once a file is there it
// wins, and the standalone build inlines it.
const localPosters = import.meta.glob('../assets/posters/*.{jpg,jpeg,png,webp,avif}', {
  eager: true,
  query: '?url',
  import: 'default',
});

const localBrand = import.meta.glob('../assets/brand/logo.{jpg,jpeg,png,webp,avif,svg}', {
  eager: true,
  query: '?url',
  import: 'default',
});

const basename = (path) => path.split('/').pop().replace(/\.[^.]+$/, '');

/** Local poster for an event, or null if it hasn't been downloaded. */
export function localPosterFor(eventId) {
  const hit = Object.entries(localPosters).find(([path]) => basename(path) === eventId);
  return hit ? hit[1] : null;
}

// The real EMF logo once the file is in src/assets/brand/; until then the SVG
// wordmark badge in Nav.jsx stands in.
export const logoUrl = Object.values(localBrand)[0] ?? '';

// The EMF mark is black artwork on a white field, which disappears on the dark
// nav — inverting it gives white artwork on black, which blends into the bar.
// Set to false if you supply a logo that is already light-on-transparent.
export const logoInvert = true;

export { STANDALONE };
