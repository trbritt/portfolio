/**
 * The lattice's colour ramp. One definition, used by the renderer in the
 * browser, by the brand page's charts, and by the token build, which checks that
 * no step changes hue when a display clips it.
 *
 * A voice is three SDR colours (rest, lit, hot) plus an HDR drive: a carrier
 * direction in linear Display P3, a peak, and the pale colour reached at full
 * light. `light` runs from 0 (unlit) to 1 (full).
 *
 * HDR values are multiples of page white. A peak of 8 means the strongest
 * channel reaches eight times the SDR maximum.
 */

import { labToLch, linearP3ToOklch, oklchToLinearP3, toLab } from './color.mjs';

const clamp = (x, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, x));
const smooth = (x) => x * x * (3 - 2 * x);
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

/** Below the knee the colour goes from rest to lit. Above it, the colour fades toward the pale heart colour. */
const KNEE = 0.62;
/** The HDR drive starts at DRIVE_FROM. The pale fill starts at WHITE_FROM. */
const DRIVE_FROM = 0.3;
const WHITE_FROM = 0.72;

/**
 * @param {{rest:number[], lit:number[], hot:number[], carrier:number[], heart:number[], peak:number}} voice
 *   rest, lit and hot are OKLCH triples for the target gamut. `peak` is the maximum
 *   channel value. `heart` is the pale colour at full light, in linear Display P3
 *   with its strongest channel at 1.
 * @param {number} light 0 to 1
 * @param {number} [peak] Overrides the voice's peak. 1 or less disables HDR.
 * @returns {{lab:number[], drive:number, fill:number}}
 *   `lab` is the SDR colour in OKLab. `drive` is the HDR amount added along the carrier.
 *   `fill` scales the heart colour into a per-channel minimum, which raises the weaker
 *   channels together near full light.
 */
export function emission(voice, light, peak = voice.peak) {
  const l = clamp(light);
  const lab =
    l <= KNEE
      ? mix(toLab(voice.rest), toLab(voice.lit), smooth(l / KNEE))
      : mix(toLab(voice.lit), toLab(voice.hot), smooth((l - KNEE) / (1 - KNEE)));
  const room = Math.max(0, peak - 1);
  const drive = room * smooth(clamp((l - DRIVE_FROM) / (1 - DRIVE_FROM))) ** 1.5;
  // Scaled by the peak, so at full light the heart colour's strongest channel equals the carrier's.
  const fill = Math.max(1, peak) * clamp((l - WHITE_FROM) / (1 - WHITE_FROM)) ** 2;
  return { lab, drive, fill };
}

/** Combines an emission into linear Display P3. Shared by the renderer and the build. */
export const compose = (base, voice, drive, fill) => base.map((c, i) => Math.max(c + voice.carrier[i] * drive, voice.heart[i] * fill));

/** The requested colour in linear Display P3, where 1 is page white. */
export function asked(voice, light, peak = voice.peak) {
  const { lab, drive, fill } = emission(voice, light, peak);
  const base = oklchToLinearP3(labToLch(lab)).map((c) => clamp(c));
  return compose(base, voice, drive, fill);
}

const hueGap = (a, b) => {
  const d = Math.abs(a - b) % 360;
  return d > 180 ? 360 - d : d;
};

/**
 * Worst-case hue shift for a voice. Clips every ramp step per channel at each
 * headroom from 1x to 16x and compares the clipped hue with the requested hue.
 *
 * Near-neutral colours are skipped, because their hue is unstable.
 */
export function worstHueShift(voice, peak = voice.peak) {
  let worst = { degrees: 0, light: 0, headroom: 1 };
  for (let step = 0; step <= 100; step++) {
    const light = step / 100;
    const want = asked(voice, light, peak);
    const [wantL, wantC, wantH] = linearP3ToOklch(want);
    if (wantC / wantL < 0.05) continue;
    for (let headroom = 1; headroom <= 16; headroom += 0.25) {
      const [gotL, gotC, gotH] = linearP3ToOklch(want.map((c) => Math.min(c, headroom)));
      if (gotC / gotL < 0.05) continue;
      const degrees = hueGap(wantH, gotH);
      if (degrees > worst.degrees) worst = { degrees, light, headroom };
    }
  }
  return worst;
}

/** The highest channel value the ramp requests, in multiples of page white. */
export function peakAsked(voice, peak = voice.peak) {
  return Math.max(...asked(voice, 1, peak));
}
