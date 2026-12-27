import { block, cellMark, chapter, data, spec } from './h.mjs';

const parts = [
  ['Rule', '<i class="r-hair"></i><i class="r-strong"></i>', 'A hairline separates. A strong rule bounds.'],
  ['Mark', '<i class="r-mark"></i>', 'Two pixels of lit green on the edge a live item hangs from.'],
  ['Label', '<span class="label">This display</span>', 'Capitals, tracked. Names the thing beneath or beside it.'],
  ['Index', '<span class="index part-index">01</span>', 'A number that orders or refers. Purple, because it is fixed.'],
  ['Surface', '<span class="part-tones"><i style="background-color:var(--well)"></i><i style="background-color:var(--ground)"></i><i style="background-color:var(--sheet)"></i></span>', 'Well, ground, sheet. Lighter is nearer.'],
];

const madeOf = [
  ['Bar', 'Sheet, strong rule, index, mark', 'The page scrolls under it. Index and title sit half a character apart'],
  ['Section head', 'Index, title, strong rule', 'What sums the section up sits at the far end'],
  ['Labelled data', 'Label, value, hairlines', 'One form wherever a fact is stated. There are no chips and no pills'],
  ['Ledger row', 'Hairline, label, mark', 'Expands in place or links to another page. An icon at its far end shows which'],
  ['Plate', 'Strong rule, index, well, mark', 'A figure shown whole, with its title and source'],
  ['Dialog', 'Sheet, strong rule, hairlines', 'A native dialog. The whole screen on a phone'],
  ['Button', 'Strong rule, label', 'Ruled, never filled. One primary action a view, and it carries the mark'],
  ['Field', 'Well, hairline, label', 'Errors are a sentence beside the field. Never an alert'],
  ['Code', 'Well, hairline, label', 'Keywords green, types purple, comments italic'],
];

const states = ['Rest', 'Hover', 'Pressed', 'Focus', 'Disabled'];
const stateClass = ['', 'is-hover', 'is-active', 'is-focus', 'is-disabled'];
const actionRow = (name, make) => `<tr><th scope="row">${name}</th>${stateClass.map((c, i) => `<td>${make(c, i)}</td>`).join('')}</tr>`;

function actions() {
  return `<div class="scroll-x keyed"><table class="spec states">
    <thead><tr><th scope="col">Part</th>${states.map((s) => `<th scope="col">${s}</th>`).join('')}</tr></thead>
    <tbody>
      ${actionRow('Link', (c, i) => (i === 4 ? '<span class="faint">A link is never disabled</span>' : `<a class="link ${c}" href="#b-09-b">Read the note</a>`))}
      ${actionRow('Button', (c) => `<button class="btn ${c}" type="button"${c === 'is-disabled' ? ' disabled' : ''}>Copy address</button>`)}
      ${actionRow('Primary', (c) => `<button class="btn btn-primary ${c}" type="button"${c === 'is-disabled' ? ' disabled' : ''}>Write to me</button>`)}
      ${actionRow('Quiet', (c, i) => (i === 4 ? '<span class="faint">Removed, not disabled</span>' : `<button class="btn-quiet ${c}" type="button">Close</button>`))}
    </tbody>
  </table></div>`;
}

const fields = `<div class="cells cols-3 keyed">
  <div class="cell"><label class="field"><span class="label">Name</span><input type="text" autocomplete="off"></label><p class="small faint">Rest. Type in it.</p></div>
  <div class="cell"><div class="field"><span class="label">Email</span><span class="input is-focus">hello@tbritt.xyz</span></div><p class="small faint">Focus. The ring and the caret are lit.</p></div>
  <div class="cell"><div class="field"><span class="label">Email</span><span class="input" aria-invalid="true">hello@</span><span class="field-error">An address needs a domain after the @.</span></div><p class="small faint">Invalid. A sentence, beside the field.</p></div>
</div>`;

const siteNav = [
  ['01', 'Profile'],
  ['02', 'Experience'],
  ['03', 'Research'],
  ['04', 'Notes'],
  ['05', 'Contact'],
];

const ledgerRows = [
  {
    when: '2026-now',
    what: 'Stealth mode',
    who: '',
    note: '',
    from: 2026.7,
    to: 2027,
    kind: 'now',
    open: true,
    body: '',
    facts: [['Dates', 'September 2026 to now']],
  },
  {
    when: '2025-2026',
    what: 'Engineering manager',
    who: 'Hibachi',
    note: 'Head of backend engineering',
    from: 2025.5,
    to: 2026.7,
    body: 'I managed all backend divisions and was chief systems designer for exchange operations, ZK verification and blockchain settlement.',
    facts: [
      ['Stack', 'Rust &middot; EVM &middot; ZK'],
      ['Where', 'Hibachi'],
    ],
  },
  {
    when: '2024-2025',
    what: 'Head of research',
    who: 'Warlock Labs',
    note: 'Led cryptoeconomics research and design',
    from: 2024.92,
    to: 2025.5,
    body: 'I led the research division in researching, developing and implementing algorithmic strategies in cryptography, convex optimization, network theory and more.',
    facts: [
      ['Stack', 'Rust &middot; Ethereum'],
      ['Where', 'Warlock Labs'],
    ],
  },
  {
    when: '2024',
    what: 'Senior research engineer',
    who: 'Warlock Labs',
    note: 'Led cryptoeconomics research and design',
    from: 2024.42,
    to: 2024.92,
    body: 'I researched and developed strategies for reintermediating MEV and OEV, new statistical and atomic arbitrage strategies, liquidation detection, and cryptography.',
    facts: [
      ['Stack', 'Rust &middot; Ethereum'],
      ['Where', 'Warlock Labs'],
    ],
  },
  {
    when: '2023-2024',
    what: 'Product developer',
    who: 'Flojoy',
    note: 'Responsive and accessible visual programming interfaces',
    from: 2023,
    to: 2024.42,
    body: 'I brought an industry and research perspective on best practices and features for realistic customer use, as a replacement for LabVIEW.',
    facts: [
      ['Stack', 'Python &middot; FastAPI &middot; Redis &middot; C++'],
      ['Where', 'Flojoy'],
    ],
  },
  {
    when: '2021-2024',
    what: 'Doctorate, physics',
    who: 'McGill University',
    note: 'Theoretical and experimental condensed matter physics',
    from: 2021,
    to: 2024,
    kind: 'study',
    body: 'My thesis developed new theoretical and computational approaches to understanding 2D materials through the lens of electron diffuse scattering.',
    facts: [
      ['Result', 'Summa cum laude'],
      ['Where', 'McGill University'],
    ],
  },
];

const ledger = `<div class="ledger ledger-spans" style="--t0:2021;--t1:2027">
  <div class="ledger-head label"><span>When</span><span>Role</span><span>Work</span><span>2021 to now</span><span></span></div>
  <ol>
    ${ledgerRows
      .map(
        (r) => `<li class="${r.kind ?? ''}">
      <details${r.open ? ' open' : ''}>
        <summary class="row">
          <span class="when">${r.when}</span>
          <span class="what">${r.what} <span class="who">${r.who}</span></span>
          <span class="note">${r.note}</span>
          <span class="track" style="--from:${r.from};--to:${r.to}"><i class="span"></i></span>
          <span class="more toggle" aria-hidden="true"></span>
        </summary>
        <div class="entry">
          ${r.body && `<p>${r.body}</p>`}
          ${data(r.facts, 'cols-2')}
        </div>
      </details>
    </li>`,
      )
      .join('')}
  </ol>
</div>`;

export default (k) =>
  chapter(
    {
      n: '09',
      name: 'Parts',
      title: 'Five parts. Every component is made of them.',
      desc: 'A rule, a mark, a label, an index and a surface. Nothing on either site is built from anything else, which is why a row, a plate and a dialog read as one family. Everything below is live: hover it, press it, tab through it.',
    },
    `
    ${block(
      '09.A',
      'The parts',
      'and what is made of them',
      `<ul class="cells cols-5 parts keyed">
        ${parts.map(([name, specimen, what], i) => `<li class="cell"><div class="part-stage">${specimen}</div><p class="label"><span class="index">0${i + 1}</span>${name}</p><p class="small muted">${what}</p></li>`).join('')}
      </ul>
      ${spec(['Component', 'Made of', 'Rule'], madeOf)}`,
    )}

    ${block(
      '09.B',
      'Actions',
      'every state, side by side',
      `${actions()}
      ${fields}
      <p class="prose">Green is lit one stop at rest. Hover and focus take it to two, and a press to three. Nothing depends on hover: every state has a keyboard and a touch equivalent, and every target is at least 44 px.</p>`,
    )}

    <div class="cols cols-2">
      ${block(
        '09.C',
        'Labelled data',
        'a label over its value',
        `<div class="sheet data-demo">
          <p class="small muted">On a sheet the data runs edge to edge, and its labels line up with the text above.</p>
          ${data(
            [
              ['Now', 'Stealth mode', 'Since September 2026'],
              ['Before', 'Engineering manager', 'Hibachi'],
              ['Doctorate', 'Physics', 'McGill, 2024'],
              ['Based', 'Canada'],
            ],
            'data-row data-bleed',
          )}
        </div>
        <p class="prose">A tag is text. A skill is a word in a list. A fact is a label over its value, and there is no fourth form. In a row, a fact that is only a word takes the room of that word.</p>`,
      )}
      ${block(
        '09.D',
        'Navigation',
        'the bar and a section head',
        `<div class="bar bar-static keyed">
          <a class="mark" href="#b-09-d">${cellMark(k)}<span>tbritt</span></a>
          <nav class="nav" aria-label="Example sections"><ol>${siteNav.map(([n, name], i) => `<li><a href="#b-09-d"${i === 1 ? ' aria-current="true"' : ''}><span class="index">${n}</span>${name}</a></li>`).join('')}</ol></nav>
        </div>
        <header class="sec-head sec-demo"><h4 class="sec-title"><span class="index">02</span>Experience</h4><p class="sec-meta">2021 to now</p></header>
        <p class="prose">The current section carries the mark, and its index is lit. On a narrow screen the sections fold into a sheet that drops from the bar.</p>`,
      )}
    </div>

    ${block('09.E', 'Ledger', 'rows that open in place', `<div class="keyed">${ledger}</div>`)}

    <div class="cols cols-2 align-start">
      ${block(
        '09.F',
        'Plate and dialog',
        'a figure, shown whole',
        `<button class="plate keyed" type="button" data-open="plate-dialog">
          <span class="plate-head"><span class="label index">Pl. 02</span><span class="more">Open</span></span>
          <span class="figure well on-white"><img src="${k.assets.prb}" alt="Band structure, valleys and the scattering geometry of a monolayer hexagonal lattice." width="720" height="580" loading="lazy"></span>
          <span class="plate-title">Ultrafast phonon diffuse scattering as a tool for observing chiral phonons in monolayer hexagonal lattices</span>
          <span class="plate-src">Phys. Rev. B 107, 214306 &middot; 2023</span>
        </button>
        <p class="prose">A figure printed on white is turned light on dark where it is small, so no white panel breaks the page. Open it and the dialog shows it as published, and can be turned to paper whole.</p>`,
      )}
      ${block(
        '09.G',
        'Reading',
        'long text',
        `<div class="reading">
          <p>So <a class="link" href="https://github.com/warlock-labs/sylow">sylow</a> is my attempt to do better: a BN254 elliptic-curve library written from scratch in Rust. Because the whole thing is generic over the base field, you can lift <code>sylow</code> straight into <code>revm</code> and swap out the stock BN128 precompiles at <code>0x06</code>, <code>0x07</code>, <code>0x08</code>.</p>
          <blockquote>A quotation has a purple rule on its left.</blockquote>
          <ul class="list"><li>A list uses a short rule as its bullet.</li><li>Inline code uses a stronger text colour, not a box.</li></ul>
        </div>`,
      )}
    </div>

    ${block(
      '09.H',
      'States',
      'one way to show each',
      spec(
        ['State', 'Shown by', 'Light'],
        [
          ['Rest', 'Ink for grey. Light for green and purple', '+1'],
          ['Hover', 'One tone up, and the mark where the item has an edge to hang from', '+2'],
          ['Pressed', 'Two tones up', '+3'],
          ['Focus', 'A 2 px green ring, 3 px off the edge. The same everywhere', '+2'],
          ['Current', 'The mark, stronger ink, and its index', '+2, both voices'],
          ['Open', 'The mark, one tone up, a minus for the plus', '+2'],
          ['Disabled', 'Faint ink and a hairline edge', 'None'],
          ['Invalid', 'A red edge and a sentence saying what is needed', 'None'],
        ],
      ),
    )}

    <dialog class="dialog sheet" id="plate-dialog" aria-labelledby="plate-dialog-title">
      <header class="dialog-head">
        <p class="label"><span class="index">Pl. 02</span>Research</p>
        <span class="dialog-tools"><button class="btn-quiet theme-switch" type="button" data-paper>Light</button><button class="btn-quiet" type="button" data-close>Close</button></span>
      </header>
      <div class="dialog-body">
        <h4 class="title" id="plate-dialog-title">Ultrafast phonon diffuse scattering as a tool for observing chiral phonons in monolayer hexagonal lattices</h4>
        <div class="figure dialog-figure"><img src="${k.assets.prb}" alt="Band structure, valleys and the scattering geometry of a monolayer hexagonal lattice." width="720" height="580"></div>
        <p>Here, we show that chiral carrier-phonon coupling following valley-polarized photoexcitation is expected to lead to a strongly valley-polarized chiral phonon distribution when this relaxation mechanism is dominant.</p>
        ${data(
          [
            ['Journal', 'Phys. Rev. B 107, 214306'],
            ['Year', '2023'],
            ['Role', 'Lead researcher'],
            ['Tools', 'Fortran &middot; Python'],
          ],
          'cols-4 data-bleed',
        )}
        <div class="dialog-foot">
          <a class="btn btn-primary" href="https://journals.aps.org/prb/abstract/10.1103/PhysRevB.107.214306" rel="noopener">Read the paper</a>
          <button class="btn" type="button" data-close>Close</button>
        </div>
      </div>
    </dialog>
`,
  );
