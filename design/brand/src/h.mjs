/** Small builders shared by every chapter of the foundation document. */

export const fx = (x, d = 2) => Number(x.toFixed(d));

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Points of a regular hexagon with a vertex at the top. */
export function hex(cx, cy, r, d = 2) {
  return Array.from({ length: 6 }, (_, i) => {
    const a = ((-90 + 60 * i) * Math.PI) / 180;
    return `${fx(cx + r * Math.cos(a), d)},${fx(cy + r * Math.sin(a), d)}`;
  }).join(' ');
}

/** The same six points as numbers. */
export function hexVerts(cx, cy, r) {
  return Array.from({ length: 6 }, (_, i) => {
    const a = ((-90 + 60 * i) * Math.PI) / 180;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  });
}

/** The mark, on its 24-unit grid. `small` is the cut for sizes under 24 px. */
export function cellMark(k, { small = false, cls = '', label = '', style = '' } = {}) {
  const m = k.mark;
  const c = m.grid / 2;
  const rim = small ? m.small.rim : m.rim;
  const inner = small
    ? `<polygon class="core" points="${hex(c + m.small.core.shift[0], c + m.small.core.shift[1], m.small.core.r)}"/>`
    : `<polygon class="ring" points="${hex(c + m.ring.shift[0], c + m.ring.shift[1], m.ring.r)}"/>`;
  const a11y = label ? `role="img" aria-label="${esc(label)}"` : 'aria-hidden="true"';
  return `<svg class="cell-mark${small ? ' small' : ''}${cls ? ' ' + cls : ''}" viewBox="0 0 ${m.grid} ${m.grid}" ${a11y}${style ? ` style="${style}"` : ''}>${inner}<polygon class="rim" points="${hex(c, c, rim.r)}"/></svg>`;
}

/** The ten chapters, in order: number, anchor, short name for the bar. */
export const CHAPTERS = [
  ['01', 'strategy', 'Strategy'],
  ['02', 'voice', 'Voice'],
  ['03', 'mark', 'Mark'],
  ['04', 'colour', 'Colour'],
  ['05', 'type', 'Type'],
  ['06', 'material', 'Material'],
  ['07', 'light', 'Light'],
  ['08', 'geometry', 'Geometry'],
  ['09', 'parts', 'Parts'],
  ['10', 'use', 'In use'],
];

export function chapter({ n, name, title, desc }, body) {
  const id = CHAPTERS.find((c) => c[0] === n)[1];
  return `
<section class="chapter" id="${id}" data-chapter="${n}">
  <div class="shell">
    <header class="chapter-head">
      <p class="eyebrow label"><span class="index">${n}</span><span>${name}</span></p>
      <div>
        <h2 class="heading">${title}</h2>
        <p class="desc">${desc}</p>
      </div>
    </header>
${body}
  </div>
</section>`;
}

/** A lettered block: the site's own section head, used as this document's. */
export function block(id, title, sub, body) {
  return `
    <section class="block" id="b-${id.replace('.', '-').toLowerCase()}">
      <header class="sec-head">
        <h3 class="sec-title"><span class="index">${id}</span>${title}</h3>
        <p class="sec-meta">${sub}</p>
      </header>
${body}
    </section>`;
}

/** A figure in a well, numbered in document order by the build. */
export function fig(title, meta, body, cls = '') {
  return `<figure class="fig well${cls ? ' ' + cls : ''}">
  <div class="stage">${body}</div>
  <figcaption class="label"><span><span class="index">Fig. {{fig}}</span>${title}</span><span>${meta}</span></figcaption>
</figure>`;
}

/** One colour: the tone itself, its name, both values and what it is for. */
export function swatch(t, { paper = false } = {}) {
  const alias = t.alias ? `<span class="faint"> ${t.alias}</span>` : '';
  const p3 = t.wide ? `<span>${t.css.p3} <span class="faint">P3</span></span>` : '';
  const style = paper ? `background-color:${t.css.srgb}` : `background-color:var(--${t.name})`;
  return `<div class="swatch">
  <div class="tone" style="${style}"></div>
  <div class="meta">
    <p class="name">${t.name}${alias}</p>
    <p class="val"><span>${t.css.srgb}</span>${p3}<span>${t.hex}</span></p>
    <p class="role">${t.role}</p>
  </div>
</div>`;
}

/** A row of labelled facts. */
export function data(items, cls = '') {
  return `<dl class="data${cls ? ' ' + cls : ''}">${items
    .map(([dt, dd, note]) => `<div class="datum"><dt>${dt}</dt><dd>${dd}${note ? `<span class="note">${note}</span>` : ''}</dd></div>`)
    .join('')}</dl>`;
}

/** A specification table: a head row and body rows, each cell already HTML. */
export function spec(head, rows, cls = '') {
  const wide = head.length >= 4 ? ' spec-wide' : '';
  return `<div class="scroll-x keyed"><table class="spec${wide}${cls ? ' ' + cls : ''}">
  <thead><tr>${head.map((c) => `<th scope="col">${c}</th>`).join('')}</tr></thead>
  <tbody>
${rows.map((r) => `    <tr>${r.map((c, i) => (i === 0 ? `<th scope="row">${c}</th>` : `<td>${c}</td>`)).join('')}</tr>`).join('\n')}
  </tbody>
</table></div>`;
}

/** Code, already marked up: one string of HTML a line, under the class names the notes' highlighter writes. A line may be `[html, 'highlighted' | 'diff add' | 'diff remove']`. */
export function codeBlock(caption, lines, cls = '') {
  const body = lines
    .map((l) => {
      const [html, mod] = Array.isArray(l) ? l : [l, ''];
      return `<span class="line${mod ? ' ' + mod : ''}">${html || ' '}</span>`;
    })
    .join('');
  return `<figure class="code well${cls ? ' ' + cls : ''}"><figcaption><span>${caption}</span></figcaption><pre><code>${body}</code></pre></figure>`;
}

/** Syntax spans, for writing code samples by hand. */
export const syn = {
  k: (s) => `<span class="k">${s}</span>`,
  t: (s) => `<span class="t">${s}</span>`,
  n: (s) => `<span class="n">${s}</span>`,
  s: (s) => `<span class="s">${s}</span>`,
  f: (s) => `<span class="f">${s}</span>`,
  p: (s) => `<span class="p">${s}</span>`,
  c: (s) => `<span class="c">${s}</span>`,
};

/** The code sample: the field tower from "From scalar to signature". */
export function pairingSample() {
  const { k, t, n, p, c } = syn;
  const alias = (name, pad, deg, nonres, base, note) => `${k('pub type')} ${t(name)}${pad}${p('=')} ${t('FieldExtension')}${p('&lt;')}${n(deg)}${p(',')} ${n(nonres)}${p(',')} ${t(base)}${p('&gt;;')}${note}`;
  return [alias('Fp2', '  ', 2, 2, 'Fp', `    ${c('// p  \u2192  p\u00b2')}`), alias('Fp6', '  ', 6, 3, 'Fp2', `   ${c('// three Fp2 coefficients')}`), [alias('Fp12', ' ', 12, 2, 'Fp6', ''), 'highlighted']];
}

/**
 * A still of the lattice, for places a canvas cannot go: a link preview, print.
 * Each ring is one flat colour taken from the same ramps the canvas uses.
 */
export function latticeStill(k, { w, h, R, light, label = 'The lattice.' }) {
  const L = k.lattice;
  const cw = Math.sqrt(3) * R;
  const rim = R * L.inset;
  const reach = L.reach * cw;
  const voices = ['grey', 'purple', 'green'];
  const out = [];
  for (let row = -1; row <= Math.ceil(h / (1.5 * R)) + 1; row++) {
    for (let col = -1; col <= Math.ceil(w / cw) + 1; col++) {
      const cx = (col + (row & 1 ? 0.5 : 0)) * cw;
      const cy = row * 1.5 * R;
      const q = col - (row - (row & 1)) / 2;
      const voice = voices[(((q - row + 2) % 3) + 3) % 3];
      const dx = light[0] - cx;
      const dy = light[1] - cy;
      const d = Math.hypot(dx, dy) || 1;
      const lit = Math.exp(-((d / reach) ** 2));
      const lean = Math.min(1, d / (2.5 * cw)) * L.lean * rim * L.step * Math.cos(Math.PI / 6);
      for (let i = L.rings; i >= 0; i--) {
        const r = rim * (1 - i * L.step);
        const sx = (dx / d) * lean * i;
        const sy = (dy / d) * lean * i;
        out.push(`<polygon points="${hex(fx(cx + sx, 1), fx(cy + sy, 1), fx(r, 1), 1)}" stroke="${k.lineHex(voice, lit * L.ringShare[i], L.ringKeep[i])}" stroke-width="${fx(R * L.weight * L.ringWeight[i])}"/>`);
      }
    }
  }
  return `<svg class="lattice-still" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${esc(label)}" fill="none" stroke-linejoin="miter">${out.join('')}</svg>`;
}
