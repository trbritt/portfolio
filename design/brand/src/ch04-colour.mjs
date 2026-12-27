import { block, chapter, codeBlock, pairingSample, spec, swatch } from './h.mjs';

const group = (k, g) => k.colours.filter((t) => t.group === g);
const swatches = (list, cols, opts) => `<div class="cells cols-${cols} swatches">${list.map((t) => swatch(t, opts)).join('')}</div>`;

const uses = (yes, no) => `<dl class="pair uses">
  <div><dt class="label is-live">Used for</dt><dd>${yes}</dd></div>
  <div><dt class="label is-no">Never</dt><dd>${no}</dd></div>
</dl>`;

/** Every ink on every tone: the cell is painted the way the pair would be. */
function matrix(k) {
  const inks = [...k.colours.filter((t) => t.text && t.group !== 'syntax')];
  const lit = Object.values(k.light.ink).map((v) => ({ name: `${v.name}-e1`, contrast: null, minContrast: v.stops[0].minContrast, lit: true }));
  const head = `<tr><th scope="col">Ink</th>${k.textSurfaces.map((s) => `<th scope="col">${s}${k.by[s].alias ? ` <span class="faint">${k.by[s].alias}</span>` : ''}</th>`).join('')}<th scope="col">Lowest</th></tr>`;
  const row = (t) =>
    `<tr><th scope="row">${t.name}</th>${k.textSurfaces
      .map((s) => `<td style="background-color:var(--${s});color:var(--${t.name})">${t.contrast ? t.contrast[s].toFixed(1) : 'Ag'}</td>`)
      .join('')}<td class="num">${t.minContrast.toFixed(1)} : 1</td></tr>`;
  return `<div class="scroll-x"><table class="spec matrix"><thead>${head}</thead><tbody>${[...inks, ...lit].map(row).join('')}</tbody></table></div>`;
}

const chip = (value) => `<span class="chip" style="background-color:${value}"></span>`;

function displays(k) {
  const ink = ['green', 'purple'].map((name) => {
    const t = k.by[name];
    return [`${name}`, `${chip(t.css.srgb)}${t.css.srgb}`, `${chip(t.css.p3)}${t.css.p3}`, `<span class="faint">Becomes ${name}-e1</span>`];
  });
  const lit = Object.values(k.light.ink).flatMap((v) => v.stops.map((s) => [`${v.name}-e${s.n}`, `${chip(s.css.srgb)}${s.css.srgb}`, `${chip(s.css.p3)}${s.css.p3}`, `${chip(s.css.hdr)}${s.css.hdr}`]));
  return spec(['Token', 'sRGB', 'Display P3', 'With headroom'], [...ink, ...lit], 'displays');
}

export default (k) =>
  chapter(
    {
      n: '04',
      name: 'Colour',
      title: 'Green is live. Purple is fixed. The rest is grey.',
      desc: 'Two voices, each with one meaning, on greys that lean violet over a near-black ground. Every colour is authored in OKLCH, once for sRGB and once for Display P3 where a display can show more. No colour outside this chapter appears on either site.',
    },
    `
    ${block(
      '04.A',
      'Tone',
      'five steps of one grey',
      `${swatches(group(k, 'tone'), 7)}
      <p class="prose">Three of the five are surfaces: the well, the ground and the sheet. On any of them, hover is one step up and pressed is two. That is the only way a surface ever changes.</p>`,
    )}

    ${block('04.B', 'Rule and ink', 'the greys that draw and write', swatches([...group(k, 'rule'), ...group(k, 'ink')], 6))}

    <div class="cols cols-2">
      ${block(
        '04.C',
        'Green',
        'what is live',
        `${swatches(group(k, 'green'), 3)}
        ${uses(
          'Links. The focus ring. The current item. The present, on a timeline. The one action a view is for. Keywords in code.',
          'A heading. A fill larger than a wash. Decoration. Two primary actions in one view.',
        )}`,
      )}
      ${block(
        '04.D',
        'Purple',
        'what is fixed',
        `${swatches(group(k, 'purple'), 3)}
        ${uses('Numbers that order or refer: indices, figures, plates, footnotes. Study, on a timeline. A quotation&rsquo;s rule. Types in code.', 'Anything that can be pressed. Body text. Status.')}`,
      )}
    </div>

    ${block(
      '04.E',
      'Status and syntax',
      'colour that carries a meaning',
      `<div class="cols cols-2 align-start">
        <div class="stack">
          ${swatches(group(k, 'status'), 3)}
          <ul class="legend">
            ${group(k, 'syntax')
              .map((t) => `<li><span class="chip" style="background-color:var(--${t.name})"></span><span class="strong">${t.name}</span><span class="muted">${t.role}</span></li>`)
              .join('')}
          </ul>
        </div>
        <div class="stack">
          ${codeBlock('rust', pairingSample())}
          <p class="prose">Code uses the two voices and one warm tone for strings. Keywords are green and types are purple, matching their use on the rest of the page.</p>
        </div>
      </div>`,
    )}

    ${block(
      '04.F',
      'Contrast',
      'every ink on every tone',
      `${matrix(k)}
      <p class="prose">WCAG 2 ratios, taken at the worse of the sRGB and Display P3 values. The floor is ${k.minContrast} : 1 and the build stops under it. The last two rows are lit ink as a display without headroom shows it.</p>`,
    )}

    ${block(
      '04.G',
      'One palette, three displays',
      'sRGB, Display P3, headroom',
      `${displays(k)}
      <p class="prose">An sRGB display gets a value inside sRGB, so nothing is clipped into another hue. A P3 display gets more chroma at the same lightness. With headroom, green and purple themselves move up onto the first stop, and the other two steps are above it. Chapter 07 is about those.</p>`,
    )}

    ${block(
      '04.H',
      'Light',
      'the light theme, and the print sheet',
      `<div class="paper paper-sheet">
        <div class="cells cols-6 swatches">${k.paper
          .filter((t) => !t.for.startsWith('syn-') && !t.for.includes('wash') && t.for !== 'scrim' && t.for !== 'warn')
          .map((t) => swatch({ ...t, name: t.for }))
          .join('')}</div>
        <div class="paper-sample">
          <p class="label"><span class="index">01</span>Experience</p>
          <p class="title">Tristan Britt, PhD</p>
          <p>Engineering manager at Hibachi, 2025-2026. Doctorate in physics, McGill, 2021-2024. <a class="link" href="#b-04-h">tbritt.xyz</a></p>
        </div>
      </div>
      <p class="prose">Every token has one counterpart in the light theme, under the same name, so components do not depend on the theme. The ground becomes a sheet of paper, both voices deepen until they hold ${k.minContrast} : 1 on it, and nothing emits. A switch turns the notes and the research pieces light, where the reading is long and the figures were printed on white to begin with. It is also what prints. The portfolio itself stays dark.</p>`,
    )}
`,
  );
