/**
 * Downloads the event posters (and the logo) from electromusicfactory.be into
 * the project, so the mockup ships the real artwork instead of hotlinking it.
 *
 *   node scripts/fetch-posters.mjs
 *
 * Files land in src/assets/posters/<event-id>.<ext> and src/assets/brand/logo.<ext>.
 * Nothing else needs editing: the app picks them up automatically (see
 * `localPosters` in src/data/site.js) and the standalone build inlines them.
 *
 * Run it anywhere with access to electromusicfactory.be. Inside a Claude Code
 * web sandbox that host has to be on the environment's network allowlist,
 * otherwise every request comes back 403 with `x-deny-reason: host_not_allowed`.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { extname } from 'node:path';
import { events } from '../src/data/events.js';

const SITE = 'https://electromusicfactory.be/';
const POSTER_DIR = 'src/assets/posters';
const BRAND_DIR = 'src/assets/brand';

const HEADERS = {
  // Some WordPress hosts refuse requests without a browser UA, and hotlink
  // protection usually wants a same-site referer.
  'User-Agent':
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36',
  Referer: SITE,
  Accept: 'image/avif,image/webp,image/png,image/jpeg,*/*',
};

const EXT_BY_TYPE = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/avif': '.avif',
  'image/svg+xml': '.svg',
};

async function download(url, dir, basename) {
  const res = await fetch(url, { headers: HEADERS, redirect: 'follow' });
  if (!res.ok) {
    const why = res.headers.get('x-deny-reason');
    throw new Error(`HTTP ${res.status}${why ? ` (${why})` : ''}`);
  }
  const type = (res.headers.get('content-type') || '').split(';')[0].trim();
  if (!type.startsWith('image/')) throw new Error(`not an image (${type || 'no type'})`);

  const ext = EXT_BY_TYPE[type] || extname(new URL(url).pathname) || '.jpg';
  const bytes = Buffer.from(await res.arrayBuffer());
  mkdirSync(dir, { recursive: true });
  const path = `${dir}/${basename}${ext}`;
  writeFileSync(path, bytes);
  return { path, kb: Math.round(bytes.length / 1024) };
}

/** Pulls the logo URL out of the homepage markup. */
async function findLogo() {
  const res = await fetch(SITE, { headers: HEADERS });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const html = await res.text();
  const candidates = [
    /<link[^>]+rel=["']icon["'][^>]+href=["']([^"']+)["']/i,
    /<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i,
    /<img[^>]+(?:class|alt)=["'][^"']*logo[^"']*["'][^>]+src=["']([^"']+)["']/i,
    /<img[^>]+src=["']([^"']*logo[^"']*)["']/i,
  ];
  for (const re of candidates) {
    const m = html.match(re);
    if (m) return new URL(m[1], SITE).href;
  }
  throw new Error('no logo found in the homepage markup');
}

let ok = 0;
let failed = 0;

for (const event of events) {
  try {
    const { path, kb } = await download(event.image, POSTER_DIR, event.id);
    console.log(`  ok    ${event.id.padEnd(24)} ${path} (${kb} kB)`);
    ok++;
  } catch (err) {
    console.log(`  FAIL  ${event.id.padEnd(24)} ${err.message}`);
    console.log(`        ${event.image}`);
    failed++;
  }
}

try {
  const { path, kb } = await download(await findLogo(), BRAND_DIR, 'logo');
  console.log(`  ok    ${'logo'.padEnd(24)} ${path} (${kb} kB)`);
  ok++;
} catch (err) {
  console.log(`  FAIL  ${'logo'.padEnd(24)} ${err.message}`);
  failed++;
}

console.log(`\n${ok} downloaded, ${failed} failed.`);
if (failed) {
  console.log(
    'A poster that 404s has probably been replaced on the site — open the event\n' +
      'page, copy the current image URL into src/data/events.js, and re-run.'
  );
  process.exitCode = 1;
}
