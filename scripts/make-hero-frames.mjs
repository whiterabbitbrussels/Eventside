import sharp from 'sharp';
import { mkdirSync, rmSync } from 'fs';
const src = 'project/uploads/Screenshot 2026-07-26 at 15.00.17.png';
rmSync('frames', { recursive: true, force: true });
mkdirSync('frames');
const REG = { left: 1330, top: 40, width: 900, height: 850 };
const N = 144;        // 6s @ 24fps
const BEAT = 12;      // 2 flashes/second — club tempo, and 144 % 12 === 0 so the loop is clean
const base = await sharp(src).extract(REG).toBuffer();

for (let i = 0; i < N; i++) {
  // Drift: ping-pong so value and slope match at the seam.
  const s = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / N);
  const w = Math.round(900 - 70 * s);
  const h = Math.round((w * 9) / 16);
  const left = Math.round((900 - w) / 2);
  const top = Math.max(0, Math.min(850 - h, Math.round(505 + 45 * s - h / 2)));

  // Strobe: hard attack on the beat, exponential decay.
  const phase = (i % BEAT) / BEAT;
  const flash = Math.exp(-phase * 5.5);
  const beatIndex = Math.floor(i / BEAT);
  const brightness = 0.52 + 0.6 * flash;
  // Lights swing between the pink and cyan ends of the palette beat to beat.
  const hue = beatIndex % 2 === 0 ? -14 : 16;

  await sharp(base)
    .extract({ left, top, width: w, height: h })
    .resize(1280, 720)
    .modulate({ brightness, saturation: 1.45 + 0.2 * flash, hue })
    .jpeg({ quality: 70 })
    .toFile(`frames/${String(i).padStart(4, '0')}.jpg`);
}
console.log('frames:', N);
