import { block, chapter, data, spec } from './h.mjs';

const rules = [
  ['Plain', 'Say what the thing is. A profile is a profile. A form is a form.', 'Profile', 'Encrypted profile'],
  ['Exact', 'A quantity carries its unit and its scale. If it was measured, give the measurement.', 'Pairing in under 6 ms', 'Blazing-fast pairings'],
  ['First person', 'I built, I measured, I led. No third person, and no title standing in for a verb.', 'I led the backend teams', 'Responsible for backend leadership'],
];

const edits = [
  ['The role line', '&raquo; ROLE: HPC SPECIALIST | FUNDAMENTAL RESEARCH', 'High-performance computing, from first principles.'],
  [
    'The profile',
    'My abilities to utilise cutting-edge technology, to analyse and successfully execute solutions to complex problems, and my strong willingness to collaborate with my peers poises me as successful researcher.',
    'I am a physicist. My doctorate was in high-performance computation for quantum-mechanical simulation. I now build cryptography and exchange systems in Rust, C++ and Fortran.',
  ],
  ['Skills', 'PROGRAMMING LANGUAGES &#9619;&#9619;&#9619;&#9619;&#9619;&#9619;&#9619;&#9619;&#9617; 92%', 'Rust &middot; C++ &middot; Fortran &middot; Python'],
  ['The contact form', 'SECURE TRANSMISSION &middot; &raquo; COMMUNICATION PROTOCOL (EMAIL) &middot; READY TO TRANSMIT', 'Write to me &middot; Email &middot; Send'],
];

export default () =>
  chapter(
    {
      n: '02',
      name: 'Verbal identity',
      title: 'Plain. Exact. First person.',
      desc: 'The old copy played a part. The new copy says what happened, in the first person, with the number attached. Labels are short and literal, and labels are the only place capitals are set.',
    },
    `
    ${block(
      '02.A',
      'Voice',
      'three rules',
      `<ol class="cells cols-3">
        ${rules
          .map(
            ([t, d, yes, no], i) => `<li class="cell">
          <p class="index">0${i + 1}</p>
          <p class="title">${t}</p>
          <p class="muted">${d}</p>
          <dl class="pair">
            <div><dt class="label is-live">Write</dt><dd>${yes}</dd></div>
            <div><dt class="label is-no">Not</dt><dd class="struck">${no}</dd></div>
          </dl>
        </li>`,
          )
          .join('')}
      </ol>`,
    )}

    ${block(
      '02.B',
      'Numbering',
      'how things are referred to',
      spec(
        ['Thing', 'Form', 'Written', 'Note'],
        [
          ['Sections of a page', 'Two digits', '<span class="index">01</span> Profile', 'Purple, half a character before the title'],
          ['Blocks of a document', 'Chapter, point, letter', '<span class="index">04.B</span>', 'This document'],
          ['Figures', 'Fig., two digits', '<span class="index">Fig. 07</span>', 'Numbered through the document'],
          ['Research plates', 'Pl., two digits', '<span class="index">Pl. 03</span>', 'A figure shown as published'],
          ['Notes', 'ISO date', '2025-10-11', 'No &ldquo;posted on&rdquo;, no relative dates'],
          ['Spans of time', 'Years, hyphen, no spaces', '2021-2024 &middot; 2025-now', 'One form everywhere'],
          ['Quantities', 'Number, space, unit', '6 ms &middot; 254-bit &middot; 1.6 ps', 'A true minus sign: &minus;0.4'],
          ['Documents', 'TB, series, number', 'TB-FND-01', 'FND foundation, STR strategy'],
        ],
      ),
    )}

    ${block(
      '02.C',
      'Vocabulary',
      'the old word and its replacement',
      spec(
        ['Write', 'Was', 'Where'],
        [
          ['Profile', '<span class="struck">Encrypted profile &middot; Who am I?</span>', 'Home, first section'],
          ['Skills', '<span class="struck">Skill Matrix</span>', 'Home'],
          ['Based in Canada', '<span class="struck">&raquo; Possible location: Canada</span>', 'Title block'],
          ['Write to me', '<span class="struck">Secure transmission</span>', 'Contact dialog'],
          ['Name &middot; Email &middot; Message', '<span class="struck">&raquo; Identifier (name) &middot; &raquo; Communication protocol (email) &middot; &raquo; Message content</span>', 'Contact form'],
          ['Send', '<span class="struck">Ready to transmit &middot; Send message &gt;</span>', 'Contact form'],
          ['Elsewhere', '<span class="struck">Secure channels</span>', 'Links'],
          ['The project&rsquo;s own name', '<span class="struck">Alpha &middot; Bravo &middot; Charlie &middot; Delta</span>', 'Research'],
          ['Nothing', '<span class="struck">System initializing &middot; Status: online &middot; Status: declassified</span>', 'Loader, footer, dialogs'],
        ],
        'vocab',
      ),
    )}

    ${block(
      '02.D',
      'Edits',
      'the same facts, said plainly',
      `<ol class="edits">
        ${edits
          .map(
            ([what, before, after], i) => `<li class="edit">
          <p class="label"><span class="index">0${i + 1}</span>${what}</p>
          <p class="before struck">${before}</p>
          <p class="after">${after}</p>
        </li>`,
          )
          .join('')}
      </ol>`,
    )}

    ${block(
      '02.E',
      'Descriptor',
      'the fixed lines',
      `${data(
        [
          ['Name', 'Tristan Britt, PhD', 'The degree follows the name at four tenths of its size'],
          ['Line under the name', 'High-performance computing, from first principles.', 'Kept. Drawn from the old role line'],
          ['One sentence', 'Physicist and engineer. I build cryptography, exchange and simulation systems, and write about how they work.', 'For link previews and the notes&rsquo; footer'],
          ['The two sites', 'tbritt.xyz &middot; blogs.tbritt.xyz', 'The second is called Notes, never the blog'],
        ],
        'cols-4 framed',
      )}`,
    )}
`,
  );
