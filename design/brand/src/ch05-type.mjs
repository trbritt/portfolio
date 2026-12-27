import { block, chapter, fig, spec } from './h.mjs';

/** Sizes in pixels at the 16 px root, for the reader. The tokens are in rem. */
const PX = { xs: '12', sm: '13', base: '15', body: '16', lg: '18', xl: '22', '2xl': '28', '3xl': '30 to 44', 'display-2': '26 to 60', display: '34 to 88' };
const TRACK = { xs: 'label', xl: 'title', '2xl': 'title', '3xl': 'title', 'display-2': 'display', display: 'display' };
const LEAD = { xs: 'snug', sm: 'loose', base: 'body', body: 'body', lg: 'loose', xl: 'snug', '2xl': 'tight', '3xl': 'tight', 'display-2': 'tight', display: 'flat' };
const CLASS = { xs: 'label', sm: 'small muted', base: '', body: 'reading-sample', lg: 'lead', xl: 'title', '2xl': 'heading', '3xl': 'headline', 'display-2': 'display-2', display: 'display' };

const SAMPLE = {
  display: 'Tristan Britt<span class="degree">PhD</span>',
  'display-2': '<span style="font-feature-settings:\'cv13\',\'cv01\'">hello@tbritt.xyz</span>',
  '3xl': 'From scalar to signature',
  '2xl': 'Green is live. Purple is fixed.',
  xl: '<span class="index" style="font-weight:var(--weight-light);margin-right:1ch">02</span>Experience',
  lg: 'I am a physicist. My doctorate was in high-performance computation for quantum-mechanical simulation.',
  body: 'So sylow is my attempt to do better: a BN254 elliptic-curve library written from scratch in Rust.',
  base: 'Engineering manager <span class="muted">Hibachi</span>',
  sm: '2025-2026 &middot; Rust, EVM, ZK',
  xs: 'This display',
};

function roles(k) {
  const order = ['display', 'display-2', '3xl', '2xl', 'xl', 'lg', 'body', 'base', 'sm', 'xs'];
  return `<ol class="roles">${order
    .map((key) => {
      const [name, weight, job] = k.type.jobs[key];
      const track = k.type.tracking[TRACK[key] ?? 'body'];
      return `<li>
      <div class="role-meta">
        <p class="strong">${name}</p>
        <p class="small faint">${PX[key]} px &middot; ${weight} &middot; ${track === '0' ? '0' : track.replace('-', '&minus;')} &middot; ${k.type.leading[LEAD[key]]}</p>
        <p class="small muted">${job}</p>
      </div>
      <p class="role-sample ${CLASS[key]}">${SAMPLE[key]}</p>
    </li>`;
    })
    .join('')}</ol>`;
}

const weights = (k) => `<ol class="weights">${Object.entries(k.type.weight)
  .map(([name, w]) => `<li><span class="label">${name} ${w}</span><span class="weight-line" style="font-weight:${w}">Hexagonal lattices 0123456789</span><span class="weight-line" style="font-weight:${w};font-style:italic">chiral phonons</span></li>`)
  .join('')}</ol>`;

const features = [
  ['cv01', 'The dotted zero', 'Prose and interface. Code keeps the slashed zero, so a hash never reads as a word.', '<span style="font-feature-settings:normal">2026</span>', '<span style="font-feature-settings:\'cv01\'">2026</span>'],
  ['case', 'Capital forms', 'Labels. Punctuation rises to the height of the capitals it sits between.', '<span style="font-feature-settings:normal">(A-B)</span>', '<span style="font-feature-settings:\'case\'">(A-B)</span>'],
  ['cv13', 'The open at-sign', 'The email address, and nowhere else.', '<span style="font-feature-settings:normal">@</span>', '<span style="font-feature-settings:\'cv13\'">@</span>'],
];

export default (k) =>
  chapter(
    {
      n: '05',
      name: 'Typography',
      title: 'One typeface for words. Weight does the work.',
      desc: 'Obel Mono, for the name, long text and code. Every weight has the same advance, so emphasis and state change the ink and never the layout. The face has no ligatures and none are faked. Mathematics alone is set in a second face, JetBrains Mono.',
    },
    `
    ${block('05.A', 'Roles', 'ten sizes, one job each', roles(k))}

    ${block(
      '05.B',
      'Weight',
      'five weights, one width',
      `${weights(k)}
      <p class="prose">Each line above ends at the same character. A row can go from 400 to 650 when it becomes current, and nothing beside it moves. Italic is a true italic, kept for comments in code.</p>`,
    )}

    ${block(
      '05.C',
      'Features',
      'what the face is asked to do',
      `<ul class="cells cols-3 features">
        ${features
          .map(
            ([tag, name, use, off, on]) => `<li class="cell">
          <p class="feature-sample"><span class="faint">${off}</span><span class="faint feature-arrow">&rarr;</span><span class="strong">${on}</span></p>
          <p class="label"><span class="index">${tag}</span>${name}</p>
          <p class="small muted">${use}</p>
        </li>`,
          )
          .join('')}
      </ul>
      <div class="cells cols-2">
        <div class="cell">
          <p class="feature-sample"><span class="strong" style="font-feature-settings:normal">!= -&gt; &gt;= =&gt; ::</span></p>
          <p class="label">No ligatures</p>
          <p class="small muted">Operators are set as typed, one character each. Nothing joins, so the column count of a line of code is always its length.</p>
        </div>
        <div class="cell">
          <p class="feature-sample"><span class="faint struck" style="font-feature-settings:normal">ss01</span></p>
          <p class="label is-no">Never enabled</p>
          <p class="small muted">Obel&rsquo;s first stylistic set replaces letters with blocks, to mask secrets. It would bring the dossier back. It stays off.</p>
        </div>
      </div>`,
    )}

    <div class="cols cols-2">
      ${block(
        '05.D',
        'Numerals',
        'tabular by nature',
        `${spec(
          ['Role', 'From', 'To', 'Years'],
          [
            ['Stealth mode', '2026-09', 'now', ''],
            ['Engineering manager', '2025-07', '2026-09', '1.2'],
            ['Head of research', '2024-12', '2025-07', '0.6'],
            ['Senior research engineer', '2024-06', '2024-12', '0.5'],
            ['Product developer', '2023-01', '2024-06', '1.4'],
            ['Doctorate, physics', '2021', '2024', '3.0'],
          ],
          'numerals',
        )}
        <p class="prose">Every digit is one character wide, so columns align on their own. Dates are ISO. A range takes a hyphen and no spaces. A negative number takes a true minus sign.</p>`,
      )}
      ${block(
        '05.E',
        'Mathematics',
        'laid out by KaTeX, set in JetBrains Mono',
        `${fig(
          'A passage of a note',
          'Prose in Obel Mono, formulas in JetBrains Mono',
          `<div class="figure on-white"><img src="${k.assets.math}" alt="Three formulas between lines of prose: a partial differential equation whose two groups of terms are bracketed and named underneath, and two definitions, each a fraction inside tall brackets." width="701" height="500"></div>`,
          'fig-flush',
        )}
        <p class="prose">The notes write their formulas in TeX. KaTeX lays them out when the site is built, so no script runs in the page, and each formula keeps MathML with its TeX source beside what is drawn. Every formula is set in one face, JetBrains Mono, upright and italic, at the size of the words round it: its letters, digits, Greek, operators, arrows and ellipses. KaTeX&rsquo;s own faces remain for what JetBrains Mono has no glyph for: blackboard and script letters, tall brackets, large operators and a few signs. A root and a brace are drawn, each as one sign. A formula on a line of its own starts two ems in, and scrolls in its own box where it is wider than its column. Obel has only three Greek letters, so Greek in prose and code comes from a small cut of the same JetBrains Mono, with the same advance.</p>`,
      )}
    </div>
`,
  );
