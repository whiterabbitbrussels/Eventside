# Handoff — Electro Music Factory

Read this first. It's written for whoever picks the project up on a local
machine, including a fresh Claude Code session with no memory of how it got
here. `IMPLEMENTATION.md` has the technical detail; this file is the state of
play and what's left.

## What this is

A redesign of electromusicfactory.be (EMF — an electro event promoter in
Wallonia: Retro Addict, Furax 30 ans, Coone). Built from a Claude Design
handoff, which is preserved untouched in `project/` and `chats/`.

**Two designs exist, from one codebase**, chosen by `VITE_VARIANT`:

| Command | Design |
| --- | --- |
| `npm run dev` | Original: one-page, full-screen hero with a looping strobe video background, scroll parallax, event cards with 3D tilt |
| `npm run dev:ln` | Live Nation style: auto-advancing hero carousel, scannable date listing with city filter and search, newsletter band, column footer |

The client asked for the second one after seeing livenation.no. Both are live
as private shareable pages (see Links).

## Run it

```bash
npm install
npm run dev            # original      → localhost:5173
npm run dev:ln         # Live Nation   → localhost:5173
npm run build          # → dist/
npm run build:ln       # → dist-ln/
```

Node 22. No other prerequisites.

## Done on 12–13.08.2026 (local machine, network unrestricted)

### 1. Real event posters — done

`node scripts/fetch-posters.mjs` ran clean: 4/4 posters, no 404, so no URL in
`src/data/events.js` needed updating. The server returns `.webp` even though the
URLs end in `.png`/`.jpg` (a WordPress optimiser) — irrelevant, the glob picks
them up by basename. They're in `src/assets/posters/`, bundled, and both designs
now show the real artwork instead of the laser fallbacks.

### 2. The real logo — done

`src/assets/brand/logo.png` is the site's own `LOGO-EMF.png`: 350×150, black
isometric cube monogram on a transparent background.

Note the script has a bug worth knowing about: `findLogo()` tries
`rel="icon"` first, so on this site it grabs the **32×32 favicon** rather than
the logo. The file in the repo was fetched directly. If you re-run the script it
will overwrite `logo.*` with the favicon again — reorder the candidates in
`scripts/fetch-posters.mjs` before relying on it.

`logoInvert` in `src/data/site.js` stays `true` — it applies to the **original**
design, whose bar is dark. The Live Nation variant no longer uses it: its bar is
white and the black mark sits on it as supplied.

### 3. livenation.no — reviewed, and the variant realigned

The reference was finally opened. What it actually does, versus what we had:

- **Palette**: `#f3f3f3` ground, `#222` ink, `#666` service grey, and a *single*
  accent. We had a dark ground with two fluo accents.
- Row carries **weekday + day + month + time**, a separate line-up line,
  `City | Venue`, a **status badge** (`UTSOLGT`) and a CTA that changes when the
  date can no longer be sold.
- Separate **news** and **festival** sections, **membership** (presale access)
  rather than a plain newsletter, dropdown filters and pagination.

Realigned (client decision, 13.08): the Live Nation variant is now on a
**neutral black-and-white palette** — tokens at the top of `ln.css`. No brand
colour anywhere; the posters are the only colour on the page, which is the whole
point of the reference. Also added: weekday in the date block, optional time,
optional status badge with a CTA that redirects when sold out, and presale-access
copy on the newsletter band.

Deliberately **not** copied: dropdown filters and pagination. With four dates the
city chips are better; that structure exists for a promoter with hundreds.

Typography was left alone (Anton + Space Grotesk). The instruction was about
colour; swapping to a neutral sans like the reference is a separate call.

## What's left

### Needs data from the client

`time` and `status` render only when present on an event, so nothing is asserted
until the real values are in `src/data/events.js`:

```js
time: '22:00',        // doors — omit if unknown
status: 'soldout',    // | 'few-left' | 'cancelled' — omit while on sale
```

Nothing was invented here: no door times and no sold-out flags are set, because
guessing them on a live promoter's page would be wrong.

The **news** and **festival** sections were not built for the same reason —
there is no EMF news or festival content to put in them.

### The dancefloor-POV background loop — dropped (15.08.2026)

A loop shot as if from the floor — lasers passing close, heavy smoke, indoor
concert — was asked for, and never produced. It was never rejected on its
merits: it lost its place when the Live Nation design was chosen, because that
layout has no background video at all. The full-height carousel took over the
slot the strobe hero used to fill. Confirmed dropped rather than pending.

It would only come back if the original design were revived. The existing
`hero-loop.*` is not it either: `scripts/make-hero-frames.mjs` generates it
procedurally from a still, and volumetric smoke and lasers crossing the frame
need generated video, not a drifting crop.

### Still open

- The original design is still dark with the fluo palette. Only the Live Nation
  variant was moved to neutral. It is no longer what ships, but it is still in
  the repo and still builds.
- Mobile nav: below 1080px the header links are hidden with no menu to replace
  them. The same destinations are in the footer, so nothing is unreachable, but
  a proper menu is missing.
- `time` and `status` on events are still unset — see above.

## Deployment

Live at **electromusic.vercel.app** — Vercel project `electromusic`, connected to
GitHub `whiterabbitbrussels/Eventside`, deploying branch `main`. Push to `main`
and Vercel rebuilds by itself.

The repo is **`whiterabbitbrussels/Electromusic`** — it was renamed from
`Eventside`, which now only survives as a GitHub redirect.

Done on 15.08.2026: the working tree was put under git and force-pushed to
`main`, replacing the old manual drag-and-drop upload (`7f56d78`, still
reachable by SHA for a while). That upload predated the H.264 video fix, the
logo support and the whole Live Nation variant.

**Vercel builds the Live Nation variant**, and that choice lives in
`vercel.json` in the repo rather than in the dashboard, so it is versioned and
visible in the code:

```json
{ "buildCommand": "npm run build:ln", "outputDirectory": "dist-ln" }
```

Delete that file to go back to the original design. Note it overrides whatever
the Vercel project settings say.

## Links

- Live site: https://electromusic.vercel.app — the Live Nation variant
- Current shareable page: https://claude.ai/code/artifact/30359164-29f2-4914-ae20-cecb4cf4686a
- Earlier artifacts, from before the neutral palette and the full-screen
  carousel — kept only for comparison:
  - Original design: https://claude.ai/code/artifact/a98e68fc-63b3-4d7b-8aeb-a51292a87579
  - First Live Nation pass: https://claude.ai/code/artifact/88963b86-987c-4360-be22-3f5edafb91d4

Both are private Claude artifacts — shareable from the page's own Share menu.

## Things worth knowing

- **The background clip is generated, not filmed.** `scripts/make-hero-frames.mjs`
  cuts frames out of the client's Libramont laser screenshot, drifting slowly and
  flashing on a half-second beat; `scripts/encode-hero-loop.sh` encodes them to
  MP4 and WebM. To use real footage instead, drop an MP4 in `src/assets/media/`
  and point `media.heroVideo` in `src/data/site.js` at it.
- **MP4 comes before WebM** in the `<source>` list on purpose: Safari's WebM
  support is unreliable and fails silently, showing a frozen poster frame.
- **The angled buttons use `skewX`, not `clip-path`.** The original prototype's
  clip-path cut the side edges off the outlined button's border.
- `.gitignore` is missing from the GitHub copy (macOS `⌘A` skips dotfiles) — it
  exists here and will land with the next push.
