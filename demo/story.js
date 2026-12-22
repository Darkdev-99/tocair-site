// The page's scroll scenes. Without this file, or with reduced motion, every section is still there, at rest.
import { Mac, START } from './mac.js';
import { thumb } from './thumb.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
const part = (p, a, b) => { const t = clamp((p - a) / (b - a)); return t * t * (3 - 2 * t); }; // how far p is from a to b, eased
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!still) document.documentElement.classList.add('motion');

/* ---- The hand ---- */
const hand = $('#hand'), hands = $('.hands'), steps = $$('.steps li'), held = new Mac($('#held')), lens = $('.lens', hand), bar = $('.homebar', hand);
const S = { ...START }, T = { x: 0.47, y: 0.69, lift: 1 }, HOME = { space: 0, front: 'safari', min: [], page: 'home', scroll: 0, mc: false, drag: 0, note: '' };
let bend = null, w = 0, h = 0;
const paint = () => { held.draw(S); held.look(S, w, h); bend?.(T.x, T.y, T.lift); };
const set = (o) => { Object.assign(S, o); paint(); };
new ResizeObserver(() => { w = lens.clientWidth; h = lens.clientHeight; paint(); }).observe(lens);
thumb($('canvas', hand), 'shots/thumb.webp').then((f) => { bend = f; if (f) paint(); else $('canvas', hand).remove(); });

let run = 0; class Stop extends Error {}
const check = (id) => { if (id !== run) throw new Stop(); };
const wait = async (ms) => { const id = run; await new Promise((ok) => setTimeout(ok, ms)); check(id); };
async function tween(ms, fn) {
  const id = run, t0 = performance.now();
  for (let t = 0; t < 1;) { t = clamp((await new Promise(requestAnimationFrame) - t0) / ms); check(id); fn(t * t * (3 - 2 * t)); }
}
const move = (x, y, ms, each, lift = T.lift) => { const a = { ...T }; return tween(ms, (t) => { Object.assign(T, { x: mix(a.x, x, t), y: mix(a.y, y, t), lift: mix(a.lift, lift, t) }); each?.(t); paint(); }); };
const down = () => move(T.x, T.y, 130, null, 0), up = () => { bar.style.transform = ''; return move(T.x, T.y, 160, null, 1); };
const reach = (x, y) => move(x, y, 420, null, 1);
const PLAY = [
  async () => { set({ ...HOME, x: 620, y: 640 }); await reach(0.42, 0.7); await down(); await move(0.56, 0.58, 1000, (t) => Object.assign(S, { x: mix(620, 1060, t), y: mix(640, 330, t) })); await up(); await wait(200); await down(); held.click(); set({ page: 'article' }); await up(); await wait(1700); },
  async () => { set({ ...HOME, page: 'article', x: 840, y: 500 }); for (let i = 0; i < 3; i++) { await reach(0.93, 0.6); await down(); const s = S.scroll; await move(0.93, 0.44, 650, (t) => { S.scroll = s + 330 * t; }); await up(); } await wait(700); },
  async () => { set({ ...HOME, x: 860, y: 500 }); await reach(0.49, 0.885); await down(); await move(0.46, 0.75, 360, (t) => { bar.style.transform = `translateY(${-24 * t}px)`; }); set({ min: ['safari'], front: 'notes' }); await up(); await wait(1900); },
  async () => { set({ ...HOME, x: 760, y: 470 }); await wait(400); for (const [to, a, b] of [[1, 0.5, 0.28], [2, 0.5, 0.28], [1, 0.28, 0.5], [0, 0.28, 0.5]]) { await reach(a, 0.885); await down(); await move(b, 0.885, 420, (t) => { S.drag = (b - a) * 1500 * t; bar.style.transform = `translateX(${(b - a) * 160 * t}px)`; }); set({ space: to, drag: 0 }); await up(); await wait(900); } },
  async () => { set({ ...HOME, x: 760, y: 470 }); await reach(0.49, 0.885); await down(); await move(0.46, 0.73, 420, (t) => { bar.style.transform = `translateY(${-26 * t}px)`; }); await wait(380); set({ mc: true }); await wait(1000); await up(); await wait(900); set({ mc: false }); await wait(700); },
];
let step = -1, inView = false, playing = false;
async function play() {
  if (playing || !inView || still) return;
  playing = true;
  try { while (true) await PLAY[step](); } catch (e) { if (!(e instanceof Stop)) throw e; }
  playing = false; bar.style.transform = ''; play();
}
function choose(i) {
  if (i === step) return;
  step = i; steps.forEach((el, n) => el.classList.toggle('on', n === i)); run++; play();
}
steps.forEach((el, i) => $('button', el).addEventListener('click', () => {
  if (still) return choose(i);
  scrollTo({ top: hands.offsetTop + (hands.offsetHeight - innerHeight) * (i + 0.5) / steps.length, behavior: 'smooth' });
}));
new IntersectionObserver(([e]) => { const on = e.isIntersecting && !document.hidden; if (on === inView) return; inView = on; if (on) play(); else run++; }).observe(hand);
set({ ...HOME, x: 900, y: 480 });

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
  // The window leaves by the Mac's right edge and comes in by the iPhone's left one. Widths are those of each screen.
  const { a, b, c } = box, ww = a.w * 0.42, left = mix(a.w * 0.3, a.w + (c.w - ww) / 2, drag);
  refs[0].style.transform = `translate(${left}px,${a.h * 0.2}px)`; refs[1].style.transform = `translate(${left - a.w}px,${mix(a.y + a.h * 0.2 - c.y, (c.h - ww * 0.72) / 2, part(drag, 0.4, 1))}px)`;
  refs.forEach((r) => { r.style.width = `${ww}px`; r.style.opacity = part(p, 0.44, 0.54); });
  if (p < 0.5) at(over ? b : a, x, y); else if (left + ww * 0.3 < a.w) at(a, (left + ww * 0.3) / a.w, 0.225); else at(c, (left + ww * 0.3 - a.w) / c.w, (mix(a.y + a.h * 0.2 - c.y, (c.h - ww * 0.72) / 2, part(drag, 0.4, 1)) + a.h * 0.025) / c.h);
  const [lw, lh] = box.lens, iw = lh * 1.047 * 16 / 9, ih = lh * 1.047;
  pad.forEach((im, i) => { im.style.opacity = +(over === !!i); im.style.width = `${iw}px`; im.style.transform = `translate(${-clamp(x * iw - lw / 2, 0, iw - lw)}px,${-clamp(y * ih - lh / 2, 0, ih - lh)}px)`; });
}

/* ---- Scrolling ---- */
const pins = $$('.pin'), track = $('.modes .track'), modes = $$('.modes li'), cards = $$('.cards article');
const through = (el) => { const r = el.getBoundingClientRect(); return clamp(-r.top / (r.height - innerHeight)); };
function scrolled() {
  queued = false;
  if (still) return;
  choose(Math.min(steps.length - 1, Math.floor(through(pins[0]) * steps.length)));
  pins[1].style.setProperty('--p', part(through(pins[1]), 0.04, 0.7));
  drawDesk(through(desk));
  const r = track.getBoundingClientRect(), m = part(innerHeight * 0.86 - r.top, 0, innerHeight * 0.62) * 2;
  track.style.setProperty('--m', m); modes.forEach((el, i) => el.classList.toggle('on', Math.round(m) === i));
  cards.forEach((c, i) => { const n = cards[i + 1]; if (n) c.style.setProperty('--c', clamp(1 - (n.getBoundingClientRect().top - c.getBoundingClientRect().top) / c.offsetHeight)); });
}
let queued = false;
const ask = () => { if (!queued) { queued = true; requestAnimationFrame(scrolled); } };
addEventListener('scroll', ask, { passive: true });
new ResizeObserver(() => { measure(); if (still) drawDesk(1); else ask(); }).observe(scene);
measure();
if (still) { choose(0); drawDesk(1); } else scrolled();
