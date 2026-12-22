/**
 * The end crystal, as the game builds it: its own texture, its three boxes one inside another, turning and floating at the
 * game's own speed over a block of bedrock, without the slab the game puts under it (the owner, 2026-12-22: only the block).
 * Its layers take the colours it is given, the way a mod's `crystal_colors` does in the client. Pressed, it goes off, and
 * comes back.
 */
const still = matchMedia('(prefers-reduced-motion: reduce)');

const I = () => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
function mul(a, b) {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
  return o;
}
const move = (x, y, z) => (((o) => ((o[12] = x), (o[13] = y), (o[14] = z), o))(I()));
const grow = (s) => (((o) => ((o[0] = o[5] = o[10] = s), o))(I()));
/** A turn of `a` round an axis. */
function round(a, [x, y, z]) {
  const [c, s] = [Math.cos(a), Math.sin(a)];
  const t = 1 - c;
  return new Float32Array([t * x * x + c, t * x * y + s * z, t * x * z - s * y, 0, t * x * y - s * z, t * y * y + c, t * y * z + s * x, 0, t * x * z + s * y, t * y * z - s * x, t * z * z + c, 0, 0, 0, 0, 1]);
}
function lens(fov, aspect, near, far) {
  const f = 1 / Math.tan(fov / 2);
  const o = new Float32Array(16);
  o[0] = f / aspect; o[5] = f; o[10] = (far + near) / (near - far); o[11] = -1; o[14] = (2 * far * near) / (near - far);
  return o;
}

/** A box with the game's own unfolding: `u, v` where it starts and `k` how many pixels of the sheet a unit takes. */
function box(out, [x, y, z], [w, h, d], u, v, k) {
  const [X, Y, Z] = [x + w, y + h, z + d];
  const face = (a, b, c, e, [tu, tv, tw, th], light) => {
    for (const [p, pu, pv] of [[a, tu, tv], [b, tu, tv + th], [c, tu + tw, tv + th], [a, tu, tv], [c, tu + tw, tv + th], [e, tu + tw, tv]]) out.push(...p, (u + pu * k) / 128, (v + pv * k) / 80, light);
  };
  face([x, Y, Z], [x, y, Z], [X, y, Z], [X, Y, Z], [d, d, w, h], 0.8);
  face([x, Y, z], [x, y, z], [x, y, Z], [x, Y, Z], [0, d, d, h], 0.62);
  face([X, Y, Z], [X, y, Z], [X, y, z], [X, Y, z], [d + w, d, d, h], 0.62);
  face([X, Y, z], [X, y, z], [x, y, z], [x, Y, z], [2 * d + w, d, w, h], 0.8);
  face([x, Y, z], [x, Y, Z], [X, Y, Z], [X, Y, z], [d, 0, w, d], 1);
  face([x, y, Z], [x, y, z], [X, y, z], [X, y, Z], [d + w, 0, w, d], 0.5);
}
/** A whole block: the same picture on its six faces. */
function block(out, [x, y, z], s, u, v) {
  const [X, Y, Z] = [x + s, y + s, z + s];
  for (const [a, b, c, e, light] of [
    [[x, Y, Z], [x, y, Z], [X, y, Z], [X, Y, Z], 0.8], [[x, Y, z], [x, y, z], [x, y, Z], [x, Y, Z], 0.6], [[X, Y, Z], [X, y, Z], [X, y, z], [X, Y, z], 0.6],
    [[X, Y, z], [X, y, z], [x, y, z], [x, Y, z], 0.8], [[x, Y, z], [x, Y, Z], [X, Y, Z], [X, Y, z], 1], [[x, y, Z], [x, y, z], [X, y, z], [X, y, Z], 0.5]]) {
    for (const [p, pu, pv] of [[a, 0, 0], [b, 0, 16], [c, 16, 16], [a, 0, 0], [c, 16, 16], [e, 16, 0]]) out.push(...p, (u + pu) / 128, (v + pv) / 80, light);
  }
}

const VERT = `#version 300 es
in vec3 p; in vec2 uv; in float light; uniform mat4 M, V; out vec2 at; out float l;
void main() { at = uv; l = light; gl_Position = V * M * vec4(p, 1.); }`;
const FRAG = `#version 300 es
precision mediump float; in vec2 at; in float l; uniform sampler2D S; uniform vec4 tint; uniform float glow, flash, fade; out vec4 o;
void main() {
  vec4 c = texture(S, at); if (c.a < .5) discard;
  // a colour of a mod covers most of the texture's and keeps its shading
  float g = dot(c.rgb, vec3(.299, .587, .114));
  vec3 painted = tint.rgb * (.42 + .78 * g) + pow(g, 6.) * .22;
  vec3 k = mix(c.rgb, painted, tint.a) * mix(l, 1., glow);
  o = vec4(mix(k, vec3(1.), flash), 1.) * fade;
}`;
const HALO = `#version 300 es
precision mediump float; in vec2 q; uniform vec3 colour; uniform float power, ring; out vec4 o;
void main() {
  float d = length(q), a = exp(-d * d * 5.5) * power + exp(-pow((d - ring) * 11., 2.)) * (1. - ring) * 1.5 * step(.001, ring);
  o = vec4(colour * a, a * .55);
}`;
const HALO_V = `#version 300 es
in vec2 p; uniform vec4 place; out vec2 q; void main() { q = p; gl_Position = vec4(place.xy + p * place.zw, .999, 1.); }`;

const rgb = (c) => [0, 2, 4].map((i) => parseInt(c.slice(1 + i, 3 + i), 16) / 255);
const R = Math.SQRT1_2;
const TILT = round(Math.PI / 3, [R, 0, R]);

export function crystal(canvas, sheet, { onBlast } = {}) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true });
  const layers = { core: [1, 1, 1, 0], inner: [1, 1, 1, 0], outer: [1, 1, 1, 0] };
  const want = structuredClone(layers);
  const light = { now: [0.7, 0.33, 1], want: [0.7, 0.33, 1] };
  const api = {
    /** Three colours, `#RRGGBB`: the core, the glass inside and the glass outside. */
    paint(core, inner, outer, strength = 0.86) {
      want.core = [...rgb(core), strength];
      want.inner = [...rgb(inner), strength];
      want.outer = [...rgb(outer), strength];
      light.want = rgb(core);
      if (still.matches) draw(performance.now(), true);
    },
    blast,
  };
  if (!gl) {
    canvas.hidden = true;
    return api;
  }

  const make = (v, f) => {
    const prog = gl.createProgram();
    for (const [type, code] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) {
      const s = gl.createShader(type);
      gl.shaderSource(s, code);
      gl.compileShader(s);
      gl.attachShader(prog, s);
    }
    gl.linkProgram(prog);
    return prog;
  };
  const body = make(VERT, FRAG);
  const halo = make(HALO_V, HALO);
  const at = Object.fromEntries(['M', 'V', 'tint', 'glow', 'flash', 'fade'].map((n) => [n, gl.getUniformLocation(body, n)]));
  const ha = Object.fromEntries(['place', 'colour', 'power', 'ring'].map((n) => [n, gl.getUniformLocation(halo, n)]));

  const parts = {};
  const all = [];
  const add = (name, build) => {
    const from = all.length / 6;
    build(all);
    parts[name] = [from, all.length / 6 - from];
  };
  add('glass', (o) => box(o, [-4, -4, -4], [8, 8, 8], 0, 0, 2));
  add('core', (o) => box(o, [-4, -4, -4], [8, 8, 8], 64, 0, 2));
  add('block', (o) => block(o, [-8, -16, -8], 16, 0, 64));
  add('bit', (o) => block(o, [-0.5, -0.5, -0.5], 1, 16, 64));
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(all), gl.STATIC_DRAW);
  for (const [name, size, offset] of [['p', 3, 0], ['uv', 2, 12], ['light', 1, 20]]) {
    const i = gl.getAttribLocation(body, name);
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, size, gl.FLOAT, false, 24, offset);
  }
  const quad = gl.createVertexArray();
  gl.bindVertexArray(quad);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(gl.getAttribLocation(halo, 'p'));
  gl.vertexAttribPointer(gl.getAttribLocation(halo, 'p'), 2, gl.FLOAT, false, 0, 0);

  let ready = false;
  const img = new Image();
  img.onload = () => {
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    ready = true;
    size();
    go();
  };
  img.src = sheet;

  // ------------------------------------------------------------------------------------------ going off

  /** When it last went off, and the bits that flew. */
  let blown = -9e9;
  let bits = [];
  const born = performance.now();
  function blast() {
    const now = performance.now();
    if (!ready || now - blown < 1100) return;
    blown = now;
    bits = Array.from({ length: 34 }, () => {
      const [a, b] = [Math.random() * Math.PI * 2, Math.random() * 1.9 - 0.5];
      const v = 26 + Math.random() * 46;
      return { v: [Math.cos(a) * Math.cos(b) * v, Math.sin(b) * v + 12, Math.sin(a) * Math.cos(b) * v], s: 0.8 + Math.random() * 2.2, w: Math.random() * 9, axis: [R, 0, R], core: Math.random() < 0.5 };
    });
    onBlast?.();
  }
  canvas.addEventListener('click', blast);

  // ------------------------------------------------------------------------------------------ drawing

  const aim = [0, 0];
  const look = [0, 0];
  addEventListener('pointermove', (e) => ((aim[0] = (e.clientX / innerWidth) * 2 - 1), (aim[1] = 1 - (e.clientY / innerHeight) * 2)), { passive: true });
  let [w, h] = [0, 0];
  function size() {
    const k = Math.min(2, devicePixelRatio || 1);
    const [nw, nh] = [Math.round(canvas.clientWidth * k), Math.round(canvas.clientHeight * k)];
    if ((nw === w && nh === h) || !nw || !nh) return;
    canvas.width = w = nw;
    canvas.height = h = nh;
    if (ready) draw(performance.now(), still.matches);
  }
  new ResizeObserver(size).observe(canvas);

  let seen = true;
  new IntersectionObserver((e) => ((seen = e[0].isIntersecting), seen && go())).observe(canvas);
  document.addEventListener('visibilitychange', () => !document.hidden && go());
  let on = false;
  function go() {
    if (on || !ready) return;
    if (still.matches) return draw(performance.now(), true);
    on = true;
    requestAnimationFrame(function frame(ms) {
      if (document.hidden || !seen) return (on = false);
      draw(ms);
      requestAnimationFrame(frame);
    });
  }

  function draw(ms, rest) {
    if (!ready || !w) return;
    for (const k in want) layers[k] = rest ? [...want[k]] : layers[k].map((v, i) => v + (want[k][i] - v) * 0.12);
    light.now = rest ? [...light.want] : light.now.map((v, i) => v + (light.want[i] - v) * 0.1);
    look[0] += (aim[0] - look[0]) * 0.05;
    look[1] += (aim[1] - look[1]) * 0.05;
    // the game counts twenty ticks a second: three degrees each, and it floats as this curve says
    const age = rest ? 21 : (ms - born) / 50;
    const spin = (age * 3 * Math.PI) / 180;
    let lift = Math.sin(age * 0.2) / 2 + 0.5;
    lift = (lift * lift + lift) * 0.4;
    // gone for a moment after it goes off, and then it is placed again
    const since = (ms - blown) / 1000;
    const gone = since < 0.72;
    const back = since < 1.1 ? Math.max(0, (since - 0.72) / 0.38) : 1;
    const pop = back < 1 ? 1 + Math.sin(back * Math.PI) * 0.16 : 1;

    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    gl.disable(gl.DEPTH_TEST);
    gl.useProgram(halo);
    gl.bindVertexArray(quad);
    const a = w / h;
    const reach = Math.min(1, a) * 0.98;
    gl.uniform4f(ha.place, 0, 0.08, reach / a, reach);
    gl.uniform3f(ha.colour, ...light.now);
    gl.uniform1f(ha.power, gone ? 0.5 * Math.exp(-since * 4) + 0.1 : 0.34 + 0.05 * Math.sin(age * 0.2));
    gl.uniform1f(ha.ring, since < 0.9 && !rest ? Math.max(0.002, since / 0.9) : 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    gl.enable(gl.DEPTH_TEST);
    gl.useProgram(body);
    gl.bindVertexArray(vao);
    // a little from above, and leaning with the pointer
    const fit = a < 0.86 ? 0.86 / a : 1;
    const eye = mul(lens(0.62, a, 10, 400), mul(move(0, 5, -84 * fit), mul(round(0.33 - look[1] * 0.07, [1, 0, 0]), round(0.62 + look[0] * 0.3, [0, 1, 0]))));
    gl.uniformMatrix4fv(at.V, false, eye);
    const put = (name, m, tint, glow, flash = 0, fade = 1) => {
      gl.uniformMatrix4fv(at.M, false, m);
      gl.uniform4f(at.tint, ...tint);
      gl.uniform1f(at.glow, glow);
      gl.uniform1f(at.flash, flash);
      gl.uniform1f(at.fade, fade);
      gl.drawArrays(gl.TRIANGLES, ...parts[name]);
    };
    const plain = [1, 1, 1, 0];
    const flare = since < 0.5 ? Math.exp(-since * 9) * 0.8 : 0;
    put('block', move(0, -14, 0), plain, 0.05, flare * 0.5);
    if (!gone) {
      const outer = mul(move(0, 4 + lift * 8, 0), mul(grow(1.72 * pop * Math.min(1, back * 1.6)), mul(round(spin, [0, 1, 0]), TILT)));
      const turned = mul(TILT, round(spin, [0, 1, 0]));
      const inner = mul(outer, mul(grow(0.875), turned));
      const core = mul(inner, mul(grow(0.875), turned));
      const white = (1 - back) * 0.7;
      put('core', core, layers.core, 0.72, white);
      put('glass', inner, layers.inner, 0.72, white);
      put('glass', outer, layers.outer, 0.72, white);
    }
    if (since < 1.2 && !rest) {
      for (const b of bits) {
        const t = since;
        const m = mul(move(b.v[0] * t, 6 + b.v[1] * t - 46 * t * t, b.v[2] * t), mul(round(b.w * t * 3, b.axis), grow(b.s * Math.max(0, 1 - t / 1.1))));
        put('bit', m, [...(b.core ? light.now : [1, 0.94, 1]), 1], 1, flare);
      }
    }
  }
  return api;
}
