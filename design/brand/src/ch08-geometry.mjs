import { block, chapter, fig, fx, hex, spec } from './h.mjs';

const COS30 = Math.cos(Math.PI / 6);

/** One cell at rest and one under the light, with what fixes each length. */
function cell(k, lean) {
  const L = k.lattice;
  const R = 100;
  const rim = R * L.inset;
  const w = R * L.weight;
  const dx = lean ? -COS30 : 0;
  const dy = lean ? -0.5 : 0;
  const rings = Array.from({ length: L.rings + 1 }, (_, i) => {
    const r = rim * (1 - i * L.step);
    const shift = i * rim * L.step * COS30 * L.lean;
    return `<polygon class="lt-ring" points="${hex(fx(dx * shift), fx(dy * shift), fx(r))}" style="stroke-width:${fx(w * L.ringWeight[i] * 1.6)};opacity:${L.ringKeep[i]}"/>`;
  }).join('');
  const dims = lean
    ? ''
    : `<g class="cx-dim">
    <path d="M132 -100V0M127 -100h10M127 0h10"/><text x="144" y="-46">R</text>
    <path d="M-132 ${fx(-rim)}V${fx(-rim * (1 - L.step))}M-137 ${fx(-rim)}h10M-137 ${fx(-rim * (1 - L.step))}h10"/><text x="-144" y="${fx(-rim * (1 - L.step / 2) + 3)}" text-anchor="end">${L.step} R</text>
  </g>
  <path class="cx-guide" d="M0 -100H132M0 0H132M0 ${fx(-rim)}H-132M0 ${fx(-rim * (1 - L.step))}H-132"/>`;
  return `<svg class="construction lattice-cell" viewBox="-200 -118 400 236" role="img" aria-label="${lean ? 'A cell under the light: each ring shifted toward it in proportion to its depth.' : 'A cell at rest: a rim and four rings, evenly spaced.'}">
  <polygon class="cx-guide" points="${hex(0, 0, R)}"/>
  ${dims}
  ${rings}
</svg>`;
}

/** Nineteen cells, coloured so no two neighbours share a voice. */
function tessellation(k) {
  const R = 27;
  const w = Math.sqrt(3) * R;
  const cells = [];
  for (let q = -2; q <= 2; q++) {
    for (let r = -2; r <= 2; r++) {
      if (Math.abs(q + r) > 2) continue;
      const phase = (((q - r + 2) % 3) + 3) % 3;
      const cx = w * (q + r / 2);
      const cy = 1.5 * R * r;
      cells.push(`<polygon class="lt-ph${phase}" points="${hex(fx(cx), fx(cy), fx(R * k.lattice.inset))}"/><text class="lt-num lt-ph${phase}" x="${fx(cx)}" y="${fx(cy + 4)}" text-anchor="middle">${phase}</text>`);
    }
  }
  return `<svg class="construction lattice-tess" viewBox="-200 -118 400 236" role="img" aria-label="Nineteen cells of the lattice numbered 0, 1 and 2 so that no two neighbours share a number.">${cells.join('')}</svg>`;
}

const ruler = Array.from({ length: 68 }, (_, i) => {
  const n = i + 1;
  if (n % 10 === 0) return String(n / 10);
  return n % 5 === 0 ? ':' : '.';
}).join('');

const grid = `<div class="grid-demo">
  <div class="gd-cols" aria-hidden="true">${'<i></i>'.repeat(12)}</div>
  <p class="gd-span" style="grid-column:1 / span 3"><span class="label">3</span><span class="small muted">Chapter</span></p>
  <p class="gd-span" style="grid-column:4 / span 9"><span class="label">9</span><span class="small muted">Its sentence</span></p>
  <p class="gd-span" style="grid-column:1 / span 6"><span class="label">6</span><span class="small muted">A block</span></p>
  <p class="gd-span" style="grid-column:7 / span 6"><span class="label">6</span><span class="small muted">A block</span></p>
  <p class="gd-span" style="grid-column:1 / span 4"><span class="label">4</span></p>
  <p class="gd-span" style="grid-column:5 / span 4"><span class="label">4</span></p>
  <p class="gd-span" style="grid-column:9 / span 4"><span class="label">4</span></p>
  <p class="gd-span" style="grid-column:1 / span 7"><span class="label">7</span><span class="small muted">The first words of a page</span></p>
  <p class="gd-span gd-bleed" style="grid-column:8 / span 5"><span class="label">5 and out</span><span class="small muted">The lattice, to the window&rsquo;s edge</span></p>
</div>`;

export default (k) =>
  chapter(
    {
      n: '08',
      name: 'Geometry',
      title: 'Whole characters across. Nine steps down.',
      desc: 'A monospace gives the page a unit for free: the character. Distances across the page are whole characters. Distances down the page are nine steps of one scale. The lattice has a geometry of its own, and that is fixed too.',
    },
    `
    ${block(
      '08.A',
      'Grid',
      'twelve columns',
      `${fig('Twelve columns, and how this document divides them', `Shell ${parseFloat(k.shape.shell)} &middot; gap ${parseFloat(k.space[6])} &middot; gutter 1.125 to 4, in <span class="unit">rem</span>`, grid, 'fig-wide fig-flush')}`,
    )}

    <div class="cols cols-2">
      ${block(
        '08.B',
        'Character',
        'the unit across',
        `<div class="well measure-stage">
          <p class="measure-ruler faint" aria-hidden="true">${ruler}</p>
          <p class="measure-text">So sylow is my attempt to do better: a BN254 elliptic-curve library written from scratch in Rust. The longest line is sixty-eight characters.</p>
        </div>
        ${spec(
          ['Across', 'Where'],
          [
            ['0.5 ch', 'An index and its title'],
            ['1 ch', 'The mark and the name. Parts of a button'],
            ['1.5 ch', 'A row&rsquo;s inset'],
            ['2 ch', 'A cell&rsquo;s padding'],
            ['3 ch', 'A dialog&rsquo;s padding. A list&rsquo;s hang'],
            ['12 ch', 'The date column of a ledger'],
            ['68 ch', 'The measure'],
          ],
        )}`,
      )}
      ${block(
        '08.C',
        'Space',
        'nine steps down',
        `<ol class="space-steps">
          ${Object.entries(k.space)
            .map(([n, v]) => `<li><span class="strong">space-${n}</span><span class="faint">${v}</span><span class="faint">${parseFloat(v) * 16} px</span><i style="width:${v}"></i></li>`)
            .join('')}
        </ol>
        <p class="prose">Sizes are in rem and the root grows from 16 to 20 px with the window, so on a large display the whole page scales up instead of gaining margins. The minimum touch target is ${k.shape.target}, 44 px.</p>`,
      )}
    </div>

    ${block(
      '08.D',
      'Lattice',
      'one cell, tessellated',
      `<div class="cols cols-3 keyed">
        ${fig('A cell at rest', 'Rim and four rings', cell(k, false), 'keyed')}
        ${fig('A cell under the light', 'Rings lean, the rim does not', cell(k, true), 'keyed')}
        ${fig('Three voices, tessellated', 'No neighbour shares one', tessellation(k), 'keyed')}
      </div>
      <div class="cols cols-2 align-start">
        ${spec(
          ['Length', 'Value', 'Fixes'],
          [
            ['Cell width', `${k.lattice.cell.wide} rem &middot; ${k.lattice.cell.narrow} rem narrow`, 'The cell keeps its size against the text, at any window'],
            ['Rim', `${k.lattice.inset} R`, 'The gap between neighbours. Rims never touch'],
            ['Rings', `${k.lattice.rings}, every ${k.lattice.step} R`, 'The depth of the shaft'],
            ['Rim weight', `${k.lattice.weight} R`, `Rings thin to ${k.lattice.ringWeight.at(-1)} of it`],
            ['Lean', `${k.lattice.lean} of a ring&rsquo;s gap, at most`, 'A ring can never cross the one outside it'],
            ['Reach of the light', `${k.lattice.reach} cells`, 'How far from the pointer a line is lit'],
            ['Wave', `Every ${k.lattice.wave.every} s or so`, 'Left alone, the lattice is never dark for long'],
          ],
        )}
        <ul class="list rules-list">
          <li><b>Whole hexagons.</b> <span class="muted">Rims are fixed, so cells never overlap. A line stops only at the edge of the field or behind a sheet. Nothing is faded to make room for text.</span></li>
          <li><b>Text is never set over it.</b> <span class="muted">The lattice takes the columns the text does not, and runs off the window.</span></li>
          <li><b>One rule moves it.</b> <span class="muted">A ring shifts toward the light in proportion to its depth. The pointer is the light, and a press sends a wave out from it. Left alone, a slower wave crosses the lattice every few seconds.</span></li>
          <li><b>Three voices.</b> <span class="muted">Each cell is one voice and lights in that voice: green, purple, and white for the grey cells.</span></li>
        </ul>
      </div>`,
    )}

    ${block(
      '08.E',
      'Motion',
      'applied, not abstract',
      `<ul class="cells cols-3 motion keyed">
        <li class="cell">
          <p class="label"><span class="index">01</span>Press &middot; ${parseInt(k.motion.duration.press, 10)} <span class="unit">ms</span></p>
          <div class="motion-stage"><button class="btn btn-primary" type="button">Write to me</button></div>
          <p class="small muted">Press it. The surface lifts two tones and the rule goes up a stop, in the time of a keystroke.</p>
        </li>
        <li class="cell">
          <p class="label"><span class="index">02</span>Move &middot; ${parseInt(k.motion.duration.move, 10)} <span class="unit">ms</span></p>
          <div class="motion-stage"><button class="row" type="button"><span class="what">Head of research</span><span class="more">2024-2025</span></button></div>
          <p class="small muted">Hover it. The mark draws in along the edge the row hangs from, and the tone lifts with it.</p>
        </li>
        <li class="cell">
          <p class="label"><span class="index">03</span>Sheet &middot; ${parseInt(k.motion.duration.sheet, 10)} <span class="unit">ms</span></p>
          <div class="motion-stage"><button class="btn" type="button" data-open="plate-dialog">Open a sheet</button></div>
          <p class="small muted">A sheet arrives from one step below its place and fades in.</p>
        </li>
      </ul>
      ${spec(
        ['Duration', 'Curve', 'For', 'Seen in'],
        [
          [`${parseInt(k.motion.duration.press, 10)} ms`, 'out', 'A press, a key', 'Buttons, rows, fields'],
          [`${parseInt(k.motion.duration.move, 10)} ms`, 'out', 'A change of state', 'The mark drawing in, a tone lifting, a link&rsquo;s rule rising'],
          [`${parseInt(k.motion.duration.sheet, 10)} ms`, 'out', 'A surface arriving', 'A dialog, the menu'],
          ['A spring', 'critically damped', 'The light following the pointer', 'The lattice'],
          ['A wave', 'constant speed', 'A press, and the lattice left alone', 'The lattice'],
        ],
      )}
      <p class="prose">Motion shows that something changed and what caused it. Nothing types itself, flickers, counts up or loads for show. With reduced motion requested, every duration is zero and the lattice is one still frame.</p>`,
    )}
`,
  );
