import { block, cellMark, chapter, fig, fx, hex, spec } from './h.mjs';

/** Construction drawings are in tenths of a unit, so one unit of the mark's grid is 10. */
const U = 10;
const COS30 = Math.cos(Math.PI / 6);

/** A dimension line with a tick at each end and its figure beside it. */
function dim(x1, y1, x2, y2, label, at) {
  const vertical = x1 === x2;
  const t = 5;
  const ticks = vertical
    ? `<path d="M${x1 - t} ${y1}h${2 * t}M${x2 - t} ${y2}h${2 * t}"/>`
    : `<path d="M${x1} ${y1 - t}v${2 * t}M${x2} ${y2 - t}v${2 * t}"/>`;
  const [tx, ty, anchor] = at;
  return `<g class="cx-dim"><path d="M${x1} ${y1}L${x2} ${y2}"/>${ticks}<text x="${tx}" y="${ty}" text-anchor="${anchor}">${label}</text></g>`;
}

function construction(k) {
  const m = k.mark;
  const size = m.grid * U;
  const c = size / 2;
  const rimR = m.rim.r * U;
  const ringR = m.ring.r * U;
  const ringX = c + m.ring.shift[0] * U;
  const minor = Array.from({ length: m.grid + 1 }, (_, i) => `M${i * U} 0V${size}M0 ${i * U}H${size}`).join('');
  const major = Array.from({ length: 5 }, (_, i) => `M${i * 6 * U} 0V${size}M0 ${i * 6 * U}H${size}`).join('');
  const rimEdge = c + rimR * COS30;
  const ringEdge = ringX - ringR * COS30;
  const rimHalf = (m.rim.stroke * U) / 2;
  const ringHalf = (m.ring.stroke * U) / 2;
  return `<svg class="construction" viewBox="-84 -48 408 372" role="img" aria-label="The mark drawn on a grid of 24 units: a rim of radius 10 and stroke 2, and a ring of radius 5.5 and stroke 1.25 set one unit to the left.">
  <path class="cx-minor" d="${minor}"/>
  <path class="cx-major" d="${major}"/>
  <circle class="cx-guide" cx="${c}" cy="${c}" r="${rimR}"/>
  <circle class="cx-guide" cx="${ringX}" cy="${c}" r="${ringR}"/>
  <path class="cx-guide" d="M${ringX} ${c}V-30M${c} ${c}V-30M${c} ${c - rimR}H274M${c} ${c}H274M${ringX} ${c - ringR}H-34M${ringX} ${c}H-34"/>
  <polygon class="ring" points="${hex(ringX, c, ringR)}" style="stroke-width:${m.ring.stroke * U}"/>
  <polygon class="rim" points="${hex(c, c, rimR)}" style="stroke-width:${m.rim.stroke * U}"/>
  <path class="cx-centre" d="M${c - 4} ${c}h8M${c} ${c - 4}v8M${ringX - 4} ${c}h8M${ringX} ${c - 4}v8"/>
  ${dim(ringX, -30, c, -30, `${Math.abs(m.ring.shift[0])}u`, [(ringX + c) / 2, -38, 'middle'])}
  ${dim(274, c - rimR, 274, c, `${m.rim.r}u`, [284, c - rimR / 2 + 3, 'start'])}
  ${dim(-34, c - ringR, -34, c, `${m.ring.r}u`, [-44, c - ringR / 2 + 3, 'end'])}
  ${dim(fx(rimEdge - rimHalf), 258, fx(rimEdge + rimHalf), 258, `${m.rim.stroke}u`, [fx(rimEdge), 278, 'middle'])}
  ${dim(fx(ringEdge - ringHalf), 258, fx(ringEdge + ringHalf), 258, `${m.ring.stroke}u`, [fx(ringEdge), 278, 'middle'])}
  ${dim(0, 300, size, 300, `${m.grid}u`, [c, 318, 'middle'])}
</svg>`;
}

function clearspace(k) {
  const m = k.mark;
  const size = m.grid * U;
  const c = size / 2;
  const pad = m.clear * U;
  return `<svg class="construction" viewBox="${-pad - 36} ${-pad - 36} ${size + 2 * pad + 72} ${size + 2 * pad + 72}" role="img" aria-label="The mark with a clear zone of 6 units on every side.">
  <rect class="cx-zone" x="${-pad}" y="${-pad}" width="${size + 2 * pad}" height="${size + 2 * pad}"/>
  <rect class="cx-box" x="0" y="0" width="${size}" height="${size}"/>
  <polygon class="ring" points="${hex(c + m.ring.shift[0] * U, c, m.ring.r * U)}" style="stroke-width:${m.ring.stroke * U}"/>
  <polygon class="rim" points="${hex(c, c, m.rim.r * U)}" style="stroke-width:${m.rim.stroke * U}"/>
  ${dim(-pad, -pad - 14, 0, -pad - 14, `${m.clear}u`, [-pad / 2, -pad - 22, 'middle'])}
  ${dim(0, -pad - 14, size, -pad - 14, `${m.grid}u`, [c, -pad - 22, 'middle'])}
  ${dim(size + pad + 14, 0, size + pad + 14, -pad, `${m.clear}u`, [size + pad + 22, -pad / 2 + 3, 'start'])}
</svg>`;
}

const sizes = [
  [12, true, 'Smallest'],
  [16, true, 'Favicon'],
  [20, true, 'Small cut'],
  [24, false, 'The bar'],
  [32, false, ''],
  [48, false, ''],
  [96, false, 'Full cut'],
];

const strike = '<svg class="strike" aria-hidden="true" preserveAspectRatio="none" viewBox="0 0 100 100"><path d="M0 100L100 0"/></svg>';

const misuse = (k) => [
  ['Turned', 'A flat top is a nut. The point is up.', cellMark(k, { style: 'rotate:30deg' })],
  ['Filled', 'The cell is a line. It is never a shape.', cellMark(k, { cls: 'm-filled' })],
  ['Voices swapped', 'The rim is live and the ring is fixed, not the reverse.', cellMark(k, { cls: 'm-swapped' })],
  ['Ring centred', 'The ring sits one unit toward the light. Centred, it is anyone&rsquo;s hexagon.', cellMark(k, { cls: 'm-centred' })],
  ['Rounded', 'Joins are mitred. Nothing in the kit has a radius.', cellMark(k, { cls: 'm-rounded' })],
  ['A drawn glow', 'Light is real or it is absent. It is never imitated with a blur.', cellMark(k, { cls: 'm-glow' })],
];

export default (k) =>
  chapter(
    {
      n: '03',
      name: 'Mark system',
      title: 'One cell of the lattice.',
      desc: 'The mark is a single cell: a rim, and a ring inside it that sits one unit toward the light. The rim is green because the cell is live. The ring is purple because it is the part that stays put. It is drawn, never typed, and never filled.',
    },
    `
    <div class="cols cols-2">
      ${block(
        '03.A',
        'Construction',
        'the 24-unit grid',
        `${fig('The mark on its grid', '1 unit = 1/24 of the box', construction(k), 'fig-square keyed')}
        ${spec(
          ['Part', 'Radius', 'Stroke', 'Colour'],
          [
            ['Rim', `${k.mark.rim.r}u`, `${k.mark.rim.stroke}u`, 'Green, lit two stops'],
            ['Ring', `${k.mark.ring.r}u`, `${k.mark.ring.stroke}u`, 'Purple, lit one stop'],
            ['Shift', `${Math.abs(k.mark.ring.shift[0])}u toward the light`, '', 'The lean every cell of the lattice has'],
          ],
        )}`,
      )}
      ${block(
        '03.B',
        'Clearspace',
        'a quarter of the box',
        `${fig('The clear zone', 'Nothing enters it', clearspace(k), 'fig-square keyed')}
        <p class="prose">Six units on every side, measured from the box and not from the rim. The name in a lockup is the one exception, and it sits a single character away.</p>`,
      )}
    </div>

    ${block(
      '03.C',
      'Sizing',
      'two cuts',
      `<ul class="cells cols-7 sizes keyed">
        ${sizes
          .map(
            ([px, small, note]) => `<li class="cell">
          <div class="size-stage">${cellMark(k, { small, style: `width:${px}px;height:${px}px` })}</div>
          <p class="strong">${px} px</p>
          <p class="small faint">${note || (small ? 'Small cut' : 'Full cut')}</p>
        </li>`,
          )
          .join('')}
      </ul>
      <p class="prose">Under 24 px the ring closes into a solid core and the rim thickens from ${k.mark.rim.stroke} to ${k.mark.small.rim.stroke} units, so the mark still reads as two parts on a browser tab. It is never drawn under 12 px.</p>`,
    )}

    ${block(
      '03.D',
      'Lockups',
      'the mark and the name',
      `<div class="cells cols-3 lockups keyed">
        <div class="cell">
          <p class="label">Primary</p>
          <p class="lockup mark">${cellMark(k)}<span>tbritt</span></p>
          <p class="small muted">The mark, one character, the name. The mark&rsquo;s box is 1.6 times the name&rsquo;s size.</p>
        </div>
        <div class="cell">
          <p class="label">With a section</p>
          <p class="lockup mark">${cellMark(k)}<span>tbritt</span><span class="lockup-part">notes</span></p>
          <p class="small muted">A second word in muted ink, two characters on. This is the whole of the Notes site&rsquo;s identity.</p>
        </div>
        <div class="cell">
          <p class="label">Alone</p>
          <p class="lockup mark">${cellMark(k)}</p>
          <p class="small muted">Where the name is already on the page: the favicon, the corner of a figure, the end of a note.</p>
        </div>
      </div>
      ${spec(
        ['Name', 'Set in', 'Weight', 'Tracking', 'Case'],
        [['tbritt', 'Obel Mono', '650', '&minus;0.02 em', 'Lower, always']],
      )}`,
    )}

    ${block(
      '03.E',
      'Colour',
      'the mark on every surface',
      `<div class="cells cols-5 perms keyed">
        <div class="cell perm" style="background-color:var(--ground)"><p class="lockup mark">${cellMark(k)}<span>tbritt</span></p><p class="label">Ground</p></div>
        <div class="cell perm" style="background-color:var(--sheet)"><p class="lockup mark">${cellMark(k)}<span>tbritt</span></p><p class="label">Sheet</p></div>
        <div class="cell perm" style="background-color:var(--well)"><p class="lockup mark">${cellMark(k)}<span>tbritt</span></p><p class="label">Well</p></div>
        <div class="cell perm" style="background-color:var(--ground)"><p class="lockup mark one-ink">${cellMark(k)}<span>tbritt</span></p><p class="label">One ink</p></div>
        <div class="cell perm paper" style="background-color:var(--ground)"><p class="lockup mark">${cellMark(k)}<span>tbritt</span></p><p class="label">Light</p></div>
      </div>
      <p class="prose">On a display with headroom the rim is four times page white and the ring twice. That is the only difference between the mark on one screen and another, and it needs no second file. On paper both are ink.</p>`,
    )}

    ${block(
      '03.F',
      'Misuse',
      'six ways to break it',
      `<ul class="cells cols-6 misuse">
        ${misuse(k)
          .map(
            ([t, d, svg]) => `<li class="cell">
          <div class="misuse-stage">${svg}${strike}</div>
          <p class="label is-no">${t}</p>
          <p class="small muted">${d}</p>
        </li>`,
          )
          .join('')}
      </ul>`,
    )}
`,
  );
