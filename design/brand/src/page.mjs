/** The document, top to bottom. Each chapter is a module of its own. */

import ch01 from './ch01-strategy.mjs';
import ch02 from './ch02-voice.mjs';
import ch03 from './ch03-mark.mjs';
import ch04 from './ch04-colour.mjs';
import ch05 from './ch05-type.mjs';
import ch06 from './ch06-material.mjs';
import ch07 from './ch07-light.mjs';
import ch08 from './ch08-geometry.mjs';
import ch09 from './ch09-parts.mjs';
import ch10 from './ch10-use.mjs';
import { CHAPTERS, cellMark } from './h.mjs';

const bar = (k) => `
<header class="bar doc-bar">
  <a class="mark" href="#top" aria-label="tbritt.xyz brand foundation, top of the document">${cellMark(k)}<span>tbritt</span><span class="doc-kind">brand foundation</span></a>
  <nav class="nav" aria-label="Chapters">
    <ol>
${CHAPTERS.map(([n, id, name]) => `      <li><a href="#${id}"><span class="index">${n}</span>${name}</a></li>`).join('\n')}
    </ol>
  </nav>
  <button class="status btn-quiet" type="button" id="status" aria-live="polite">
    <span class="label">Display</span>
    <span class="status-value" id="status-value">reading</span>
    <span class="lamp" aria-hidden="true"></span>
  </button>
</header>`;

const hero = (k) => `
<header class="hero" id="hero">
  <div class="hero-stage">
    <div class="hero-light keyed" id="hero-light" aria-hidden="true"></div>
    <div class="shell hero-grid">
      <div class="hero-copy">
        <p class="eyebrow label"><span class="index">${k.doc.id}</span><span>Brand foundation</span><span>Rev ${k.doc.rev} / ${k.doc.year}</span></p>
        <h1 class="display-2 keyed">High-performance computing, from <em class="lit">first principles</em>.</h1>
        <p class="lead">tbritt.xyz is the portfolio and notebook of Tristan Britt, a physicist who writes fast code. This document fixes how it looks and how it sounds: one mark, one typeface, two colours on a near-black ground, and light. On a display with headroom, whatever is live is brighter than the page&rsquo;s white.</p>
      </div>
    </div>
  </div>
  <div class="hero-foot sheet">
    <dl class="shell data">
      <div class="datum"><dt>System</dt><dd>TB-FND</dd></div>
      <div class="datum"><dt>Revision</dt><dd>${k.doc.rev} &middot; ${k.doc.year}</dd></div>
      <div class="datum"><dt>Status</dt><dd class="signed">${k.doc.status}</dd></div>
      <div class="datum"><dt>This display</dt><dd><span id="hero-display">reading</span><span class="note" id="hero-display-note"></span></dd></div>
      <div class="datum wide"><dt><span class="index">Fig. {{fig}}</span>The lattice, lit</dt><dd class="plain" id="hero-hint">Move the pointer. Press to send a pulse.</dd></div>
      <div class="datum">
        <dt id="hero-exposure">Exposure, in stops</dt>
        <dd>
          <div class="segmented" role="group" aria-labelledby="hero-exposure">
            <button class="btn" type="button" data-exposure="0" aria-pressed="true">0</button>
            <button class="btn" type="button" data-exposure="1" aria-pressed="false">&minus;1</button>
            <button class="btn" type="button" data-exposure="2" aria-pressed="false">&minus;2</button>
            <button class="btn" type="button" data-exposure="3" aria-pressed="false">&minus;3</button>
          </div>
        </dd>
      </div>
    </dl>
  </div>
</header>`;

const decisions = (k) => [
  ['Does the ink light up?', 'Yes. Seen on the XDR panel', 'Both routes ship: the canvas for the lattice, the key for ink', '07.D'],
  ['Which green, which purple', `Hue ${k.hue.green} and hue ${k.hue.purple}`, `Purple ${k.hue.purple} moves ${k.light.line.purple.check.degrees}\u00b0 when clipped, so the limit went from 12\u00b0 to ${k.light.tolerance}\u00b0`, '07.E'],
  ['How bright', `${k.light.stops.at(-1)}\u00d7 the page\u2019s white`, 'Three stops, as first proposed', '07.B'],
  ['How much', 'All of it', 'Both voices are light wherever they appear. Built for the panel; every other display gets the fallback', '07.C'],
  ['The line under the name', 'Kept', '\u201cHigh-performance computing, from first principles.\u201d', '02.E'],
  ['The cell\u2019s size', 'Kept', `${k.lattice.cell.wide} rem wide on a desk, ${k.lattice.cell.narrow} rem on a phone`, '08.D'],
  ['The light theme', 'Kept', 'A switch between dark and light on the notes and on research pieces. It is also the print sheet', '04.H'],
];

const signoff = (k) => `
<section class="chapter signoff" id="signoff">
  <div class="shell">
    <header class="chapter-head">
      <p class="eyebrow label"><span class="index">&rarr;</span><span>Sign-off</span></p>
      <div>
        <h2 class="heading">Seven decisions, made on the panel.</h2>
        <p class="desc">Revision 0.1 of this document ended with a list of questions. These are the answers, given on 26 December 2026 with the document open on the built-in XDR display. Revision 1.0 was that document with the answers built in.</p>
        <p class="desc">Revision ${k.doc.rev} follows the review of the two sites as built and was signed off on the same panel. Four things changed. Mathematics is laid out by KaTeX and set in JetBrains Mono (05.E). The lattice&rsquo;s green is the green of lit text (07.C). The switch between the themes reads Light or Dark, after a disc half light and half dark (10.B). A fact that is only a word takes the room of that word (09.C).</p>
      </div>
    </header>
    <ol class="decisions">
${decisions(k)
  .map(([q, a, note, where], i) => `      <li><span class="index">0${i + 1}</span><div><p class="strong">${q}</p><p><span class="answer">${a}.</span> ${note}.</p></div><a class="link link-block" href="#b-${where.replace('.', '-').toLowerCase()}">${where}</a></li>`)
  .join('\n')}
    </ol>
  </div>
</section>`;

const foot = (k) => `
<footer class="foot">
  <div class="shell">
    <span class="mark">${cellMark(k)}<span>tbritt</span></span>
    <span class="label">Brand foundation &middot; ${k.doc.id}</span>
    <span class="label">Rev ${k.doc.rev} &middot; ${k.doc.year}</span>
  </div>
</footer>`;

export default (k) => `<body>
<a class="skip btn" href="#strategy">Skip to the first chapter</a>
${bar(k)}
<main id="top">
${hero(k)}
${[ch01, ch02, ch03, ch04, ch05, ch06, ch07, ch08, ch09, ch10].map((c) => c(k)).join('\n')}
${signoff(k)}
</main>
${foot(k)}
</body>`;
