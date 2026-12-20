/* Little Learners: the four worlds (Play & learn, Build, My Day, Draw & color).
   Drawings come from art.js (window.ART, BUILDS, BLOCKS). Speech and settings come from the main script (window.LL). */
(function () {
'use strict';
const $ = s => document.querySelector(s);
const app = () => document.getElementById('app');
let wf = 0;                                   // screen token: a newer screen cancels older timers and speech
const L = () => window.LL;
const say = (t) => L().say(t);
const hush = () => L().hush();
const sleep = ms => new Promise(r => setTimeout(r, ms));
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const rnd = n => Math.floor(Math.random() * n);
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pickN = (a, n) => shuffle(a).slice(0, n);
const T = (x, y, s, body) => `<g transform="translate(${x} ${y}) scale(${s})">${body}</g>`;
const svgOf = (k, cls = '') => { const a = ART[k]; return `<svg class="${cls}" viewBox="${a.vb}" aria-hidden="true">${a.svg}</svg>`; };
const isArt = k => !!ART[k];
const picOf = k => isArt(k) ? svgOf(k, 'w-pic') : `<span class="w-emo">${k}</span>`;
const praise = () => { const P = L().S.simple ? ['Yes. Good job.', 'That is right.', 'Good work.'] : ['Great job!', 'Yes! Nice work!', 'Wonderful!', 'Way to go!']; return P[rnd(P.length)]; };
const store = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } };
const talk = async (t, my) => { hush(); if (my !== undefined && my !== wf) return; await say(t); };

/* ---------- styles ---------- */
const css = `
.wd{padding:12px 14px 14px;gap:10px;overflow:hidden}
.w-head{display:flex;align-items:center;gap:10px;min-height:56px}
.w-head h1{flex:1;font-size:28px;font-weight:800;line-height:1.05}
.w-head .ib{flex:none}
.w-rt{height:48px;padding:0 16px;border-radius:24px;background:#fff;font-weight:800;font-size:18px;box-shadow:0 4px 0 rgba(61,59,79,.08)}
.w-say{background:#fff;border-radius:22px;padding:10px 14px;text-align:center;font-weight:800;font-size:23px;line-height:1.2;box-shadow:0 4px 0 rgba(61,59,79,.06);min-height:56px;display:grid;place-items:center}
.w-chips{display:flex;gap:6px}
.w-chips span{flex:1;text-align:center;padding:7px 2px;border-radius:14px;background:#fff;font-size:15px;font-weight:700;box-shadow:0 2px 0 rgba(61,59,79,.06)}
.w-chips .now{background:#7FA8D9;color:#fff}.w-chips .done{background:#C8E6C0}
.w-scene{width:100%;border-radius:24px;display:block;flex:none}
.w-cards{flex:1;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;align-content:start;min-height:0}
.w-cards.n1{grid-template-columns:minmax(0,1fr)}.w-cards.n3{grid-template-columns:repeat(3,minmax(0,1fr))}
.w-card{background:#fff;border-radius:22px;padding:6px 4px 8px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;box-shadow:0 5px 0 rgba(61,59,79,.08);font-weight:800;font-size:17px;border:4px solid transparent;min-height:0}
.w-card .w-pic{width:100%;height:clamp(54px,10dvh,92px)}.w-card .w-emo{font-size:clamp(44px,8dvh,64px);line-height:1.1}
.w-card.glow{border-color:#F2C94C;animation:pop 1.2s ease-in-out infinite}.w-card.faded{opacity:.3}
.w-card.wrong{animation:wig .4s}.w-card.used{visibility:hidden}
.w-tiles{flex:1;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));grid-auto-rows:minmax(0,1fr);gap:12px;min-height:0}
.w-tile{border-radius:28px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;font-weight:800;font-size:21px;box-shadow:0 6px 0 rgba(61,59,79,.08);animation:up .5s ease both;padding:8px}
.w-tile svg{width:86%;max-height:70%}
.w-map{flex:1;overflow-y:auto;border-radius:26px;-webkit-overflow-scrolling:touch;min-height:0}
.w-map svg{width:100%;display:block}
.w-map .spot,.w-map #carrot,.w-map .built{cursor:pointer}
.w-map .built.new{animation:pop 1s ease 3}
.w-model{display:flex;align-items:center;gap:12px;background:#fff;border-radius:22px;padding:6px 14px;box-shadow:0 3px 0 rgba(61,59,79,.06)}
.w-model svg{width:120px;height:84px;flex:none}.w-model small{display:block;color:var(--mute);font-size:15px;font-weight:600}.w-model b{font-size:21px}
.w-board{width:100%;flex:1;min-height:0;display:block}
.w-tray{display:flex;gap:8px;flex:none}
.w-tray button{flex:1;min-width:0;height:96px;border-radius:22px;background:#fff;box-shadow:0 5px 0 rgba(61,59,79,.08);border:4px solid transparent;display:grid;place-items:center;padding:4px;touch-action:none}
.w-tray button svg{width:100%;height:100%}
.w-tray button.glow{border-color:#F2C94C;animation:pop 1.2s ease-in-out infinite}.w-tray button.wrong{animation:wig .4s}.w-tray button.faded{opacity:.3}
.w-drag{position:fixed;z-index:9;pointer-events:none;width:90px;height:90px;transform:translate(-50%,-60%)}
.glowo{animation:glo 1.1s ease-in-out infinite}
.halo{animation:halo 3.6s ease-in-out infinite}
@keyframes halo{50%{opacity:.78}}
@keyframes glo{50%{opacity:.45}}
.popin{animation:popin .45s ease both;transform-box:fill-box;transform-origin:center}
@keyframes popin{from{transform:scale(.5);opacity:0}}
.w-dots{flex:1;display:flex;gap:6px;justify-content:center;align-items:center}
.w-dots i{width:12px;height:12px;border-radius:6px;background:#E5DCCB}.w-dots i.on{background:#4F6FA8}.w-dots i.now{width:28px;background:#4F6FA8}
.w-levels{display:flex;gap:8px}.w-levels span{flex:1;background:#fff;border-radius:16px;padding:8px 2px;text-align:center;font-weight:800;font-size:15px;box-shadow:0 3px 0 rgba(61,59,79,.06)}.w-levels .ok{background:#C8E6C0}.w-levels .now{background:#7FA8D9;color:#fff}
.w-btns{display:flex;gap:12px}.w-btns button{flex:1;height:64px;border-radius:24px;background:#fff;font-size:22px;font-weight:800;box-shadow:0 5px 0 rgba(61,59,79,.08)}.w-btns .main{background:#7FA8D9;color:#fff}
.fly{animation:fly 2.6s ease-in both;transform-box:fill-box}
@keyframes fly{to{transform:translate(260px,-150px) rotate(-14deg)}}
.gone{animation:gone .6s ease both;transform-box:fill-box;transform-origin:center}@keyframes gone{to{transform:scale(.2);opacity:0}}
/* Draw & color */
.dw{background:#151515;padding:10px}
.dw::before{content:"";position:absolute;inset:0;pointer-events:none;background:
 radial-gradient(circle,#E83E8C 5px,transparent 6px) 0 0/104px 26px,radial-gradient(circle,#F7941D 5px,transparent 6px) 26px 0/104px 26px,
 radial-gradient(circle,#FFD200 5px,transparent 6px) 52px 0/104px 26px,radial-gradient(circle,#1B5FD8 5px,transparent 6px) 78px 0/104px 26px}
.dw .page{position:relative;flex:1;background:#FFFCF5;border-radius:12px;margin:14px;display:flex;flex-direction:column;gap:6px;padding:10px;min-height:0}
.dw .w-say{box-shadow:none;background:transparent;font-size:22px;min-height:48px;padding:4px}
.dw .strip{display:flex;align-items:center;gap:4px}.dw .strip span{width:46px;height:46px;border-radius:12px;border:3px solid #111;display:grid;place-items:center;background:#fff}
.dw .strip span.now{background:#E83E8C}.dw .strip span.done{background:#E9E2D4}.dw .strip b{font-size:16px}
.dw svg.pad{flex:1;width:100%;min-height:0;touch-action:none;display:block}
.dw .pal{display:flex;gap:6px;flex:none}.dw .pal button{flex:1;height:60px;border-radius:16px;border:3px solid #111}.dw .pal button.on{transform:translateY(-8px);box-shadow:0 8px 0 rgba(0,0,0,.15)}
.dw .w-btns button{border:3px solid #111}
`;
const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

/* ---------- shared screen bits ---------- */
function screen(inner, cls = '', bg = '') {
  app().innerHTML = `<div class="screen wd ${cls}" style="${bg ? 'background:' + bg : ''}">${inner}</div>`;
  return app().firstElementChild;
}
const head = (title, right = '') => `<header class="w-head"><button class="ib" id="whome" aria-label="Home">🏠</button><h1>${esc(title)}</h1>${right}</header>`;
function bindHome(fn = home) { const b = $('#whome'); if (b) b.onclick = () => { hush(); fn(); }; }
function setSay(t) { const b = $('#wsay'); if (b) b.textContent = t; }

/* ---------- home: four worlds ---------- */
const WORLDS = [
  { id: 'play', name: 'Play & learn', color: '#DCEBFF', art: 'w_play', go: () => L().gamesHome() },
  { id: 'build', name: 'Build', color: '#FFE1DC', art: 'w_build', go: () => farm() },
  { id: 'myday', name: 'My Day', color: '#E2F3DA', art: 'w_myday', go: () => myDay() },
  { id: 'draw', name: 'Draw & color', color: '#FFF1BF', art: 'w_draw', go: () => drawStart() }];
function home() {
  wf++; hush();
  const S = L().S, hide = S.hideW || [];
  const list = WORLDS.filter(w => w.id === 'play' || !hide.includes(w.id));
  if (list.length === 1) return L().gamesHome(true);
  screen(`<header class="hhead"><div><h1>Little Learners</h1><p>Where shall we go?</p></div><button class="gear" id="gear" aria-label="Grown-up settings: press and hold">⚙️</button></header>
    <div class="w-tiles">${list.map((w, i) => `<button class="w-tile" data-w="${w.id}" style="background:${w.color};animation-delay:${i * 80}ms">${svgOf(w.art)}<span>${w.name}</span></button>`).join('')}</div>
    <p class="hint">Grown-ups: press and hold ⚙️ for settings</p>`, 'home');
  app().querySelectorAll('[data-w]').forEach(b => b.onclick = () => { L().audio(); const w = WORLDS.find(x => x.id === b.dataset.w); hush(); w.go(); });
  L().holdToOpen($('#gear'));
}

/* =====================================================================
   BUILD: Monster Fruit Farm
   ===================================================================== */
const builtGet = () => store('ll-farm') || {};
const bbOf = pieces => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; pieces.forEach(p => { const [x, y, w, h] = p.bb; x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x + w); y1 = Math.max(y1, y + h); }); return [x0, y0, x1 - x0, y1 - y0]; };
const fitInto = (pieces, cx, cy, W, H) => { const [x, y, w, h] = bbOf(pieces), s = Math.min(W / w, H / h); return T(cx - (x + w / 2) * s, cy - (y + h / 2) * s, s, pieces.map(p => p.svg).join('')); };
const spotSvg = (id, x, y, label) => `<g class="spot" data-spot="${id}"><rect x="${x - 62}" y="${y - 38}" width="124" height="76" rx="22" fill="#FFFFFF" fill-opacity=".55" stroke="#8A85A0" stroke-width="3" stroke-dasharray="9 7"/><circle cx="${x}" cy="${y - 8}" r="14" fill="#fff"/><path d="M${x - 7} ${y - 8}h14M${x} ${y - 15}v14" stroke="#4F6FA8" stroke-width="3.5" stroke-linecap="round"/><text x="${x}" y="${y + 24}" text-anchor="middle" font-size="15" font-weight="700" fill="#3D3B4F">${label}</text></g>`;
function farm(justBuilt) {
  const my = ++wf; hush();
  const built = builtGet();
  const spots = FARM_SPOTS.map(([id, x, y, label]) => built[id]
    ? `<g class="built${id === justBuilt ? ' new' : ''}" data-spot="${id}" style="transform-box:fill-box;transform-origin:center"><rect x="${x - 66}" y="${y - 44}" width="132" height="88" fill="transparent"/>${fitInto(BUILDS[id].pieces, x, y, 140, 84)}</g>`
    : spotSvg(id, x, y, label)).join('');
  screen(`${head('Monster Fruit Farm')}<div class="w-say" id="wsay">${justBuilt ? `You built the ${BUILDS[justBuilt].name}!` : 'What shall we build?'}</div>
    <div class="w-map" id="wmap"><svg viewBox="0 0 350 1000" role="img" aria-label="Monster Fruit Farm map">${ART.farm_map.svg}${spots}</svg></div>`);
  bindHome();
  const map = $('#wmap');
  map.querySelectorAll('[data-spot]').forEach(g => g.onclick = () => { hush(); build(g.dataset.spot); });
  const c = map.querySelector('#carrot'); if (c) c.onclick = () => { hush(); blocks(); };
  if (justBuilt) {
    const g = map.querySelector(`[data-spot="${justBuilt}"]`);
    if (g) { const r = g.getBoundingClientRect(), mr = map.getBoundingClientRect(); map.scrollTop += r.top - mr.top - mr.height / 2 + r.height / 2; }
    L().fanfare(); talk(`You built the ${BUILDS[justBuilt].name}! Look at the farm.`, my);
  } else talk('Monster Fruit Farm! What shall we build? Tap a dotted spot, or the carrot house.', my);
}
function build(id) {
  const B = BUILDS[id];
  builder({ title: cap(B.name), name: B.name, bg: B.bg, pieces: B.pieces, vb: '0 0 330 260', back: farm,
    done: async my => { const b = builtGet(); b[id] = true; store('ll-farm', b); await sleep(1600); if (my === wf) farm(id); } });
}
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

const HALO = 'filter:drop-shadow(0 0 4px rgba(255,214,102,.95)) drop-shadow(0 0 12px rgba(255,205,80,.7))';
/* Follow-the-model builder: the next outline glows; tap or drag the matching piece. */
function builder({ title, name, bg, pieces, vb, back, done, levelNote }) {
  const my = ++wf; hush();
  const S = L().S;
  const placed = new Set();
  let tray = shuffle(pieces.map(p => p.id)), justPlaced = null;
  const byId = id => pieces.find(p => p.id === id);
  const next = () => pieces.find(p => !placed.has(p.id));
  const [mx, my0, mw, mh] = bbOf(pieces);
  const outline = (p, glow) => p.ol
    ? `<g class="${glow ? 'halo' : ''}" style="${glow ? HALO : ''}" ${glow ? '' : 'opacity=".7"'}>${p.ol}</g>`
    : (glow ? `<g class="halo" style="${HALO}"><g opacity=".5" style="filter:grayscale(1)">${p.svg}</g></g>` : `<g opacity=".2" style="filter:grayscale(1)">${p.svg}</g>`);
  screen(`<header class="w-head"><button class="ib" id="whome" aria-label="Back">🏠</button><div class="w-dots" id="wdots"></div><button class="w-rt" id="wback">Map</button></header>
    <div class="w-model"><svg viewBox="${mx - 8} ${my0 - 8} ${mw + 16} ${mh + 16}" aria-hidden="true">${pieces.map(p => p.svg).join('')}</svg><div><small>Look! Make this:</small><b>${esc(cap(name))}</b></div></div>
    <div class="w-say" id="wsay"></div>
    <svg class="w-board" id="wboard" viewBox="${vb}" preserveAspectRatio="xMidYMid meet"></svg>
    <div class="w-tray" id="wtray"></div>`);
  bindHome(home); $('#wback').onclick = () => { hush(); back(); };
  const draw = () => {
    const n = next();
    $('#wdots').innerHTML = pieces.map((p, i) => `<i class="${placed.has(p.id) ? 'on' : p === n ? 'now' : ''}"></i>`).join('');
    $('#wboard').innerHTML = bg + pieces.map(p => placed.has(p.id) ? `<g class="${p.id === justPlaced ? 'popin' : ''}">${p.svg}</g>` : outline(p, p === n)).join('');
    $('#wtray').innerHTML = tray.map(id => { const p = byId(id), [x, y, w, h] = p.bb, m = Math.max(w, h) * .08; return `<button data-p="${id}" aria-label="${esc(p.label)}"><svg viewBox="${x - m} ${y - m} ${w + 2 * m} ${h + 2 * m}" aria-hidden="true">${p.svg}</svg></button>`; }).join('');
    bindTray();
  };
  const ask = (first) => { const n = next(); if (!n) return; const t = first ? `Look! Let's build ${/^(a|an) /.test(name) ? name : 'the ' + name}. Find the ${n.label}.` : `Now find the ${n.label}.`; setSay(`Find the ${n.label}.`); talk(t, my); };
  const choose = async (id, btn) => {
    const n = next(); if (!n || my !== wf) return;
    const p = byId(id);
    if (p.label === n.label) {
      tray = tray.filter(x => x !== id); placed.add(n.id); justPlaced = n.id; L().chime(); draw();
      if (!next()) { setSay(`You built ${/^(a|an) /.test(name) ? name : 'the ' + name}!`); L().fanfare(); hush(); await say(`${praise()} You built ${/^(a|an) /.test(name) ? name : 'the ' + name}!`); if (my === wf) done(my); return; }
      hush(); await sleep(300); if (my === wf) ask(false);
    } else {
      L().boop();
      if (S.errorless) { const right = [...$('#wtray').children].find(b => byId(b.dataset.p).label === n.label); [...$('#wtray').children].forEach(b => b !== right && b.classList.add('faded')); right && right.classList.add('glow'); }
      else if (btn) { btn.classList.remove('wrong'); void btn.offsetWidth; btn.classList.add('wrong'); }
      talk(S.simple ? `That is the ${p.label}. Find the ${n.label}.` : `That's the ${p.label}. Can you find the ${n.label}?`, my);
    }
  };
  // Tap, or drag onto the board: both choose the piece.
  const bindTray = () => [...$('#wtray').children].forEach(btn => {
    btn.onpointerdown = e => {
      e.preventDefault(); const sx = e.clientX, sy = e.clientY; let ghost = null;
      const move = ev => {
        if (!ghost && Math.hypot(ev.clientX - sx, ev.clientY - sy) > 12) { ghost = document.createElement('div'); ghost.className = 'w-drag'; ghost.innerHTML = btn.innerHTML; document.body.appendChild(ghost); btn.style.opacity = .3; }
        if (ghost) { ghost.style.left = ev.clientX + 'px'; ghost.style.top = ev.clientY + 'px'; }
      };
      const up = ev => {
        removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up);
        if (ghost) { ghost.remove(); btn.style.opacity = ''; const r = $('#wboard').getBoundingClientRect(); if (ev.clientY > r.bottom + 10) return; }
        choose(btn.dataset.p, btn);
      };
      addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
    };
  });
  draw(); ask(true);
}

/* Carrot house: block building. Starts with 3 blocks; two wins move up a level, to 5. */
function blockProgress() {
  const S = L().S, start = S.blocks || 3;
  let p = store('ll-blocks'); if (!p || p.start !== start) p = { start, level: start, wins: 0, last: '' };
  return p;
}
function blocks() {
  const p = blockProgress(), models = BLOCKS[p.level].filter(m => m.name !== p.last), m = models[rnd(models.length)] || BLOCKS[p.level][0];
  builder({ title: 'Carrot house', name: m.name, bg: BLOCK_BG, pieces: m.pieces, vb: '0 0 330 260', back: farm,
    done: async my => {
      const q = blockProgress(); q.wins++; q.last = m.name; let up = false;
      if (q.wins >= 2 && q.level < 5) { q.level++; q.wins = 0; up = true; }
      store('ll-blocks', q); await sleep(500); if (my === wf) blocksDone(m, q, up);
    } });
}
function blocksDone(m, q, up) {
  const my = ++wf;
  screen(`${head('Carrot house', '<button class="w-rt" id="wback">Map</button>')}<div class="w-say">You built ${esc(m.name)}!</div>
    <svg class="w-board" viewBox="0 0 330 260">${BLOCK_BG}${m.pieces.map(p => p.svg).join('')}</svg>
    <div class="w-levels">${[3, 4, 5].map(n => `<span class="${n < q.level ? 'ok' : n === q.level ? 'now' : ''}">${n} blocks${n < q.level ? ' ✓' : ''}</span>`).join('')}</div>
    <div class="w-btns"><button id="wagain">Again</button><button class="main" id="wfarm">Back to farm</button></div>`);
  bindHome(); $('#wback').onclick = $('#wfarm').onclick = () => { hush(); farm(); }; $('#wagain').onclick = () => { hush(); blocks(); };
  talk(up ? `You built ${m.name}! Next time, ${q.level} blocks!` : `You built ${m.name}!`, my);
}

/* =====================================================================
   MY DAY: step-by-step days, and places to fill
   ===================================================================== */
const DAYS = [['cafe', 'Café', 'th_cafe', '#FCE4D2'], ['ice', 'Ice cream', 'th_ice', '#FFE1E8'], ['bath', 'Baby bath', 'th_bath', '#DCEBFF'], ['air', 'Airport', 'th_air', '#ECE2FF'], ['shop', 'Supermarket', 'th_shop', '#E2F3DA'], ['places', 'Places & parties', 'th_places', '#FFF1BF']];
function myDay() {
  const my = ++wf; hush();
  screen(`${head('My Day')}<div class="w-tiles" style="grid-template-rows:repeat(3,minmax(0,1fr))">${DAYS.map(([id, n, a, c], i) => `<button class="w-tile" data-d="${id}" style="background:${c};animation-delay:${i * 60}ms">${svgOf(a)}<span>${n}</span></button>`).join('')}</div>`);
  bindHome();
  app().querySelectorAll('[data-d]').forEach(b => b.onclick = () => { hush(); ({ cafe, ice, bath, air, shop, places })[b.dataset.d](); });
  talk('My Day! Where shall we go?', my);
}
const BUB = (x, y, r) => `<g><circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity=".6" stroke="#BFE0F2" stroke-width="1.2"/><path d="M${x - r * .5} ${y - r * .3} a${r * .6} ${r * .6} 0 0 1 ${r * .5} ${-r * .4}" stroke="#fff" stroke-width="${Math.max(1.2, r * .18)}" fill="none" stroke-linecap="round"/></g>`;
const ghostSpot = (x, y, w, h, r = 16) => `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="${r}" fill="#fff" fill-opacity=".35" stroke="#5E8FC0" stroke-width="3" stroke-dasharray="8 7" class="glowo"/>`;
const emo = (e, x, y, size) => `<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" dominant-baseline="central">${e}</text>`;

/* A day of steps. Each step: chip, q, choices() -> [[key,label]], answer (optional), times (picks needed), pick(st,key) -> words to say. */
function day({ id, title, color, vb = '0 0 350 220', steps, scene, endText, again }) {
  const my = ++wf; hush();
  const st = { picks: [] }; let i = 0, n = 0, used = [];
  screen(`${head(title)}<div class="w-chips" id="wchips"></div><div class="w-say" id="wsay"></div>
    <svg class="w-scene" id="wscene" viewBox="${vb}" role="img" aria-label="${esc(title)}"></svg><div class="w-cards" id="wcards"></div>`, '', color);
  bindHome(myDay);
  const chips = [...new Set(steps.map(s => s.chip))];
  const draw = () => {
    const s = steps[i], cur = s ? s.chip : null, ci = chips.indexOf(cur);
    $('#wchips').innerHTML = chips.map((c, k) => `<span class="${k < ci || !s ? 'done' : k === ci ? 'now' : ''}">${k < ci || !s ? '✓ ' : ''}${esc(c)}</span>`).join('');
    $('#wscene').innerHTML = scene(st, s);
  };
  const ask = () => {
    const s = steps[i]; draw();
    const ch = s.choices(st).filter(([k]) => !used.includes(k));
    const box = $('#wcards'); box.className = 'w-cards' + (ch.length === 1 ? ' n1' : ch.length === 3 ? ' n3' : '');
    box.innerHTML = ch.map(([k, l]) => `<button class="w-card" data-k="${esc(k)}">${picOf(k)}<span>${esc(l)}</span></button>`).join('');
    const q = typeof s.q === 'function' ? s.q(st) : s.q;
    setSay(q); talk(q, my);
    box.querySelectorAll('.w-card').forEach(b => b.onclick = () => pick(s, b.dataset.k, b, ch));
  };
  const pick = async (s, k, btn, ch) => {
    if (my !== wf) return;
    const label = (ch.find(c => c[0] === k) || [k, k])[1];
    if (s.answer && k !== s.answer(st)) {
      L().boop();
      const right = s.answer(st), rl = (ch.find(c => c[0] === right) || [right, right])[1];
      if (L().S.errorless) $('#wcards').querySelectorAll('.w-card').forEach(b => b.dataset.k === right ? b.classList.add('glow') : b.classList.add('faded'));
      else { btn.classList.remove('wrong'); void btn.offsetWidth; btn.classList.add('wrong'); }
      talk(`That is the ${label}. ${s.hint ? s.hint(st) : `We need the ${rl}.`}`, my); return;
    }
    $('#wcards').querySelectorAll('.w-card').forEach(b => b.onclick = null);
    L().chime();
    const words = s.pick(st, k, label);
    n++; if (s.times && n < s.times) used.push(k); else { i++; n = 0; used = []; }
    draw(); setSay(words); hush(); await say(words); if (my !== wf) return; await sleep(350); if (my !== wf) return;
    i < steps.length ? ask() : end();
  };
  const end = async () => {
    draw(); L().fanfare();
    $('#wcards').className = 'w-btns'; $('#wcards').style.flex = 'none';
    $('#wcards').innerHTML = `<button id="wagain">Again</button><button class="main" id="wmore">My Day</button>`;
    $('#wagain').onclick = () => { hush(); again(); }; $('#wmore').onclick = () => { hush(); myDay(); };
    setSay(endText(st)); hush(); await say(endText(st));
  };
  ask();
}

// Café
function cafe() {
  const D = [['babycino', 'Babycino'], ['cocoa', 'Hot cocoa'], ['juice', 'Orange juice'], ['milk', 'Milk']];
  const F = [['croissant', 'Croissant'], ['pancakes', 'Pancakes'], ['bananacake', 'Banana cake'], ['waffle', 'Waffle']];
  day({ id: 'cafe', title: 'Café', color: '#FFF6E9', again: cafe,
    steps: [
      { chip: 'Drink', q: 'What would you like to drink?', choices: () => D, pick: (s, k, l) => (s.drink = k, s.dl = l, `${l}, please!`) },
      { chip: 'Treat', q: 'What would you like to eat?', choices: () => F, pick: (s, k, l) => (s.treat = k, s.tl = l, `${l}, please! Thank you.`) },
      { chip: 'Pay', q: 'Time to pay. Card or coins?', choices: () => [['card', 'Card'], ['coins', 'Coins']], pick: (s, k) => (s.paid = k, k === 'card' ? 'Beep! Thank you!' : 'Clink, clink! Thank you!') },
      { chip: 'Enjoy', q: s => `Let's eat! Tap the ${s.tl.toLowerCase()} and the ${s.dl.toLowerCase()}.`, times: 2, choices: s => [[s.treat, s.tl], [s.drink, s.dl]].filter(([k]) => !(s.ate || []).includes(k)),
        pick: (s, k) => ((s.ate = s.ate || []).push(k), k === s.drink ? 'Sip, sip. Yum!' : 'Munch, munch. Yum!') }],
    scene: (s, step) => ART.cafe_bg.svg
      + (s.drink && !(s.ate || []).includes(s.drink) ? T(132, 100, .8, ART[s.drink].svg) : '')
      + (s.treat && !(s.ate || []).includes(s.treat) ? T(240, 118, .66, ART[s.treat].svg) : step && step.chip === 'Treat' ? ghostSpot(240, 114, 80, 50) : '')
      + (step && step.chip === 'Drink' ? ghostSpot(132, 104, 64, 60) : '')
      + (s.paid ? `<g class="popin">${T(300, 186, .4, ART[s.paid].svg)}</g>` : ''),
    endText: () => 'All gone! Yum! Thank you, café!' });
}
// Ice cream
function ice() {
  const FL = [['scoop_strawberry', 'Strawberry'], ['scoop_chocolate', 'Chocolate'], ['scoop_vanilla', 'Vanilla'], ['scoop_mint', 'Mint']];
  const TP = [['topi_sprinkles', 'Sprinkles'], ['topi_cherry', 'Cherry'], ['topi_sauce', 'Chocolate sauce'], ['topi_wafer', 'Wafer']];
  day({ id: 'ice', title: 'Ice cream', color: '#FFF6E9', again: ice,
    steps: [
      { chip: 'Cone or cup', q: 'A cone, or a cup?', choices: () => [['cone', 'Cone'], ['cup', 'Cup']], pick: (s, k) => (s.base = k, `A ${k}!`) },
      { chip: 'Flavor', q: s => s.sc && s.sc.length ? 'Which flavor next?' : 'Which flavor?', times: 2, choices: () => FL, pick: (s, k, l) => ((s.sc = s.sc || []).push(k), `${l}!`) },
      { chip: 'Topping', q: 'And on top?', choices: () => TP, pick: (s, k, l) => (s.top = k.replace('topi_', 'top_'), `${l}! Yum!`) }],
    scene: (s, step) => {
      let g = s.base ? ART[s.base].svg : ghostSpot(0, 20, 60, 60);
      (s.sc || []).forEach((k, j) => g += T(0, -8 - j * 26, 1, ART[k].svg));
      if (step && step.chip === 'Flavor' && s.base) g += `<circle cx="0" cy="${-14 - (s.sc || []).length * 26}" r="24" fill="#fff" fill-opacity=".4" stroke="#7FA8D9" stroke-width="3" stroke-dasharray="7 6" class="glowo"/>`;
      if (s.top) g += `<g class="popin">${T(0, -8 - ((s.sc || []).length - 1) * 26, 1, ART[s.top].svg)}</g>`;
      return ART.ice_bg.svg + T(175, 112, 1.05, g) + (s.base === 'cone' ? '<path d="M146 136 H204 L196 172 H154Z" fill="#FFFFFF" stroke="#C9D1D9" stroke-width="1.5" opacity=".92"/>' : '');
    },
    endText: () => 'Here is your ice cream! Lick, lick. Yum!' });
}
// Baby bath: each step needs one thing.
function bath() {
  const ALL = [['soap', 'Soap'], ['shampoo', 'Shampoo'], ['jug', 'Water'], ['towel', 'Towel'], ['clothes', 'Clothes']];
  const four = ans => shuffle([ALL.find(a => a[0] === ans), ...pickN(ALL.filter(a => a[0] !== ans), 3)]);
  const step = (chip, q, ans, words, set) => ({ chip, q, answer: () => ans, choices: () => four(ans), hint: () => `We need the ${ALL.find(a => a[0] === ans)[1].toLowerCase()}.`, pick: s => (set(s), words) });
  day({ id: 'bath', title: 'Baby bath', color: '#F5FAFC', again: bath,
    steps: [
      step('Soap', 'Rub the soap to make bubbles.', 'soap', 'Rub, rub, rub! Bubbles!', s => s.soap = 1),
      step('Hair', 'Now wash the hair.', 'shampoo', 'Scrub, scrub! Clean hair!', s => s.hair = 1),
      step('Rinse', 'Rinse off the bubbles.', 'jug', 'Splash! All clean!', s => { s.rinse = 1; }),
      step('Towel', 'Time to dry. What do we need?', 'towel', 'Pat, pat. All dry!', s => s.towel = 1),
      step('Dress', 'Now get dressed.', 'clothes', 'Arms in, legs in. All dressed!', s => s.dress = 1)],
    scene: s => {
      let g = ART.bath_bg.svg;
      if (s.dress) return g + ART.tub_front.svg + `<g class="popin">${T(175, 120, 1.1, ART.baby_dressed.svg)}</g>`;
      if (s.towel) return g + ART.tub_front.svg + `<g class="popin">${T(175, 118, 1.1, ART.baby_towel.svg)}</g>`;
      g += T(175, 104, 1.05, ART.baby.svg);
      if (s.hair && !s.rinse) g += [[156, 72, 9], [168, 64, 10], [182, 64, 10], [194, 72, 9]].map(([x, y, r]) => BUB(x, y, r)).join('');
      g += ART.tub_front.svg + T(262, 100, .9, ART.duck.svg);
      if (s.soap && !s.rinse) g += [[112, 92, 10], [128, 80, 7], [232, 88, 11], [250, 76, 7], [214, 70, 6], [100, 76, 6], [140, 96, 8]].map(([x, y, r]) => BUB(x, y, r)).join('');
      if (s.rinse) g += [[150, 40], [170, 30], [190, 42], [160, 54], [182, 56]].map(([x, y]) => `<path d="M${x} ${y} q-5 8 0 11 q5 -3 0 -11Z" fill="#7CC3E3"/>`).join('');
      return g;
    },
    endText: () => 'Clean, dry, and dressed! Good night, baby!' });
}
// Airport
function air() {
  const PACK = [['🧸', 'Teddy bear'], ['👕', 'T-shirt'], ['🪥', 'Toothbrush'], ['📚', 'Books'], ['🩴', 'Flip-flops']];
  day({ id: 'air', title: 'Airport', color: '#F4F1EA', again: air,
    steps: [
      { chip: 'Pack', q: s => s.bag && s.bag.length ? 'Pack one more thing.' : 'We are going on a trip! What shall we pack?', times: 2, choices: () => PACK.slice(0, 4), pick: (s, k, l) => ((s.bag = s.bag || []).push(k), `In goes the ${l.toLowerCase()}!`) },
      { chip: 'Ticket', q: 'Show your ticket, please.', answer: () => 'ticket', choices: () => shuffle([['ticket', 'Ticket'], ['🍌', 'Banana'], ['🧦', 'Socks'], ['🎈', 'Balloon']]), hint: () => 'We need the ticket.', pick: s => (s.ticket = 1, 'Here is my ticket! Thank you.') },
      { chip: 'Board', q: 'Put the bag on the plane.', answer: () => 'suitcase', choices: () => [['suitcase', 'Suitcase'], ['🧸', 'Teddy bear']], hint: () => 'The suitcase goes on the plane.', pick: s => (s.board = 1, 'Up goes the bag. Everyone on board!') },
      { chip: 'Fly', q: 'Ready? Tap the plane to fly!', choices: () => [['plane', 'Fly!']], pick: s => (s.fly = 1, 'Up, up, and away! Bye bye!') }],
    scene: s => ART.air_bg.svg
      + `<g class="${s.fly ? 'fly' : ''}">${T(268, 84, .6, ART.plane.svg)}</g>`
      + (s.board ? '' : T(92, 170, .8, ART.suitcase.svg) + (s.bag || []).map((e, j) => emo(e, 74 + j * 36, 124, 30)).join(''))
      + (s.ticket ? `<g class="popin">${T(240, 176, .7, ART.ticket.svg)}</g>` : ''),
    endText: () => 'We are flying! Have a good trip!' });
}
// Supermarket
function shop() {
  const ITEMS = [['🍎', 'Apples'], ['🥛', 'Milk'], ['🍞', 'Bread'], ['🍌', 'Bananas'], ['🥕', 'Carrots'], ['🧀', 'Cheese'], ['🥚', 'Eggs'], ['🍊', 'Oranges']];
  const list = pickN(ITEMS, 3);
  const find = ([e, l], j) => ({ chip: e, q: `Find the ${l.toLowerCase()}.`, answer: () => e, hint: () => `We need the ${l.toLowerCase()}. Look at the list.`,
    choices: () => shuffle([[e, l], ...pickN(ITEMS.filter(x => x[0] !== e), 3)]), pick: s => ((s.got = s.got || []).push(e), `${l}, in the cart!`) });
  day({ id: 'shop', title: 'Supermarket', color: '#FFF8EA', again: shop,
    steps: [...list.map(find), { chip: 'Pay', q: 'Time to pay. Card or coins?', choices: () => [['card', 'Card'], ['coins', 'Coins']], pick: (s, k) => (s.paid = 1, k === 'card' ? 'Beep! Thank you!' : 'Clink, clink! Thank you!') }],
    scene: s => ART.shop_bg.svg
      + `<rect x="12" y="132" width="132" height="78" rx="12" fill="#fff" stroke="#E5DCCB" stroke-width="2"/><text x="78" y="150" font-size="14" font-weight="700" text-anchor="middle" fill="#3D3B4F">My list</text>`
      + list.map(([e], j) => emo(e, 36 + j * 42, 180, 30) + ((s.got || []).includes(e) ? `<path d="M${24 + j * 42} ${190} l8 8 l16 -18" stroke="#3F9A5E" stroke-width="5" fill="none" stroke-linecap="round"/>` : '')).join('')
      + (s.got || []).map((e, j) => emo(e, 238 + j * 22, 150 - (j % 2) * 6, 28)).join('') + T(250, 170, 1.05, ART.cart.svg)
      + (s.paid ? `<g class="popin">${emo('🛍️', 320, 120, 40)}</g>` : ''),
    endText: () => 'We got everything on the list! Good shopping!' });
}
// Places & parties: tap things to fill the place.
const PLACES = [
  { id: 'fire', name: 'Fire station', th: 'th_fire', bg: 'fire_bg', vb: '0 0 350 220', done: 'The fire station is ready!', items: [['🚒', 'fire truck', 115, 158, 70], ['🧑🏻‍🚒', 'firefighter', 235, 160, 58], ['🐕', 'fire dog', 300, 190, 40]] },
  { id: 'winter', name: 'Winter', th: 'th_winter', bg: 'winter_bg', vb: '0 0 350 420', done: 'Winter is ready!', items: [['polarbear', 'polar bear', 256, 300, 140, 96], ['snowman', 'snowman', 80, 352, 82, 104], ['sled', 'sled', 240, 382, 106, 54]] },
  { id: 'lny', name: 'Lunar New Year', th: 'th_lny', bg: 'lny_bg', vb: '0 0 350 220', done: 'Happy Lunar New Year!', items: [['🦁', 'lion dance', 120, 150, 70], ['🧧', 'red packet', 230, 156, 50], ['🍊', 'mandarin oranges', 290, 186, 40]] },
  { id: 'beach', name: 'Beach', th: 'th_beach', bg: 'beach_bg', vb: '0 0 350 220', done: 'The beach is ready! Splash!', items: [['⛱️', 'beach umbrella', 80, 150, 70], ['🪣', 'sand bucket', 190, 180, 48], ['🦀', 'crab', 290, 186, 44]] },
  { id: 'sea', name: 'Under the sea', th: 'th_sea', bg: 'sea_bg', vb: '0 0 350 220', done: 'The sea is full of friends!', items: [['🐠', 'fish', 110, 80, 56], ['🐙', 'octopus', 240, 150, 60], ['🐢', 'sea turtle', 180, 50, 50]] },
  { id: 'hall', name: 'Halloween', th: 'th_hall', bg: 'hall_bg', vb: '0 0 350 220', done: 'Happy Halloween!', items: [['🎃', 'pumpkin lantern', 110, 176, 56], ['🐈‍⬛', 'black cat', 200, 180, 48], ['🍬', 'candy', 300, 190, 36]] }];
function places() {
  const my = ++wf; hush();
  const m = new Date().getMonth(), first = m === 9 ? 'hall' : (m <= 1 ? 'lny' : m === 11 || m === 0 ? 'winter' : null);
  const list = first ? [PLACES.find(p => p.id === first), ...PLACES.filter(p => p.id !== first)] : PLACES;
  screen(`${head('Places & parties')}<div class="w-tiles" style="grid-template-rows:repeat(3,minmax(0,1fr))">${list.map((p, i) => `<button class="w-tile" data-p="${p.id}" style="background:#fff;animation-delay:${i * 60}ms">${svgOf(p.th)}<span>${p.name}</span></button>`).join('')}</div>`);
  bindHome(myDay);
  app().querySelectorAll('[data-p]').forEach(b => b.onclick = () => { hush(); place(PLACES.find(p => p.id === b.dataset.p)); });
  talk('Places and parties! Pick a place.', my);
}
function place(P) {
  const my = ++wf; hush();
  const done = new Set();
  const itemSvg = ([k, , x, y, w, h]) => isArt(k) ? T(x, y, Math.min(w / +ART[k].vb.split(' ')[2], (h || w) / +ART[k].vb.split(' ')[3]) * .95, `<g transform="translate(${-(+ART[k].vb.split(' ')[0]) - ART[k].vb.split(' ')[2] / 2} ${-(+ART[k].vb.split(' ')[1]) - ART[k].vb.split(' ')[3] / 2})">${ART[k].svg}</g>`) : emo(k, x, y, w);
  screen(`${head(P.name)}<div class="w-say" id="wsay">Tap to add to the ${esc(P.name.toLowerCase())}.</div>
    <svg class="w-scene" id="wscene" viewBox="${P.vb}" role="img" aria-label="${esc(P.name)}"></svg><div class="w-cards n3" id="wcards"></div>`);
  bindHome(places);
  const draw = () => {
    $('#wscene').innerHTML = ART[P.bg].svg + P.items.map(it => done.has(it[0]) ? `<g class="popin">${itemSvg(it)}</g>` : ghostSpot(it[2], it[3], (it[5] ? it[4] : it[4] * 1.3), (it[5] || it[4] * 1.3))).join('');
    $('#wcards').innerHTML = P.items.map(([k, l]) => `<button class="w-card${done.has(k) ? ' used' : ''}" data-k="${esc(k)}">${picOf(k)}<span>${esc(cap(l))}</span></button>`).join('');
    $('#wcards').querySelectorAll('.w-card').forEach(b => b.onclick = async () => {
      if (my !== wf) return; const it = P.items.find(x => x[0] === b.dataset.k); done.add(it[0]); L().chime(); draw();
      hush();
      if (done.size === P.items.length) {
        L().fanfare(); setSay(P.done); await say(`The ${it[1]}! ${P.done}`);
        if (my !== wf) return;
        $('#wcards').className = 'w-btns'; $('#wcards').innerHTML = `<button id="wagain">Again</button><button class="main" id="wmore">New place</button>`;
        $('#wagain').onclick = () => { hush(); place(P); }; $('#wmore').onclick = () => { hush(); places(); };
      } else await say(`The ${it[1]}!`);
    });
  };
  draw(); talk(`${P.name}! Tap to add things.`, my);
}

/* =====================================================================
   DRAW & COLOR: trace a long line, draw a shape, color it in
   ===================================================================== */
const PENCIL = '<g><path d="M0 0 L10 -4 L60 -54 L54 -60 L4 -10Z" fill="#F2C94C" stroke="#111" stroke-width="2.5" stroke-linejoin="round"/><path d="M0 0 L10 -4 L4 -10Z" fill="#F3D9B1" stroke="#111" stroke-width="2"/><path d="M0 0 l3.5 -1.4 l-2 -2Z" fill="#111"/><path d="M60 -54 L66 -60 Q68 -66 62 -66 L54 -60Z" fill="#F7A1C4" stroke="#111" stroke-width="2.5"/><path d="M53 -48 L48 -53" stroke="#111" stroke-width="2"/></g>';
const CRAYON = c => `<g><path d="M0 0 L12 -6 L56 -50 L50 -56 L6 -12Z" fill="${c}" stroke="#111" stroke-width="2.5" stroke-linejoin="round"/><path d="M0 0 L12 -6 L6 -12Z" fill="${c}" stroke="#111" stroke-width="2"/><path d="M22 -22 L34 -34 M30 -30" stroke="#fff" stroke-width="3" opacity=".6"/></g>`;
const LET = (ch, x, y, c, s = 1, rot = 0) => `<text transform="rotate(${rot} ${x} ${y})" x="${x}" y="${y}" font-size="${44 * s}" font-weight="900" fill="${c}" stroke="#111" stroke-width="2" text-anchor="middle" dominant-baseline="central" font-family="ui-rounded,'SF Pro Rounded',system-ui,sans-serif">${ch}</text>`;
const COLORS = ['#E83E8C', '#F7941D', '#FFD200', '#8CC63F', '#1B5FD8', '#8E44C9', '#9C6B3F'];
const SETS = [
  { id: 'coconut', traceQ: L => `Help ${and(L)} climb to the top!`, traceDone: L => `${and(L)} are at the top of the tree!`,
    path: 'M70 470 C 30 400, 250 420, 250 340 S 90 300, 110 230 S 270 170, 250 80',
    top: '<path d="M250 80 q-30 -20 -56 -6 q28 -2 56 6Z M250 80 q20 -34 56 -30 q-30 8 -56 30Z M250 80 q4 -40 34 -52 q-18 22 -34 52Z" fill="#8CC63F" stroke="#111" stroke-width="2.5"/>',
    shape: { d: 'M165 230 a75 75 0 1 0 0.1 0', q: 'Draw a round coconut.', done: 'A round coconut!', fill: '#9C6B3F',
      extra: '<path d="M165 234 Q110 154 40 204 Q100 184 165 234Z M165 234 Q230 154 300 204 Q230 184 165 234Z" fill="#8CC63F" stroke="#111" stroke-width="3"/>' },
    color: { q: 'Color the coconut tree.', done: 'What a beautiful coconut tree!', regions: [
      ['M24 486 Q165 414 306 486Z', 'island'],
      ['M128 458 Q150 414 146 370 L188 372 Q194 420 176 460Z', 'trunk'], ['M146 370 Q152 326 168 290 L206 296 Q192 334 188 372Z', 'trunk'], ['M168 290 Q180 250 194 214 L226 222 Q214 260 206 296Z', 'trunk'],
      ['M210 206 Q150 118 44 160 Q120 226 210 206Z', 'leaf'], ['M210 206 Q160 96 112 52 Q232 64 210 206Z', 'leaf'], ['M210 206 Q244 66 316 74 Q282 150 210 206Z', 'leaf'], ['M210 206 Q290 124 324 210 Q262 222 210 206Z', 'leaf'],
      ['M196 226 m-15 0 a15 15 0 1 0 30 0 a15 15 0 1 0 -30 0', 'coconut'], ['M226 230 m-15 0 a15 15 0 1 0 30 0 a15 15 0 1 0 -30 0', 'coconut']],
      spots: [[218, 450, -10], [270, 456, 12], [244, 400, 8], [70, 450, -14]] } },
  { id: 'house', traceQ: L => `Help ${and(L)} walk home!`, traceDone: L => `${and(L)} are home!`,
    path: 'M50 480 C 140 450, 40 370, 150 350 S 290 300, 220 230 S 120 160, 230 110',
    top: '<path d="M200 110 L230 80 L260 110 V140 H200Z" fill="#F7941D" stroke="#111" stroke-width="2.5"/><rect x="222" y="118" width="16" height="22" fill="#9C6B3F" stroke="#111" stroke-width="2"/>',
    shape: { d: 'M95 220 H235 V360 H95Z', q: 'Draw a square window.', done: 'A square window!', fill: '#BFE6F7',
      extra: '<path d="M165 220 V360 M95 290 H235" stroke="#111" stroke-width="3" opacity=".25"/>' },
    color: { q: 'Color the house.', done: 'What a beautiful house!', regions: [
      ['M70 230 L165 140 L260 230Z', 'roof'], ['M85 230 H245 V420 H85Z', 'walls'], ['M140 330 H190 V420 H140Z', 'door'], ['M100 260 H140 V300 H100Z', 'window'], ['M190 260 H230 V300 H190Z', 'window'],
      ['M210 150 V110 H235 V175Z', 'chimney'], ['M290 70 m-26 0 a26 26 0 1 0 52 0 a26 26 0 1 0 -52 0', 'sun'], ['M20 420 H310 V470 H20Z', 'grass']],
      spots: [[56, 360, 0], [282, 300, 0], [282, 380, 0], [56, 290, 0]] } }];
const and = L => L.length < 2 ? L.join('') : L.slice(0, -1).join(', ') + ' and ' + L[L.length - 1];
const LC = ['#E83E8C', '#1B5FD8', '#F7941D', '#8CC63F', '#8E44C9'];
const letterSay = ch => ({ a: 'ay', e: 'ee', i: 'eye', o: 'oh', u: 'you', y: 'why' }[ch] || ch);
// 3 or 4 random letters for each round (no look-alikes together like b/d, p/q)
function pickLetters() {
  const pool = 'abcdefghijklmnoprstuvwyz'.split(''), n = Math.random() < .5 ? 3 : 4, out = [];
  while (out.length < n) { const c = pool[Math.floor(Math.random() * pool.length)]; if (!out.includes(c) && !(out.includes('b') && c === 'd') && !(out.includes('d') && c === 'b')) out.push(c); }
  return out;
}
function drawStart() {
  const k = (store('ll-drawset') || 0) % SETS.length; store('ll-drawset', k + 1);
  drawRound(SETS[k], 0);
}
function drawShell(set, r, q) {
  const icons = ['<path d="M8 30 C 4 20, 30 22, 30 10" stroke="#111" stroke-width="4" fill="none" stroke-linecap="round"/>', '<circle cx="19" cy="19" r="11" stroke="#111" stroke-width="4" fill="none"/>', '<path d="M8 14 Q19 4 30 14 M19 9 V32" stroke="#111" stroke-width="4" fill="none" stroke-linecap="round"/>'];
  screen(`<div class="page"><header class="w-head"><button class="ib" id="whome" aria-label="Home">🏠</button><div class="strip">${icons.map((ic, i) => `<span class="${i < r ? 'done' : i === r ? 'now' : ''}"><svg width="34" height="34" viewBox="0 0 38 38">${ic}</svg></span><b>›</b>`).join('')}<span class="${r > 2 ? 'now' : ''}">⭐</span></div></header>
    <div class="w-say" id="wsay">${esc(q)}</div><svg class="pad" id="pad" viewBox="0 0 330 500"></svg><div id="wfoot" style="flex:none"></div></div>`, 'dw');
  bindHome();
}
// Trace along a path, in order from the green dot. Calls onDone at the end, once about 85% of it is covered.
function tracer(svg, pathEl, { onProgress, onDone, cursor }) {
  const len = pathEl.getTotalLength(), pts = [];
  for (let d = 0; d <= len; d += 6) { const p = pathEl.getPointAtLength(d); pts.push([p.x, p.y, false]); }
  const trail = svg.querySelector('#trail'), cur = svg.querySelector('#cur');
  let down = false, line = [], fin = false, reach = -1;
  const toSvg = e => { const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; return pt.matrixTransform(svg.getScreenCTM().inverse()); };
  const at = e => {
    const p = toSvg(e); cur.setAttribute('transform', `translate(${p.x} ${p.y})`); cur.style.display = '';
    if (!down || fin) return;
    let near = false;
    pts.forEach((q, i) => { if (i <= reach + 8 && Math.hypot(q[0] - p.x, q[1] - p.y) < 30) { q[2] = true; near = true; reach = Math.max(reach, i); } });
    if (near) { line.push(`${p.x.toFixed(1)},${p.y.toFixed(1)}`); trail.setAttribute('points', line.join(' ')); }
    const k = pts.filter(q => q[2]).length / pts.length; onProgress && onProgress(k, pts);
    if (k >= .85 && reach >= pts.length - 2) { fin = true; onDone(); }
  };
  svg.onpointerdown = e => { down = true; svg.setPointerCapture && svg.setPointerCapture(e.pointerId); line.push(''); at(e); };
  svg.onpointermove = at;
  svg.onpointerup = svg.onpointercancel = () => { down = false; };
}
async function drawRound(set, r) {
  const my = ++wf; hush();
  if (r === 0) {
    const LTS = pickLetters(), Q = set.traceQ(LTS), QD = set.traceDone(LTS), T = LTS.length === 3 ? [.25, .55, .8] : [.2, .42, .64, .84];
    drawShell(set, 0, Q);
    const pad = $('#pad');
    pad.innerHTML = `${set.top}<path d="${set.path}" stroke="#E9E2D4" stroke-width="44" fill="none" stroke-linecap="round"/><path id="tp" d="${set.path}" stroke="#111" stroke-width="3" stroke-dasharray="2 9" fill="none" stroke-linecap="round"/>
      <polyline id="trail" fill="none" stroke="#1B5FD8" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/><g id="lets"></g><circle id="startdot" r="14" fill="#8CC63F" stroke="#111" stroke-width="3"/><g id="cur" style="display:none;pointer-events:none">${PENCIL}</g>`;
    const tp = pad.querySelector('#tp'), len = tp.getTotalLength(), s0 = tp.getPointAtLength(0), top = tp.getPointAtLength(len);
    pad.querySelector('#startdot').setAttribute('cx', s0.x); pad.querySelector('#startdot').setAttribute('cy', s0.y);
    const stops = T.map(t => tp.getPointAtLength(t * len)), arrived = LTS.map(() => false);
    const drawLets = () => pad.querySelector('#lets').innerHTML = LTS.map((ch, i) => arrived[i] ? LET(ch, top.x - 40 + i * 24, top.y + 30, LC[i], .7) : LET(ch, stops[i].x + (i % 2 ? 30 : -30), stops[i].y, LC[i])).join('');
    drawLets();
    tracer(pad, tp, {
      onProgress: (k, pts) => LTS.forEach((ch, i) => { const idx = Math.floor(T[i] * (pts.length - 1)); if (!arrived[i] && pts.slice(0, idx + 1).filter(q => q[2]).length > idx * .7) { arrived[i] = true; drawLets(); L().chime(); hush(); say(letterSay(ch)); } }),
      onDone: async () => { pad.querySelector('#trail').setAttribute('points', ''); tp.setAttribute('stroke', '#1B5FD8'); tp.setAttribute('stroke-width', '14'); tp.removeAttribute('stroke-dasharray'); arrived.fill(true); drawLets(); L().fanfare(); setSay(QD); hush(); await say(QD); if (my === wf) drawRound(set, 1); } });
    talk(Q + ' Start at the green dot.', my);
  } else if (r === 1) {
    const S2 = set.shape; drawShell(set, 1, S2.q);
    const pad = $('#pad');
    pad.innerHTML = `${S2.extra}<path id="shapefill" d="${S2.d}" fill="none" stroke="none"/><path d="${S2.d}" stroke="#E9E2D4" stroke-width="40" fill="none" stroke-linejoin="round"/><path id="tp" d="${S2.d}" stroke="#111" stroke-width="3" stroke-dasharray="2 9" fill="none"/>
      <polyline id="trail" fill="none" stroke="#1B5FD8" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/><circle id="startdot" r="13" fill="#8CC63F" stroke="#111" stroke-width="3"/><g id="cur" style="display:none;pointer-events:none">${PENCIL}</g>`;
    const tp = pad.querySelector('#tp'), s0 = tp.getPointAtLength(0); pad.querySelector('#startdot').setAttribute('cx', s0.x); pad.querySelector('#startdot').setAttribute('cy', s0.y);
    tracer(pad, tp, { onDone: async () => { pad.querySelector('#trail').setAttribute('points', ''); const f = pad.querySelector('#shapefill'); f.setAttribute('fill', S2.fill); f.setAttribute('stroke', '#111'); f.setAttribute('stroke-width', '5'); f.classList.add('popin'); L().fanfare(); setSay(S2.done); hush(); await say(S2.done); if (my === wf) drawRound(set, 2); } });
    talk(S2.q + ' Start at the green dot.', my);
  } else if (r === 2) {
    const C = set.color, LTS = pickLetters(); C.letters = LTS.map((ch, i) => [ch, ...C.spots[i]]); drawShell(set, 2, C.q);
    let col = COLORS[3];
    const pad = $('#pad');
    pad.innerHTML = C.regions.map(([d], i) => `<path data-r="${i}" d="${d}" fill="#fff" stroke="#111" stroke-width="4" stroke-linejoin="round"/>`).join('')
      + C.letters.map(([ch, x, y, rot], i) => `<g data-l="${i}">${LET(ch, x, y, '#fff', 1.3, rot)}</g>`).join('') + `<g id="cur" style="display:none;pointer-events:none">${CRAYON(col)}</g>`;
    $('#wfoot').innerHTML = `<div class="pal">${COLORS.map(c => `<button data-c="${c}" style="background:${c}" class="${c === col ? 'on' : ''}" aria-label="color"></button>`).join('')}</div>`;
    $('#wfoot').querySelectorAll('[data-c]').forEach(b => b.onclick = () => { col = b.dataset.c; $('#wfoot').querySelectorAll('[data-c]').forEach(x => x.classList.toggle('on', x === b)); pad.querySelector('#cur').innerHTML = CRAYON(col); });
    const filled = new Set(); let finished = false;
    pad.onpointerdown = async e => {
      const t = e.target.closest('[data-r],[data-l]'); const pt = pad.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const p = pt.matrixTransform(pad.getScreenCTM().inverse());
      const c = pad.querySelector('#cur'); c.style.display = ''; c.setAttribute('transform', `translate(${p.x} ${p.y})`);
      if (!t || finished) return;
      if (t.dataset.r !== undefined) t.setAttribute('fill', col); else t.querySelector('text').setAttribute('fill', col);
      filled.add(t.dataset.r !== undefined ? 'r' + t.dataset.r : 'l' + t.dataset.l); tone();
      if (filled.size >= C.regions.length + C.letters.length) { finished = true; L().fanfare(); setSay(C.done); hush(); await say(C.done); if (my === wf) drawEnd(set); }
    };
    const tone = () => { try { L().chime(); } catch (e) {} };
    talk(C.q + ' Pick a color, then tap.', my);
  }
}
function drawEnd(set) {
  const my = ++wf;
  drawShell(set, 3, 'You drew it all!');
  $('#pad').outerHTML = `<div style="flex:1;display:grid;place-items:center;font-size:120px">🌟</div>`;
  $('#wfoot').innerHTML = `<div class="w-btns"><button id="wagain">Again</button><button class="main" id="whome2">Home</button></div>`;
  $('#wagain').onclick = () => { hush(); drawStart(); }; $('#whome2').onclick = () => { hush(); home(); };
  talk('Hooray! You drew it all!', my);
}

window.WORLDS = { home, farm, blocks, myDay, drawStart, places, cafe, ice, bath, air, shop, list: WORLDS };
})();
