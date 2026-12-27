/**
 * Builds the kit from tokens.mjs. Run with `pnpm design:build`. Both sites'
 * `dev` and `build` scripts run it first, so its outputs are not committed:
 *
 *   design/tokens.css        custom properties and @font-face rules for both sites
 *   design/tokens.json       the same values with contrast figures, for tooling
 *   design/light-data.json   lattice constants and colour ramps, for light.js
 *   design/mark.json         the mark as polygon points, plus the two page backgrounds
 *   design/brand/brand_foundation.html   the brand page, self-contained
 *   design/brand/og-*.html   the link-preview pages (see design/brand/og.mjs)
 *   public/fonts, blog/public/fonts      copies of design/fonts
 *   public/favicon.svg, blog/public/favicon.svg
 *
 * favicon.ico and apple-touch-icon.png are committed images of the same mark.
 * Redraw them from favicon.svg if the mark changes.
 *
 * The build fails if a colour is out of gamut, if a text colour has less than
 * 4.5:1 contrast on any background it can appear on (dark or light), if a token
 * has no light-theme counterpart, or if clipping any step of an HDR ramp shifts
 * its hue by more than the tolerance.
 */

import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { og } from './brand/src/ch10-use.mjs';
import page from './brand/src/page.mjs';
import { contrast, cssOklch, inP3, inSrgb, linearP3ToOklch, luminance, maxChroma, oklchToLinearP3, toHex, toLab, labToLch } from './lib/color.mjs';
import { asked, worstHueShift } from './lib/light.mjs';
import { DOC, HUE, LATTICE, LIGHT, MARK, MIN_TEXT_CONTRAST, MOTION, PAPER, SHAPE, SPACE, TEXT_SURFACES, TOKENS, TYPE } from './tokens.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const repo = join(here, '..');
const round = (x, d = 2) => Number(x.toFixed(d));
const failures = [];

// ── Colour ────────────────────────────────────────────────────────────────

/** Luminance of a linear Display P3 colour, where 1 is the page's white. */
const lumP3 = ([r, g, b]) => 0.2289745640697488 * r + 0.6917385218365064 * g + 0.079286914093745 * b;

function describe(t) {
  const Y = luminance(t.p3);
  return {
    ...t,
    alpha: t.alpha ?? 1,
    css: { srgb: cssOklch(t.srgb), p3: cssOklch(t.p3) },
    hex: toHex(t.srgb),
    wide: t.p3[1] - t.srgb[1] > 1e-4,
    lin: { srgb: oklchToLinearP3(t.srgb).map((c) => round(c, 5)), p3: oklchToLinearP3(t.p3).map((c) => round(c, 5)) },
    Y: round(Y, 4),
    ev: round(Math.log2(Y), 1),
  };
}

/** Checks gamut and, for text colours, the lowest contrast across the backgrounds. */
function check(list, lookup, prefix = '') {
  for (const t of list) {
    if (!inSrgb(t.srgb)) failures.push(`--${t.name}: ${cssOklch(t.srgb)} is outside sRGB`);
    if (!inP3(t.p3)) failures.push(`--${t.name}: ${cssOklch(t.p3)} is outside Display P3`);
    if (!t.text) continue;
    t.contrast = Object.fromEntries(TEXT_SURFACES.map((s) => [s, round(Math.min(contrast(t.p3, lookup[prefix + s].p3), contrast(t.srgb, lookup[prefix + s].srgb)))]));
    t.minContrast = Math.min(...Object.values(t.contrast));
    if (t.minContrast < MIN_TEXT_CONTRAST) failures.push(`--${t.name} reaches only ${t.minContrast}:1 (${JSON.stringify(t.contrast)})`);
  }
}

const colours = TOKENS.map(describe);
const by = Object.fromEntries(colours.map((t) => [t.name, t]));
for (const t of colours) if (t.alias) by[t.alias] = t;
check(colours, by);

const paper = PAPER.map(describe);
const paperBy = Object.fromEntries(paper.map((t) => [t.name, t]));
check(paper, paperBy, 'paper-');
for (const t of colours) if (!paperBy[`paper-${t.name}`]) failures.push(`--${t.name} has no counterpart on paper`);

// ── Light ─────────────────────────────────────────────────────────────────

/** One ramp stop: a lightness, with chroma given as a fraction of the gamut maximum (`of`), a single value, or an [sRGB, P3] pair. */
function stop(spec, hue, gamut) {
  const H = spec.hue ?? hue;
  const edge = maxChroma(spec.L, H, gamut);
  const given = Array.isArray(spec.C) ? spec.C[gamut === 'p3' ? 1 : 0] : spec.C;
  return [spec.L, Math.min(spec.of === undefined ? given : spec.of * edge, edge * 0.98), H];
}

function voice(register, name, gamut, hue = HUE[name]) {
  const spec = LIGHT[register][name];
  return { rest: stop(spec.rest, hue, gamut), lit: stop(spec.lit, hue, gamut), hot: stop(spec.hot, hue, gamut), ...LIGHT.drive[name] };
}

const SAMPLES = 64;
const unit = (v) => v.map((c) => Math.min(1, Math.max(0, c)));
/** The whole ramp, from no light to the heart of it, in linear Display P3. */
const ramp = (v, peak) => Array.from({ length: SAMPLES + 1 }, (_, i) => asked(v, i / SAMPLES, peak).map((c) => round(peak > 1 ? c : Math.min(1, c), 4)));

/** Light theme: a lit lattice line darkens from the hairline colour to the voice's colour. */
function paperRamp(name) {
  const from = toLab(paperBy['paper-rule'].srgb);
  const to = toLab(paperBy[name === 'grey' ? 'paper-ink-faint' : `paper-${name}`].srgb);
  return Array.from({ length: SAMPLES + 1 }, (_, i) => {
    const t = Math.min(1, (i / SAMPLES) * 1.6);
    return oklchToLinearP3(labToLch(from.map((c, j) => c + (to[j] - c) * t))).map((c) => round(Math.min(1, Math.max(0, c)), 4));
  });
}

/** The ramp position where the strongest channel first reaches `target` times page white. */
function lightAt(v, target) {
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 50; i++) {
    const mid = (lo + hi) / 2;
    if (Math.max(...asked(v, mid, v.peak)) < target) lo = mid;
    else hi = mid;
  }
  return hi;
}

/** OKLCH for a colour inside the given gamut, pulled in by chroma if rounding left it a hair outside. */
function fit(linP3, gamut) {
  const lch = linearP3ToOklch(unit(linP3));
  const inside = gamut === 'p3' ? inP3 : inSrgb;
  while (!inside(lch) && lch[1] > 0) lch[1] -= 0.002;
  return lch;
}

function register(kind, name, hue = HUE[name]) {
  const p3 = voice(kind, name, 'p3', hue);
  const srgb = voice(kind, name, 'srgb', hue);
  const clipped = worstHueShift(p3);
  const out = {
    name,
    hue,
    kind,
    carrier: p3.carrier,
    heart: p3.heart,
    peak: p3.peak,
    check: { degrees: round(clipped.degrees, 1), light: clipped.light, headroom: clipped.headroom },
    css: Object.fromEntries(['rest', 'lit', 'hot'].map((key) => [key, { p3: cssOklch(p3[key]), srgb: cssOklch(srgb[key]), hex: toHex(srgb[key]) }])),
    ramp: { hdr: ramp(p3, p3.peak), p3: ramp(p3, 1), srgb: ramp(srgb, 1), paper: paperRamp(name) },
  };
  out.stops = LIGHT.stops
    .filter((target) => target <= p3.peak)
    .map((target, i) => {
      const light = lightAt(p3, target);
      const hdr = asked(p3, light, p3.peak);
      const inP3Gamut = fit(asked(p3, light, 1), 'p3');
      const inSrgbGamut = fit(asked(srgb, light, 1), 'srgb');
      return {
        n: i + 1,
        asks: target,
        light: round(light, 3),
        hdr: hdr.map((c) => round(c, 3)),
        Y: round(lumP3(hdr), 2),
        ev: round(Math.log2(lumP3(hdr)), 1),
        hue: round(linearP3ToOklch(hdr)[2], 0),
        css: { hdr: `color(display-p3-linear ${hdr.map((c) => round(c, 3)).join(' ')})`, p3: cssOklch(inP3Gamut), srgb: cssOklch(inSrgbGamut) },
        hex: toHex(inSrgbGamut),
        lch: { p3: inP3Gamut, srgb: inSrgbGamut },
      };
    });
  return out;
}

const light = {
  tolerance: LIGHT.tolerance,
  stops: LIGHT.stops,
  white: LIGHT.white,
  line: { green: register('line', 'green'), purple: register('line', 'purple'), grey: register('line', 'grey') },
  ink: { green: register('ink', 'green'), purple: register('ink', 'purple') },
  candidates: {
    green: LIGHT.candidates.green.map((hue) => register('line', 'green', hue)),
    purple: LIGHT.candidates.purple.map((hue) => register('line', 'purple', hue)),
  },
};

for (const kind of ['line', 'ink']) {
  for (const v of Object.values(light[kind])) {
    if (v.check.degrees > LIGHT.tolerance) {
      failures.push(`light.${kind}.${v.name} shifts ${v.check.degrees}\u00b0 when a display with ${v.check.headroom}x headroom clips it at light ${v.check.light}; the limit is ${LIGHT.tolerance}\u00b0`);
    }
  }
}

// Lit colours are used for text, so they must meet the contrast minimum without HDR too.
for (const v of Object.values(light.ink)) {
  for (const s of v.stops) {
    const worst = Math.min(...TEXT_SURFACES.flatMap((t) => [contrast(s.lch.p3, by[t].p3), contrast(s.lch.srgb, by[t].srgb)]));
    s.minContrast = round(worst);
    if (worst < MIN_TEXT_CONTRAST) failures.push(`--${v.name}-e${s.n} reaches only ${round(worst)}:1 without headroom`);
  }
}

/**
 * Hue shift of a colour when a display clips it, at each headroom.
 * The brand page plots this next to the kit's ramps to show what the carrier does.
 */
function clipCurve(colourAt) {
  const out = [];
  for (let headroom = 1; headroom <= 16; headroom *= 2 ** 0.25) {
    let worst = 0;
    for (let step = 0; step <= 100; step++) {
      const want = colourAt(step / 100);
      const [wL, wC, wH] = linearP3ToOklch(want);
      if (wC / wL < 0.05) continue;
      const [gL, gC, gH] = linearP3ToOklch(want.map((c) => Math.min(c, headroom)));
      if (gC / gL < 0.05) continue;
      const d = Math.abs(wH - gH) % 360;
      worst = Math.max(worst, d > 180 ? 360 - d : d);
    }
    out.push([round(headroom, 3), round(worst, 2)]);
  }
  return out;
}

const curveOf = (kind, name) => {
  const v = voice(kind, name, 'p3');
  return clipCurve((l) => asked(v, l, v.peak));
};
/** The naive approach, for comparison: multiply the base colour. */
const naive = (name) => {
  const base = oklchToLinearP3(by[name].p3);
  const scale = 8 / Math.max(...base);
  return clipCurve((l) => base.map((c) => c * (1 + (scale - 1) * l)));
};
light.curves = {
  'green line': curveOf('line', 'green'),
  'green ink': curveOf('ink', 'green'),
  'purple line': curveOf('line', 'purple'),
  'purple ink': curveOf('ink', 'purple'),
  'green, multiplied': naive('green'),
  'purple, multiplied': naive('purple'),
};

if (failures.length) {
  console.error('Kit build failed:\n  ' + failures.join('\n  '));
  process.exit(1);
}

// ── Custom properties ─────────────────────────────────────────────────────

const value = (t, key) => (t.alpha === 1 ? t.css[key] : t.css[key].replace(')', ` / ${t.alpha})`));
const decl = (list, key, indent = '  ', name = (t) => t.name) => list.map((t) => `${indent}--${name(t)}: ${value(t, key)};`).join('\n');
const vars = (prefix, map, indent = '  ') =>
  Object.entries(map)
    .map(([k, v]) => `${indent}--${prefix}${k.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase())}: ${v};`)
    .join('\n');
const emit = (key, indent = '  ') =>
  Object.values(light.ink)
    .flatMap((v) => v.stops.map((s) => `${indent}--${v.name}-e${s.n}: ${s.css[key]};`))
    .join('\n');

/** Page white raised into HDR. Used for a page's display line on displays with headroom. */
const whiteLit = (() => {
  const base = by['ink-strong'].lin.p3;
  const scale = LIGHT.white / Math.max(...base);
  return `color(display-p3-linear ${base.map((c) => round(c * scale, 3)).join(' ')})`;
})();

/** On HDR displays green and purple are above page white everywhere, with brighter steps for hover and press. */
const lit = (indent) => `${emit('hdr', indent)}
${indent}--ink-e1: ${whiteLit};
${indent}--key-on: var(--key);
${indent}--live: var(--green-e1);
${indent}--live-lit: var(--green-e2);
${indent}--live-hot: var(--green-e3);
${indent}--fixed: var(--purple-e1);
${indent}--fixed-lit: var(--purple-e2);
${indent}--display-ink: var(--ink-e1);
${indent}--syn-keyword: var(--green-e1);
${indent}--syn-type: var(--purple-e1);`;

/**
 * A 2 x 2 transparent PNG tagged BT.2020 PQ (cICP 9, 16, 0, 1). It draws
 * nothing. Its presence in a layer is what makes Chrome raster that layer in
 * extended range, so CSS colours above 1 reach the panel. See chapter 07.
 */
const KEY = 'iVBORw0KGgoAAAANSUhEUgAAAAIAAAACEAYAAAAiJtFnAAAABGNJQ1AJEAABTSMj/gAAAAtJREFUeNpjYCAEAAAiAAHNHFY8AAAAAElFTkSuQmCC';

const embedded = (file) => `url("data:font/woff2;base64,${readFileSync(join(here, 'fonts', file)).toString('base64')}")`;
const served = (file) => `url("/fonts/${file}")`;
/** Characters in the Greek subset. Used as its unicode-range, so the font loads only when one of them appears. */
const GREEK = 'U+0391-03A1, U+03A3-03A9, U+03B1-03C9, U+03D5-03D6, U+2102, U+210D, U+2115, U+2119-211A, U+211D, U+2124, U+1D538-1D539, U+1D53B-1D53E, U+1D540-1D544, U+1D546, U+1D54A-1D550, U+1D552-1D56B';


/**
 * The math font: a JetBrains Mono subset of 593 characters at weights 400 to 700.
 * Only the sites load it. The brand page shows math as an image and does not embed it.
 *
 *   fonttools varLib.instancer JetBrainsMono[-Italic]-VF.ttf wght=400:700
 *   pyftsubset --layout-features=calt,ccmp,locl,mark,mkmk,kern --flavor=woff2 --unicodes=<Basic Latin, Greek,
 *     accents, General Punctuation, Letterlike, Arrows, Mathematical Operators, Technical, Geometric Shapes,
 *     the supplemental arrows and operators, and the double-struck letters>
 */
const MATH_FACES = `@font-face { font-family: "JetBrains Mono Math"; font-style: normal; font-weight: 400 700; font-display: swap; src: ${served('jetbrains-mono/JetBrainsMono-Math-VF.woff2')} format("woff2"); }
@font-face { font-family: "JetBrains Mono Math"; font-style: italic; font-weight: 400 700; font-display: swap; src: ${served('jetbrains-mono/JetBrainsMono-Math-Italic-VF.woff2')} format("woff2"); }
`;

/** The kit's custom properties. `font` maps a font file to a URL: a data URI for the brand page, a /fonts/ path for the sites. */
const tokensCssWith = (font, math = '') => `/* Generated by design/build.mjs from design/tokens.mjs. Do not edit by hand. */

@font-face { font-family: "Obel Mono"; font-style: normal; font-weight: 100 900; font-display: swap; src: ${font('obel-mono/ObelMono-VF.woff2')} format("woff2"); }
@font-face { font-family: "Obel Mono"; font-style: italic; font-weight: 100 900; font-display: swap; src: ${font('obel-mono/ObelMono-Italic-VF.woff2')} format("woff2"); }
/* Obel Mono has no Greek or double-struck letters. This JetBrains Mono subset has the same 0.6 em advance and is limited to those code points. */
@font-face { font-family: "JetBrains Mono Greek"; font-style: normal; font-weight: 100 800; font-display: swap; src: ${font('jetbrains-mono/JetBrainsMono-Greek-VF.woff2')} format("woff2"); unicode-range: ${GREEK}; }
@font-face { font-family: "JetBrains Mono Greek"; font-style: italic; font-weight: 100 800; font-display: swap; src: ${font('jetbrains-mono/JetBrainsMono-Greek-Italic-VF.woff2')} format("woff2"); unicode-range: ${GREEK}; }
${math}
:root {
  color-scheme: dark;

  /* Colour, sRGB first. */
${decl(colours, 'srgb')}
  --well: var(--tone-0);
  --ground: var(--tone-1);
  --sheet: var(--tone-2);

  /* Lit steps on displays without HDR: lighter versions of the same colour. */
${emit('srgb')}
  --ink-e1: var(--ink-strong);
  --key: url("data:image/png;base64,${KEY}");

  /* Semantic names. Green marks interactive and current things. Purple marks indices and references. */
  --live: var(--green);
  --live-lit: var(--green-e1);
  --live-hot: var(--green-e2);
  --fixed: var(--purple);
  --fixed-lit: var(--purple-e1);
  --display-ink: var(--ink-strong);

  /* Type */
  --font: ${TYPE.family};
  --font-math: ${TYPE.math};
${vars('weight-', TYPE.weight)}
${vars('text-', TYPE.size)}
${vars('leading-', TYPE.leading)}
${vars('track-', TYPE.tracking)}
${vars('ratio-', TYPE.ratio)}
  --measure: ${TYPE.measure};

  /* Space: block distances. Inline distances are whole characters, in ch. */
${vars('space-', SPACE)}

  /* Shape */
${vars('', SHAPE)}

  /* Motion */
${vars('dur-', MOTION.duration)}
${vars('ease-', MOTION.ease)}
}

/* Wide gamut: only what leaves sRGB is restated. */
@media (color-gamut: p3) {
  :root {
${decl(colours.filter((t) => t.wide), 'p3', '    ')}
${emit('p3', '    ')}
  }
}

/* HDR: the three steps, in multiples of page white, and green and purple raised onto them.
   Only where the browser renders CSS colours above 1. Safari and Firefox match
   (dynamic-range: high) on an HDR display but clamp such colours, and older
   Safari rejects display-p3-linear, which would leave these properties invalid. */
@supports (dynamic-range-limit: no-limit) and (color: color(display-p3-linear 1 1 1)) {
  @media (dynamic-range: high) {
    :root:not([data-light="off"]) {
${lit('      ')}
    }
  }
  :root[data-light="on"] {
${lit('    ')}
  }
}

@media (prefers-reduced-motion: reduce) {
  :root { --dur-press: 0ms; --dur-move: 0ms; --dur-sheet: 0ms; }
}

/* The light theme, named paper. Same tokens with light values and no HDR.
   Set on the root by the theme switch, or on any element with the .paper class.
   Also used for print: build.mjs repeats this block under @media print. */
:root[data-theme="paper"],
.paper {
  color-scheme: light;
${decl(paper, 'srgb', '  ', (t) => t.for)}
  /* Aliases are redeclared here. Otherwise they keep the dark values resolved at the root. */
  --well: var(--tone-0);
  --ground: var(--tone-1);
  --sheet: var(--tone-2);
  --green-e1: var(--green);
  --green-e2: var(--green);
  --green-e3: var(--green);
  --purple-e1: var(--purple);
  --purple-e2: var(--purple);
  --purple-e3: var(--purple);
  --ink-e1: var(--ink-strong);
  --key-on: none;
  --live: var(--green);
  --live-lit: var(--green);
  --live-hot: var(--ink-strong);
  --fixed: var(--purple);
  --fixed-lit: var(--purple);
  --display-ink: var(--ink-strong);
}
`;

/** Print uses the light theme: repeats the paper block for the root under @media print. */
const withPrint = (css) => {
  const start = css.indexOf(':root[data-theme="paper"],');
  const block = css.slice(css.indexOf('{', start), css.indexOf('\n}\n', start) + 2);
  return `${css}\n@media print {\n  :root ${block.replace(/\n/g, '\n  ')}\n}\n`;
};

// ── The mark, as a drawing ────────────────────────────────────────────────

const hexPoints = (cx, cy, r) =>
  Array.from({ length: 6 }, (_, i) => {
    const a = ((-90 + 60 * i) * Math.PI) / 180;
    return `${round(cx + r * Math.cos(a))},${round(cy + r * Math.sin(a))}`;
  }).join(' ');

/** The favicon SVG: the small version of the mark, coloured for the browser's light or dark scheme. */
const faviconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><style>.r{fill:none;stroke:${light.ink.green.stops[0].hex};stroke-width:${MARK.small.rim.stroke}}.c{fill:${by.purple.hex}}@media(prefers-color-scheme:light){.r{stroke:${paperBy['paper-green'].hex}}.c{fill:${paperBy['paper-purple'].hex}}}</style><polygon class="c" points="${hexPoints(12 + MARK.small.core.shift[0], 12, MARK.small.core.r)}"/><polygon class="r" points="${hexPoints(12, 12, MARK.small.rim.r)}"/></svg>
`;

// ── Data for the brand page and light.js ──────────────────────────────────

/** A lattice line colour as hex: the sRGB ramp at `lightValue`, scaled by `keep`. Used for static images. */
function lineHex(name, lightValue, keep = 1) {
  const table = light.line[name].ramp.srgb;
  const at = Math.min(1, Math.max(0, lightValue)) * SAMPLES;
  const i = Math.min(SAMPLES - 1, Math.floor(at));
  const t = at - i;
  const ground = by.ground.lin.srgb;
  const lin = table[i].map((c, j) => (c + (table[i + 1][j] - c) * t) * keep + ground[j] * (1 - keep));
  return toHex(linearP3ToOklch(lin));
}

const asset = (file) => `data:image/webp;base64,${readFileSync(join(here, 'brand/assets', file)).toString('base64')}`;

const k = {
  doc: DOC,
  assets: { prb: asset('prb.webp'), math: asset('math.webp') },
  lineHex,
  hue: HUE,
  colours,
  by,
  paper,
  paperBy,
  light,
  whiteLit,
  type: TYPE,
  space: SPACE,
  shape: SHAPE,
  motion: MOTION,
  mark: MARK,
  lattice: LATTICE,
  textSurfaces: TEXT_SURFACES,
  minContrast: MIN_TEXT_CONTRAST,
};

/** Everything light.js needs: lattice geometry and each voice's colour ramp per display type. */
const lightData = {
  lattice: LATTICE,
  light: { line: Object.fromEntries(Object.values(light.line).map((v) => [v.name, v.ramp])) },
};

const tables = (v) => ({ ...v.ramp, stops: v.stops.map((s) => ({ hdr: s.hdr, p3: oklchToLinearP3(s.lch.p3).map((c) => round(c, 4)), srgb: oklchToLinearP3(s.lch.srgb).map((c) => round(c, 4)) })) });
const docKit = {
  ...lightData,
  light: {
    line: { green: tables(light.line.green), purple: tables(light.line.purple), grey: tables(light.line.grey) },
    ink: { green: tables(light.ink.green), purple: tables(light.ink.purple) },
    candidates: {
      green: light.candidates.green.map((v) => ({ hue: v.hue, ...tables(v) })),
      purple: light.candidates.purple.map((v) => ({ hue: v.hue, ...tables(v) })),
    },
  },
  tokens: Object.fromEntries(colours.map((t) => [t.name, { srgb: t.lin.srgb, p3: t.lin.p3 }])),
};

// ── Write ─────────────────────────────────────────────────────────────────

const read = (file) => readFileSync(join(here, file), 'utf8');
const write = (file, body) => {
  mkdirSync(dirname(join(repo, file)), { recursive: true });
  writeFileSync(join(repo, file), body);
};

write('design/tokens.css', withPrint(tokensCssWith(served, MATH_FACES)));
write('design/light-data.json', JSON.stringify(lightData) + '\n');
// The mark's two versions as polygon points, so a site can draw it without loading the other tokens.
const markCentre = MARK.grid / 2;
write(
  'design/mark.json',
  JSON.stringify(
    {
      grid: MARK.grid,
      full: { rim: hexPoints(markCentre, markCentre, MARK.rim.r), ring: hexPoints(markCentre + MARK.ring.shift[0], markCentre + MARK.ring.shift[1], MARK.ring.r) },
      small: { rim: hexPoints(markCentre, markCentre, MARK.small.rim.r), core: hexPoints(markCentre + MARK.small.core.shift[0], markCentre + MARK.small.core.shift[1], MARK.small.core.r) },
      ground: by.ground.hex,
      paper: paperBy['paper-tone-1'].hex,
    },
    null,
    2,
  ) + '\n',
);
write(
  'design/tokens.json',
  JSON.stringify(
    {
      generated: 'design/build.mjs',
      doc: DOC,
      hue: HUE,
      minTextContrast: MIN_TEXT_CONTRAST,
      colours: colours.map(({ name, alias, group, role, text, alpha, css, hex, contrast: ratios, ev }) => ({ name, alias, group, role, text: Boolean(text), alpha, srgb: css.srgb, p3: css.p3, hex, stops: ev, contrast: ratios })),
      paper: paper.map((t) => ({ name: t.for, role: t.role, text: Boolean(t.text), alpha: t.alpha, srgb: t.css.srgb, hex: t.hex, contrast: t.contrast })),
      light: {
        tolerance: light.tolerance,
        stops: light.stops,
        white: { asks: light.white, hdr: whiteLit },
        ink: Object.fromEntries(Object.values(light.ink).map((v) => [v.name, { hue: v.hue, carrier: v.carrier, heart: v.heart, peak: v.peak, worstHueShift: v.check, stops: v.stops.map(({ n, asks, Y, css, hex }) => ({ n, asks, luminance: Y, ...css, hex })) }])),
        line: Object.fromEntries(Object.values(light.line).map((v) => [v.name, { hue: v.hue, carrier: v.carrier, heart: v.heart, peak: v.peak, worstHueShift: v.check, rest: v.css.rest, lit: v.css.lit, hot: v.css.hot }])),
      },
      type: TYPE,
      space: SPACE,
      shape: SHAPE,
      motion: MOTION,
      mark: MARK,
      lattice: LATTICE,
    },
    null,
    2,
  ) + '\n',
);

// Copy the fonts and their licences into each site's public folder.
for (const site of ['public', 'blog/public']) {
  rmSync(join(repo, site, 'fonts'), { recursive: true, force: true });
  cpSync(join(here, 'fonts'), join(repo, site, 'fonts'), { recursive: true });
  write(`${site}/favicon.svg`, faviconSvg);
}

// The brand page: one self-contained file with fonts and light.js inlined.
let figures = 0;
const body = page(k).replace(/\{\{fig\}\}/g, () => String(++figures).padStart(2, '0'));
const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="dark">
<title>${DOC.id} \u00b7 Brand foundation \u00b7 tbritt.xyz</title>
<meta name="description" content="Brand foundation for tbritt.xyz and blogs.tbritt.xyz: mark, colour, type, light and geometry.">
<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,${encodeURIComponent(faviconSvg.trim())}">
<style>
${tokensCssWith(embedded)}
${read('kit.css')}
${read('brand/src/document.css')}
</style>
</head>
${body}
<script type="application/json" id="kit">${JSON.stringify(docKit)}</script>
<script>
(() => {
${read('light.js').replace(/^export /gm, '')}
${read('brand/src/client.js')}
})();
</script>
</html>
`;
write('design/brand/brand_foundation.html', html);

// The link-preview pages, 1200 by 630. design/brand/og.mjs screenshots them into og.png.
for (const [file, site] of [
  ['og-portfolio', 'tbritt.xyz'],
  ['og-notes', 'blogs.tbritt.xyz'],
]) {
  write(
    `design/brand/${file}.html`,
    `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>${site}</title>
<style>
${tokensCssWith(embedded)}
${read('kit.css')}
${read('brand/src/document.css')}
html { font-size: 100%; }
body { width: 1200px; height: 630px; overflow: hidden; }
</style>
<body>${og(k, site)}</body>
</html>
`,
  );
}

// ── Report ────────────────────────────────────────────────────────────────
const worst = [...colours, ...paper].filter((t) => t.text).sort((a, b) => a.minContrast - b.minContrast)[0];
console.log(`${DOC.id} rev ${DOC.rev}: ${colours.length} colours and ${paper.length} on paper, lowest text contrast --${worst.name} at ${worst.minContrast}:1; document ${(html.length / 1024).toFixed(0)} KB, ${figures} figures`);
for (const kind of ['line', 'ink']) {
  for (const v of Object.values(light[kind])) {
    if (!v.stops.length) continue;
    console.log(`  ${kind} ${v.name}`.padEnd(15) + v.stops.map((s) => `+${s.n} ${s.css.hdr.replace('color(display-p3-linear ', '').replace(')', '')} (${s.Y}x)`).join('  ') + `  worst hue shift ${v.check.degrees}\u00b0`);
  }
}
