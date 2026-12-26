// A Mac desktop drawn in HTML, 1600 x 900. The page shows it twice: whole on the monitor, and close up in the phone.
// Both copies are drawn from one state object, so they always match.
const P = 'demo/photos/', I = 'demo/icons/';
const lights = '<span class="lights"><i></i><i></i><i></i></span>';
const card = (img, kicker, title, hit = '') =>
  `<div class="card" ${hit}><img src="${P}${img}.webp?v=6d67b68f" alt=""><small>${kicker}</small><b>${title}</b></div>`;
const track = (n, t, a, d, on = '') => `<li class="${on}"><span>${on ? '▶' : n}</span><b>${t}</b><em>${a}</em><time>${d}</time></li>`;
const dock = ['finder', 'apps', 'safari', 'mail', 'messages', 'notes', 'calendar', 'photos', 'music', 'maps', 'reminders', 'settings'];
const menu = (app) => `<b>${app}</b><span>File</span><span>Edit</span><span>View</span><span>Window</span><span>Help</span>`;

const html = `
<div class="spaces">
  <section class="space desktop">
    <img class="wall" src="${P}lake.webp?v=6d67b68f" alt="">
    <div class="win notes" data-win="notes" data-hit="front:notes">
      <aside>${lights}<h6>iCloud</h6><p class="on">Notes <s>12</s></p><p>Recipes <s>8</s></p><p>Work <s>21</s></p></aside>
      <div class="list"><div class="on"><b>Iceland, day one</b><span>09:41&ensp;Van, food, first swim</span></div><div><b>Packing</b><span>Yesterday&ensp;Boots, stove, torch</span></div><div><b>Books to read</b><span>Sunday&ensp;The Fish Can Sing</span></div><div><b>Flat measurements</b><span>12 Dec&ensp;Window 142 cm</span></div></div>
      <article><time>22 December 2026 at 09:41</time><h1>Iceland, day one</h1><p>Land at 07:20. Coffee before anything else.</p><p>Drive north, stop at every waterfall.</p><p class="typed"><span></span><i></i></p></article>
    </div>
    <div class="win safari" data-win="safari" data-hit="front:safari">
      <header>${lights}<span class="nav"><u class="bk" data-hit="back">‹</u><u>›</u></span><span class="url">northbound.example</span><span class="nav"><u>⤴</u><u>＋</u></span></header>
      <div class="view"><div class="page home">
        <div class="mast"><strong>Northbound</strong><span>Roads</span><span>Swims</span><span>Cabins</span><span>Maps</span></div>
        <div class="lead" data-hit="article"><img src="${P}valley.webp?v=6d67b68f" alt=""><div><small>Iceland</small><h2>The slow road through the Westfjords</h2><p>Four days, one van and no plan after lunch.</p></div></div>
        <div class="row">${card('sun', 'Faroe Islands', 'Driving into the sunbeams')}${card('coast', 'Iceland', 'Black cliffs, white water')}${card('racks', 'Lofoten', 'Where the cod dries')}</div>
        <div class="row">${card('cliffs', 'Iceland', 'The last beach before the ice')}${card('road', 'Iceland', 'Gravel, sheep, repeat')}${card('lake', 'Lofoten', 'A fjord without wind')}</div>
      </div><div class="page story">
        <img class="big" src="${P}valley.webp?v=6d67b68f" alt=""><small>Iceland</small><h1>The slow road through the Westfjords</h1>
        <p>The tarmac ends an hour after the ferry. From there it is gravel, sheep, and a view that makes you stop the van every ten minutes.</p>
        <p>We had four days and a paper map. By the second morning the map was in the glovebox and we were following the coast instead.</p>
        <img src="${P}road.webp?v=6d67b68f" alt=""><h3>Day one: the pass</h3><p>Fill the tank before you climb. The road turns nine times and the wind does the rest. At the top there is a lay-by, and all of the fjord.</p>
        <p>Coffee tastes better up there. It may be the altitude. It is probably the quiet.</p>
        <img src="${P}cliffs.webp?v=6d67b68f" alt=""><h3>Day two: the shore</h3><p>The tide leaves the black sand smooth as a table. Walk out, look back, and the van is the only thing with corners.</p>
        <p>We swam. It was four degrees. Nobody will ever stop talking about it.</p>
      </div></div>
    </div>
  </section>
  <section class="space music"><div class="full">
    <aside><h6>Library</h6><p>Recently Added</p><p>Artists</p><p class="on">Albums</p><p>Songs</p><h6>Playlists</h6><p>Long drives</p><p>Kitchen</p><p>Sunday</p></aside>
    <main><div class="album"><img src="${P}cliffs.webp?v=6d67b68f" alt=""><div><h1>Low Tide</h1><h4>Harbour Lights</h4><small>Ambient · 2026 · 7 songs</small><span class="btn">▶&ensp;Play</span></div></div>
    <ol>${track(1, 'First Ferry', 'Harbour Lights', '3:42')}${track(2, 'Gravel', 'Harbour Lights', '4:05', 'on')}${track(3, 'Nine Turns', 'Harbour Lights', '2:58')}${track(4, 'Four Degrees', 'Harbour Lights', '5:16')}${track(5, 'Lay-by', 'Harbour Lights', '3:31')}${track(6, 'Black Sand', 'Harbour Lights', '4:44')}${track(7, 'Low Tide', 'Harbour Lights', '6:20')}</ol>
    <div class="now"><img src="${P}cliffs.webp?v=6d67b68f" alt=""><div><b>Gravel</b><small>Harbour Lights</small></div><span>⏮</span><span>⏸</span><span>⏭</span></div></main>
  </div></section>
  <section class="space photos"><div class="full">
    <aside><h6>Photos</h6><p class="on">Library</p><p>Favourites</p><p>Map</p><h6>Albums</h6><p>Iceland</p><p>Lofoten</p><p>Home</p></aside>
    <main><h1>Iceland</h1><small>14 to 18 September 2026</small><div class="grid"><img class="w" src="${P}lake.webp?v=6d67b68f" alt=""><img src="${P}valley.webp?v=6d67b68f" alt=""><img src="${P}coast.webp?v=6d67b68f" alt=""><img src="${P}sun.webp?v=6d67b68f" alt=""><img class="w" src="${P}cliffs.webp?v=6d67b68f" alt=""><img src="${P}road.webp?v=6d67b68f" alt=""></div></main>
  </div></section>
</div>
<div class="mcbar"><div><img src="demo/thumb-0.webp?v=6d67b68f" alt=""><span>Desktop</span></div><div><img src="demo/thumb-1.webp?v=6d67b68f" alt=""><span>Music</span></div><div><img src="demo/thumb-2.webp?v=6d67b68f" alt=""><span>Photos</span></div></div>
<div class="menubar"><span class="apple"></span><span class="menus"></span><span class="right"><svg viewBox="0 0 20 14" width="19"><path d="M10 13.2 7.6 10.6a3.6 3.6 0 0 1 4.8 0zM5.4 8.3a6.8 6.8 0 0 1 9.2 0l-1.3 1.4a4.9 4.9 0 0 0-6.6 0zM2.9 5.6a10.4 10.4 0 0 1 14.2 0l-1.3 1.4a8.5 8.5 0 0 0-11.6 0z" fill="currentColor"/></svg><span>Tue 22 Dec</span><span>09:41</span></span></div>
<div class="dock">${dock.map((d) => `<span data-app="${d}" data-hit="dock:${d}"><img src="${I}${d}.webp?v=6d67b68f" alt=""></span>`).join('')}<hr><span><img src="${I}folder.webp?v=6d67b68f" alt=""></span><span><img src="${I}trash.webp?v=6d67b68f" alt=""></span></div>
<svg class="cursor" viewBox="0 0 24 32" width="24"><path d="M2 1.5v24l5.6-5.3 3.6 8.6 4.2-1.8-3.6-8.4h7.8z" fill="#000" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"/></svg>`;

export const START = { x: 900, y: 520, space: 0, front: 'safari', min: [], page: 'home', scroll: 0, mc: false, note: '', drag: 0 };
const NAMES = ['', 'Music', 'Photos'];

export class Mac {
  constructor(root) {
    this.root = root; root.classList.add('mac'); root.innerHTML = html;
    this.$ = (s) => root.querySelector(s);
    this.el = { spaces: this.$('.spaces'), cursor: this.$('.cursor'), menus: this.$('.menus'), note: this.$('.typed span'), page: { home: this.$('.home'), article: this.$('.story') } };
  }
  draw(s) {
    const r = this.root, e = this.el;
    e.cursor.style.transform = `translate(${s.x}px,${s.y}px)`;
    e.spaces.style.transform = `translateX(${-s.space * (this.gap || 1640) + s.drag}px)`;
    r.classList.toggle('dragging', s.drag !== 0);
    r.classList.toggle('mc', s.mc);
    r.classList.toggle('full-space', s.space > 0);
    r.dataset.space = s.space;
    for (const w of ['safari', 'notes']) {
      const el = this.$(`.win.${w}`);
      const min = s.min.includes(w); if (el.classList.contains('min') && !min) { el.classList.add('back'); setTimeout(() => el.classList.remove('back'), 500); }
      el.classList.toggle('min', min); if (min) el.classList.remove('back');
      el.classList.toggle('front', s.front === w);
    }
    const app = NAMES[s.space] || { safari: this.first || 'Safari', notes: 'Notes' }[s.front] || 'Finder';
    if (this.app !== app) { this.app = app; e.menus.innerHTML = menu(app); }
    this.$('.safari').dataset.page = s.page;
    e.page[s.page].style.transform = `translateY(${-s.scroll}px)`;
    if (e.note.textContent !== s.note) e.note.textContent = s.note;
    r.classList.toggle('typing', s.front === 'notes');
  }
  maxScroll(page) { return Math.max(0, this.el.page[page].scrollHeight - this.$('.view').clientHeight); }
  // Show it through a phone's window of w x h pixels, as close as a window `full` pixels tall would be, following the pointer.
  look(s, w, h, full = h) {
    const k = full / 860, vw = w / k, vh = h / k, lim = (v, max) => Math.min(max, Math.max(0, v));
    this.root.style.transform = `scale(${k}) translate(${-lim((s.mc ? 800 : s.x) - vw / 2, 1600 - vw)}px,${-lim(s.y - vh / 2, 900 - vh)}px)`;
  }
  click() { const c = this.el.cursor; c.classList.remove('hit'); void c.getBoundingClientRect(); c.classList.add('hit'); }
  // What is under the pointer: the topmost element with data-hit, in screen pixels.
  hit(s) {
    const b = this.root.getBoundingClientRect(), k = b.width / 1600, px = b.left + s.x * k, py = b.top + s.y * k;
    const inside = [...this.root.querySelectorAll('[data-hit]')].filter((el) => {
      const c = el.getBoundingClientRect();
      const w = el.closest('.win');
      if (w && (s.space !== 0 || w.classList.contains('min'))) return false;
      if (el.closest('.home') && s.page !== 'home') return false;
      if (el.closest('.dock') && s.space !== 0) return false;
      return px >= c.left && px <= c.right && py >= c.top && py <= c.bottom;
    });
    const rank = (el) => (el.closest('.dock') ? 100 : el.closest('.win.front') ? 10 : 0) + (el.matches('.win') ? 0 : 1);
    return inside.sort((a, c) => rank(c) - rank(a))[0]?.dataset.hit;
  }
}
