import { block, chapter, data, fig } from './h.mjs';

const list = (items) => `<ul class="list">${items.map(([lead, rest]) => `<li><b>${lead}</b>${rest ? ` <span class="muted">${rest}</span>` : ''}</li>`).join('')}</ul>`;

const principles = [
  ['Ink is grey, colour is light', 'Everything written is grey ink on a matte ground. The two voices are light: where a display has headroom, green and purple are brighter than the page&rsquo;s white wherever they appear.'],
  ['Light responds', 'What is under the pointer, focused or current goes a stop brighter, and a press goes a stop past that. The lattice responds to the pointer the same way.'],
  ['One of each', 'One mark, one typeface, one lattice, one green, one purple. A second of anything needs a reason written in this document.'],
  ['Every distance is a number', 'Across the page, whole characters. Down the page, nine steps. No value is typed by eye.'],
  ['Show the measurement', 'Numbers carry units, figures carry sources, dates are dates. The site is a record.'],
];

export default (k) =>
  chapter(
    {
      n: '01',
      name: 'Strategy',
      title: 'Keep the signal. Cut the theatre.',
      desc: 'The site already had the right instincts: a near-black page, one green, one monospace, a lattice of hexagons. They sat under a layer of theatre: a loading screen, text that typed itself, a spy dossier. The kit keeps the first list, removes the second, and adds the one thing the old site could not do.',
    },
    `
    <div class="cover">
      <p class="label"><span class="index">TB-STR-01</span>Position, in one line</p>
      <p class="display-2">A physicist who writes fast code.</p>
      ${data(
        [
          ['Voice', 'Plain, exact, first person'],
          ['Posture', 'Matte ink, real light'],
          ['Register', 'A lab notebook, typeset'],
        ],
        'cols-3',
      )}
    </div>

    <div class="cols cols-2">
      ${block(
        '01.A',
        'Position',
        'what it is',
        `<p class="title">The working notebook of a physicist who builds systems.</p>
        <p class="prose">Tristan Britt holds a doctorate in physics from McGill and builds exchange systems, cryptography libraries and physical simulations in Rust, C++ and Fortran. The site shows that work and the notes behind it. Nothing else.</p>`,
      )}
      ${block(
        '01.B',
        'Promise',
        'what a visitor leaves with',
        `<p class="title">In ten seconds, who he is and what he builds. In a minute, the evidence.</p>
        <p class="prose">The name, the degree and one paragraph are readable on the first frame. Work is listed with dates, roles and results. Research is shown as published, with its source.</p>`,
      )}
    </div>

    ${block(
      '01.C',
      'Origin',
      'where the kit comes from',
      `<div class="cols cols-2 align-start">
        ${fig(
          'The source',
          'Phys. Rev. B 107, 214306 &middot; 2023 &middot; Fig. 1',
          `<div class="figure on-white origin-figure"><img src="${k.assets.prb}" alt="Figure 1 of the paper: band structure and valleys of a monolayer hexagonal lattice, and a hexagonal zone whose alternate corners are drawn green and magenta." width="720" height="580" loading="lazy"></div>`,
          'fig-flush',
        )}
        <div class="stack">
          <p class="prose">Nothing in the kit was chosen from a chart. It is taken from one figure of his own, turned light on dark: the first figure of the 2023 paper on chiral phonons in monolayer hexagonal lattices.</p>
          ${data(
            [
              ['The hexagon', 'Panel (c)', 'The zone of a hexagonal lattice. Alone it is the mark. Tessellated it is the lattice'],
              ['Green and purple', 'K and K&prime;', 'The two kinds of corner, as the figure draws them. They are the two voices, and neither is a decoration'],
              ['Light', 'The pump', 'The experiment excites the lattice with a pulse of light and measures the response. On the page the pointer is the light and a press is the pulse'],
            ],
            'data-list origin-list',
          )}
        </div>
      </div>`,
    )}

    ${block(
      '01.D',
      'Audit',
      'the site as found',
      `<div class="cells cols-3">
        <div class="cell">
          <p class="label">Keep</p>
          ${list([
            ['A near-black ground.', '#111111, now a shade deeper.'],
            ['One green.', '#6ABC96, now the same family in OKLCH.'],
            ['One monospace, for everything.'],
            ['The hexagon lattice.'],
            ['Short, literal labels.'],
          ])}
        </div>
        <div class="cell">
          <p class="label is-no">Cut</p>
          ${list([
            ['The loading screen.', 'A 2 s timer in front of a page that was already there.'],
            ['Text that types itself.', 'About 12 s before the profile can be read.'],
            ['Glitch, scanlines, numbers that count up.'],
            ['The dossier.', '&ldquo;Encrypted profile&rdquo;, &ldquo;Secure transmission&rdquo;, &ldquo;Status: declassified&rdquo;.'],
            ['Skill percentages, tag pills, corner brackets, gradients.'],
          ])}
        </div>
        <div class="cell">
          <p class="label is-live">Add</p>
          ${list([
            ['Light.', 'All the headroom a display has, on both voices.'],
            ['A second voice.', 'Purple, for what is fixed.'],
            ['One written grammar,', 'shared by the portfolio and the notes.'],
            ['The lattice at every width.', 'Today it is drawn at 1200 px and wider only.'],
            ['Content in the page itself.', 'Today the exported HTML body is empty.'],
          ])}
        </div>
      </div>`,
    )}

    ${block(
      '01.E',
      'Principles',
      'five, in order of rank',
      `<ol class="cells cols-5">
        ${principles.map(([t, d], i) => `<li class="cell"><p class="index">0${i + 1}</p><p class="strong">${t}</p><p class="small muted">${d}</p></li>`).join('')}
      </ol>`,
    )}

    ${block(
      '01.F',
      'Behaviour',
      'what the brand does and never does',
      `<div class="cells cols-2">
        <div class="cell">
          <p class="label is-live">Always</p>
          ${list([['States the fact, then the number.'], ['Puts a date and a source on everything.'], ['Works without a pointer, without motion and without headroom.'], ['Arrives as text. The first frame is the page.']])}
        </div>
        <div class="cell">
          <p class="label is-no">Never</p>
          ${list([['Performs loading, typing or decryption.'], ['Rates a skill in percent.'], ['Lights a surface, or draws a glow.'], ['Hides content behind a hover.']])}
        </div>
      </div>`,
    )}
`,
  );
