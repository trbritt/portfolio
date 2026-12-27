/**
 * Colour maths for the kit: OKLCH in, sRGB and Display P3 out.
 *
 * Every colour the kit emits is computed here, so gamut limits, sRGB fallbacks
 * and contrast figures always match the shipped CSS. No dependencies.
 */

const rad = (deg) => (deg * Math.PI) / 180;

/** OKLCH -> linear-light sRGB. Components may leave [0, 1]: that means out of gamut. */
export function oklchToLinearSrgb([L, C, H]) {
  const a = C * Math.cos(rad(H));
  const b = C * Math.sin(rad(H));
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

// linear sRGB -> XYZ (D65) -> linear Display P3
const SRGB_TO_XYZ = [
  [0.4123907993, 0.3575843394, 0.1804807884],
  [0.2126390059, 0.7151686788, 0.0721923154],
  [0.0193308187, 0.1191947798, 0.9505321522],
];
const XYZ_TO_P3 = [
  [2.4934969119, -0.9313836179, -0.4027107845],
  [-0.8294889696, 1.7626640603, 0.0236246858],
  [0.0358458302, -0.0761723893, 0.956884524],
];
const mul = (M, v) => M.map((row) => row[0] * v[0] + row[1] * v[1] + row[2] * v[2]);

export function oklchToLinearP3(lch) {
  return mul(XYZ_TO_P3, mul(SRGB_TO_XYZ, oklchToLinearSrgb(lch)));
}

const P3_TO_XYZ = [
  [0.4865709486482162, 0.26566769316909306, 0.1982172852343625],
  [0.2289745640697488, 0.6917385218365064, 0.079286914093745],
  [0, 0.04511338185890264, 1.043944368900976],
];
const XYZ_TO_LMS = [
  [0.8189330101, 0.3618667424, -0.1288597137],
  [0.0329845436, 0.9293118715, 0.0361456387],
  [0.0482003018, 0.2643662691, 0.633851707],
];
const LMS_TO_LAB = [
  [0.2104542553, 0.793617785, -0.0040720468],
  [1.9779984951, -2.428592205, 0.4505937099],
  [0.0259040371, 0.7827717662, -0.808675766],
];

/**
 * Linear-light Display P3 -> OKLCH. Components above 1 are valid: they are
 * brighter than page white and keep their hue.
 */
export function linearP3ToOklch(p3) {
  const [L, a, b] = mul(LMS_TO_LAB, mul(XYZ_TO_LMS, mul(P3_TO_XYZ, p3)).map(Math.cbrt));
  return [L, Math.hypot(a, b), ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360];
}

/** OKLCH <-> OKLab, for mixing. */
export const toLab = ([L, C, H]) => [L, C * Math.cos(rad(H)), C * Math.sin(rad(H))];
export const labToLch = ([L, a, b]) => [L, Math.hypot(a, b), ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360];

const inUnit = (v, eps = 1e-6) => v.every((x) => x >= -eps && x <= 1 + eps);
export const inSrgb = (lch) => inUnit(oklchToLinearSrgb(lch));
export const inP3 = (lch) => inUnit(oklchToLinearP3(lch));

/** Largest chroma that still fits the gamut at this lightness and hue. */
export function maxChroma(L, H, gamut) {
  const fits = gamut === 'p3' ? inP3 : inSrgb;
  let lo = 0;
  let hi = 0.5;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    if (fits([L, mid, H])) lo = mid;
    else hi = mid;
  }
  return lo;
}

/** sRGB / P3 share one transfer curve. Extended so HDR values above 1 survive. */
export function encode(v) {
  const s = Math.sign(v);
  const x = Math.abs(v);
  return s * (x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055);
}

export function toHex(lch) {
  return (
    '#' +
    oklchToLinearSrgb(lch)
      .map((c) => Math.round(Math.min(1, Math.max(0, encode(c))) * 255))
      .map((n) => n.toString(16).padStart(2, '0'))
      .join('')
  );
}

/** CIE relative luminance. Valid for colours outside sRGB too. */
export function luminance(lch) {
  const [r, g, b] = oklchToLinearSrgb(lch);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG 2 contrast ratio. */
export function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const n = (x, d) => Number(x.toFixed(d)).toString();
export const cssOklch = ([L, C, H]) => `oklch(${n(L, 3)} ${n(C, 3)} ${n(H, 1)})`;
export const cssP3 = (lch) =>
  `color(display-p3 ${oklchToLinearP3(lch)
    .map((c) => n(Math.min(1, Math.max(0, encode(c))), 4))
    .join(' ')})`;
