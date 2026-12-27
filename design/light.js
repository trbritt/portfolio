/**
 * Display detection, canvas setup and the lattice renderer. Shared by
 * tbritt.xyz, blogs.tbritt.xyz and the brand page.
 *
 *   const light = await getLight();           // once per page, loads design/light-data.json
 *   light.opening(host);                      // the hero lattice
 *   light.lattice(host, { zone, cell, anchor });
 *
 * The lattice renders through WebGPU on a 16-bit float canvas. On HDR displays
 * the canvas uses extended tone mapping, so values above 1 reach the panel
 * unchanged. That is the only reason for WebGPU. Without WebGPU the same geometry
 * is drawn on a 2D canvas. With reduced motion it renders one static frame. It
 * does not draw while off screen, in a hidden tab, or between waves.
 *
 * Colours are linear Display P3, where 1 is page white.
 */

const SHADER = `
struct U { size: vec2f, exposure: f32, srgb: f32 };
@group(0) @binding(0) var<uniform> u: U;
struct V { @builtin(position) pos: vec4f, @location(0) col: vec4f, @location(1) aa: vec2f };

@vertex fn vs(@location(0) p: vec2f, @location(1) aa: vec2f, @location(2) col: vec4f) -> V {
  var o: V;
  o.pos = vec4f(p.x / u.size.x * 2.0 - 1.0, 1.0 - p.y / u.size.y * 2.0, 0.0, 1.0);
  o.col = col;
  o.aa = aa;
  return o;
}

// The sRGB curve, continued past 1 so headroom survives it.
fn encode(v: vec3f) -> vec3f {
  let a = abs(v);
  return sign(v) * select(1.055 * pow(a, vec3f(1.0 / 2.4)) - 0.055, a * 12.92, a <= vec3f(0.0031308));
}

// Linear Display P3 to linear sRGB, for a canvas that is not in Display P3.
const TO_SRGB = mat3x3f(1.2249401, -0.0420569, -0.0196376, -0.2249402, 1.0420571, -0.0786361, 0.0, 0.0, 1.0982735);

@fragment fn fs(i: V) -> @location(0) vec4f {
  // aa.x is the distance from the line's centre, aa.y its half width.
  let cover = clamp(i.aa.y + 0.5 - abs(i.aa.x), 0.0, 1.0) * i.col.a;
  let p3 = i.col.rgb * u.exposure;
  let rgb = select(p3, TO_SRGB * p3, u.srgb > 0.5);
  return vec4f(encode(rgb) * cover, cover);
}`;

const FLOATS = 8;
const COS30 = Math.cos(Math.PI / 6);
const VOICES = ['grey', 'purple', 'green'];
/** Segments per hexagon side for each ring, outermost first. More segments give a smoother light falloff. */
const PIECES = [4, 3, 3, 2, 2];
/** Unit hexagon, point up. */
const HEX = Array.from({ length: 7 }, (_, i) => {
  const a = ((-90 + 60 * i) * Math.PI) / 180;
  return [Math.cos(a), Math.sin(a)];
});

const clamp = (x, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, x));
const encode = (v) => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055);
const css = (r, g, b, a = 1) => `color(display-p3 ${encode(clamp(r)).toFixed(4)} ${encode(clamp(g)).toFixed(4)} ${encode(clamp(b)).toFixed(4)} / ${a})`;

/** A small seeded PRNG, so idle waves are identical on every visit. */
function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Samples a ramp at light `t`, scales it by `keep`, and writes the result into `out`. */
export function sample(table, t, keep, out) {
  const at = clamp(t) * (table.length - 1);
  const i = Math.min(table.length - 2, at | 0);
  const f = at - i;
  const a = table[i];
  const b = table[i + 1];
  out[0] = (a[0] + (b[0] - a[0]) * f) * keep;
  out[1] = (a[1] + (b[1] - a[1]) * f) * keep;
  out[2] = (a[2] + (b[2] - a[2]) * f) * keep;
  return out;
}

/**
 * @param {object} kit The contents of design/light-data.json.
 * @param {{ root?: HTMLElement, query?: URLSearchParams }} [options]
 */
export function createLight(kit, options = {}) {
  const root = options.root ?? document.documentElement;
  const query = options.query ?? new URLSearchParams(location.search);
  const media = {
    headroom: matchMedia('(dynamic-range: high)'),
    p3: matchMedia('(color-gamut: p3)'),
    still: matchMedia('(prefers-reduced-motion: reduce)'),
  };
  /** ?hdr=1 and ?hdr=0 force each path, for checking one without the other. ?gpu=0 forces the 2D canvas. */
  const forced = query.get('hdr');
  const state = { lightOff: false, exposure: 0 };
  const surfaces = new Set();
  const listeners = new Set();

  // HDR needs a browser that renders CSS colours above 1. Safari and Firefox report an HDR display but clamp them.
  const canEmit = CSS.supports('dynamic-range-limit', 'no-limit') && CSS.supports('color', 'color(display-p3-linear 1 1 1)');
  const hasHeadroom = () => canEmit && (forced === '1' ? true : forced === '0' ? false : media.headroom.matches);
  const onPaper = () => root.dataset.theme === 'paper';
  /** Which tables to draw with: hdr, p3, srgb or paper. */
  function mode() {
    if (onPaper()) return 'paper';
    if (hasHeadroom() && !state.lightOff) return 'hdr';
    return media.p3.matches ? 'p3' : 'srgb';
  }

  /** Sets data-display and data-light on the root, so CSS and the canvases use the same mode. */
  function announce() {
    const room = hasHeadroom();
    root.dataset.display = room ? 'hdr' : media.p3.matches ? 'p3' : 'srgb';
    if (forced === '1' && !state.lightOff) root.dataset.light = 'on';
    else if (state.lightOff || forced === '0') root.dataset.light = 'off';
    else delete root.dataset.light;
    for (const s of surfaces) s.refresh();
    for (const fn of listeners) fn({ room, lit: room && !state.lightOff && !onPaper(), gamut: media.p3.matches ? 'P3' : 'sRGB', mode: mode() });
  }

  media.headroom.addEventListener('change', announce);
  media.p3.addEventListener('change', announce);
  // The theme is a root attribute. Redraw the lattice in the new colours when it changes.
  new MutationObserver(announce).observe(root, { attributes: true, attributeFilter: ['data-theme'] });

  // ── The device ───────────────────────────────────────────────────────────

  let gpuReady = null;
  function gpu() {
    gpuReady ??= (async () => {
      if (!navigator.gpu || query.get('gpu') === '0') return null;
      try {
        const adapter = await navigator.gpu.requestAdapter();
        if (!adapter) return null;
        const device = await adapter.requestDevice();
        // The GPU device can be lost while the page is open: sleep, a display change, a driver reset.
        device.lost.then((info) => {
          if (info.reason === 'destroyed') return;
          gpuReady = null;
          for (const s of surfaces) s.attach();
        });
        // The HDR canvas format is rgba16float. Firefox does not support it for canvases yet and throws,
        // so fall back to the preferred 8-bit format, which is SDR only.
        let format = 'rgba16float';
        try {
          document.createElement('canvas').getContext('webgpu').configure({ device, format });
        } catch {
          format = navigator.gpu.getPreferredCanvasFormat();
        }
        const shader = device.createShaderModule({ code: SHADER });
        const pipeline = device.createRenderPipeline({
          layout: 'auto',
          vertex: {
            module: shader,
            entryPoint: 'vs',
            buffers: [
              {
                arrayStride: FLOATS * 4,
                attributes: [
                  { shaderLocation: 0, offset: 0, format: 'float32x2' },
                  { shaderLocation: 1, offset: 8, format: 'float32x2' },
                  { shaderLocation: 2, offset: 16, format: 'float32x4' },
                ],
              },
            ],
          },
          fragment: {
            module: shader,
            entryPoint: 'fs',
            targets: [
              {
                format,
                blend: {
                  color: { srcFactor: 'one', dstFactor: 'one-minus-src-alpha' },
                  alpha: { srcFactor: 'one', dstFactor: 'one-minus-src-alpha' },
                },
              },
            ],
          },
          primitive: { topology: 'triangle-list' },
        });
        return { device, pipeline, format };
      } catch {
        return null;
      }
    })();
    return gpuReady;
  }

  // ── A surface ────────────────────────────────────────────────────────────

  /**
   * A canvas that takes strips of line and flat rectangles.
   * @param {HTMLElement} host
   * @param {(s: object) => void} scene Called to emit strips whenever the surface must be redrawn.
   */
  function surface(host, scene) {
    const self = { canvas: document.createElement('canvas'), host, w: 0, h: 0, dpr: 1, mode: 'srgb', tables: 'srgb', backend: 'pending', strips: 0 };
    host.append(self.canvas);
    let data = new Float32Array(FLOATS * 6 * 2048);
    let n = 0;
    let lines = [];
    let ctx = null;
    let device = null;
    let pipeline = null;
    let format = '';
    let toSrgb = 0;
    let vertexBuffer = null;
    let uniform = null;
    let bind = null;
    let configured = '';
    let dirty = false;
    let gone = false;

    const vertex = (x, y, d, half, c, a) => {
      if (n + FLOATS > data.length) {
        const grown = new Float32Array(data.length * 2);
        grown.set(data);
        data = grown;
      }
      data[n++] = x;
      data[n++] = y;
      data[n++] = d;
      data[n++] = half;
      data[n++] = c[0];
      data[n++] = c[1];
      data[n++] = c[2];
      data[n++] = a;
    };

    /**
     * A strip of line. (x0,y0)-(x1,y1) is its outer edge and (x3,y3)-(x2,y2) its
     * inner one, each already half a pixel past the line for the soft edge.
     */
    self.strip = (x0, y0, x1, y1, x2, y2, x3, y3, c0, c1, half, alpha = 1) => {
      if (self.backend === '2d') {
        // The caller reuses its colour arrays, so the 2D path keeps its own copies.
        lines.push([(x0 + x3) / 2, (y0 + y3) / 2, (x1 + x2) / 2, (y1 + y2) / 2, c0.slice(), c1.slice(), half * 2, alpha]);
        return;
      }
      const d = half + 0.5;
      vertex(x0, y0, d, half, c0, alpha);
      vertex(x1, y1, d, half, c1, alpha);
      vertex(x2, y2, -d, half, c1, alpha);
      vertex(x0, y0, d, half, c0, alpha);
      vertex(x2, y2, -d, half, c1, alpha);
      vertex(x3, y3, -d, half, c0, alpha);
    };

    /** A flat rectangle, or one that runs from c0 on its left to c1 on its right. */
    self.rect = (x, y, w, h, c0, c1 = c0) => {
      if (self.backend === '2d') {
        lines.push([x, y, w, h, c0.slice(), c1.slice(), 0, 1]);
        return;
      }
      vertex(x, y, 0, 1e4, c0, 1);
      vertex(x + w, y, 0, 1e4, c1, 1);
      vertex(x + w, y + h, 0, 1e4, c1, 1);
      vertex(x, y, 0, 1e4, c0, 1);
      vertex(x + w, y + h, 0, 1e4, c1, 1);
      vertex(x, y + h, 0, 1e4, c0, 1);
    };

    function configure() {
      const want = self.mode === 'hdr' && format === 'rgba16float' ? 'extended' : 'standard';
      if (configured === want) return;
      const tone = format === 'rgba16float' ? { toneMapping: { mode: want } } : {};
      ctx.configure({ device, format, colorSpace: 'display-p3', alphaMode: 'premultiplied', ...tone });
      configured = want;
      const set = ctx.getConfiguration?.();
      // Firefox ignores colorSpace on a WebGPU canvas and treats it as sRGB, so the shader converts.
      toSrgb = format !== 'rgba16float' && set?.colorSpace !== 'display-p3' ? 1 : 0;
      // Record the tone mapping the canvas reports. Checks of the HDR path read this.
      host.dataset.tone = set?.toneMapping?.mode ?? want;
    }

    function flush() {
      const exposure = 2 ** -state.exposure;
      if (self.backend === 'gpu') {
        configure();
        if (!vertexBuffer || vertexBuffer.size < n * 4) {
          vertexBuffer?.destroy();
          vertexBuffer = device.createBuffer({ size: Math.max(n * 4, 1024) * 2, usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST });
        }
        device.queue.writeBuffer(vertexBuffer, 0, data, 0, n);
        device.queue.writeBuffer(uniform, 0, new Float32Array([self.canvas.width, self.canvas.height, exposure, toSrgb]));
        const encoder = device.createCommandEncoder();
        const pass = encoder.beginRenderPass({ colorAttachments: [{ view: ctx.getCurrentTexture().createView(), clearValue: { r: 0, g: 0, b: 0, a: 0 }, loadOp: 'clear', storeOp: 'store' }] });
        pass.setPipeline(pipeline);
        pass.setBindGroup(0, bind);
        pass.setVertexBuffer(0, vertexBuffer);
        pass.draw(n / FLOATS);
        pass.end();
        device.queue.submit([encoder.finish()]);
      } else if (self.backend === '2d') {
        ctx.clearRect(0, 0, self.canvas.width, self.canvas.height);
        ctx.lineCap = 'round';
        for (const [a, b, c, d, c0, c1, width, alpha] of lines) {
          const paint = (grad) => {
            grad.addColorStop(0, css(c0[0] * exposure, c0[1] * exposure, c0[2] * exposure, alpha));
            grad.addColorStop(1, css(c1[0] * exposure, c1[1] * exposure, c1[2] * exposure, alpha));
            return grad;
          };
          if (width === 0) {
            ctx.fillStyle = paint(ctx.createLinearGradient(a, 0, a + c, 0));
            ctx.fillRect(a, b, c, d);
          } else {
            ctx.strokeStyle = paint(ctx.createLinearGradient(a, b, c, d));
            ctx.lineWidth = width;
            ctx.beginPath();
            ctx.moveTo(a, b);
            ctx.lineTo(c, d);
            ctx.stroke();
          }
        }
      }
      self.strips = self.backend === 'gpu' ? n / FLOATS / 6 : lines.length;
    }

    self.draw = () => {
      if (gone) return;
      if (self.backend === 'pending' || !self.w) {
        dirty = true;
        return;
      }
      n = 0;
      lines = [];
      // With exposure lowered, every display draws the full HDR range, that many stops darker.
      if (self.backend === 'gpu') configure();
      // Only an extended-range canvas can show the HDR ramp. Any other canvas would clip it, so it draws the SDR ramp.
      const flat = self.mode === 'hdr' && configured !== 'extended';
      const sdr = media.p3.matches ? 'p3' : 'srgb';
      self.tables = state.exposure > 0 && self.mode !== 'paper' ? 'hdr' : flat ? sdr : self.mode;
      scene(self);
      flush();
    };

    self.refresh = () => {
      self.mode = mode();
      self.draw();
    };

    self.measure = () => {
      if (gone) return;
      const box = host.getBoundingClientRect();
      self.dpr = Math.min(2, window.devicePixelRatio || 1);
      self.w = Math.round(box.width * self.dpr);
      self.h = Math.round(box.height * self.dpr);
      if (!self.w || !self.h) return;
      if (self.canvas.width !== self.w || self.canvas.height !== self.h) {
        self.canvas.width = self.w;
        self.canvas.height = self.h;
      }
      self.draw();
    };

    /** Take the WebGPU device if there is one, or fall back to a 2D canvas. Called again if the device is lost. */
    self.attach = () =>
      gpu().then((g) => {
        if (gone) return self;
        if (g && self.backend !== '2d') {
          try {
            ctx ??= self.canvas.getContext('webgpu');
            ({ device, pipeline, format } = g);
            uniform = device.createBuffer({ size: 16, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
            bind = device.createBindGroup({ layout: pipeline.getBindGroupLayout(0), entries: [{ binding: 0, resource: { buffer: uniform } }] });
            vertexBuffer = null;
            configured = '';
            self.mode = mode();
            configure();
            self.backend = 'gpu';
          } catch {
            self.backend = 'pending';
          }
        }
        if (self.backend !== 'gpu') {
          // A canvas that has had a WebGPU context cannot provide a 2D one, so replace it.
          const fresh = document.createElement('canvas');
          self.canvas.replaceWith(fresh);
          self.canvas = fresh;
          ctx = fresh.getContext('2d', { colorSpace: media.p3.matches ? 'display-p3' : 'srgb' });
          self.backend = '2d';
        }
        host.dataset.backend = self.backend;
        self.mode = mode();
        self.measure();
        if (dirty) self.draw();
        return self;
      });

    const resize = new ResizeObserver(() => self.measure());
    resize.observe(host);

    self.destroy = () => {
      gone = true;
      resize.disconnect();
      surfaces.delete(self);
      vertexBuffer?.destroy();
      self.canvas.remove();
    };

    self.ready = self.attach();
    surfaces.add(self);
    return self;
  }

  // Moving the window to another display changes the pixel ratio without changing any box.
  let ratio = null;
  const onRatio = () => {
    ratio?.removeEventListener('change', onRatio);
    ratio = matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`);
    ratio.addEventListener('change', onRatio);
    for (const s of surfaces) s.measure();
  };
  onRatio();
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) for (const s of surfaces) s.draw();
  });

  // ── The lattice ──────────────────────────────────────────────────────────

  const L = kit.lattice;

  /**
   * @param {HTMLElement} host The element the canvas is added to.
   * @param {object} o
   * @param {HTMLElement} [o.zone] The element whose pointer events move the light. Defaults to the host.
   * @param {() => number} o.cell A cell's width in CSS pixels.
   * @param {[number, number] | (() => [number, number])} [o.anchor] Position of one cell's centre, as a fraction of the host's size.
   * @param {boolean | (() => boolean)} [o.ragged] Drop cells that the host's left edge would cut.
   * @param {boolean} [o.waves] Play idle waves. Defaults to true.
   */
  function lattice(host, o) {
    const zone = o.zone ?? host;
    const light = { x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0 };
    const pulses = [];
    const random = mulberry(0x7b21);
    const value = (v) => (typeof v === 'function' ? v() : v);
    let cells = [];
    let R = 100;
    let cw = 100;
    let rest = [0, 0];
    let seen = false;
    let inView = true;
    let leanIn = media.still.matches ? 1 : 0;
    let frame = 0;
    let timer = 0;
    let last = 0;
    let placed = false;
    let gone = false;
    let drawn = { w: 0, h: 0, dpr: 0, cw: 0 };
    const c0 = [0, 0, 0];
    const c1 = [0, 0, 0];

    function layout(s) {
      cw = o.cell() * s.dpr;
      R = cw / Math.sqrt(3);
      const [fx, fy] = value(o.anchor) ?? [0.4, 0.46];
      const ragged = value(o.ragged);
      const ax = fx * s.w;
      const ay = fy * s.h;
      cells = [];
      const rows = Math.ceil(s.h / (1.5 * R)) + 2;
      const cols = Math.ceil(s.w / cw) + 2;
      for (let r = -rows; r <= rows; r++) {
        for (let q = -cols; q <= cols; q++) {
          const x = ax + cw * (q + r / 2);
          const y = ay + 1.5 * R * r;
          if (x < -cw || x > s.w + cw || y < -R * 1.2 || y > s.h + R * 1.2) continue;
          if (ragged && x - cw / 2 < 0) continue;
          cells.push({ x, y, voice: VOICES[(((q - r + 2) % 3) + 3) % 3] });
        }
      }
      // At rest the light is on a corner of the anchor cell, where the three colours meet.
      rest = [ax - cw / 2, ay - R / 2];
      if (!placed || !seen) {
        light.x = light.tx = rest[0];
        light.y = light.ty = rest[1];
        placed = true;
      }
    }

    /** Light level at a point: the pointer's contribution plus any passing wave. */
    function lit(x, y, now) {
      const reach = L.reach * cw;
      const dx = x - light.x;
      const dy = y - light.y;
      let v = Math.exp(-(dx * dx + dy * dy) / (reach * reach));
      for (const p of pulses) {
        const age = (now - p.t) / 1000;
        const front = age * p.speed * cw;
        const d = Math.hypot(x - p.x, y - p.y) - front;
        const w = p.width * cw;
        v += p.strength * Math.exp(-age / p.life) * Math.exp(-(d * d) / (w * w));
      }
      return v > 1 ? 1 : v;
    }

    function scene(s) {
      const want = o.cell() * s.dpr;
      if (s.w !== drawn.w || s.h !== drawn.h || s.dpr !== drawn.dpr || want !== drawn.cw) {
        layout(s);
        drawn = { w: s.w, h: s.h, dpr: s.dpr, cw: want };
      }
      const now = performance.now();
      const rim = R * L.inset;
      const gap = rim * L.step * COS30 * L.lean * leanIn;
      for (const cell of cells) {
        const table = kit.light.line[cell.voice][s.tables];
        const ldx = light.x - cell.x;
        const ldy = light.y - cell.y;
        const ld = Math.hypot(ldx, ldy) || 1;
        const lean = Math.min(1, ld / (2.2 * cw)) * gap;
        for (let ring = L.rings; ring >= 0; ring--) {
          const cx = cell.x + (ldx / ld) * lean * ring;
          const cy = cell.y + (ldy / ld) * lean * ring;
          const rho = rim * (1 - ring * L.step);
          const half = Math.max(0.5, (R * L.weight * L.ringWeight[ring]) / 2);
          const edge = (half + 0.5) / COS30;
          const outer = rho + edge;
          const inner = rho - edge;
          // Light theme: inner rings are thinner instead of darker.
          const keep = s.tables === 'paper' ? 1 : L.ringKeep[ring];
          const alpha = s.tables === 'paper' ? L.ringKeep[ring] : 1;
          const share = L.ringShare[ring];
          const pieces = PIECES[ring];
          for (let side = 0; side < 6; side++) {
            const [ax, ay] = HEX[side];
            const [bx, by] = HEX[side + 1];
            sample(table, lit(cx + ax * rho, cy + ay * rho, now) * share, keep, c0);
            for (let piece = 1; piece <= pieces; piece++) {
              const t0 = (piece - 1) / pieces;
              const t1 = piece / pieces;
              const ux0 = ax + (bx - ax) * t0;
              const uy0 = ay + (by - ay) * t0;
              const ux1 = ax + (bx - ax) * t1;
              const uy1 = ay + (by - ay) * t1;
              sample(table, lit(cx + ux1 * rho, cy + uy1 * rho, now) * share, keep, c1);
              s.strip(cx + ux0 * outer, cy + uy0 * outer, cx + ux1 * outer, cy + uy1 * outer, cx + ux1 * inner, cy + uy1 * inner, cx + ux0 * inner, cy + uy0 * inner, c0, c1, half, alpha);
              c0[0] = c1[0];
              c0[1] = c1[1];
              c0[2] = c1[2];
            }
          }
        }
      }
    }

    const s = surface(host, scene);

    function tick(now) {
      frame = 0;
      if (gone) return;
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
      last = now;
      // A critically damped spring, so the light does not overshoot.
      const w = 11;
      for (const [p, v, t] of [
        ['x', 'vx', 'tx'],
        ['y', 'vy', 'ty'],
      ]) {
        const f = 1 + 2 * dt * w;
        const hoo = dt * w * w;
        const det = 1 / (f + dt * hoo);
        const x = (f * light[p] + dt * light[v] + dt * hoo * light[t]) * det;
        light[v] = (light[v] + hoo * (light[t] - light[p])) * det;
        light[p] = x;
      }
      if (leanIn < 1) leanIn = Math.min(1, leanIn + dt / 1.1);
      for (let i = pulses.length - 1; i >= 0; i--) if (now - pulses[i].t > pulses[i].life * 3200) pulses.splice(i, 1);
      s.draw();
      const moving = Math.abs(light.tx - light.x) > 0.25 || Math.abs(light.ty - light.y) > 0.25 || Math.abs(light.vx) > 2 || Math.abs(light.vy) > 2;
      host.dataset.motion = moving || pulses.length || leanIn < 1 ? 'running' : 'idle';
      if (host.dataset.motion === 'running') wake();
    }

    function wake() {
      if (frame || gone || media.still.matches || !inView || document.hidden) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }

    /** Idle animation: a wave starts at one cell and crosses the lattice. */
    function wave() {
      timer = 0;
      if (gone) return;
      if (!media.still.matches && inView && !document.hidden && cells.length && o.waves !== false) {
        const from = cells[Math.floor(random() * cells.length)];
        pulses.push({ x: from.x, y: from.y - R, t: performance.now(), speed: 1.15, width: 0.34, life: 1.7, strength: L.wave.strength });
        wake();
      }
      timer = setTimeout(wave, L.wave.every * 1000 * (0.8 + random() * 0.4));
    }

    const local = (e) => {
      const box = host.getBoundingClientRect();
      return [(e.clientX - box.left) * s.dpr, (e.clientY - box.top) * s.dpr];
    };
    const onMove = (e) => {
      if (media.still.matches) return;
      const [x, y] = local(e);
      seen = true;
      // While the pointer is over the text, hold the light at the lattice's near edge.
      light.tx = Math.max(x, cw * 0.15);
      light.ty = y;
      wake();
    };
    const onLeave = () => {
      seen = false;
      light.tx = rest[0];
      light.ty = rest[1];
      wake();
    };
    const onDown = (e) => {
      if (media.still.matches) return;
      const [x, y] = local(e);
      if (x < 0) return;
      pulses.push({ x, y, t: performance.now(), speed: 1.9, width: 0.22, life: 0.9, strength: 1 });
      light.tx = x;
      light.ty = y;
      wake();
    };
    const onStill = () => {
      leanIn = 1;
      light.x = light.tx = rest[0];
      light.y = light.ty = rest[1];
      pulses.length = 0;
      host.dataset.motion = media.still.matches ? 'still' : 'idle';
      s.draw();
    };

    zone.addEventListener('pointermove', onMove);
    zone.addEventListener('pointerleave', onLeave);
    zone.addEventListener('pointerdown', onDown);
    const watch = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      host.dataset.inview = String(inView);
      if (inView) wake();
    });
    watch.observe(host);
    document.addEventListener('visibilitychange', wake);
    media.still.addEventListener('change', onStill);

    host.dataset.motion = media.still.matches ? 'still' : 'idle';
    s.ready.then(() => {
      wake();
      timer = setTimeout(wave, 1800);
    });

    const destroy = s.destroy;
    s.destroy = () => {
      gone = true;
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      zone.removeEventListener('pointermove', onMove);
      zone.removeEventListener('pointerleave', onLeave);
      zone.removeEventListener('pointerdown', onDown);
      document.removeEventListener('visibilitychange', wake);
      media.still.removeEventListener('change', onStill);
      watch.disconnect();
      destroy();
    };
    return s;
  }

  /** The hero lattice: drawn in `host` and lit by the pointer anywhere over the enclosing `.hero-stage`. */
  function opening(host) {
    const narrow = matchMedia('(max-width: 63.99rem)');
    const rem = () => parseFloat(getComputedStyle(root).fontSize);
    return lattice(host, {
      zone: host.closest('.hero-stage') ?? host,
      cell: () => (narrow.matches ? kit.lattice.cell.narrow : kit.lattice.cell.wide) * rem(),
      // Wide: the lattice ends at the text with whole cells on that edge. Narrow: it is a band that runs off both sides.
      anchor: () => (narrow.matches ? [0.5, 0.5] : [0.4, 0.46]),
      ragged: () => !narrow.matches,
    });
  }

  return {
    kit,
    media,
    state,
    surfaces,
    mode,
    hasHeadroom,
    announce,
    surface,
    lattice,
    opening,
    /** Called with { room, lit, gamut, mode } now and whenever the display or the theme changes. */
    onChange(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    /** Draws every canvas this many stops darker while keeping the full HDR range. */
    setExposure(stops) {
      state.exposure = stops;
      for (const s of surfaces) s.draw();
    },
    setLightOff(off) {
      state.lightOff = off;
      announce();
    },
  };
}

let ready;
/** The page's light instance, created once. The ramp data loads with it, so call this after first paint. */
export const getLight = () =>
  (ready ??= import('./light-data.json').then((data) => {
    const light = createLight(data.default);
    light.announce();
    return light;
  }));
