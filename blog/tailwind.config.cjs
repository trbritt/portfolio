// Every colour, size and distance comes from the kit's preset, which replaces
// Tailwind's own palette and scales with the tokens in design/.
const preset = require('../design/tailwind-preset.cjs');

/** @type {import('tailwindcss').Config} */
module.exports = {
  presets: [preset],
  content: ['./src/**/*.{astro,html,md,mdx,ts}'],
};
