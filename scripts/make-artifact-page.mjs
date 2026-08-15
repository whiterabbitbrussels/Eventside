/**
 * Turns dist-standalone/index.html into a page body for the Artifact host,
 * which supplies its own <!doctype>/<html>/<head>/<body> skeleton.
 *
 *   npm run build:standalone && node scripts/make-artifact-page.mjs
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const [inDir = 'dist-standalone', outName = 'electro-music-factory'] = process.argv.slice(2);
const src = readFileSync(`${inDir}/index.html`, 'utf8');

const title = src.match(/<title>([\s\S]*?)<\/title>/)[1];
const style = src.match(/<style[^>]*>[\s\S]*?<\/style>/)[0];
const script = src.match(/<script[^>]*>[\s\S]*?<\/script>/)[0];
const body = src.match(/<body>([\s\S]*?)<\/body>/)[1].trim();

// `crossorigin` on inline tags is meaningless and `type="module"` needs the tag
// to stay deferred, which it already is inside the host's skeleton.
const page = [
  `<title>${title}</title>`,
  style.replace(/ (rel|crossorigin)(="[^"]*")?/g, ''),
  body,
  script.replace(/ crossorigin(="[^"]*")?/g, ''),
].join('\n');

mkdirSync('artifact', { recursive: true });
writeFileSync(`artifact/${outName}.html`, page + '\n');
console.log(
  `artifact/${outName}.html — ${(page.length / 1024 / 1024).toFixed(2)} MB`
);
