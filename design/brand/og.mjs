/**
 * Renders the link-preview images. Run after `pnpm design:build` when the mark,
 * the palette or the tagline changes:
 *
 *   node design/brand/og.mjs
 *
 * Headless Chrome opens design/brand/og-*.html at 1200 by 630 and writes
 * public/og.png and blog/public/og.png. The lattice in them is a static SDR
 * frame.
 */
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const at = (path) => fileURLToPath(new URL(path, import.meta.url));

for (const [page, out] of [
  ['og-portfolio.html', '../../public/og.png'],
  ['og-notes.html', '../../blog/public/og.png'],
]) {
  execFileSync(CHROME, ['--headless=new', '--hide-scrollbars', '--force-device-scale-factor=1', '--window-size=1200,630', `--screenshot=${at(out)}`, new URL(page, import.meta.url).href], { stdio: 'ignore' });
}
