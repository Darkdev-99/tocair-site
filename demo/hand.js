// The hand on the page: a photograph bent by pins, and the Mac its thumb controls.
// The puppet tool (website/puppet) runs this same file, so what is seen there is what the page plays.
import { Mac, START } from './mac.js?v=e47280cb';

export const SIZE = 720, SCREEN = [89, 40, 283, 596]; // the photo's own units; the phone's screen in it: x, y, width, height
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (t) => t * t * (3 - 2 * t), part = (p, a, b) => ease(clamp((p - a) / (b - a)));

/* ---- Poses over time ---- */
// Each pose is { t, lift, p: [[x, y, turn, size] per pin] }. In between, a smooth curve that never overshoots a pose.
export function poseAt(clip, t) {
  const k = clip.keys, n = k.findIndex((q) => q.t >= t);
  if (n <= 0) return n ? k.at(-1) : k[0];
  const a = k[n - 1], b = k[n], h = b.t - a.t, s = (t - a.t) / h;
  const go = (get) => {
    const slope = (i) => (get(k[i + 1]) - get(k[i])) / (k[i + 1].t - k[i].t);
    const tangent = (i) => { if (!i || i === k.length - 1 || k[i].stop) return 0; const l = slope(i - 1), r = slope(i); return l * r <= 0 ? 0 : 2 * l * r / (l + r); };
    const A = get(a), B = get(b), s2 = s * s, s3 = s2 * s;
    return (2 * s3 - 3 * s2 + 1) * A + (s3 - 2 * s2 + s) * h * tangent(n - 1) + (3 * s2 - 2 * s3) * B + (s3 - s2) * h * tangent(n);
  };
  return { t, lift: Math.max(0, go((q) => q.lift)), p: a.p.map((_, i) => [0, 1, 2, 3].map((c) => go((q) => q.p[i][c]))) };
}

/* ---- Bending ---- */
// "As rigid as possible": every small patch of skin may turn but resists stretching, and the pins decide where it has to be.
export class Bend {
  constructor({ p, t }, pins, stiff = {}, held = () => false) {
    const n = this.n = p.length / 2, W = 1000; this.p = p; this.t = t; this.pins = pins;
    const near = Array.from({ length: n }, () => new Map());
    for (let i = 0; i < t.length; i += 3) for (const [a, b] of [[t[i], t[i + 1]], [t[i + 1], t[i + 2]], [t[i + 2], t[i]]]) { const w = 1 + 6 * ((stiff[a] || 0) + (stiff[b] || 0)); near[a].set(b, w); near[b].set(a, w); }
    this.near = near.map((m) => [...m]);
    this.grip = pins.map((q) => { // which points a pin holds, and how much of each
      if (q.turn) { const g = []; for (let i = 0; i < n; i++) { const d = Math.hypot(p[2 * i] - q.x, p[2 * i + 1] - q.y); if (d < 52) g.push([i, d < 12 ? 1 : 0.006 * ((52 - d) / 40) ** 2]); } if (g.length > 2) return g; } // firm in the middle, softer further out
      return this.find(q.x, q.y);
    });
    this.rest = Array.from({ length: n }, (_, i) => held(p[2 * i], p[2 * i + 1]) ? W : 1e-4);
    let band = 0; near.forEach((m, i) => { for (const j of m.keys()) band = Math.max(band, i - j); }); for (const g of this.grip) for (const [a] of g) for (const [b] of g) band = Math.max(band, a - b);
    const w = this.band = band, L = this.L = new Float64Array(n * (w + 1)), at = (i, j) => i * (w + 1) + j - i + w;
    near.forEach((m, i) => { L[at(i, i)] += this.rest[i]; for (const [j, k] of m) { L[at(i, i)] += k; if (j < i) L[at(i, j)] -= k; } });
    pins.forEach((q, i) => { for (const [a, u] of this.grip[i]) if (q.turn) L[at(a, a)] += W * u; else for (const [b, v] of this.grip[i]) if (b <= a) L[at(a, b)] += W * u * v; });
    for (let i = 0; i < n; i++) for (let j = Math.max(0, i - w); j <= i; j++) { // the factors, kept for every frame
      let s = L[at(i, j)]; for (let k = Math.max(0, i - w, j - w); k < j; k++) s -= L[at(i, k)] * L[at(j, k)];
      L[at(i, j)] = i === j ? Math.sqrt(s) : s / L[at(j, j)];
    }
    this.pull = Array.from({ length: n }, (_, i) => { const u = pins.map((q) => 1 / ((p[2 * i] - q.x) ** 2 + (p[2 * i + 1] - q.y) ** 2 + 25) ** 2), s = u.reduce((a, b) => a + b, 0) || 1; return u.map((v) => v / s); });
    this.out = new Float32Array(2 * n); this.angle = new Float64Array(n); this.b = new Float64Array(2 * n);
  }
  solve(v) {
    const { n, p, pins, near, grip, rest, band: w, L, out, angle, b } = this, size = new Float64Array(n).fill(1), W = 1000;
    for (let i = 0; i < n; i++) { let x = 0, y = 0, s = pins.length ? 0 : 1; pins.forEach((q, k) => { const u = this.pull[i][k]; x += u * (v[k][0] - q.x); y += u * (v[k][1] - q.y); s += u * v[k][3]; }); out[2 * i] = p[2 * i] + x; out[2 * i + 1] = p[2 * i + 1] + y; size[i] = s; }
    for (let round = 0; round < 14; round++) {
      for (let i = 0; i < n; i++) { let c = 0, s = 0; for (const [j, k] of near[i]) { const ex = p[2 * i] - p[2 * j], ey = p[2 * i + 1] - p[2 * j + 1], fx = out[2 * i] - out[2 * j], fy = out[2 * i + 1] - out[2 * j + 1]; c += k * (ex * fx + ey * fy); s += k * (ex * fy - ey * fx); } angle[i] = Math.atan2(s, c); }
      for (let i = 0; i < n; i++) {
        let x = rest[i] * p[2 * i], y = rest[i] * p[2 * i + 1]; const ci = Math.cos(angle[i]) * size[i], si = Math.sin(angle[i]) * size[i];
        for (const [j, k] of near[i]) { const c = (ci + Math.cos(angle[j]) * size[j]) * k / 2, s = (si + Math.sin(angle[j]) * size[j]) * k / 2, ex = p[2 * i] - p[2 * j], ey = p[2 * i + 1] - p[2 * j + 1]; x += c * ex - s * ey; y += s * ex + c * ey; }
        b[2 * i] = x; b[2 * i + 1] = y;
      }
      pins.forEach((q, k) => { const [x, y, r, s] = v[k], c = Math.cos(r) * s, d = Math.sin(r) * s; for (const [a, u] of grip[k]) { const ex = q.turn ? p[2 * a] - q.x : 0, ey = q.turn ? p[2 * a + 1] - q.y : 0; b[2 * a] += W * u * (x + c * ex - d * ey); b[2 * a + 1] += W * u * (y + d * ex + c * ey); } });
      for (let i = 0; i < n; i++) { const r = i * (w + 1) - i + w; let x = b[2 * i], y = b[2 * i + 1]; for (let j = Math.max(0, i - w); j < i; j++) { x -= L[r + j] * b[2 * j]; y -= L[r + j] * b[2 * j + 1]; } b[2 * i] = x / L[r + i]; b[2 * i + 1] = y / L[r + i]; }
      for (let i = n - 1; i >= 0; i--) { const r = i * (w + 1) - i + w, x = b[2 * i] /= L[r + i], y = b[2 * i + 1] /= L[r + i]; for (let j = Math.max(0, i - w); j < i; j++) { b[2 * j] -= L[r + j] * x; b[2 * j + 1] -= L[r + j] * y; } }
      out.set(b);
    }
    return out;
  }
  find(x, y) { // the three corners round a point of the photo, and how close it is to each
    const { p, t } = this; let best = null, far = Infinity;
    for (let i = 0; i < t.length; i += 3) {
      const [a, b, c] = [t[i], t[i + 1], t[i + 2]], ax = p[2 * a], ay = p[2 * a + 1], bx = p[2 * b] - ax, by = p[2 * b + 1] - ay, cx = p[2 * c] - ax, cy = p[2 * c + 1] - ay, d = bx * cy - by * cx;
      const u = ((x - ax) * cy - (y - ay) * cx) / d, v = (bx * (y - ay) - by * (x - ax)) / d, out = Math.max(0, -u, -v, u + v - 1);
      if (out < far) { far = out; best = [[a, 1 - u - v], [b, u], [c, v]]; }
    }
    return best;
  }
  where(x, y) { const q = [0, 0, 0]; for (const [a, u] of this.find(x, y)) { q[0] += u * this.out[2 * a]; q[1] += u * this.out[2 * a + 1]; q[2] += u * this.angle[a]; } return q; } // where a point of the photo has got to, and its turn
}

/* ---- Drawing ---- */
const VERT = `#version 300 es
in vec2 rest, pos; uniform vec2 off; out vec2 r, q; void main() { r = rest; q = pos + off; gl_Position = vec4(q.x / 360. - 1., 1. - q.y / 360., 0., 1.); }`;
const FRAG = `#version 300 es
precision highp float; in vec2 r, q; uniform sampler2D skin; uniform int kind; uniform float see, dark; out vec4 c;
float box(vec4 b, float k, float edge) { vec2 h = (b.zw - b.xy) * .5, d = abs(q - (b.xy + b.zw) * .5) - h + k; return clamp(.5 - (length(max(d, 0.)) + min(max(d.x, d.y), 0.) - k) / edge, 0., 1.); }
void main() {
  float phone = box(vec4(79., 29.5, 383., 644.5), 41., .7), glass = box(vec4(110., 60., 345., 615.), 32., 60.); c = texture(skin, r / 720.);
  bool behind = kind == 0 || (r.x > 361. && r.y < 443.) || (r.x > 383. && r.y < 462.) || (r.y > 627. && r.x < 355.) || (r.y > 647. && r.x < 367.); // the fingers, and the palm's edges, are behind the phone
  if (behind) c *= kind == 2 ? 0. : 1. - phone; else if (kind == 2) c = vec4(0., 0., 0., c.a * dark * phone); else c *= mix(1., see, glass);
}`;
function painter(canvas, pieces) {
  const gl = canvas.getContext('webgl2', { premultipliedAlpha: true, antialias: false }); if (!gl) return null;
  const pr = gl.createProgram(); for (const [k, code] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) { const sh = gl.createShader(k); gl.shaderSource(sh, code); gl.compileShader(sh); gl.attachShader(pr, sh); }
  gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.error(gl.getProgramInfoLog(pr)); return null; }
  gl.useProgram(pr); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  const U = (n) => gl.getUniformLocation(pr, n), [off, kind, see, dark] = ['off', 'kind', 'see', 'dark'].map(U);
  const parts = pieces.map(({ mesh, image }) => {
    const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    const buf = (name, data, use) => { const b = gl.createBuffer(), a = gl.getAttribLocation(pr, name); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, use); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0); return b; };
    buf('rest', new Float32Array(mesh.p), gl.STATIC_DRAW); const pos = buf('pos', new Float32Array(mesh.p), gl.DYNAMIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(mesh.t), gl.STATIC_DRAW);
    const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return { vao, pos, tex, n: mesh.t.length };
  });
  const draw = (part, k, x = 0, y = 0) => { gl.bindVertexArray(part.vao); gl.bindTexture(gl.TEXTURE_2D, part.tex); gl.uniform1i(kind, k); gl.uniform2f(off, x, y); gl.drawElements(gl.TRIANGLES, part.n, gl.UNSIGNED_SHORT, 0); };
  return ([hand, fingers], lift, through) => {
    const s = Math.min(1440, Math.round(canvas.clientWidth * devicePixelRatio)) || 880; if (canvas.width !== s) canvas.width = canvas.height = s;
    gl.viewport(0, 0, s, s); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform1f(see, through);
    [hand, fingers].forEach((o, i) => { gl.bindBuffer(gl.ARRAY_BUFFER, parts[i].pos); gl.bufferSubData(gl.ARRAY_BUFFER, 0, o); });
    draw(parts[1], 0);
    gl.uniform1f(dark, 0.034 - 0.0012 * Math.min(12, lift)); const wide = 3 + lift * 0.9, n = 18; // a soft shadow: many faint copies, wider and further away as the thumb lifts
    for (let i = 0; i < n; i++) { const a = i * 2.4, d = wide * Math.sqrt((i + 0.5) / n); draw(parts[0], 2, Math.cos(a) * d - 1 - lift * 0.5, Math.sin(a) * d + 3 + lift * 1.1); }
    draw(parts[0], 1);
  };
}

/* ---- The phone, the hand and the Mac together ---- */
const HOME = { ...START, x: 640, y: 700, front: 'safari', min: [], page: 'home', scroll: 0, mc: false, drag: 0, note: '' };
const W = 541, H = 1177; // the phone's screen in the Mac's pixels
const swipes = [[0.45, 0.95, 0, 1], [2.2, 2.7, 1, 2], [4, 4.5, 2, 1], [5.6, 6.1, 1, 0]], strokes = [[0.35, 1.05], [1.75, 2.45], [3.15, 3.85]];

export async function stage(hand) {
  const get = (f) => fetch(new URL(f, import.meta.url)).then((r) => r.json()), img = async (f) => { const im = new Image(); im.src = new URL(`../shots/${f}.webp?v=e47280cb`, import.meta.url); await im.decode(); return im; };
  const $ = (s) => hand.querySelector(s), lens = $('.lens'), bar = $('.homebar'), held = new Mac($('#held')); held.root.classList.add('near'); held.gap = 529;
  const [mesh, doc, front, back] = await Promise.all([get('hand-mesh.json?v=e47280cb'), get('puppet.json?v=e47280cb'), img('hand-front'), img('hand-fingers')]);
  const paint = painter($('canvas'), [{ mesh: mesh.hand, image: front }, { mesh: mesh.fingers, image: back }]);
  const me = { doc, mesh, held, bends: [] };
  me.refit = () => { me.bends = ['hand', 'fingers'].map((l) => { const own = me.doc.pins.map((q, i) => [q, i]).filter(([q]) => q.l === l); return Object.assign(new Bend(mesh[l], own.map(([q]) => q), me.doc.stiff?.[l], l === 'hand' ? (x, y) => y > 700 || x > 700 : (x) => x > 90), { own: own.map(([, i]) => i) }); }); };
  me.refit();
  me.draw = (pose) => { if (!paint) return; for (const b of me.bends) b.solve(b.own.map((i) => pose.p[i])); paint(me.bends.map((b) => b.out), pose.lift, me.doc.see); hand.classList.add('playing'); };
  // Where the thumb touches, across the phone's screen, 0 to 1.
  const touch = (i, t, pose = poseAt(me.doc.clips[i], t)) => { const q = pose.p[me.doc.pins.findIndex((n) => n.n === 'tip')] || [0, 0]; return [(q[0] - SCREEN[0]) / SCREEN[2], (q[1] - SCREEN[1]) / SCREEN[3]]; };
  const barUp = (from, v) => `translateY(${Math.min(0, v - from) * H * 0.4 * lens.clientHeight / 900}px)`;
  const SHOW = [
    (t) => { const [a, b] = touch(0, clamp(t, 0.5, 1.75)), [a0, b0] = touch(0, 0.5); return { x: 590 + (a - a0) * W * 2.2, y: 585 + (b - b0) * H * 2.2, page: t > 2.48 && t < 5 ? 'article' : 'home', tap: t > 2.48 && t < 5 }; },
    (t) => ({ page: 'article', x: 930, y: 420, scroll: strokes.reduce((s, [a, b]) => s + (touch(1, a)[1] - touch(1, clamp(t, a, b))[1]) * H * 1.7 + 90 * part(t, b, b + 0.7), 0) * (1 - part(t, 4.6, 5.3)) }),
    (t, u, v) => ({ x: 680, y: 846, min: t > 1.28 && t < 3.9 ? ['safari'] : [], front: t > 1.95 && t < 3.9 ? 'notes' : 'safari', tap: t > 3.9, bar: t > 0.75 && t < 1.28 ? barUp(touch(2, 0.75)[1], v) : '' }),
    (t, u) => { const s = swipes.filter(([a]) => t >= a).at(-1); if (!s) return {}; const on = t < s[1], d = u - touch(3, s[0])[0]; return { x: 960, y: 760, space: on ? s[2] : s[3], drag: on ? d * W * 1.7 : 0, bar: on ? `translateX(${d * 160}px)` : '' }; },
    (t, u, v) => ({ x: 700, y: 520, mc: t > 1.55 && t < 4, tap: t > 4, bar: t > 0.7 && t < 2.35 ? barUp(touch(4, 0.7)[1], v) : '' }),
  ];
  let tapped = false;
  me.show = (i, t) => { // everything at one moment of one gesture: the Mac and the thumb come from the same clock, so they cannot drift apart
    const pose = poseAt(me.doc.clips[i], t), { bar: b = '', tap = false, ...s } = SHOW[i](t, ...touch(i, t, pose)), S = { ...HOME, x: 800, y: 470, ...s };
    held.draw(S); held.look({ ...S, x: 800, y: 450 }, lens.clientWidth, lens.clientHeight); bar.style.transform = b;
    if (tap && !tapped) held.click(); tapped = tap; me.draw(pose); return pose;
  };
  return me;
}
