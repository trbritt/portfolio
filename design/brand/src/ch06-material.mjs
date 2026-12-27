import { block, chapter, fig, spec } from './h.mjs';

const strike = '<svg class="strike" aria-hidden="true" preserveAspectRatio="none" viewBox="0 0 100 100"><path d="M0 100L100 0"/></svg>';

const absent = [
  ['Radius', '0', 'Corners are square, on every part at every size.', 'ab-radius'],
  ['Shadow', 'None', 'Nearer is lighter and has a stronger edge. It does not cast.', 'ab-shadow'],
  ['Gradient', 'None', 'A tone is flat from edge to edge.', 'ab-gradient'],
  ['Texture', 'None', 'The ground is clean, so that light reads against it.', 'ab-texture'],
  ['Glass', 'None', 'A sheet is opaque. The page does not show through the bar.', 'ab-glass'],
];

const liveRow = (cls, name, tone) => `<div class="${cls} live-surface">
  <p class="label">${name}</p>
  <button class="row" type="button"><span class="what">Rest, hover, press</span><span class="more">${tone}</span></button>
</div>`;

export default (k) =>
  chapter(
    {
      n: '06',
      name: 'Material',
      title: 'Matte ink. Real light.',
      desc: 'Ink is flat. There are three surfaces, two rules and one mark, and nothing else: no shadow, no gradient, no rounded corner, no texture, no glass. Depth is a tone and never an effect. The one optical effect is real: light above page white. Both colours use it, and chapter 07 covers it.',
    },
    `
    ${block(
      '06.A',
      'Substrate',
      'three surfaces',
      `<div class="cols cols-2 align-start">
        ${fig(
          'Lighter is nearer',
          'Well, ground, sheet',
          `<div class="substrate">
            <div class="sub-ground">
              <p class="label">Ground</p>
              <p class="small muted">The page. Everything typeset sits here, parted by rules.</p>
              <div class="sub-well well"><p class="label">Well</p><p class="small muted">Let into the page. Holds what came from elsewhere.</p></div>
            </div>
            <div class="sub-sheet sheet"><p class="label">Sheet</p><p class="small muted">In front of the page. It has a strong edge and the page passes behind it.</p></div>
          </div>`,
          'fig-flush',
        )}
        ${spec(
          ['Surface', 'Tone', 'Edge', 'Holds'],
          [
            ['Well', `${k.by.well.css.srgb}`, 'Hairline', 'A figure, code, what a reader types'],
            ['Ground', `${k.by.ground.css.srgb}`, 'None', 'Everything typeset'],
            ['Sheet', `${k.by.sheet.css.srgb}`, 'Strong rule', 'The bar, a dialog, the menu'],
          ],
        )}
      </div>`,
    )}

    ${block(
      '06.B',
      'Elevation',
      'one tone is one step',
      `<div class="cells cols-3 keyed">
        ${liveRow('well cell', 'On a well', 'tone-0 &rarr; 1 &rarr; 2')}
        ${liveRow('cell', 'On the ground', 'tone-1 &rarr; 2 &rarr; 3')}
        ${liveRow('sheet cell', 'On a sheet', 'tone-2 &rarr; 3 &rarr; 4')}
      </div>
      <p class="prose">Try each row. Hover lifts it one tone above the surface it is on, and pressing lifts it two. The mark draws in on its leading edge because, under the pointer, the row is live. No surface has any other state.</p>`,
    )}

    ${block(
      '06.C',
      'Rule',
      'the line vocabulary',
      `<ul class="cells cols-3 rules keyed">
        <li class="cell"><div class="rule-stage"><i class="r-hair"></i></div><p class="label">Hairline</p><p class="strong">1 px &middot; rule</p><p class="small muted">Between rows, round a well, between cells of data. It separates.</p></li>
        <li class="cell"><div class="rule-stage"><i class="r-strong"></i></div><p class="label">Strong rule</p><p class="strong">1 px &middot; rule-strong</p><p class="small muted">Closes a head, edges a sheet, outlines a control. It bounds.</p></li>
        <li class="cell"><div class="rule-stage"><i class="r-mark"></i></div><p class="label is-live">The mark</p><p class="strong">2 px &middot; green, lit two stops</p><p class="small muted">On the edge a live item hangs from. The only rule that is green, and the only one that emits.</p></li>
      </ul>`,
    )}

    ${block(
      '06.D',
      'Absent',
      'five things the kit does not have',
      `<ul class="cells cols-5 absent">
        ${absent
          .map(
            ([name, value, why, cls]) => `<li class="cell">
          <div class="absent-stage"><i class="${cls}"></i>${strike}</div>
          <p class="label is-no">${name}</p>
          <p class="strong">${value}</p>
          <p class="small muted">${why}</p>
        </li>`,
          )
          .join('')}
      </ul>`,
    )}
`,
  );
