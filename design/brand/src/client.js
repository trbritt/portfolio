/*
 * The foundation's own script. The display, the canvases and the lattice come
 * from design/light.js, which the build sets directly above this, so the
 * document runs the same code the two sites do. What is here is only what a
 * specification needs: the readout in the bar, the benches of chapter 07, the
 * exposure control, the chapter in view, and the dialog.
 */

const kit = JSON.parse(document.getElementById('kit').textContent);
const $ = (id) => document.getElementById(id);
const light = createLight(kit);
const { state } = light;
const L = kit.lattice;

// ── The display, said in the bar ───────────────────────────────────────────

light.onChange(({ room, lit, gamut }) => {
  const status = $('status');
  $('status-value').textContent = room ? `${gamut} \u00b7 headroom${lit ? '' : ' \u00b7 light off'}` : `${gamut} \u00b7 no headroom`;
  status.title = room ? 'This display has headroom. Press to turn the light off and on, to compare.' : 'This display stops at the page\u2019s white. Light is shown as its fallback.';
  status.setAttribute('aria-pressed', String(lit));
  $('hero-display').textContent = `${gamut === 'P3' ? 'Display P3' : 'sRGB'}, ${room ? 'headroom' : 'no headroom'}`;
  let note = 'Light is shown as its fallback';
  if (room) note = lit ? 'Light is on' : 'Light is off. Press the lamp in the bar';
  $('hero-display-note').textContent = note;
});

$('status').addEventListener('click', () => {
  if (light.hasHeadroom()) light.setLightOff(!state.lightOff);
});

// ── The lattice, twice: at the top, and in the home page of chapter 10 ─────

if ($('hero-light')) light.opening($('hero-light'));

const mockHost = $('mock-light');
if (mockHost) {
  light.lattice(mockHost, {
    zone: mockHost.closest('.mock-body'),
    // The mock is the page at a smaller scale, so its cell is measured in its own type size.
    cell: () => L.cell.wide * parseFloat(getComputedStyle(mockHost).fontSize),
    anchor: [0.42, 0.46],
    ragged: true,
  });
}

if (light.media.still.matches && $('hero-hint')) $('hero-hint').textContent = 'A still frame, because reduced motion is on.';

// ── The benches ────────────────────────────────────────────────────────────

const white = (n) => [n, n, n];
const GAP = 2;

/** A grid of flat patches. `rows` is a list of rows, each a list of colours. */
function patches(host, rows) {
  return light.surface(host, (s) => {
    const list = rows(s.tables);
    const gap = GAP * s.dpr;
    const ch = (s.h - gap * (list.length - 1)) / list.length;
    list.forEach((row, r) => {
      const cwid = s.w / row.length;
      row.forEach((c, i) => s.rect(i * cwid, r * (ch + gap), cwid - gap, ch, c));
    });
  });
}

const stopRow = (v, first, tables) => [first, ...v.stops.map((st) => st[tables])];
const { ink, line, candidates } = kit.light;
const gamutOf = (tables) => (tables === 'srgb' ? 'srgb' : 'p3');

function pathLabel(s) {
  const how = s.backend === 'gpu' ? 'WebGPU' : '2D canvas';
  if (state.exposure > 0) return `Path: ${how}, full light, ${state.exposure} ${state.exposure === 1 ? 'stop' : 'stops'} down`;
  const what = { hdr: 'extended range', p3: 'Display P3, no headroom', srgb: 'sRGB, no headroom' }[s.mode];
  return `Path: ${how}, ${what}`;
}

for (const host of document.querySelectorAll('[data-bench]')) {
  const kind = host.dataset.bench;
  if (kind === 'stops') {
    const s = patches(host, (t) => [
      [1, 2, 4, 8].map((n) => white(t === 'hdr' ? n : 1)),
      stopRow(ink.green, kit.tokens.green[gamutOf(t)], t),
      stopRow(line.green, line.green[t][0], t),
      stopRow(ink.purple, kit.tokens.purple[gamutOf(t)], t),
      stopRow(line.purple, line.purple[t][0], t),
    ]);
    const label = $('bench-path');
    const draw = s.draw;
    s.draw = () => {
      draw();
      if (label) label.textContent = pathLabel(s);
    };
  } else if (kind === 'routes') {
    patches(host, (t) => [[1, 2, 4, 8].map((n) => white(t === 'hdr' ? n : 1))]);
  } else if (kind === 'candidates') {
    light.surface(host, (s) => {
      const t = s.tables;
      const ramps = [...candidates.green, ...candidates.purple].map((v) => v[t]);
      const rows = ramps.length + 1;
      const gap = GAP * s.dpr;
      const ch = (s.h - gap * (rows - 1)) / rows;
      ramps.forEach((table, r) => {
        const step = s.w / (table.length - 1);
        for (let i = 0; i < table.length - 1; i++) s.rect(i * step, r * (ch + gap), step + 0.5, ch, table[i], table[i + 1]);
      });
      // The ruler: white from 1x to 16x in half stops. Where it stops climbing is the headroom granted.
      const steps = 9;
      const sw = s.w / steps;
      for (let i = 0; i < steps; i++) s.rect(i * sw, ramps.length * (ch + gap), sw - gap, ch, white(t === 'hdr' ? 2 ** (i / 2) : 1));
    });
  }
}

for (const button of document.querySelectorAll('[data-exposure]')) {
  button.addEventListener('click', () => {
    for (const b of document.querySelectorAll('[data-exposure]')) b.setAttribute('aria-pressed', String(b.dataset.exposure === button.dataset.exposure));
    light.setExposure(Number(button.dataset.exposure));
  });
}

// ── Conveniences ───────────────────────────────────────────────────────────

// The chapter in view: the mark under its name in the bar, and its index lit a step further.
const links = new Map([...document.querySelectorAll('.doc-bar .nav a')].map((a) => [a.getAttribute('href').slice(1), a]));
const spy = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      entry.target.querySelector('.chapter-head .index')?.classList.toggle('is-here', entry.isIntersecting);
      const link = links.get(entry.target.id);
      if (!link) continue;
      if (entry.isIntersecting) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    }
  },
  { rootMargin: '-45% 0px -54% 0px' },
);
for (const chapter of document.querySelectorAll('.chapter')) spy.observe(chapter);

for (const opener of document.querySelectorAll('[data-open]')) {
  opener.addEventListener('click', () => $(opener.dataset.open)?.showModal());
}
for (const dialog of document.querySelectorAll('dialog')) {
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog || e.target.closest('[data-close]')) dialog.close();
  });
}
// A dialog or a note can be turned to the light theme on its own. The word on the switch is where a press leads.
for (const toggle of document.querySelectorAll('[data-paper]')) {
  toggle.addEventListener('click', () => {
    const sheet = toggle.closest('dialog, .mock');
    const on = sheet.classList.toggle('paper');
    toggle.textContent = on ? 'Dark' : 'Light';
  });
}

light.announce();
