/**
 * Design tokens for tbritt.xyz and blogs.tbritt.xyz. This file is the source
 * of truth.
 *
 * `node design/build.mjs` generates everything the sites and the brand page use
 * from it: tokens.css, tokens.json, light-data.json, mark.json, the favicon and
 * brand/brand_foundation.html.
 *
 * Colours are defined in OKLCH, once for sRGB and once for Display P3 where P3
 * allows more chroma. HDR is defined as one ramp per voice, sampled at three
 * stops above page white.
 */

export const DOC = { id: 'TB-FND-01', rev: '1.1', year: 2026, status: 'Signed off' };

/** One hue for each voice. Ink and light share it. */
export const HUE = { green: 158, purple: 302, grey: 288 };

const same = (L, C, H) => ({ srgb: [L, C, H], p3: [L, C, H] });
/** Same lightness and hue on every display; more chroma where P3 can show it. */
const wide = (L, C, Cp3, H) => ({ srgb: [L, C, H], p3: [L, Cp3, H] });

const { green: G, purple: P, grey: N } = HUE;

export const TOKENS = [
  // ── Tone: five steps of one grey. Three are surfaces; the next step up is hover, two up is pressed.
  { name: 'tone-0', alias: 'well', group: 'tone', role: 'Well. Let into the page: figures, code, fields', ...same(0.115, 0.008, N) },
  { name: 'tone-1', alias: 'ground', group: 'tone', role: 'Ground. The page', ...same(0.15, 0.008, N) },
  { name: 'tone-2', alias: 'sheet', group: 'tone', role: 'Sheet. In front of something: bar, dialog, menu', ...same(0.19, 0.018, N) },
  { name: 'tone-3', group: 'tone', role: 'One step above a sheet: hover', ...same(0.225, 0.022, N) },
  { name: 'tone-4', group: 'tone', role: 'Two steps above a sheet: pressed', ...same(0.265, 0.026, N) },
  { name: 'scrim', group: 'tone', role: 'Behind a dialog: the page, dimmed', alpha: 0.86, ...same(0.115, 0.008, N) },
  { name: 'printed', group: 'tone', role: 'The white a figure was printed on', ...same(0.975, 0.004, N) },

  // ── Rule: the two border greys.
  { name: 'rule', group: 'rule', role: 'Hairline. Between rows, round a well', ...same(0.3, 0.03, N) },
  { name: 'rule-strong', group: 'rule', role: 'Strong rule. Closes a head, edges a sheet, outlines a control', ...same(0.46, 0.036, N) },

  // ── Ink: text greys. Each has at least 4.5:1 contrast on every tone above.
  { name: 'ink-faint', group: 'ink', role: 'Labels, metadata, comments', text: true, ...same(0.7, 0.028, N) },
  { name: 'ink-muted', group: 'ink', role: 'Secondary text', text: true, ...same(0.8, 0.02, N) },
  { name: 'ink', group: 'ink', role: 'Body text', text: true, ...same(0.91, 0.01, N) },
  { name: 'ink-strong', group: 'ink', role: 'Headings, values. The page\u2019s white', text: true, ...same(0.975, 0.004, N) },

  // ── Green: interactive and current. Links, focus, the current item, the primary action.
  { name: 'green', group: 'green', role: 'Links, the mark on a live item', text: true, ...wide(0.78, 0.12, 0.14, G) },
  { name: 'green-deep', group: 'green', role: 'A link\u2019s rule at rest', ...same(0.46, 0.085, G) },
  { name: 'green-wash', group: 'green', role: 'Selection, added lines', ...same(0.25, 0.04, G) },

  // ── Purple: indices and references. Never used for an action.
  { name: 'purple', group: 'purple', role: 'Indices, figure and footnote numbers', text: true, ...wide(0.74, 0.14, 0.16, P) },
  { name: 'purple-deep', group: 'purple', role: 'A quotation\u2019s rule, study on a timeline', ...wide(0.44, 0.14, 0.16, P) },
  { name: 'purple-wash', group: 'purple', role: 'Shadowed fill', ...same(0.23, 0.06, P) },

  // ── Status: errors and warnings only.
  { name: 'danger', group: 'status', role: 'Errors, removed lines', text: true, ...same(0.74, 0.13, 25) },
  { name: 'danger-wash', group: 'status', role: 'Error fill', ...same(0.25, 0.05, 25) },
  { name: 'warn', group: 'status', role: 'Warnings, pending', text: true, ...same(0.84, 0.11, 85) },

  // ── Syntax: the two voices again, plus one warm tone for strings.
  { name: 'syn-keyword', group: 'syntax', role: 'Keywords, control flow', text: true, ...wide(0.78, 0.12, 0.14, G) },
  { name: 'syn-type', group: 'syntax', role: 'Types, traits', text: true, ...wide(0.78, 0.12, 0.14, P) },
  { name: 'syn-number', group: 'syntax', role: 'Numbers, constants', text: true, ...same(0.88, 0.08, G) },
  { name: 'syn-string', group: 'syntax', role: 'Strings', text: true, ...same(0.85, 0.05, 85) },
  { name: 'syn-fn', group: 'syntax', role: 'Function names', text: true, ...same(0.975, 0.004, N) },
  { name: 'syn-punct', group: 'syntax', role: 'Punctuation, operators', text: true, ...same(0.8, 0.015, N) },
  { name: 'syn-comment', group: 'syntax', role: 'Comments, set in italic', text: true, ...same(0.7, 0.02, N) },
];

/** Backgrounds that text can appear on. The build fails if any text colour is under 4.5:1 on one of them. */
export const TEXT_SURFACES = ['tone-0', 'tone-1', 'tone-2', 'tone-3', 'tone-4'];
export const MIN_TEXT_CONTRAST = 4.5;

/**
 * Paper: the light theme. Used by the theme switch on Notes and in the research
 * dialogs, and for print. Each token above has one counterpart here, linked by
 * `for`. The build fails if one is missing or if text is under 4.5:1 on any
 * light background. The light theme has no HDR.
 */
export const PAPER = [
  { for: 'tone-0', role: 'Well: figures, code, fields', ...same(0.935, 0.01, 95) },
  { for: 'tone-1', role: 'Ground: the sheet of paper', ...same(0.968, 0.008, 95) },
  { for: 'tone-2', role: 'Sheet: bar, dialog, menu', ...same(0.988, 0.005, 95) },
  { for: 'tone-3', role: 'Hover', ...same(0.925, 0.012, 95) },
  { for: 'tone-4', role: 'Pressed', ...same(0.895, 0.014, 95) },
  { for: 'scrim', role: 'Behind a dialog', alpha: 0.5, ...same(0.17, 0.025, N) },
  { for: 'printed', role: 'The white a figure was printed on', ...same(0.988, 0.005, 95) },
  { for: 'rule', role: 'Hairline', ...same(0.84, 0.012, N) },
  { for: 'rule-strong', role: 'Strong rule', ...same(0.56, 0.03, N) },
  { for: 'ink-faint', role: 'Labels, metadata', text: true, ...same(0.47, 0.03, N) },
  { for: 'ink-muted', role: 'Secondary text', text: true, ...same(0.4, 0.03, N) },
  { for: 'ink', role: 'Body text', text: true, ...same(0.27, 0.03, N) },
  { for: 'ink-strong', role: 'Headings, values', text: true, ...same(0.17, 0.025, N) },
  { for: 'green', role: 'Links, the present', text: true, ...same(0.42, 0.095, G) },
  { for: 'green-deep', role: 'A link\u2019s rule at rest', ...same(0.72, 0.07, G) },
  { for: 'green-wash', role: 'Selection, added lines', ...same(0.93, 0.04, G) },
  { for: 'purple', role: 'Indices', text: true, ...same(0.42, 0.17, P) },
  { for: 'purple-deep', role: 'A quotation\u2019s rule', ...same(0.62, 0.12, P) },
  { for: 'purple-wash', role: 'Shadowed fill', ...same(0.93, 0.03, P) },
  { for: 'danger', role: 'Errors', text: true, ...same(0.47, 0.17, 25) },
  { for: 'danger-wash', role: 'Error fill', ...same(0.93, 0.03, 25) },
  { for: 'warn', role: 'Warnings, pending', text: true, ...same(0.47, 0.1, 70) },
  { for: 'syn-keyword', role: 'Keywords', text: true, ...same(0.42, 0.095, G) },
  { for: 'syn-type', role: 'Types', text: true, ...same(0.42, 0.17, P) },
  { for: 'syn-number', role: 'Numbers', text: true, ...same(0.36, 0.06, G) },
  { for: 'syn-string', role: 'Strings', text: true, ...same(0.42, 0.08, 60) },
  { for: 'syn-fn', role: 'Function names', text: true, ...same(0.17, 0.025, N) },
  { for: 'syn-punct', role: 'Punctuation', text: true, ...same(0.4, 0.03, N) },
  { for: 'syn-comment', role: 'Comments', text: true, ...same(0.47, 0.03, N) },
].map((t) => ({ name: `paper-${t.for}`, ...t }));

/**
 * HDR light.
 *
 * Each voice has one ramp from 0 (unlit) to 1 (full light): `rest` when unlit,
 * `lit` at full colour, `hot` at the pale centre. These three are SDR colours
 * and are all that a display without headroom shows.
 *
 * With headroom, more is added on top, in multiples of page white. `peak` is the
 * maximum channel value. The extra is added along `carrier`, and near full light
 * the pale `heart` colour fills in underneath.
 *
 * The carrier is chosen so that clipping cannot change the hue. For green it is
 * the display's green primary. No purple has that property, because blue clips
 * first while red keeps rising, so the purple carrier is shifted toward magenta,
 * which is where a clipped purple ends up anyway.
 *
 * The build clips every step of each ramp at each headroom from 1x to 16x and
 * fails if any step shifts hue by more than `tolerance` degrees.
 */
/** Green text colour at rest, lit and hot. The lattice's green line uses the same three. */
const GREEN_INK = { rest: { L: 0.78, C: [0.12, 0.14] }, lit: { L: 0.87, C: [0.12, 0.145] }, hot: { L: 0.955, C: [0.085, 0.085], hue: 146 } };

export const LIGHT = {
  /**
   * Maximum hue shift, in degrees, allowed when a colour is clipped. It was 12
   * until purple 302 was chosen on the XDR panel. That purple shifts 13.3.
   */
  tolerance: 14,
  /** The three HDR steps, as maximum channel values. Each step doubles the last. */
  stops: [2, 4, 8],
  /** Peak for a page's display line, in neutral white. */
  white: 2,
  /** HDR drive per voice. Shared by line and ink. */
  drive: {
    green: { carrier: [0, 1, 0], heart: [0.72, 1, 0.72], peak: 8 },
    purple: { carrier: [0.85, 0, 1], heart: [1, 0.7, 1], peak: 8 },
    /** Grey lattice cells light up white, at half the peak because white uses all three channels. */
    grey: { carrier: [1, 1, 1], heart: [1, 1, 1], peak: 4 },
  },
  /**
   * Line: lattice colours. Dark at rest. `of` is a fraction of the gamut's
   * maximum chroma at that lightness. A pair is a chroma for sRGB and one for
   * Display P3.
   *
   * Green matches the text green, so a lit line and lit text are the same colour:
   * the same lit and hot stops as the ink below, and at rest the same hue and
   * chroma-to-lightness ratio at a lower lightness.
   */
  line: {
    green: { ...GREEN_INK, rest: { L: 0.5, C: [0.077, 0.09] } },
    purple: { rest: { L: 0.36, of: 0.88 }, lit: { L: 0.58, of: 0.97 }, hot: { L: 0.9, C: 0.1, hue: 324 } },
    grey: { rest: { L: 0.4, C: 0.04 }, lit: { L: 0.7, C: 0.035 }, hot: { L: 0.8, C: 0.03 } },
  },
  /** Ink: text and borders. Rest is the base colour, so lit ink is the same colour, brighter. */
  ink: {
    green: GREEN_INK,
    purple: { rest: { L: 0.74, C: [0.14, 0.16] }, lit: { L: 0.82, C: [0.095, 0.1] }, hot: { L: 0.9, C: [0.1, 0.1], hue: 324 } },
  },
  /** The hues that were offered on the XDR panel. 158 and 302 were chosen. */
  candidates: { green: [150, 158, 163], purple: [302, 310, 318] },
};

export const TYPE = {
  // The JetBrains Mono Greek subset comes first and is limited by unicode-range to Greek and double-struck letters,
  // so all Greek renders in one design. Obel Mono has its own pi and omega, which would otherwise mix with JetBrains'
  // rho and sigma. The subset has no space character, so `ch` units still come from Obel Mono.
  family: `"JetBrains Mono Greek", "Obel Mono", ui-monospace, "SF Mono", Menlo, Consolas, monospace`,
  // Math uses JetBrains Mono, upright and italic. KaTeX handles layout, and KaTeX's fonts are the fallback for glyphs
  // JetBrains Mono lacks.
  math: `"JetBrains Mono Math", KaTeX_Main, "Obel Mono", monospace`,
  /** Every Obel weight has the same 0.6 em advance, so weight can change without reflow. */
  weight: { light: 300, body: 400, medium: 500, strong: 650, display: 760 },
  /** The type scale. Each size has one use. */
  size: {
    xs: '0.75rem',
    sm: '0.8125rem',
    base: '0.9375rem',
    body: '1rem',
    lg: '1.125rem',
    xl: '1.375rem',
    '2xl': '1.75rem',
    '3xl': 'clamp(1.875rem, 1.1rem + 2.2vw, 2.75rem)',
    'display-2': 'clamp(1.625rem, 0.75rem + 3.9vw, 3.75rem)',
    display: 'clamp(2.125rem, 0.6rem + 6.6vw, 5.5rem)',
  },
  jobs: {
    xs: ['Label', 500, 'Capitals, tracked. Names the thing beneath or beside it'],
    sm: ['Small', 400, 'Notes, metadata, captions'],
    base: ['Body', 400, 'Interface text. 650 for values'],
    body: ['Reading', 400, 'Long text, 68 characters to the line'],
    lg: ['Lead', 400, 'The opening paragraph'],
    xl: ['Title', 650, 'Section and block titles'],
    '2xl': ['Heading', 650, 'A chapter\u2019s sentence. A dialog\u2019s title'],
    '3xl': ['Headline', 650, 'A note\u2019s title'],
    'display-2': ['Display 2', 300, 'The second large line a page may have: the email address, a document\u2019s first line'],
    display: ['Display', 760, 'The name. One per page'],
  },
  leading: { flat: 1, tight: 1.12, snug: 1.35, loose: 1.6, body: 1.7 },
  /** Sizes relative to the surrounding text. */
  ratio: { degree: 0.4, script: 0.72, inset: 0.78 },
  tracking: { label: '0.09em', body: '0', title: '-0.02em', display: '-0.055em' },
  measure: '68ch',
};

/** Block distances. Inline distances are whole characters and are written in ch. */
export const SPACE = { 1: '0.25rem', 2: '0.5rem', 3: '0.75rem', 4: '1rem', 5: '1.5rem', 6: '2rem', 7: '3rem', 8: '4rem', 9: '6rem' };

export const SHAPE = {
  'rule-w': '1px',
  'mark-w': '2px',
  radius: '0',
  /** Minimum touch target size. */
  target: '2.75rem',
  gutter: 'clamp(1.125rem, 3.4vw, 4rem)',
  bar: '3.5rem',
  shell: '82rem',
};

export const MOTION = {
  duration: { press: '110ms', move: '220ms', sheet: '420ms' },
  ease: { out: 'cubic-bezier(0.2, 0.8, 0.2, 1)', inOut: 'cubic-bezier(0.6, 0, 0.2, 1)' },
};

/** The mark, on a 24-unit grid, point up. The ring is offset one unit to the left. */
export const MARK = {
  grid: 24,
  rim: { r: 10, stroke: 2 },
  ring: { r: 5.5, stroke: 1.25, shift: [-1, 0] },
  /** Below 24 px the ring becomes a solid core and the rim thickens. */
  small: { rim: { r: 9.5, stroke: 3 }, core: { r: 3.25, shift: [-1, 0] } },
  clear: 6,
};

/** The lattice: one cell, tessellated. Lengths are shares of a cell's circumradius. */
export const LATTICE = {
  /** A cell's width in rem: on a wide screen, on a narrow one. */
  cell: { wide: 14, narrow: 9 },
  inset: 0.94,
  rings: 4,
  step: 0.16,
  weight: 0.028,
  /** Rim first, then each ring inward: how heavy the line is, how much of its colour it keeps, how much of the light it takes. */
  ringWeight: [1, 0.5, 0.42, 0.35, 0.29],
  ringKeep: [1, 0.66, 0.5, 0.38, 0.28],
  ringShare: [1, 0.74, 0.58, 0.44, 0.34],
  /** How far the light reaches, in cell widths. */
  reach: 1.35,
  /** Idle waves: one every `every` seconds, at `strength` times the light of a press. */
  wave: { every: 5.5, strength: 0.6 },
  /** Maximum ring offset, as a fraction of the gap to the next ring out. */
  lean: 0.78,
};
