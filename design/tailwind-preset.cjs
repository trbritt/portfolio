/**
 * The kit as a Tailwind preset for tbritt.xyz and blogs.tbritt.xyz.
 *
 * Tailwind's palette, type scale, spacing scale and radii are replaced, not
 * extended: a class such as `tw-text-gray-500` or `tw-rounded-lg` generates
 * nothing on either site. Every value is a custom property from tokens.css, and
 * the colour list is read from tokens.json, so a token added in tokens.mjs
 * becomes a utility on the next `pnpm design:build`.
 *
 * Preflight is off, because kit.css provides the reset and the components.
 * Tailwind supplies layout utilities only, under the `tw-` prefix. The prefix is
 * required: kit classes such as `contents`, `ring` and `grid` share names with
 * Tailwind utilities, and without it Tailwind would generate those utilities
 * from markup and prose.
 */
const tokens = require('./tokens.json');

const v = (name) => `var(--${name})`;
const colours = Object.fromEntries(tokens.colours.map((t) => [t.name, v(t.name)]));

/** @type {Partial<import('tailwindcss').Config>} */
module.exports = {
  prefix: 'tw-',
  corePlugins: { preflight: false },
  theme: {
    colors: {
      transparent: 'transparent',
      current: 'currentColor',
      inherit: 'inherit',
      ...colours,
      // The three surfaces by name, and what the parts are drawn with.
      well: v('well'),
      ground: v('ground'),
      sheet: v('sheet'),
      live: v('live'),
      'live-lit': v('live-lit'),
      'live-hot': v('live-hot'),
      fixed: v('fixed'),
      'fixed-lit': v('fixed-lit'),
    },
    fontFamily: { mono: [v('font')], sans: [v('font')] },
    fontSize: Object.fromEntries(Object.keys(tokens.type.size).map((k) => [k, v(`text-${k}`)])),
    fontWeight: Object.fromEntries(Object.entries(tokens.type.weight).map(([k]) => [k, v(`weight-${k}`)])),
    lineHeight: Object.fromEntries(Object.keys(tokens.type.leading).map((k) => [k, v(`leading-${k}`)])),
    letterSpacing: Object.fromEntries(Object.keys(tokens.type.tracking).map((k) => [k, v(`track-${k}`)])),
    spacing: {
      0: '0',
      px: v('rule-w'),
      ...Object.fromEntries(Object.keys(tokens.space).map((k) => [k, v(`space-${k}`)])),
      gutter: v('gutter'),
      target: v('target'),
      bar: v('bar'),
    },
    borderRadius: { none: '0', DEFAULT: '0' },
    borderWidth: { 0: '0', DEFAULT: v('rule-w'), mark: v('mark-w') },
    boxShadow: { none: 'none' },
    maxWidth: { none: 'none', full: '100%', measure: v('measure'), shell: v('shell') },
    transitionDuration: Object.fromEntries(Object.keys(tokens.motion.duration).map((k) => [k, v(`dur-${k}`)])),
    transitionTimingFunction: { out: v('ease-out'), 'in-out': v('ease-in-out') },
    screens: { sm: '36rem', md: '48rem', lg: '64rem', xl: '80rem' },
  },
};
