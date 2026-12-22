// The page's scroll scenes. Without this file, or with reduced motion, every section is still there, at rest.
import { Mac, START } from './mac.js';
import { PATHS, thumbAt, films } from './hand.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
const part = (p, a, b) => { const t = clamp((p - a) / (b - a)); return t * t * (3 - 2 * t); }; // how far p is from a to b, eased
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---- The hand ---- */
// The film is the clock: what the Mac shows is worked out from the film's own time, so thumb and screen cannot drift apart.
const hand = $('#hand'), hands = $('.hands'), steps = $$('.steps li'), held = new Mac($('#held')), lens = $('.lens', hand), bar = $('.homebar', hand), glass = $('canvas', hand);
held.root.classList.add('near'); held.gap = 529;
const HOME = { ...START, x: 640, y: 700, front: 'safari', min: [], page: 'home', scroll: 0, mc: false, drag: 0, note: '' };
const K = PATHS.map((g) => g.k), W = 541, H = 1177; // the phone's screen in the Mac's pixels
const swipes = [[0.45, 0.95, 0, 1], [2.2, 2.7, 1, 2], [4, 4.5, 2, 1], [5.6, 6.1, 1, 0]], strokes = [[0.35, 1.05], [1.75, 2.45], [3.15, 3.85]];
const barUp = (v) => `translateY(${(v - 0.88) * H * 0.4 * lens.clientHeight / 900}px)`;
const SHOW = [
  (t, u, v) => { const [a, b] = thumbAt(K[0], clamp(t, 0.5, 1.75)); return { x: 590 + (a - 0.44) * W * 2.2, y: 585 + (b - 0.7) * H * 2.2, page: t > 2.48 && t < 5 ? 'article' : 'home', tap: t > 2.48 && t < 5 }; },
  (t) => ({ page: 'article', x: 930, y: 420, scroll: strokes.reduce((s, [a, b]) => { const from = thumbAt(K[1], a)[1]; return s + (from - thumbAt(K[1], clamp(t, a, b))[1]) * H * 1.7 + 90 * part(t, b, b + 0.7); }, 0) * (1 - part(t, 4.6, 5.3)) }),
  (t, u, v) => ({ x: 680, y: 846, min: t > 1.28 && t < 3.9 ? ['safari'] : [], front: t > 1.95 && t < 3.9 ? 'notes' : 'safari', tap: t > 3.9, bar: t > 0.75 && t < 1.28 ? barUp(v) : '' }),
  (t, u) => { const s = swipes.filter(([a]) => t >= a).at(-1); if (!s) return {}; const on = t < s[1], d = u - thumbAt(K[3], s[0])[0]; return { x: 960, y: 760, space: on ? s[2] : s[3], drag: on ? d * W * 1.7 : 0, bar: on ? `translateX(${d * 160}px)` : '' }; },
  (t, u, v) => ({ x: 700, y: 520, mc: t > 1.55 && t < 4, tap: t > 4, bar: t > 0.7 && t < 2.35 ? barUp(v) : '' }),
];
let tapped = false;
function show(i, t) {
  const [u, v] = thumbAt(K[i], t), { bar: b = '', tap = false, ...s } = SHOW[i](t, u, v), S = { ...HOME, x: 800, y: 470, ...s };
  held.draw(S); held.look({ ...S, x: 800, y: 450 }, lens.clientWidth, lens.clientHeight); bar.style.transform = b;
  if (tap && !tapped) held.click(); tapped = tap;
}
const reel = PATHS.map((g, i) => { const v = document.createElement('video'); Object.assign(v, { muted: true, playsInline: true, loop: true, preload: 'none', src: `shots/hand-${g.n}.mp4` }); v.dataset.i = i; return v; });
const film = still ? null : films(glass);
let step = -1, inView = false, tick = 0, begun = 0;
function frame() {
  if (!inView || still) return;
  const v = reel[step]; tick = requestAnimationFrame(frame);
  if (film && v.readyState > 1 && !v.paused) { film(v); hand.classList.add('playing'); show(step, v.currentTime); }
  else if (v.dataset.stuck) show(step, ((performance.now() - begun) / 1000) % PATHS[step].len); // films blocked (Low Power Mode): the Mac still plays, over the resting hand
}
function play() {
  reel.forEach((v, i) => { if (i !== step || !inView) v.pause(); });
  cancelAnimationFrame(tick); if (still || !inView || step < 0) return;
  const v = reel[step]; begun = performance.now(); v.play().then(() => { delete v.dataset.stuck; }, (e) => { if (e.name === 'NotAllowedError') { v.dataset.stuck = 1; hand.classList.remove('playing'); } }); frame();
  const next = reel[step + 1]; if (next) next.preload = 'auto';
}
function choose(i) {
  if (i === step) return;
  if (step >= 0) reel[i].currentTime = 0;
  step = i; steps.forEach((el, n) => el.classList.toggle('on', n === i)); if (still) show(i, [0.4, 1.4, 2.6, 1.8, 2.2][i]); play();
}
steps.forEach((el, i) => $('button', el).addEventListener('click', () => {
  if (still) return choose(i);
  scrollTo({ top: hands.offsetTop + (hands.offsetHeight - innerHeight) * (i + 0.5) / steps.length, behavior: 'smooth' });
}));
const seen = () => { const r = hand.getBoundingClientRect(), on = r.bottom > 0 && r.top < innerHeight && !document.hidden; if (on !== inView) { inView = on; play(); } };
new IntersectionObserver(seen).observe(hand); document.addEventListener('visibilitychange', seen);
new ResizeObserver(() => show(Math.max(0, step), 0)).observe(lens);

/* ---- The desk ---- */
const desk = $('.desk'), scene = $('.scene'), arrow = $('.arrow'), pad = $$('.pad .lens img'), edges = $$('.edge', scene), refs = $$('.refs'), says = $$('.says > div');
refs.forEach((r) => { r.innerHTML = '<b><s></s><s></s><s></s>References</b><span>' + ['valley', 'coast', 'sun', 'road'].map((n) => `<img src="demo/photos/${n}.webp" alt="">`).join('') + '</span>'; });
const box = {}; // the screens' places inside the scene; measured only when the layout changes
function measure() {
  const o = scene.getBoundingClientRect();
  for (const [k, q] of [['a', '.imac .glass'], ['b', '.second .glass'], ['c', '.extra .glass']]) {
    const el = $(q), up = el.closest('.mon,.extra'), keep = up.style.transform; up.style.transform = 'none';
    const r = el.getBoundingClientRect(); up.style.transform = keep; box[k] = { x: r.left - o.left, y: r.top - o.top, w: r.width, h: r.height };
  }
  box.spare = Math.max(0, scene.offsetWidth - scene.parentElement.offsetWidth);
  const l = $('.pad .lens'); box.lens = [l.clientWidth, l.clientHeight];
}
const at = (b, x, y) => { arrow.style.transform = `translate(${b.x + b.w * x}px,${b.y + b.h * y}px)`; };
function drawDesk(p) {
  const over = p >= 0.26, press = part(p, 0.15, 0.25) * (over ? 1 - part(p, 0.26, 0.3) : 1), swap = part(p, 0.42, 0.56), drag = part(p, 0.6, 0.88);
  const x = over ? mix(0.02, 0.42, part(p, 0.26, 0.38)) : mix(0.42, 0.985, part(p, 0.02, 0.15)), y = over ? mix(0.46, 0.38, part(p, 0.26, 0.38)) : mix(0.3, 0.46, part(p, 0.02, 0.15));
  // On a phone the desk is wider than the screen: follow the pointer across it.
  scene.style.translate = `${-box.spare * (part(p, 0.2, 0.36) - part(p, 0.44, 0.56) + part(p, 0.66, 0.86))}px`;
  if (!still) says[0].style.opacity = 1 - part(p, 0.42, 0.47); if (!still) says[1].style.opacity = part(p, 0.49, 0.54);
  $('.second').style.transform = `translateX(${swap * 80}vw)`; $('.pad').style.transform = `translateY(${swap * 90}vh)`;
  $('.extra').style.transform = `translateX(${(1 - swap) * 80}vw)`;
  edges.forEach((e) => { e.style.opacity = press; });
  // The finger on the iPhone slides the way the pointer goes; past the edge it lifts, comes back and carries on.
  const slide = over ? part(p, 0.26, 0.38) : part(p, 0.02, 0.15), finger = $('.pad .touch');
  finger.style.left = `${over ? mix(74, 60, slide) : mix(30, 78, slide)}%`; finger.style.top = `${over ? mix(58, 53, slide) : mix(47, 58, slide)}%`;
  finger.style.opacity = part(p, 0, 0.02) * (1 - part(p, 0.38, 0.42)); finger.style.transform = `scale(${1 - 0.16 * press})`;
  // The window leaves by the Mac's right edge and comes in by the iPhone's left one. Widths are those of each screen.
  const { a, b, c } = box, ww = a.w * 0.42, left = mix(a.w * 0.3, a.w + (c.w - ww) / 2, drag);
  refs[0].style.transform = `translate(${left}px,${a.h * 0.2}px)`; refs[1].style.transform = `translate(${left - a.w}px,${mix(a.y + a.h * 0.2 - c.y, (c.h - ww * 0.72) / 2, part(drag, 0.4, 1))}px)`;
  refs.forEach((r) => { r.style.width = `${ww}px`; r.style.opacity = part(p, 0.44, 0.54); });
  if (p < 0.5) at(over ? b : a, x, y); else if (left + ww * 0.3 < a.w) at(a, (left + ww * 0.3) / a.w, 0.225); else at(c, (left + ww * 0.3 - a.w) / c.w, (mix(a.y + a.h * 0.2 - c.y, (c.h - ww * 0.72) / 2, part(drag, 0.4, 1)) + a.h * 0.025) / c.h);
  const [lw, lh] = box.lens, iw = lh * 1.047 * 16 / 9, ih = lh * 1.047;
  pad.forEach((im, i) => { im.style.opacity = +(over === !!i); im.style.width = `${iw}px`; im.style.transform = `translate(${-clamp(x * iw - lw / 2, 0, iw - lw)}px,${-clamp(y * ih - lh / 2, 0, ih - lh)}px)`; });
}

/* ---- The iPhone Duo, 64 rendered frames turned by the scroll ---- */
const turn = $('.turn'), sheet = $('canvas', turn).getContext('2d'), states = $$('.states li'), shots = [];
let shot = -1;
function drawTurn(p) {
  const f = Math.round(p < 0.5 ? 31 * clamp((p - 0.06) / 0.34) : 31 + 32 * clamp((p - 0.58) / 0.32));
  states.forEach((el, i) => el.classList.toggle('on', i === (f < 14 ? 0 : f < 48 ? 1 : 2)));
  if (!shots.length) return;
  let n = f; for (let d = 1; d < 64 && !shots[n]?.naturalWidth; d++) n = shots[f - d]?.naturalWidth ? f - d : shots[f + d]?.naturalWidth ? f + d : n; // the nearest one that has arrived
  if (n === shot || !shots[n].naturalWidth) return;
  shot = n; sheet.clearRect(0, 0, 1040, 880); sheet.drawImage(shots[n], 0, 0); turn.classList.add('playing');
}
if (!still) new IntersectionObserver(([e], o) => {
  if (!e.isIntersecting) return; o.disconnect();
  for (let i = 0; i < 64; i++) { const im = shots[i] = new Image(); im.onload = ask; im.src = `shots/duo/${String(i).padStart(2, '0')}.webp`; }
}, { rootMargin: '150%' }).observe(turn);

/* ---- Sample Macs in the cards, and Face ID ---- */
const fit = new ResizeObserver((es) => es.forEach(({ target: el }) => el.style.setProperty('--k', el.clientHeight / 900)));
$$('.live').forEach((el) => fit.observe(el));
const acts = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('on', e.isIntersecting)), { threshold: 0.5 });
$$('.face,.pull').forEach((el) => acts.observe(el));
new ResizeObserver(([e]) => e.target.style.setProperty('--h', `${e.contentRect.height}px`)).observe($('.pull'));

/* ---- Scrolling ---- */
const pins = $$('.pin'), track = $('.modes .track'), modes = $$('.modes li'), cards = $$('.cards article');
const through = (el) => { const r = el.getBoundingClientRect(); return clamp(-r.top / (r.height - innerHeight)); };
function scrolled() {
  queued = false;
  if (still) return;
  choose(Math.min(steps.length - 1, Math.floor(through(pins[0]) * steps.length)));
  drawTurn(through(pins[1]));
  drawDesk(through(desk));
  const r = track.getBoundingClientRect(), m = part(innerHeight * 0.86 - r.top, 0, innerHeight * 0.62) * 2;
  track.style.setProperty('--m', m); modes.forEach((el, i) => el.classList.toggle('on', Math.round(m) === i));
  cards.forEach((c, i) => { const n = cards[i + 1]; if (n) c.style.setProperty('--c', clamp(1 - (n.getBoundingClientRect().top - c.getBoundingClientRect().top) / c.offsetHeight)); });
}
let queued = false;
function ask() { if (!queued) { queued = true; requestAnimationFrame(scrolled); } }
addEventListener('scroll', ask, { passive: true });
new ResizeObserver(() => { measure(); if (still) drawDesk(1); else ask(); }).observe(scene);
measure();
if (still) { choose(0); drawDesk(1); } else scrolled();
