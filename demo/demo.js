// The live demo: one state, drawn on the monitor and, close up, in the phone. It plays each gesture by itself
// until someone touches the phone; then they drive. Gestures match the app (home bar, edge swipes, hold times).
import { Mac, START } from './mac.js';

const $ = (s) => document.querySelector(s);
const stage = $('#stage'), phone = $('#phone'), screen = phone.querySelector('.screen'), lens = phone.querySelector('.lens');
const [f1, f2] = phone.querySelectorAll('.finger'), key = phone.querySelector('.key'), bar = phone.querySelector('.homebar');
const says = $('#says'), chips = [...document.querySelectorAll('[data-play]')], pause = $('#pause'), tryIt = $('#try');
const big = new Mac($('#big')), small = new Mac($('#small'));
const S = { ...START };
const touch = matchMedia('(hover: none)').matches;
const LENS_H = 860, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// Layout is read here only, so moving the pointer never makes the browser measure the page.
let size = {};
function measure() {
  size = { glass: big.root.parentElement.clientWidth, w: screen.clientWidth, h: screen.clientHeight, lw: lens.clientWidth, full: screen.clientHeight * 0.7645 };
  draw();
}
function draw() {
  big.draw(S); small.draw(S);
  big.root.style.transform = `scale(${size.glass / 1600})`;
  const k = size.full / LENS_H, typing = phone.classList.contains('typing');
  const vw = size.lw / k, vh = (typing ? size.h * 0.4465 : size.full) / k;
  const mid = S.mc ? 800 : S.x;
  small.root.style.transform = `scale(${k}) translate(${-clamp(mid - vw / 2, 0, 1600 - vw)}px,${-clamp(S.y - vh / 2, 0, 900 - vh)}px)`;
}
const set = (o) => { Object.assign(S, o); draw(); };
const finger = (el, x, y) => { el.style.transform = `translate(${x * size.w}px,${y * size.h}px)`; };
const down = (el, on = true) => el.classList.toggle('down', on);
const typing = (on) => { phone.classList.toggle('typing', on); draw(); };
const label = (a, b) => { says.innerHTML = `<b>${a}</b> ${b}`; };

/* ---- Playing by itself ---- */
let run = 0, playing = false, visible = false, onScreen = false, paused = still, driving = false;
class Stop extends Error {}
const ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const wait = (ms) => { const id = run; return new Promise((ok, no) => setTimeout(() => (id === run ? ok() : no(new Stop())), ms)); };
const tween = (ms, fn) => {
  const id = run, t0 = performance.now();
  return new Promise((ok, no) => (function step(now) {
    if (id !== run) return no(new Stop());
    const t = clamp((now - t0) / ms, 0, 1); fn(ease(t)); t < 1 ? requestAnimationFrame(step) : ok();
  })(t0));
};
const mix = (a, b, t) => a + (b - a) * t;
// One finger from a to b; the pointer goes with it when given a target.
async function slide(a, b, ms, to, each) {
  const from = { x: S.x, y: S.y };
  finger(f1, ...a); down(f1); await wait(220);
  await tween(ms, (t) => { finger(f1, mix(a[0], b[0], t), mix(a[1], b[1], t)); if (to) set({ x: mix(from.x, to.x, t), y: mix(from.y, to.y, t) }); each?.(t); });
}
async function tap(x, y) { finger(f1, x, y); await wait(80); down(f1); await wait(150); down(f1, false); big.click(); small.click(); }
const lift = () => { down(f1, false); down(f2, false); bar.style.transform = ''; };
const HOME = { space: 0, front: 'safari', min: [], page: 'home', scroll: 0, mc: false, drag: 0 };
const NOTE = 'Pick up the van at nine';

const scenes = {
  async point() {
    label('Slide a finger', 'to move the pointer, tap to click');
    typing(false); set({ ...HOME, x: 640, y: 640, note: '' }); await wait(700);
    await slide([0.3, 0.68], [0.62, 0.44], 1100, { x: 1090, y: 330 }); await wait(120); down(f1, false); await wait(380);
    await tap(0.6, 0.46); set({ page: 'article', scroll: 0 }); await wait(1500);
  },
  async scroll() {
    label('Drag two fingers', 'to scroll');
    typing(false); set({ ...HOME, page: 'article', x: 840, y: 560 }); await wait(500);
    for (let i = 0; i < 2; i++) {
      const s = S.scroll; finger(f1, 0.36, 0.66); finger(f2, 0.58, 0.64); down(f1); down(f2); await wait(200);
      await tween(900, (t) => { finger(f1, 0.36, mix(0.66, 0.4, t)); finger(f2, 0.58, mix(0.64, 0.38, t)); set({ scroll: s + 420 * t }); });
      lift(); await wait(420);
    }
    await wait(500);
  },
  async back() {
    label('Swipe in from the left edge', 'to go back');
    typing(false); set({ ...HOME, page: 'article', scroll: Math.max(S.scroll, 300), x: 840, y: 420 }); await wait(500);
    await slide([0.03, 0.5], [0.52, 0.48], 520); lift(); set({ page: 'home', scroll: 0 }); await wait(1500);
  },
  async minimize() {
    label('Swipe up on the home bar', 'to minimize the window');
    typing(false); set({ ...HOME, x: 900, y: 520 }); await wait(600);
    await slide([0.5, 0.885], [0.5, 0.76], 380, null, (t) => { bar.style.transform = `translateY(${-26 * t}px)`; });
    lift(); set({ min: ['safari'], front: 'notes' }); await wait(1900);
  },
  async type() {
    label('Type on the phone', 'and it appears on the Mac');
    typing(true); set({ ...HOME, min: ['safari'], front: 'notes', x: 905, y: 400, note: '' }); await wait(800);
    for (let i = 1; i <= NOTE.length; i++) { press(NOTE[i - 1]); set({ note: NOTE.slice(0, i) }); await wait(NOTE[i] === ' ' ? 150 : 95); }
    await wait(1300);
  },
  async switch() {
    label('Slide the home bar', 'to switch full-screen apps');
    typing(false); set({ ...HOME, x: 720, y: 470 }); await wait(700);
    for (const [to, dir] of [[1, -1], [2, -1], [0, 1]]) {
      await slide([0.5 - dir * 0.13, 0.885], [0.5 + dir * 0.2, 0.885], 460, null, (t) => { bar.style.transform = `translateX(${dir * 50 * t}px)`; set({ drag: dir * 330 * t }); });
      lift(); set({ space: to, drag: 0 }); await wait(1250);
    }
  },
  async mission() {
    label('Swipe up and hold', 'for Mission Control');
    typing(false); set({ ...HOME, x: 760, y: 470, note: NOTE }); await wait(600);
    await slide([0.5, 0.885], [0.5, 0.74], 420, null, (t) => { bar.style.transform = `translateY(${-30 * t}px)`; }); await wait(450);
    set({ mc: true }); await wait(900); lift(); await wait(1300);
    set({ mc: false }); await wait(900);
  },
};
const order = Object.keys(scenes);
let next = 0;
async function loop() {
  if (playing || paused || driving || !visible) return;
  playing = true;
  try { while (true) { mark(order[next]); await scenes[order[next]](); next = (next + 1) % order.length; } }
  catch (e) { if (!(e instanceof Stop)) throw e; }
  playing = false; loop();
}
const mark = (name) => chips.forEach((c) => c.setAttribute('aria-current', c.dataset.play === name));
const halt = () => { run++; lift(); };
chips.forEach((c) => c.addEventListener('click', () => {
  next = order.indexOf(c.dataset.play); setPaused(false); drive(false);
  if (playing) halt(); else loop();
}));
function setPaused(on) { paused = on; pause.textContent = on ? 'Play' : 'Pause'; pause.setAttribute('aria-pressed', on); }
pause.addEventListener('click', () => { setPaused(!paused); if (paused) halt(); else { drive(false); loop(); } });

/* ---- The visitor drives ---- */
let idle, full = false, top0 = 0;
// One thing to try at a time; doing it, in any order, moves on to the next.
const GUIDE = [
  ['open', 'Slide a finger', 'to a story, then tap to open it'],
  ['scroll', ...(touch ? ['Drag two fingers', 'to scroll'] : ['Use your scroll wheel', 'over the phone to scroll'])],
  ['back', 'Swipe in from the left edge', 'to go back'],
  ['minimize', 'Swipe up on the white bar', 'to minimize the window'],
  ['switch', 'Slide the white bar left', 'to switch apps'],
  ['mission', 'Swipe up on the white bar and hold', 'for Mission Control'],
];
const done = new Set();
function guide() {
  const todo = GUIDE.find(([name]) => !done.has(name));
  if (todo) label(todo[1], todo[2]); else label("That's every gesture.", 'Keep playing, or <a href="#join">join the waitlist</a>');
}
function did(name) { if (driving) { done.add(name); guide(); } }
function drive(on) {
  clearTimeout(idle);
  // Left alone, the demo goes back to playing. Full screen ends only with Done.
  if (on && !full) idle = setTimeout(() => { drive(false); loop(); }, 14000);
  if (on === driving) return;
  driving = on; phone.classList.toggle('live', on); tryIt.textContent = on ? 'Done' : 'Try it with your finger';
  if (on) { halt(); mark(''); set({ drag: 0 }); done.clear(); guide(); } else { sheet(''); if (full) fill(false); }
}
// On a small screen the demo fills it, so the Mac stays in view above the phone.
function fill(on) {
  const hero = stage.closest('.hero');
  if (on) { top0 = scrollY; hero.style.height = `${hero.offsetHeight}px`; }
  full = on; stage.classList.toggle('full', on); document.documentElement.classList.toggle('locked', on);
  if (!on) { hero.style.height = ''; scrollTo({ top: top0, behavior: 'instant' }); }
  measure();
}
tryIt.addEventListener('click', () => {
  if (driving) { drive(false); loop(); return; }
  if (matchMedia('(max-width: 760px)').matches) fill(true);
  drive(true); typing(false); set({ ...HOME, x: 760, y: 420, note: '' });
});
says.addEventListener('click', (e) => { if (e.target.closest('a') && driving) drive(false); });
addEventListener('keydown', (e) => { if (e.key === 'Escape' && driving) { drive(false); loop(); } });
// Control Center, and the Mac's apps: the app's own screens, closed with a tap.
const sheetEl = phone.querySelector('.sheet');
function sheet(name) { if (name) sheetEl.src = `shots/${name}.webp`; phone.classList.toggle('sheeted', !!name); }

const ROWS = [['qwertyuiop', 0.056, 0.0986, 0.713], ['asdfghjkl', 0.102, 0.0996, 0.7746], ['zxcvbnm', 0.202, 0.0996, 0.8363]];
function place(ch) {
  for (const [row, x, step, y] of ROWS) { const i = row.indexOf(ch.toLowerCase()); if (i >= 0) return [x + i * step, y]; }
  return [0.515, 0.898];
}
function press(ch) {
  const [x, y] = place(ch); key.style.left = `${x * 100}%`; key.style.top = `${y * 100}%`; key.style.width = ch === ' ' ? '48%' : '';
  key.classList.add('on'); requestAnimationFrame(() => requestAnimationFrame(() => key.classList.remove('on')));
}
function type(ch) { press(ch); set({ note: ch === '\b' ? S.note.slice(0, -1) : (S.note + ch).slice(0, 60) }); }

const fingers = new Map();
let g = null; // the gesture in progress
const at = (e) => { const b = screen.getBoundingClientRect(); return [(e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height]; };
phone.addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'touch' && !driving) return; // a finger scrolls the page until "Try it" is on
  e.preventDefault(); document.activeElement?.matches('button') && document.activeElement.blur(); // so typing reaches the demo
  drive(true); try { phone.setPointerCapture(e.pointerId); } catch {}
  const [x, y] = at(e); fingers.set(e.pointerId, [x, y]);
  if (phone.classList.contains('sheeted')) { sheet(''); g = null; return; }
  if (fingers.size === 2) { g = { kind: 'scroll' }; return; }
  const keys = phone.classList.contains('typing');
  const kind = keys && y > 0.6 ? 'key' : y > 0.9 || y < 0.135 ? 'button' : !keys && y > 0.845 && Math.abs(x - 0.5) < 0.2 ? 'bar' : x < 0.07 ? 'back' : x > 0.93 ? 'scroll' : 'point';
  g = { kind, x0: x, y0: y, x, y, t: performance.now(), moved: 0 };
  finger(f1, x, y); down(f1, kind !== 'key');
  if (kind === 'key') tapKey(x, y);
});
phone.addEventListener('pointermove', (e) => {
  if (!g || !fingers.has(e.pointerId)) return;
  const [x, y] = at(e), [px, py] = fingers.get(e.pointerId), dx = x - px, dy = y - py; fingers.set(e.pointerId, [x, y]);
  finger([...fingers.keys()][0] === e.pointerId ? f1 : f2, x, y); if (fingers.size === 2) down(f2);
  if (g.kind === 'scroll') return scrollBy(-dy * 1100 / fingers.size);
  if (g.kind === 'key' || g.kind === 'button') return;
  g.x = x; g.y = y; g.moved = Math.max(g.moved, Math.hypot(x - g.x0, (y - g.y0) * 2.17));
  if (g.kind === 'point') return set({ x: clamp(S.x + dx * 900, 4, 1590), y: clamp(S.y + dy * 1500, 4, 890) });
  if (g.kind === 'bar') {
    const mx = x - g.x0, my = y - g.y0;
    g.axis ??= g.moved > 0.03 ? (Math.abs(mx) > Math.abs(my) * 2.17 ? 'x' : 'y') : undefined;
    if (g.axis === 'x') { bar.style.transform = `translateX(${mx * size.w * 0.6}px)`; if (!S.mc) set({ drag: mx * 900 }); }
    if (g.axis === 'y') { bar.style.transform = `translateY(${Math.max(-40, my * size.h * 0.4)}px)`; if (my < -0.045) g.hold ??= setTimeout(() => { g && (g.held = true); set({ mc: true, space: 0, drag: 0 }); did('mission'); }, 450); }
  }
});
function up(e) {
  if (!fingers.delete(e.pointerId) || !g) return;
  if (fingers.size) return; // two fingers: wait for both
  const { kind, x0, y0, x, y, moved, held, hold, t } = g; g = null; clearTimeout(hold); lift(); drive(true);
  const quick = performance.now() - t < 400 && moved < 0.03;
  if (kind === 'point' && quick) click();
  if (kind === 'button') button(x0, y0);
  if (kind === 'back' && x - x0 > 0.12) { if (S.page === 'article' && !S.mc) set({ page: 'home', scroll: 0 }); did('back'); }
  if (kind === 'bar') {
    const mx = x - x0, my = y - y0; let space = S.space;
    if (!held && Math.abs(mx) > 0.11 && Math.abs(mx) > Math.abs(my) * 2.17) { space = clamp(space + (mx < 0 ? 1 : -1), 0, 2); if (space !== S.space) did('switch'); }
    else if (!held && my < -0.041 && S.space === 0 && !S.min.includes(S.front)) { minimize(); did('minimize'); }
    set({ drag: 0, space });
  }
}
phone.addEventListener('pointerup', up); phone.addEventListener('pointercancel', up);
phone.addEventListener('wheel', (e) => { if (driving) { e.preventDefault(); drive(true); scrollBy(e.deltaY); } }, { passive: false });
phone.addEventListener('dragstart', (e) => e.preventDefault());
addEventListener('keydown', (e) => { // a real keyboard types too, once the visitor is typing in the demo
  if (!driving || !phone.classList.contains('typing') || e.metaKey || e.ctrlKey || e.altKey || document.activeElement?.matches('input,a,summary')) return;
  if (/^[a-z ]$/i.test(e.key)) { e.preventDefault(); drive(true); type(e.key); } else if (e.key === 'Backspace') { drive(true); type('\b'); } else if (e.key === 'Enter') { e.preventDefault(); drive(true); type('\n'); }
});

function scrollBy(d) {
  if (S.space || S.mc || S.front !== 'safari' || S.min.includes('safari')) return;
  set({ scroll: clamp(S.scroll + d, 0, small.maxScroll(S.page)) }); if (S.scroll > 150) did('scroll');
}
function minimize() {
  const min = [...S.min, S.front], front = ['safari', 'notes'].find((w) => !min.includes(w)) || '';
  set({ min, front });
}
function open(w) { set({ space: 0, front: w, min: S.min.filter((m) => m !== w), mc: false }); }
function click() {
  big.click(); small.click();
  if (S.mc) return set({ mc: false });
  const hit = small.hit(S) || '', [what, app] = hit.split(':');
  if (hit === 'article') { set({ front: 'safari', page: 'article', scroll: 0 }); did('open'); }
  else if (hit === 'back') set({ page: 'home', scroll: 0 });
  else if (what === 'front') open(app);
  else if (what === 'dock') { if (app === 'safari' || app === 'notes') open(app); else if (app === 'music') set({ space: 1 }); else if (app === 'photos') set({ space: 2 }); }
}
function button(x, y) {
  const keys = phone.classList.contains('typing');
  if (keys ? y < 0.135 && x > 0.7 : y > 0.9 && x < 0.23) {
    typing(!keys);
    if (keys) guide(); else { open('notes'); set({ x: 905, y: 400 }); label('Type away.', touch ? 'It appears on the Mac.' : 'Your own keyboard works too.'); }
  } else if (y < 0.135 && x > 0.7 && x < 0.84) sheet('control');
  else if (y > 0.9 && x > 0.65 && x < 0.77) sheet('apps');
  else if (y > 0.9 || x > 0.56) label('That button works in the app.', 'Try the picture of the Mac.');
}
function tapKey(x, y) {
  if (y > 0.87 && y < 0.93) { if (x > 0.27 && x < 0.76) type(' '); return; }
  if (y > 0.87 && y < 0.93 && x >= 0.76) return type('\n');
  if (Math.abs(y - 0.8363) < 0.03 && x > 0.87) return type('\b');
  for (const [row, x0, step, ry] of ROWS) if (Math.abs(y - ry) < 0.031) { const i = Math.round((x - x0) / step); if (row[i]) type(row[i]); }
}

/* ---- Start ---- */
new ResizeObserver(measure).observe(stage);
measure(); setPaused(still);
new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; visible = onScreen && !document.hidden; if (visible) loop(); else if (playing) halt(); }, { threshold: 0.25 }).observe(phone);
document.addEventListener('visibilitychange', () => { visible = onScreen && !document.hidden; if (visible) loop(); else if (playing) halt(); });

/* ---- Gesture clips: each plays once when it comes into view, and again on hover or tap ---- */
const clips = [...document.querySelectorAll('.tiles video')], replay = (v) => { if (v.paused || v.ended) v.play().catch(() => {}); };
if (!still) { const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { seen.unobserve(e.target); replay(e.target); } }), { threshold: 0.6 }); clips.forEach((v) => seen.observe(v)); }
clips.forEach((v) => { v.addEventListener('pointerenter', () => !still && replay(v)); v.addEventListener('click', () => replay(v)); });
