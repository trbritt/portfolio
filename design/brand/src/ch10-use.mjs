import { block, cellMark, chapter, codeBlock, data, fig, latticeStill, pairingSample, spec } from './h.mjs';

const nav = [
  ['01', 'Profile'],
  ['02', 'Experience'],
  ['03', 'Research'],
  ['04', 'Notes'],
  ['05', 'Contact'],
];

const home = (k) => `<div class="mock mock-home keyed">
  <div class="mock-bar">
    <span class="mark">${cellMark(k)}<span>tbritt</span></span>
    <span class="mock-nav">${nav.map(([n, name], i) => `<span${i === 0 ? ' class="is-current"' : ''}><span class="index">${n}</span>${name}</span>`).join('')}</span>
  </div>
  <div class="mock-body">
    <div class="mock-light" id="mock-light" aria-hidden="true"></div>
    <div class="mock-copy">
      <p class="mock-name">Tristan Britt<span class="degree">PhD</span></p>
      <p class="mock-line">High-performance computing, from <em class="lit">first principles</em>.</p>
      <p class="mock-lead">I am a physicist. My doctorate was in high-performance computation for quantum-mechanical simulation. I now build cryptography and exchange systems in Rust, C++ and Fortran.</p>
      <p class="mock-actions"><span class="btn btn-primary">Write to me</span><span class="link">Read the notes</span></p>
    </div>
  </div>
  ${data(
    [
      ['Now', 'Stealth mode', 'Since September 2026'],
      ['Before', 'Engineering manager', 'Hibachi'],
      ['Doctorate', 'Physics', 'McGill, 2024'],
      ['Based', 'Canada'],
    ],
    'data-row mock-facts sheet',
  )}
</div>`;

const note = (k) => `<div class="mock mock-note">
  <div class="mock-bar">
    <span class="mark">${cellMark(k)}<span>tbritt</span><span class="lockup-part">notes</span></span>
    <span class="mock-nav"><span>Index</span><span>Tags</span><span>tbritt.xyz</span></span>
    <button class="btn-quiet theme-switch" type="button" data-paper>Light</button>
  </div>
  <article class="note-body">
    ${data(
      [
        ['Published', '2025-10-11'],
        ['Reading', '11 min'],
        ['Filed under', 'cryptography, rust'],
      ],
      'cols-3 note-meta',
    )}
    <h4 class="headline">From scalar to signature: a tour of Sylow</h4>
    <p class="lead">sylow is a from-scratch BN254 library in Rust, built because the existing ones made me angry. A walk through what actually happens between a byte string and a verified threshold signature.</p>
    <div class="reading">
      <p>So <code>sylow</code> is my attempt to do better: a BN254 elliptic-curve library written from scratch in Rust.</p>
      ${codeBlock('rust', pairingSample())}
      <p>Why bother with all the ceremony? Because towering it this way makes Frobenius cheap.</p>
    </div>
  </article>
</div>`;

const tab = (k, cls, title) => `<div class="tabstrip ${cls}">
  <span class="tab">${cellMark(k, { small: true, style: 'width:16px;height:16px' })}<span>${title}</span></span>
  <span class="tab tab-idle"><i></i><span>New tab</span></span>
</div>`;

/** The link preview. `site` is the address under the name. */
export const og = (k, site = 'tbritt.xyz') => `<div class="og">
  <div class="og-light">${latticeStill(k, { w: 520, h: 630, R: 150, light: [170, 250], label: 'The lattice, lit from the left.' })}</div>
  <div class="og-copy">
    <p class="og-name">Tristan Britt<span class="degree">PhD</span></p>
    <p class="og-line">High-performance computing, from first principles.</p>
    <p class="mark og-mark">${cellMark(k)}<span>${site}</span></p>
  </div>
</div>`;

const cv = (k) => `<div class="paper cv">
  <header class="cv-head">
    <p class="cv-name">Tristan Britt<span class="degree">PhD</span></p>
    <p class="mark">${cellMark(k)}<span>tbritt.xyz</span></p>
  </header>
  <p class="cv-line">High-performance computing, from first principles.</p>
  <div class="sec-head"><p class="sec-title"><span class="index">01</span>Experience</p><p class="sec-meta">2021 to now</p></div>
  <ol class="cv-rows">
    <li><span class="when">2026-now</span><span class="what">Stealth mode</span></li>
    <li><span class="when">2025-2026</span><span class="what">Engineering manager <span class="who">Hibachi</span></span></li>
    <li><span class="when">2024-2025</span><span class="what">Head of research <span class="who">Warlock Labs</span></span></li>
    <li><span class="when">2023-2024</span><span class="what">Product developer <span class="who">Flojoy</span></span></li>
    <li><span class="when">2021-2024</span><span class="what">Doctorate, physics <span class="who">McGill University</span></span></li>
  </ol>
</div>`;

export default (k) =>
  chapter(
    {
      n: '10',
      name: 'In use',
      title: 'The kit, assembled.',
      desc: 'Four places it has to hold: the home page above the fold, a note, the small things a browser draws for you, and a sheet of paper. Nothing here is styled for the occasion. Each is the parts of chapter 09 on the geometry of chapter 08.',
    },
    `
    ${block(
      '10.A',
      'Home',
      'above the fold',
      `${fig('tbritt.xyz at 1440', 'The lattice is live. Move the pointer over it', home(k), 'fig-wide fig-flush')}
      <p class="prose">The name, the degree and the first paragraph are text in the page and readable on the first frame. The lattice takes the columns the text does not and runs off the window. The four facts sit on a sheet, edge to edge, which is also what stops the lattice. A fact that is only a word takes the room of that word.</p>`,
    )}

    ${block(
      '10.B',
      'A note',
      'blogs.tbritt.xyz',
      `${fig('A note, at reading size', 'Measure 68 characters', note(k), 'fig-wide fig-flush')}
      <p class="prose">The switch at the far end of the bar turns the note to the light theme and back: a disc half light and half dark, then the name of the theme a press leads to. The choice is remembered, and until one is made the note opens dark. A note&rsquo;s mathematics is in 05.E.</p>`,
    )}

    <div class="cols cols-2 align-start">
      ${block(
        '10.C',
        'Small things',
        'what a browser draws',
        `<div class="smalls keyed">
          ${tab(k, '', 'Tristan Britt')}
          ${tab(k, 'paper', 'Tristan Britt')}
        </div>
        ${fig('The link preview', '1200 &times; 630', og(k), 'fig-flush')}
        <p class="prose">The favicon is the small cut of the mark, and its colours follow the browser&rsquo;s colour scheme. The preview is a still of the lattice with the light at rest: a picture cannot emit, so it is drawn as a display without headroom would draw it.</p>`,
      )}
      ${block(
        '10.D',
        'Paper',
        'the CV',
        `${cv(k)}
        <p class="prose">The same parts, re-inked for a white sheet, and what a note or a research piece prints as. No light: on paper the brand is its typeface, its rules and its two voices.</p>`,
      )}
    </div>

    ${block(
      '10.E',
      'Handoff',
      'what design/ holds',
      spec(
        ['File', 'Is', 'Changes when'],
        [
          ['tokens.mjs', 'The source. Every colour, size, distance, duration and the light', 'A decision in this document changes'],
          ['build.mjs', 'Computes the values, checks gamut, contrast and hue under clipping, and writes the rest', 'A new check is needed'],
          ['tokens.css', 'The custom properties, for both sites', 'Built'],
          ['tokens.json', 'The same values with their contrast figures and stops, for tools', 'Built'],
          ['kit.css', 'The parts of chapter 09, as both sites ship them', 'A part changes'],
          ['light.js', 'The display, the canvas and the lattice, for both sites and this page', 'The light changes'],
          ['syntax.mjs', 'Which kind of code takes which ink', 'A language is highlighted wrongly'],
          ['identity.json', 'The name, the line under it and the one sentence', 'One of them is reworded'],
          ['brand/brand_foundation.html', 'This page, with its fonts and figures inside it', 'Built'],
        ],
        'handoff',
      ),
    )}
`,
  );
