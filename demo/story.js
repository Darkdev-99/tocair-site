// The page's scroll scenes. Without this file, or with reduced motion, every section is still there, at rest.
import { Mac, START } from './mac.js?v=6d67b68f';
import { inbox, letter } from './mail.js?v=6d67b68f';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
const part = (p, a, b) => { const t = clamp((p - a) / (b - a)); return t * t * (3 - 2 * t); }; // how far p is from a to b, eased
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---- The hand ---- */
// A still hand holds the phone. One clock moves both the touch circle and the Mac, so they cannot drift apart.
const hand = $('#hand'), hands = $('.hands'), steps = $$('.steps li'), held = new Mac($('#held')), lens = $('.lens', hand), bar = $('.homebar', hand), dot = $('.finger', hand);
held.root.classList.add('near'); held.gap = 529;
// The hand's Mac has Mail open where the one at the top has Safari.
held.root.classList.add('mail'); held.first = 'Mail'; held.el.page.home.innerHTML = inbox; held.el.page.article.innerHTML = letter; held.$('.url').textContent = 'Inbox'; held.$('.wall').src = 'demo/photos/coast.webp?v=6d67b68f';
const HOME = { ...START, x: 640, y: 700, front: 'safari', min: [], page: 'home', scroll: 0, mc: false, drag: 0, note: '' };
const W = 541, H = 1177; // the phone's screen in the Mac's pixels
// Each gesture: its length, and its touches as [down, starts moving, stops, up, from x, y, to x, y], in seconds and parts of the phone's screen.
const TOUCH = [
  { len: 5.6, k: [[0.5, 0.65, 1.75, 1.9, 0.3, 0.68, 0.62, 0.5], [2.4, 2.4, 2.5, 2.58, 0.62, 0.5, 0.62, 0.5]] },
  { len: 5.4, k: [[0.3, 0.38, 1.05, 1.1, 0.92, 0.66, 0.92, 0.4], [1.7, 1.78, 2.45, 2.5, 0.92, 0.66, 0.92, 0.4], [3.1, 3.18, 3.85, 3.9, 0.92, 0.66, 0.92, 0.4]] },
  { len: 5.8, k: [[0.5, 0.7, 1.28, 1.34, 0.5, 0.865, 0.5, 0.62], [3.75, 3.75, 3.9, 3.98, 0.5, 0.6, 0.5, 0.6]] },
  { len: 7.2, k: [[0.3, 0.45, 0.95, 1, 0.62, 0.865, 0.3, 0.865], [2.05, 2.2, 2.7, 2.75, 0.62, 0.865, 0.3, 0.865], [3.85, 4, 4.5, 4.55, 0.34, 0.865, 0.66, 0.865], [5.45, 5.6, 6.1, 6.15, 0.34, 0.865, 0.66, 0.865]] },
  { len: 6, k: [[0.5, 0.7, 1.45, 2.35, 0.5, 0.865, 0.5, 0.6], [3.85, 3.85, 4, 4.08, 0.5, 0.5, 0.5, 0.5]] },
];
const spot = ([, a, b, , x0, y0, x1, y1], t) => { const e = part(t, a, b); return [mix(x0, x1, e), mix(y0, y1, e)]; };
const barUp = (v) => `translateY(${(v - 0.865) * H * 0.4 * lens.clientHeight / 900}px)`, spaces = [[0, 1], [1, 2], [2, 1], [1, 0]];
const SHOW = [
  (t, k) => { const [a, b] = spot(k[0], t), open = t > 2.5 && t < 5; return { x: 590 + (a - 0.3) * W * 1.1, y: 585 + (b - 0.68) * H * 1.2, page: open ? 'article' : 'home', tap: open }; },
  (t, k) => ({ page: 'article', x: 930, y: 420, scroll: k.reduce((s, q) => s + (q[5] - spot(q, t)[1]) * H + 90 * part(t, q[2], q[2] + 0.7), 0) * (1 - part(t, 4.6, 5.3)) }),
  (t, k) => ({ x: 680, y: 846, min: t > 1.28 && t < 3.9 ? ['safari'] : [], front: t > 1.95 && t < 3.9 ? 'notes' : 'safari', tap: t > 3.9, bar: t < 1.3 ? barUp(spot(k[0], t)[1]) : '' }),
  (t, k) => { const i = k.findLastIndex((q) => t >= q[1]); if (i < 0) return {}; const on = t < k[i][2], d = spot(k[i], t)[0] - k[i][4]; return { x: 960, y: 760, space: spaces[i][+!on], drag: on ? d * W * 1.4 : 0, bar: on ? `translateX(${d * 130}px)` : '' }; },
  (t, k) => ({ x: 700, y: 520, mc: t > 1.5 && t < 4, tap: t > 4, bar: t < 2.35 ? barUp(spot(k[0], t)[1]) : '' }),
];
let step = -1, inView = false, tick = 0, begun = 0, tapped = false;
function show(i, t) {
  const { k } = TOUCH[i], q = k.findLast((n) => t >= n[0]) || k[0], [x, y] = spot(q, t), { bar: b = '', tap = false, ...s } = SHOW[i](t, k), S = { ...HOME, x: 800, y: 470, ...s };
  held.draw(S); held.look({ ...S, x: 800, y: 450 }, lens.clientWidth, lens.clientHeight); bar.style.transform = b;
  dot.style.left = `${x * 100}%`; dot.style.top = `${y * 100}%`; dot.classList.toggle('down', t >= q[0] && t < q[3]);
  if (tap && !tapped) held.click(); tapped = tap;
}
const rest = () => show(Math.max(0, step), [1.3, 0.8, 1, 0.7, 2][Math.max(0, step)]);
function frame() { tick = requestAnimationFrame(frame); show(step, ((performance.now() - begun) / 1000) % TOUCH[step].len); }
function play() { cancelAnimationFrame(tick); if (step < 0) return; if (still) return rest(); if (inView) { begun = performance.now(); frame(); } }
function choose(i) { if (i === step) return; step = i; steps.forEach((el, n) => el.classList.toggle('on', n === i)); play(); }
new ResizeObserver(() => { if (still || !inView) rest(); }).observe(lens);
steps.forEach((el, i) => $('button', el).addEventListener('click', () => {
  if (still) return choose(i);
  scrollTo({ top: hands.offsetTop + (hands.offsetHeight - innerHeight) * (i + 0.5) / steps.length, behavior: 'smooth' });
}));
const seen = () => { const r = hand.getBoundingClientRect(), on = r.bottom > 0 && r.top < innerHeight && !document.hidden; if (on !== inView) { inView = on; play(); } };
new IntersectionObserver(seen).observe(hand); document.addEventListener('visibilitychange', seen);

/* ---- The desk ---- */
const desk = $('.desk'), scene = $('.scene'), arrow = $('.arrow'), pad = $$('.pad .lens img'), edges = $$('.edge', scene), refs = $$('.refs'), says = $$('.says > div');
refs.forEach((r) => { r.innerHTML = '<b><s></s><s></s><s></s>References</b><span>' + ['valley', 'coast', 'sun', 'road'].map((n) => `<img src="demo/photos/${n}.webp?v=6d67b68f" alt="">`).join('') + '</span>'; });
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

/* ---- The iPhone Duo, 78 rendered frames turned by the scroll ---- */
const turn = $('.turn'), sheet = $('canvas', turn).getContext('2d'), states = $$('.states li'), shots = [];
let shot = -1;
function drawTurn(p) {
  const f = Math.round(p < 0.5 ? 45 * clamp((p - 0.04) / 0.38) : 45 + 32 * clamp((p - 0.56) / 0.28));
  states.forEach((el, i) => el.classList.toggle('on', i === (f < 28 ? 0 : f < 62 ? 1 : 2)));
  if (!shots.length) return;
  let n = f; for (let d = 1; d < 78 && !shots[n]?.naturalWidth; d++) n = shots[f - d]?.naturalWidth ? f - d : shots[f + d]?.naturalWidth ? f + d : n; // the nearest one that has arrived
  if (n === shot || !shots[n].naturalWidth) return;
  shot = n; sheet.clearRect(0, 0, sheet.canvas.width, sheet.canvas.height); sheet.drawImage(shots[n], 0, 0); turn.classList.add('playing');
}
if (!still) new IntersectionObserver(([e], o) => {
  if (!e.isIntersecting) return; o.disconnect();
  for (let i = 0; i < 78; i++) { const im = shots[i] = new Image(); im.onload = ask; im.src = `shots/duo/${String(i).padStart(2, '0')}.webp?v=6d67b68f`; }
}, { rootMargin: '150%' }).observe(turn);

/* ---- Sample Macs in the cards, and Face ID ---- */
const fit = new ResizeObserver((es) => es.forEach(({ target: el }) => el.style.setProperty('--k', el.clientHeight / 900)));
$$('.live').forEach((el) => fit.observe(el));
const acts = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('on', e.isIntersecting)), { threshold: 0.5 });
$$('.face,.pull').forEach((el) => acts.observe(el));
new ResizeObserver(([e]) => e.target.style.setProperty('--h', `${e.contentRect.height}px`)).observe($('.pull'));

/* ---- Scrolling ---- */
const pins = $$('.pin'), cards = $$('.cards article');
const through = (el) => { const r = el.getBoundingClientRect(); return clamp(-r.top / (r.height - innerHeight)); };
function scrolled() {
  queued = false;
  if (still) return;
  choose(Math.min(steps.length - 1, Math.floor(through(pins[0]) * steps.length)));
  drawTurn(through(pins[1]));
  drawDesk(through(desk));
  cards.forEach((c, i) => { const n = cards[i + 1]; if (n) c.style.setProperty('--c', clamp(1 - (n.getBoundingClientRect().top - c.getBoundingClientRect().top) / c.offsetHeight)); });
}
let queued = false;
function ask() { if (!queued) { queued = true; requestAnimationFrame(scrolled); } }
addEventListener('scroll', ask, { passive: true });
new ResizeObserver(() => { measure(); if (still) drawDesk(1); else ask(); }).observe(scene);
measure();
if (still) { choose(0); drawDesk(1); } else scrolled();
