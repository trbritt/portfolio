import { block, chapter, codeBlock, fig, fx, spec, syn } from './h.mjs';

const signed = (x, d = 1) => (x > 0 ? '+' : x < 0 ? '\u2212' : '') + Math.abs(x).toFixed(d);

/**
 * The ladder: every colour in the kit on one axis, in stops of luminance
 * from the page's white. Ink is below the line, light above it.
 */
function ladder(k) {
  const stopH = 38;
  const top = 44;
  const evMax = 3.3;
  const evMin = -10;
  const y = (ev) => fx(top + (evMax - ev) * stopH, 1);
  const H = y(evMin) + 34;
  const W = 1200;
  const axisX = 64;
  const colW = 216;
  const lit = (voice) => k.light.ink[voice].stops.map((s) => ({ name: `${voice}-e${s.n}`, ev: s.ev, note: `asks ${s.asks}\u00d7` }));
  const ink = (names) => names.map((name) => ({ name, ev: k.by[name].ev, alias: k.by[name].alias }));
  const cols = [
    ['Tone', ink(['tone-0', 'tone-1', 'tone-2', 'tone-3', 'tone-4'])],
    ['Rule', ink(['rule', 'rule-strong'])],
    ['Ink', [...ink(['ink-faint', 'ink-muted', 'ink', 'ink-strong']), { name: 'ink-e1', ev: Math.round(Math.log2(k.light.white * k.by['ink-strong'].Y) * 10) / 10 }]],
    ['Green', [...ink(['green-wash', 'green-deep', 'green']), ...lit('green')]],
    ['Purple', [...ink(['purple-wash', 'purple-deep', 'purple']), ...lit('purple')]],
  ];
  const ticks = Array.from({ length: 14 }, (_, i) => i - 10)
    .map((ev) => `<path class="ld-tick" d="M${axisX - 6} ${y(ev)}H${axisX}"/><text class="ld-num" x="${axisX - 12}" y="${y(ev) + 4}" text-anchor="end">${ev === 0 ? '0' : signed(ev, 0)}</text>`)
    .join('');
  const column = ([title, items], i) => {
    const x = axisX + 44 + i * colW;
    // Labels keep at least 15 units apart; a marker never moves.
    const sorted = [...items].sort((a, b) => b.ev - a.ev);
    let last = -Infinity;
    const rows = sorted.map((it) => {
      const at = y(it.ev);
      const labelY = Math.max(at, last + 15);
      last = labelY;
      const leader = labelY - at > 1 ? `<path class="ld-leader" d="M${x + 30} ${at}L${x + 38} ${labelY}"/>` : '';
      const name = it.alias ? `${it.name} <tspan class="ld-faint">${it.alias}</tspan>` : it.name;
      return `<rect class="ld-chip" x="${x}" y="${at - 5}" width="26" height="10" style="fill:var(--${it.name})"/>${leader}<text class="ld-name" x="${x + 40}" y="${labelY + 4}">${name} <tspan class="ld-faint">${signed(it.ev)}</tspan></text>`;
    });
    return `<text class="ld-head" x="${x}" y="22">${title}</text>${rows.join('')}`;
  };
  return `<svg class="ladder" viewBox="0 0 ${W} ${H}" role="img" aria-label="Every colour of the kit plotted by luminance in stops from the page's white. Tones, rules and ink sit below white. The three stops of green and purple light sit above it.">
  <rect class="ld-room" x="${axisX}" y="${top - 16}" width="${W - axisX - 8}" height="${fx(y(0) - top + 16, 1)}"/>
  <path class="ld-axis" d="M${axisX} ${top - 16}V${H - 24}"/>
  <path class="ld-white" d="M${axisX} ${y(0)}H${W - 8}"/>
  <text class="ld-zone" x="${axisX + 14}" y="${y(0) - 10}">Headroom. Light only</text>
  <text class="ld-zone" x="${axisX + 14}" y="${y(0) + 20}">The page&#8217;s white. Below it, ink</text>
  <text class="ld-num" x="${axisX - 12}" y="22" text-anchor="end">stops</text>
  ${ticks}
  ${cols.map(column).join('')}
</svg>`;
}

/** How far the hue moves when a display clips the light, across every headroom. */
function clipChart(k) {
  const curves = k.light.curves;
  const W = 560;
  const H = 340;
  const x0 = 44;
  const x1 = W - 84;
  const y0 = H - 46;
  const peak = Math.max(...Object.values(curves).flatMap((c) => c.map((p) => p[1])));
  const top = Math.ceil(peak / 10) * 10;
  const X = (h) => fx(x0 + (Math.log2(h) / 4) * (x1 - x0), 1);
  const Y = (d) => fx(y0 - (d / top) * (y0 - 30), 1);
  const path = (c) => c.map(([h, d], i) => `${i ? 'L' : 'M'}${X(h)} ${Y(d)}`).join('');
  const style = {
    'green line': 'cc-green',
    'green ink': 'cc-green cc-thin',
    'purple line': 'cc-purple',
    'purple ink': 'cc-purple cc-thin',
    'green, multiplied': 'cc-green cc-naive',
    'purple, multiplied': 'cc-purple cc-naive',
  };
  const xt = [1, 2, 4, 8, 16].map((h) => `<path class="ld-tick" d="M${X(h)} ${y0}v6"/><text class="ld-num" x="${X(h)}" y="${y0 + 20}" text-anchor="middle">${h}\u00d7</text>`).join('');
  const yt = Array.from({ length: top / 10 + 1 }, (_, i) => i * 10)
    .map((d) => `<path class="cc-grid" d="M${x0} ${Y(d)}H${x1}"/><text class="ld-num" x="${x0 - 10}" y="${Y(d) + 4}" text-anchor="end">${d}\u00b0</text>`)
    .join('');
  return `<svg class="clipchart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Hue shift against display headroom. The kit's light stays under 12 degrees at every headroom. The same colours simply multiplied move by up to ${Math.round(peak)} degrees.">
  ${yt}
  <path class="ld-axis" d="M${x0} 30V${y0}H${x1}"/>
  ${xt}
  <path class="cc-limit" d="M${x0} ${Y(k.light.tolerance)}H${x1}"/>
  <text class="ld-zone" x="${x1 + 12}" y="${Y(k.light.tolerance) + 4}">${k.light.tolerance}\u00b0 limit</text>
  ${Object.entries(curves)
    .map(([name, c]) => `<path class="cc-curve ${style[name]}" d="${path(c)}"/>`)
    .join('')}
  <text class="ld-num" x="${(x0 + x1) / 2}" y="${H - 6}" text-anchor="middle">display headroom</text>
  <text class="ld-num" x="${x0}" y="16">hue moved</text>
</svg>`;
}

const stopNames = ['Steady', 'Lit', 'Hot'];
const stopUse = [
  'At rest. Every green and every purple on the page: links, indices, the mark&rsquo;s ring, the present on a timeline, keywords and types in code.',
  'On interaction. Hover, focus, the item that is current, the mark&rsquo;s rim. Lattice lines inside the light&rsquo;s reach.',
  'A press. The heart of the light on the lattice, and the front of a wave.',
];
const stopLasts = ['Always', 'While it is true', 'Under a second, or under the pointer'];

function stopsTable(k) {
  const g = k.light.ink.green.stops;
  const p = k.light.ink.purple.stops;
  return spec(
    ['Stop', 'Name', 'Asks', 'Green carries', 'Purple carries', 'Used for', 'Lasts'],
    g.map((s, i) => [`+${s.n}`, stopNames[i], `${s.asks}&times; white`, `${s.Y.toFixed(1)}&times;`, `${p[i].Y.toFixed(1)}&times;`, stopUse[i], stopLasts[i]]),
    'stops',
  );
}

const benchHead = (first, k) => `<span class="label">${first}</span>${k.light.stops.map((s, i) => `<span class="label"><b>+${i + 1}</b> asks ${s}&times;</span>`).join('')}`;

function bench() {
  const rows = [
    ['White', 'reference'],
    ['Green', 'ink'],
    ['Green', 'line'],
    ['Purple', 'ink'],
    ['Purple', 'line'],
  ];
  return rows.map(([a, b], i) => `<p class="bench-label" style="grid-row:${i + 2}"><span class="strong">${a}</span> <span class="faint">${b}</span></p>`).join('');
}

function routes() {
  const steps = [1, 2, 4, 8];
  const white = (n) => `color(display-p3-linear ${n} ${n} ${n})`;
  const head = steps.map((n) => `<span class="label"><b>${n}&times;</b></span>`).join('');
  const type = steps.map((n) => `<span class="route-type" style="grid-row:2;color:${white(n)}">tbritt</span>`).join('');
  const rule = steps.map((n) => `<span class="route-rule" style="grid-row:3"><i style="background-color:${white(n)}"></i></span>`).join('');
  return `<div class="bench routes keyed" style="--bench-rows:3">
    <span></span>${head}
    <p class="bench-label" style="grid-row:2"><span class="strong">Ink</span> <span class="faint">type</span></p>
    <p class="bench-label" style="grid-row:3"><span class="strong">Ink</span> <span class="faint">rule</span></p>
    <p class="bench-label" style="grid-row:4"><span class="strong">Canvas</span> <span class="faint">lattice</span></p>
    ${type}${rule}
    <div class="bench-canvas" data-bench="routes" style="grid-row:4"></div>
  </div>`;
}

function candidates(k) {
  const row = (v, kit) => {
    const over = v.check.degrees > k.light.tolerance;
    return `<p class="bench-label"><span class="strong">${v.name} ${v.hue}</span> <span class="${over ? 'is-no' : 'faint'}">${v.check.degrees.toFixed(1)}&deg;${kit ? ' &middot; kit' : over ? ' &middot; over' : ''}</span></p>`;
  };
  const all = [...k.light.candidates.green.map((v) => row(v, v.hue === k.hue.green)), ...k.light.candidates.purple.map((v) => row(v, v.hue === k.hue.purple))];
  return `<div class="ramps keyed">
    <div class="ramp-labels">${all.join('')}<p class="bench-label"><span class="strong">White</span> <span class="faint">1&times; to 16&times;</span></p></div>
    <div class="bench-canvas" data-bench="candidates"></div>
    <div class="ramp-axis label"><span>No light</span><span>Lit</span><span>The heart</span></div>
  </div>`;
}

const { k: kw, p: pn, n: nm, c: cm, s: st, f: fn, t: ty } = syn;

export default (k) => {
  const e1 = k.light.ink.green.stops[0];
  const checks = [...Object.values(k.light.line).filter((v) => v.stops), ...Object.values(k.light.ink)];
  const naiveWorst = Math.round(Math.max(...k.light.curves['green, multiplied'].map((p) => p[1]), ...k.light.curves['purple, multiplied'].map((p) => p[1])));
  return chapter(
    {
      n: '07',
      name: 'Light',
      title: 'Three stops above white.',
      desc: 'Most displays stop at the page&rsquo;s white. A display with headroom can go past it, and the kit uses all of it. Both voices are light: green and purple sit above white wherever they appear, the lattice runs to the ceiling, and the one display line of a page is lit white. Light is measured in stops above page white, where one stop is a doubling. Grey stays ink.',
    },
    `
    ${block(
      '07.A',
      'The ladder',
      'every colour on one axis',
      `${fig('Ink below the line, light above it', 'Luminance, in stops from the page&rsquo;s white', `<div class="scroll-x keyed">${ladder(k)}</div>`, 'fig-wide keyed')}
      <p class="prose">The whole palette is one scale of light. The ground sits eight stops under the page&rsquo;s white and body text half a stop under it. The six stops of light climb past it, green faster than purple. Red and blue carry less than a third of a display&rsquo;s light, so the first stop of purple is more saturated than any ink can be before it is brighter than white.</p>`,
    )}

    ${block(
      '07.B',
      'The stops',
      'what each is for',
      `${stopsTable(k)}
      ${fig(
        'The stops, through the canvas',
        '<span id="bench-path">Path: reading</span>',
        `<div class="bench" style="--bench-rows:5">
          ${benchHead('Rest', k)}
          ${bench()}
          <div class="bench-canvas" data-bench="stops" style="grid-row:2 / span 5"></div>
        </div>`,
        'fig-wide',
      )}
      <div class="exposure">
        <p class="label" id="exposure-label">Exposure of the canvas figures</p>
        <div class="segmented" role="group" aria-labelledby="exposure-label">
          <button class="btn" type="button" data-exposure="0" aria-pressed="true">0</button>
          <button class="btn" type="button" data-exposure="1" aria-pressed="false">&minus;1</button>
          <button class="btn" type="button" data-exposure="2" aria-pressed="false">&minus;2</button>
          <button class="btn" type="button" data-exposure="3" aria-pressed="false">&minus;3 stops</button>
        </div>
        <p class="small muted">A display without headroom shows all four columns of a row alike. Step the exposure down and every canvas in this document, the lattice at the top included, is drawn that many stops darker with its light intact, so the stops can be seen in proportion on any screen. The same control sits under the lattice at the top.</p>
      </div>`,
    )}

    ${block(
      '07.C',
      'What may emit',
      'and what never does',
      `${spec(
        ['What', 'Stop', 'When', 'Voice'],
        [
          ['Every green: links, the present on a timeline, keywords in code', '+1', 'Always', 'Green'],
          ['Every purple: indices, figure and plate numbers, study, types in code', '+1', 'Always', 'Purple'],
          ['The display line of a page: the name, a note&rsquo;s title', `${k.light.white}&times; white`, 'Always. One a page', 'White'],
          ['The mark&rsquo;s rim. The mark on an item, 2 px. The focus ring', '+2', 'While the item is current, open, focused or under the pointer', 'Green'],
          ['A link or a button under the pointer. The index of the section in view', '+2', 'While it is true', 'Both'],
          ['A press', '+3', 'While it is held', 'Green'],
          ['Lattice lines. A green line is the green of lit text, deeper at rest', 'Up to +3. White cells to +2', 'Inside the light&rsquo;s reach, and as a wave passes', 'All three'],
        ],
      )}
      <div class="cells cols-2">
        <div class="cell">
          <p class="label is-no">Never lit</p>
          <ul class="list"><li>A surface.</li><li>Grey ink: body text, labels, rules that only separate.</li><li>Status colours and images.</li><li>Anything on paper.</li></ul>
        </div>
        <div class="cell">
          <p class="label">The rule</p>
          <ul class="list"><li>Grey is ink. Colour is light.</li><li>One step up on hover or focus, one more on press.</li><li>White light is for the one display line of a page, and for the lattice.</li><li>A display without headroom gets a lighter ink in the same places, and loses nothing else.</li></ul>
        </div>
      </div>`,
    )}

    ${block(
      '07.D',
      'Two routes',
      'how light reaches the panel',
      `<div class="cols cols-2 align-start">
        <div class="stack">
          <p class="title">The canvas carries the lattice.</p>
          <p class="prose">WebGPU, a 16-bit float surface in Display P3, and extended tone mapping. This is the documented route. Values above 1 go to the panel as they are.</p>
          ${codeBlock('js', [
            `context${pn('.')}${fn('configure')}${pn('({')}`,
            `  device${pn(',')}`,
            [`  format${pn(':')} ${st('&#39;rgba16float&#39;')}${pn(',')}`, 'highlighted'],
            `  colorSpace${pn(':')} ${st('&#39;display-p3&#39;')}${pn(',')}`,
            [`  toneMapping${pn(':')} ${pn('{')} mode${pn(':')} ${st('&#39;extended&#39;')} ${pn('},')}`, 'highlighted'],
            pn('});'),
          ])}
        </div>
        <div class="stack">
          <p class="title">The key carries ink.</p>
          <p class="prose">CSS can name a colour above white, but Chrome rasters a layer in extended range only where something in that layer is HDR. The key is a 2 &times; 2 transparent PNG tagged BT.2020 PQ, tiled. It draws nothing. Its presence switches the layer over, and type, rules and SVG in it then keep their headroom. A scroller&rsquo;s contents are a layer of their own, so the key goes on what is scrolled.</p>
          ${codeBlock('css', [
            `${kw('@media')} ${pn('(')}dynamic-range${pn(':')} high${pn(') {')}`,
            [`  ${ty(':root')} ${pn('{')} --green-e1${pn(':')} ${fn('color')}${pn('(')}display-p3-linear ${nm(e1.hdr.join(' '))}${pn('); }')}`, 'highlighted'],
            `  ${cm('/* every layer that holds lit ink */')}`,
            [`  ${ty('html')}${pn(',')} ${ty('.bar')}${pn(',')} ${ty('.dialog')} ${pn('&gt; * {')} background-image${pn(':')} ${fn('var')}${pn('(')}--key${pn('); }')}`, 'highlighted'],
            pn('}'),
          ])}
        </div>
      </div>
      ${fig('Route check', 'All four columns of a row should differ', routes(), 'fig-wide keyed')}
      <p class="prose">Both routes were measured in Chrome 158 under a forced HDR profile. Type, rules, SVG strokes and the canvas each kept every step, up to eight times the page&rsquo;s white, through the compositor: in the page, in the bar, in a scroller and in a dialog. That is a measurement of the pipeline and not of a panel. On the built-in XDR display the figure above settles it: if a row of ink is flat while the canvas row climbs, the key does not hold there, and light stays on the canvas alone.</p>`,
    )}

    ${block(
      '07.E',
      'Clipping',
      'why light is added and not multiplied',
      `<div class="cols cols-2 align-start">
        ${fig(
          'Hue moved by a display that runs out of headroom',
          'Worst case over each ramp',
          `${clipChart(k)}<ul class="legend chart-legend">
            <li><i></i><span><span class="strong">Green, as the kit drives it.</span> <span class="muted">Heavy for the lattice, light for ink.</span></span></li>
            <li><i class="is-purple"></i><span><span class="strong">Purple, as the kit drives it.</span></span></li>
            <li><i class="is-naive"></i><span><span class="strong">The same inks, multiplied.</span> <span class="muted">What the limit exists to prevent.</span></span></li>
          </ul>`,
          'keyed',
        )}
        <div class="stack">
          <p class="prose">A display has a fixed amount of headroom. Beyond it, each channel clips separately. Multiply the brand&rsquo;s green by eight and its blue catches up with its green: on a display with little headroom it turns cyan. Multiplied purple turns blue. The dashed lines are those two, moving by up to ${naiveWorst}&deg;.</p>
          <p class="prose">So the kit does not multiply. Each voice adds light along one direction, its carrier: for green, the display&rsquo;s own green primary, so that when that channel stops nothing else is rising behind it; for purple, toward magenta, which is where a clipped purple ends up anyway. Near the heart a pale colour fills in underneath. The brighter the light, the purer the green and the warmer the purple.</p>
          ${spec(
            ['Light', 'Worst shift', 'At headroom'],
            checks.map((v) => [`${v.name} ${v.kind}`, `${v.check.degrees.toFixed(1)}&deg;`, `${v.check.headroom}&times;`]),
          )}
          <p class="prose">The build clips every step of every ramp at every headroom from 1&times; to 16&times; and stops if anything lands more than ${k.light.tolerance}&deg; from where it was meant to. The limit was 12&deg; until purple ${k.hue.purple} was chosen on the panel. It is the bluer of the purples offered, and the further a purple sits from magenta the further a clipped one has to travel.</p>
        </div>
      </div>`,
    )}

    ${block(
      '07.F',
      'Fallbacks',
      'what every display gets',
      spec(
        ['Display or setting', 'The lattice', 'Ink', 'Decided by'],
        [
          ['sRGB, no headroom', 'Deep at rest, full colour when lit, pale at the heart', 'Lit ink is a lighter ink', 'The default'],
          ['Display P3', 'The same ramp with more chroma', 'The same, with more chroma', '<code>(color-gamut: p3)</code>'],
          ['Headroom', 'Extended range, up to 8&times; white', 'Both voices above white at rest, through the key', '<code>(dynamic-range: high)</code>, in a browser that renders CSS colours above white. Today that is Chromium'],
          ['Safari, Firefox', 'The SDR ramp. Firefox draws it through WebGPU in 8 bits', 'A lighter ink, as without headroom', '<code>@supports (dynamic-range-limit: no-limit)</code> fails'],
          ['The light theme', 'A line under the pointer takes ink. Nothing brightens', 'Ink only', '<code>data-theme="paper"</code>'],
          ['No WebGPU', 'A 2D canvas in Display P3', 'Unchanged', 'Feature test'],
          ['Reduced motion', 'One still frame, the light at rest. No waves', 'Unchanged. Durations fall to 0', '<code>prefers-reduced-motion</code>'],
          ['Hidden tab, off screen, between waves', 'No frames', 'Unchanged', 'Visibility, intersection'],
        ],
      ),
    )}

    ${block(
      '07.G',
      'On the panel',
      'what was offered, and what was chosen',
      `${fig('Each voice, and two neighbours', 'Degrees are the worst hue shift when clipped', candidates(k), 'fig-wide')}
      <p class="prose">Green ${k.hue.green} and purple ${k.hue.purple} were chosen on the built-in XDR display, with the ceiling at ${k.light.stops.at(-1)}&times;. The strips stay so the choice can be looked at again. Each runs from no light to the heart of it, and where the white strip stops climbing is the headroom a panel is granting at that moment. It falls as brightness rises.</p>`,
    )}
`,
  );
};
