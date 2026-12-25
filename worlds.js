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
const praise = () => { const P = L().S.simple ? ['Good job.', 'That is right.', 'Good work.'] : ['Great job!', 'Nice work!', 'Wonderful!', 'Way to go!']; return P[rnd(P.length)]; };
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
.m-ctl{flex:none;min-height:96px}.m-nums{display:flex;gap:12px}.m-nums button{flex:1;height:92px;border-radius:24px;background:#fff;font-size:48px;font-weight:800;box-shadow:0 5px 0 rgba(61,59,79,.08);border:4px solid transparent}.m-nums button.wrong{animation:wig .4s}.m-nums button.glow{border-color:#F2C94C;animation:pop 1.2s ease-in-out infinite}.m-nums button.faded{opacity:.3}
/* teeth: cup to the mouth, then the water is spat into the sink (CSS, so it starts when it is drawn) */
.spcup{animation:spcup 1.2s forwards}@keyframes spcup{80%{opacity:1}to{opacity:0}}
.spd{opacity:0;animation:spd .8s ease-in forwards}@keyframes spd{from{opacity:1;transform:translateY(0)}to{opacity:0;transform:translateY(80px)}}
.mgrow{transform-box:fill-box;transform-origin:50% 100%;animation:mgrow .7s ease-out both}@keyframes mgrow{from{transform:scale(0)}to{transform:scale(1)}}
.meat{animation:meat .6s ease-in both}@keyframes meat{to{opacity:.25}}.mout{opacity:0;animation:mout .6s ease-in forwards}@keyframes mout{to{opacity:1}}#mb{touch-action:none}
.meat,.mgrow{transform-box:fill-box}
.k-ctl{flex:none;display:flex;flex-direction:column;gap:6px;min-height:0}
.k-ctl.k-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.k-ctl.k-grid .w-card .w-pic{height:clamp(52px,9dvh,84px)}
.k-ctl.k-two{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.k-ctl:not(.k-grid):not(.k-two)>.w-card{align-self:center;width:46%}
.k-hint{text-align:center;color:var(--mute);font-size:16px;font-weight:600}
.w-prog{height:16px;border-radius:8px;background:#E5DCCB;overflow:hidden}.w-prog i{display:block;height:100%;width:0;background:#6FBF73;transition:width .2s}
.knife{transition:transform .15s}.knife.chop{transform:translateY(46px)}.khov{animation:khov 2.8s ease-in-out infinite}@keyframes khov{0%,100%{transform:translate(0,0)}45%,60%{transform:translate(-14px,26px)}}.karr{animation:karr 2.8s ease-in-out infinite}@keyframes karr{0%,100%{opacity:.3}45%,60%{opacity:.65}}.w-card.dim{opacity:.5}.k-ghost{position:fixed;left:0;top:0;width:84px;height:84px;pointer-events:none;z-index:60;filter:drop-shadow(0 6px 6px rgba(0,0,0,.2))}.k-ghost svg{width:100%;height:100%}.k-over{filter:drop-shadow(0 0 10px rgba(47,111,214,.6))}.k-ghost .w-emo{font-size:64px;line-height:84px;display:block;text-align:center}.ksl{animation:ksl 2.6s ease-in-out infinite}@keyframes ksl{0%,100%{transform:translate(0,0)}45%,60%{transform:translate(-66px,0)}}.mfin{animation:mfin .9s ease .5s both}@keyframes mfin{from{opacity:0}to{opacity:1}}
.flip{animation:flipit .5s ease}@keyframes flipit{50%{transform:translateY(-60px) scaleY(-1)}}
.b-scene,#wk{touch-action:none}
.w-map [id^=h_]{cursor:pointer}
.w-num{display:inline-grid;place-items:center;width:24px;height:24px;border-radius:12px;background:#fff;font-size:15px;vertical-align:2px}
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
  screen(`<header class="hhead"><div><h1>Little Learners</h1></div><button class="gear" id="gear" aria-label="Grown-up settings: press and hold">⚙️</button></header>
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
const HOUSE_GO = { shop: () => shop(farm), hive: () => hive(), carrot: () => blocks(), kitchen: () => kitchen(), park: () => park(), mush: () => mushrooms(), patch: () => grow() };
if (window.BUILDS && BUILDS.castle) BUILDS.castle.name = 'princess house';
function farm(justBuilt) {
  const my = ++wf; hush();
  const built = builtGet(), F = FARM2;
  const layers = F.spots.map(([id, x, y, label]) => {
    if (!built[id]) return spotSvg(id, x, y, label);
    const [bx, by, bw, bh] = F.boxes[id];
    return `<g class="built${id === justBuilt ? ' new' : ''}" data-spot="${id}"><rect x="${bx}" y="${by}" width="${bw}" height="${bh}" fill="transparent"/>${F.layers[id]}</g>`;
  }).join('');
  const name = id => (TRACKS[id] || BUILDS[id]).name;
  screen(`${head('Monster Fruit Farm')}<div class="w-say" id="wsay">${justBuilt ? `You built the ${name(justBuilt)}!` : 'Tap a house to play, or a dotted spot to build.'}</div>
    <div class="w-map" id="wmap"><svg viewBox="0 0 350 1100" role="img" aria-label="Monster Fruit Farm map">${F.base}${window.GROW ? GROW.map[store('ll-patch') ? 'grown' : 'empty'] : ''}${layers}${F.mon[built.bridge ? 'bridge' : 'none']}${F.bees}</svg></div>`);
  bindHome();
  const map = $('#wmap');
  const mg = map.querySelector('#h_mush'); if (mg) mg.insertAdjacentHTML('afterbegin', MUSH_SHED);
  map.querySelectorAll('[data-spot]').forEach(g => g.onclick = () => { hush(); build(g.dataset.spot); });
  Object.keys(HOUSE_GO).forEach(k => { const g = map.querySelector('#h_' + k); if (g) g.onclick = () => { hush(); HOUSE_GO[k](); }; });
  if (justBuilt) {
    const g = map.querySelector(`[data-spot="${justBuilt}"]`);
    if (g) { const r = g.getBoundingClientRect(), mr = map.getBoundingClientRect(); map.scrollTop += r.top - mr.top - mr.height / 2 + r.height / 2; }
    L().fanfare();   // the builder has already said the praise
  }
}
// Train and race tracks come in styles, from 5 parts up to 8: each build picks the next style.
function build(id) {
  const B = TRACKS[id] || BUILDS[id];
  let pieces = id === 'castle' ? CASTLE_PIECES : B.pieces, vb = '0 0 330 260', nextStyle = null, style = null;
  if (TRACKS[id]) {
    const st = store('ll-tracks') || {}, i = ((st[id] ?? -1) + 1) % B.styles.length;
    style = B.styles[i]; pieces = style.pieces; vb = '0 0 330 160'; nextStyle = () => { const s2 = store('ll-tracks') || {}; s2[id] = i; store('ll-tracks', s2); };
  }
  builder({ title: cap(B.name), name: B.name, bg: B.bg, pieces, vb, back: farm,
    // tracks: one praise line here, then one sound line while the train or car drives
    win: style && [`You did it!`, `You made a ${B.name}!`][rnd(2)],
    done: async my => { const b = builtGet(); b[id] = true; store('ll-farm', b); nextStyle && nextStyle();
      if (style) await runLap(style, pieces, (id === 'train' ? ['Choo choo!', 'Chugga chugga!'] : ['Vroom, vroom!', 'Ready, set, go!'])[rnd(2)], my);
      await sleep(style ? 500 : 1600); if (my === wf) farm(id); } });
}
// Once a track is built, the train (engine + wagon) or the race car drives one lap round it, seen from the side.
function runLap(style, pieces, words, my) {
  const svg = $('#wboard'); if (!svg || !style.lap) return Promise.resolve();
  const veh = pieces.filter(p => p.veh);
  veh.forEach(p => { const g = svg.querySelector(`[data-id="${p.id}"]`); if (g) g.style.display = 'none'; });
  const NS = 'http://www.w3.org/2000/svg', path = document.createElementNS(NS, 'path');
  path.setAttribute('d', style.lap); path.setAttribute('fill', 'none'); svg.appendChild(path);
  const len = path.getTotalLength();
  // start where the vehicle was standing
  let d0 = 0; if (veh[0]) { let best = 1e9; for (let d = 0; d < len; d += 4) { const q = path.getPointAtLength(d), e = Math.hypot(q.x - veh[0].veh[0], q.y - veh[0].veh[1]); if (e < best) { best = e; d0 = d; } } }
  const riders = style.riders.map(r => { const g = document.createElementNS(NS, 'g'); g.innerHTML = r; svg.appendChild(g); return { g, face: 1 }; });
  const gap = 46, ms = Math.max(8000, Math.min(12000, len / .05));
  talk(words, my);
  return new Promise(res => {
    const t0 = performance.now();
    const step = now => {
      if (my !== wf) return res();
      const t = Math.min(1, (now - t0) / ms), e = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      riders.forEach((r, k) => {
        const d = ((d0 + e * len - k * gap) % len + len) % len, a = path.getPointAtLength(d), b = path.getPointAtLength((d + 3) % len);
        if (Math.abs(b.x - a.x) > .4) r.face = b.x < a.x ? -1 : 1;
        r.g.setAttribute('transform', `translate(${a.x.toFixed(1)} ${a.y.toFixed(1)}) scale(${r.face} 1)`);
      });
      if (t < 1) requestAnimationFrame(step); else setTimeout(res, 400);
    };
    requestAnimationFrame(step);
  });
}
// One finish screen for the farm games.
function finish({ title, msg, art, vb, again, back = farm, backLabel = 'Back to farm' }) {
  const my = ++wf;
  screen(`${head(title)}<div class="w-say" id="wsay">${esc(msg)}</div><svg class="w-board" viewBox="${vb}" aria-hidden="true">${art}</svg>
    <div class="w-btns"><button id="wagain">Again</button><button class="main" id="wfarm">${esc(backLabel)}</button></div>`);
  bindHome(); $('#wfarm').onclick = () => { hush(); back(); }; $('#wagain').onclick = () => { hush(); again(); };
  L().fanfare(); hush(); talk(msg, my);
}
/* Bee hive: copy the honeycomb picture, one hexagon at a time. Two rounds a visit; after two visits, one tile more (3 to 6). */
function hive(round = 0, last) {
  const p = store('ll-hive') || { level: 3, wins: 0 }, n = Math.min(p.level + round, 6);
  // go through every card of this size before any comes back
  const seen = store('ll-hive-seen') || [], size = HIVE.cards.filter(c => c.n === n && c.name !== last);
  let pool = size.filter(c => !seen.includes(c.name)); if (!pool.length) { pool = size; store('ll-hive-seen', seen.filter(x => !size.some(c => c.name === x))); }
  const c = pool[rnd(pool.length)] || HIVE.cards[0]; store('ll-hive-seen', [...(store('ll-hive-seen') || []).filter(x => x !== c.name), c.name]);
  const name = c.name.charAt(0).toLowerCase() + c.name.slice(1);
  builder({ title: 'Bee hive', name, bg: HIVE.bg, pieces: c.pieces, vb: '0 0 350 300', back: farm, win: round ? '' : undefined,
    done: async my => {
      await sleep(700); if (my !== wf) return;
      if (round === 0) return hive(1, c.name);
      const q = store('ll-hive') || { level: 3, wins: 0 }; q.wins++; if (q.wins >= 2 && q.level < 5) { q.level++; q.wins = 0; } store('ll-hive', q);
      finish({ title: 'Bee hive', msg: 'Buzz, buzz! The bees love their new honeycomb!', art: HIVE.bg + c.pieces.map(x => x.svg).join(''), vb: '0 0 350 300', again: () => hive() });
    } });
}
/* Gas station parking: line the vehicles up in the same order as the picture. 4 lines, then 5. */
function park(round = 0) {
  const p = store('ll-park') || { n: 4, wins: 0 }, n = p.n, rowh = n === 4 ? 76 : 64, H = n * rowh + 16, sc = (rowh - 10) / 62;
  const line = pickN(Object.keys(VEH), n);
  let bg = `<defs><filter id="gy"><feColorMatrix type="saturate" values="0"/></filter></defs><rect width="350" height="${H}" rx="22" fill="#6B7480"/><rect width="44" height="${H}" rx="22" fill="#5B6470"/><path d="M14 ${8 + n * rowh} H336" stroke="#fff" stroke-width="3"/>`;
  const pieces = line.map((v, i) => {
    const y = 8 + i * rowh, body = T(195, y + rowh - 6, sc, VEH[v]);
    bg += `<path d="M14 ${y} H336" stroke="#fff" stroke-width="3"/><text x="28" y="${y + rowh / 2 + 8}" font-size="22" font-weight="700" fill="#fff" opacity=".85" text-anchor="middle">${i + 1}</text>`;
    return { id: 'v' + i, label: v, svg: body, bb: [138, y + 2, 114, rowh - 6],
      ol: `<g filter="url(#gy)" opacity=".35">${body}</g><rect x="52" y="${y + 5}" width="284" height="${rowh - 10}" rx="12" fill="none" stroke="#FFE27A" stroke-width="3" stroke-dasharray="10 7"/>` };
  });
  builder({ title: 'Gas station', name: 'parking line', bg, pieces, vb: `0 0 350 ${H}`, back: farm, win: round ? '' : undefined,
    done: async my => {
      await sleep(700); if (my !== wf) return;
      if (round === 0) return park(1);
      const q = store('ll-park') || { n: 4, wins: 0 }; q.wins++; if (q.wins >= 2 && q.n < 5) { q.n++; q.wins = 0; } store('ll-park', q);
      finish({ title: 'Gas station', msg: 'Everyone is parked in a line! Beep beep!', art: bg + pieces.map(x => x.svg).join(''), vb: `0 0 350 ${H}`, again: () => park() });
    } });
}
/* Pumpkin kitchen: see a dish, find the ingredients, then each dish's own steps (chop with the knife, add to a bowl, pour into the muffin tin,
   stir the pot, flip the pancake, bake in the oven), then serve in a bowl or on a plate. */
const KCHOP = { carrot: '#F2852A', potato: '#E8CFA0', tomato: '#E8434E', onion: '#F3E3C8', broccoli: '#3E8F3A', mushroom: '#E9D8C0', cheese: '#FFD45C', lettuce: '#9AD66A', cucumber: '#9AD66A', bokchoy: '#C9EAB4' };
const KBIT = k => KCHOP[k] || ({ egg: '#FFD45C', peas: '#8CD06A', berries: '#3E4A9A', rice: '#F4EBD0', noodles: '#F2D27A', pasta: '#F2D27A', flour: '#FFFFFF', corn: '#F7C948' })[k] || '#F2C94C';
const KFLOW = { soup: ['find', 'chop', 'pot', 'serve'], pasta: ['find', 'chop', 'pot', 'serve'], pizza: ['find', 'chop', 'oven', 'serve'], salad: ['find', 'chop', 'bowl'],
  muffins: ['find', 'bowl', 'tin', 'oven', 'serve'], friedrice: ['find', 'pan', 'stir', 'serve'], pancakes: ['find', 'bowl', 'flip', 'serve'], noodlesoup: ['find', 'chop', 'pot', 'serve'],
  potato: ['find', 'oven', 'serve'], corn: ['find', 'pot', 'serve'] };
const kname = k => KITCHEN.nice[k] || k;
const KNIFE = '<g><rect x="34" y="-7" width="46" height="14" rx="6" fill="#4A2C1A"/><circle cx="46" cy="0" r="2" fill="#C9D0D8"/><circle cx="68" cy="0" r="2" fill="#C9D0D8"/>'
  + '<path d="M34 -8 H-60 Q-74 -8 -78 4 H34Z" fill="#DDE3E9" stroke="#8D98A3" stroke-width="1.5"/><path d="M-70 1 H30" stroke="#fff" stroke-width="2" opacity=".8"/></g>';
let KBB = null;  // each ingredient's real centre, so it sits in the middle of its card and slot
function kbb() {
  if (KBB) return KBB; KBB = {};
  const m = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); m.setAttribute('style', 'position:absolute;left:-999px;width:10px;height:10px'); document.body.appendChild(m);
  Object.keys(KITCHEN.ing).forEach(k => { m.innerHTML = `<g>${KITCHEN.ing[k]}</g>`; const b = m.firstChild.getBBox(); KBB[k] = [b.x + b.width / 2, b.y + b.height / 2, Math.max(b.width, b.height)]; });
  m.remove(); return KBB;
}
const ING = (k, x, y, size) => { const [cx, cy, w] = kbb()[k], s = size / w; return `<g transform="translate(${(x - cx * s).toFixed(1)} ${(y - cy * s).toFixed(1)}) scale(${s.toFixed(3)})">${KITCHEN.ing[k]}</g>`; };
const ingPic = k => { const [cx, cy, w] = kbb()[k], h = w * .58; return `<svg class="w-pic" viewBox="${cx - h} ${cy - h} ${2 * h} ${2 * h}">${KITCHEN.ing[k]}</svg>`; };
function kitchen(pick) {
  const my = ++wf; hush();
  const K = KITCHEN, D = K.dishes.find(d => d.k === pick) || K.dishes[rnd(K.dishes.length)];
  const flow = [...(KFLOW[D.k] || ['find', 'pot', 'serve']), 'end'], inBowl = /bowl/.test(D.how) || D.k === 'salad';
  const chop = D.ing.filter(k => KCHOP[k]);
  let si = 0, got = [], lead = '', moving = false;
  screen(`<header class="w-head"><button class="ib" id="whome" aria-label="Home">🏠</button><div class="w-dots" id="wdots"></div><button class="w-rt" id="wback">Farm</button></header>
    <div class="w-model"><svg viewBox="-40 -30 80 60" aria-hidden="true">${K.dish[D.k]}</svg><div><small>Let's cook:</small><b>${esc(D.name)}</b></div></div>
    <div class="w-say" id="wsay"></div><svg class="w-board" id="wk" viewBox="0 0 350 330" role="img" aria-label="Kitchen"></svg><div class="k-ctl" id="wctl"></div>`);
  bindHome(); $('#wback').onclick = () => { hush(); farm(); };
  const sc = $('#wk'), ctl = $('#wctl');
  const dots = () => $('#wdots').innerHTML = flow.slice(0, -1).map((x, j) => `<i class="${j < si ? 'on' : j === si ? 'now' : ''}"></i>`).join('');
  // the "well done" words and the next question are said together, so there is no long pause between steps
  const ask = t => { setSay(t); talk(lead ? `${lead} ${t}` : t, my); lead = ''; };
  const next = async words => { if (moving) return; moving = true; L().chime(); if (words) { setSay(words); lead = words; } await sleep(words ? 700 : 250); if (my !== wf) return; si++; moving = false; sc.onclick = sc.onpointerdown = sc.onpointermove = sc.onpointerup = null; run(); };
  const pt = e => { const m = sc.getScreenCTM().inverse(), q = new DOMPoint(e.clientX, e.clientY).matrixTransform(m); return [q.x, q.y]; };
  // Drag a card onto the board (basket, bowl or pan); a plain tap still works through onclick.
  const dragIn = (b, ok, accept) => dragCard(b, sc, ok, accept, () => my === wf);
  // the next thing to add glows; the rest are dimmed (still tappable)
  const markNext = want => ctl.querySelectorAll('[data-k]').forEach(x => { x.classList.toggle('glow', x.dataset.k === want); x.classList.toggle('dim', !!want && x.dataset.k !== want); });
  const run = () => { if (my !== wf) return; dots(); ({ find, chop: chopStep, bowl: () => addTo('bowl'), pan: () => addTo('pan'), tin, pot: () => stir('pot'), stir: () => stir('pan'), flip, oven, serve, end: done })[flow[si]](); };
  const vessel = (kind, items) => {
    const bits = items.map((k, j) => k === 'egg' ? `<g class="popin"><ellipse cx="${150 + j * 24}" cy="${kind === 'pan' ? 150 : 172}" rx="18" ry="10" fill="#fff"/><circle cx="${150 + j * 24}" cy="${kind === 'pan' ? 149 : 171}" r="7" fill="#FFC93C"/></g>`
      : `<g class="popin">${Array.from({ length: 6 }, (_, r) => { const a = j * 1.7 + r * 1.05, x = 175 + Math.cos(a) * (18 + r * 7), y = (kind === 'pan' ? 150 : 172) + Math.sin(a) * 7; return k === 'flour' ? `<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="9" ry="5" fill="#fff" stroke="#E4DCCB"/>` : `<rect x="${(x - 5).toFixed(0)}" y="${(y - 3).toFixed(0)}" width="10" height="7" rx="${k === 'berries' || k === 'peas' ? 4 : 2}" fill="${KBIT(k)}" stroke="#0002"/>`; }).join('')}</g>`).join('');
    if (kind === 'pan') return K.bg + K.stove + K.pan + bits;
    return K.bg + '<rect y="250" width="350" height="80" fill="#C98D5C"/>' + T(175, 186, 3.2, '<path d="M-30 -2 H30 Q28 22 0 24 Q-28 22 -30 -2Z" fill="#fff" stroke="#9AA6B2"/><path d="M-12 24 h24" stroke="#9AA6B2" stroke-width="3"/>') + '<ellipse cx="175" cy="180" rx="96" ry="16" fill="#F2F4F7" stroke="#9AA6B2" stroke-width="2"/>' + bits;
  };
  function find() {
    const need = D.ing.find(k => !got.includes(k)), n = D.ing.length, xs = D.ing.map((_, j) => 175 + (j - (n - 1) / 2) * 92);
    sc.innerHTML = K.bg + `<text x="175" y="36" font-size="18" font-weight="700" text-anchor="middle" fill="#6E6A80">You need:</text>`
      + D.ing.map((k, j) => `<rect x="${xs[j] - 40}" y="50" width="80" height="80" rx="18" fill="#fff" stroke="${k === need ? '#F2C14E' : got.includes(k) ? '#6FBF73' : '#C9A06A'}" stroke-width="${k === need || got.includes(k) ? 4 : 2}" stroke-dasharray="${got.includes(k) ? 0 : '7 6'}"${k === need ? ' class="glowo"' : ''}/>`
        + `<g opacity="${got.includes(k) ? 1 : .3}" ${got.includes(k) ? 'class="popin"' : ''}>${ING(k, xs[j], 90, 60)}</g>`).join('')
      + '<path d="M70 214 H280 L262 290 Q260 298 250 298 H100 Q90 298 88 290Z" fill="#D9A066" stroke="#9C6A3A" stroke-width="2"/>' + Array.from({ length: 9 }, (_, q) => `<path d="M${94 + q * 20} 218 L${100 + q * 18} 294" stroke="#B07A4A" stroke-width="2"/>`).join('')
      + '<path d="M100 214 Q175 140 250 214" stroke="#9C6A3A" stroke-width="7" fill="none"/>' + got.map((k, j) => `<g class="popin">${ING(k, 175 + (j - (got.length - 1) / 2) * 56, 206, 52)}</g>`).join('');
    if (!need) return next(n > 1 ? 'We have everything!' : 'Got it!');
    if (!ctl.dataset.on) {
      const extra = pickN(Object.keys(K.ing).filter(k => !D.ing.includes(k)), 6 - n);
      ctl.dataset.on = 1; ctl.className = 'k-ctl k-grid';
      ctl.innerHTML = shuffle([...D.ing, ...extra]).map(k => `<button class="w-card" data-k="${k}">${ingPic(k)}<span>${esc(kname(k))}</span></button>`).join('');
      const take = b => {
        const want = D.ing.find(k => !got.includes(k)); if (!want || my !== wf || b.classList.contains('used')) return;
        if (b.dataset.k === want) { got.push(want); b.classList.add('used'); L().chime(); lead = `The ${kname(want)}!`; find(); }
        else { L().boop(); if (L().S.errorless) ctl.querySelectorAll('[data-k]').forEach(x => x.dataset.k === want ? x.classList.add('glow') : x.classList.add('faded')); else { b.classList.remove('wrong'); void b.offsetWidth; b.classList.add('wrong'); } talk(`That is the ${kname(b.dataset.k)}. Find the ${kname(want)}.`, my); }
      };
      ctl.querySelectorAll('[data-k]').forEach(b => { b.onclick = () => { if (!b._drag) take(b); }; dragIn(b, q => q[1] > 120, () => take(b)); });
    }
    markNext(need);
    ask(got.length ? `Now find the ${kname(need)}.` : `Let's make ${D.name.toLowerCase()}! Find the ${kname(need)}.`);
  }
  function chopStep() {
    let j = 0, cuts = 0, busy = false; ctl.dataset.on = ''; ctl.className = 'k-ctl'; ctl.innerHTML = '<p class="k-hint">Slide down to cut!</p>';
    const CX = [120, 150, 180];
    noScroll(sc);
    const draw = () => {
      const k = chop[j], edges = [84, ...CX.slice(0, cuts), 216];
      // the food stays the same size: each cut splits it into pieces that move a little apart
      const pieces = edges.slice(1).map((x1, q) => { const x0 = edges[q], dx = (q - cuts / 2) * 7;
        return `<clipPath id="kc${q}"><rect x="${x0}" y="60" width="${x1 - x0}" height="220"/></clipPath><g transform="translate(${dx.toFixed(1)} 0)"><g clip-path="url(#kc${q})">${ING(k, 150, 168, 120)}</g></g>`; }).join('');
      const nx = CX[cuts];
      sc.innerHTML = K.bg + K.board + pieces
        + (nx ? `<path d="M${nx} 100 V236" stroke="#fff" stroke-width="3" stroke-dasharray="8 7" class="glowo" style="pointer-events:none"/>`
          + `<g class="karr" aria-hidden="true"><path d="M${nx + 40} 96 V158" stroke="#6E6A80" stroke-width="5" stroke-dasharray="7 7" stroke-linecap="round" fill="none"/><path d="M${nx + 28} 146 L${nx + 40} 162 L${nx + 52} 146" stroke="#6E6A80" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></g>`
          + `<g style="pointer-events:none"><g transform="translate(${nx} 66) scale(.72) rotate(-90)"><g class="ksl">${KNIFE}</g></g></g>` : '')
        + '<path id="ktrail" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".9" style="pointer-events:none"/>';
    };
    let pts = null;
    const cutIt = async () => {
      busy = true; cuts++; L().boop(); draw();
      if (cuts < 3) { busy = false; return; }
      j++; cuts = 0; L().chime();
      if (j < chop.length) { lead = 'Chop, chop, chop!'; await sleep(700); if (my !== wf) return; busy = false; draw(); ask(`Now cut the ${kname(chop[j])}.`); }
      else next('Chop, chop, chop! All chopped.');
    };
    sc.onpointerdown = e => { if (busy || my !== wf) return; try { sc.setPointerCapture(e.pointerId); } catch (err) {} pts = [pt(e)]; };
    sc.onpointermove = e => {
      if (!pts || busy) return; const q = pt(e); pts.push(q);
      const tr = sc.querySelector('#ktrail'); if (tr) tr.setAttribute('d', 'M' + pts.map(([x, y]) => `${x.toFixed(0)} ${y.toFixed(0)}`).join(' L'));
      const on = pts.filter(([x]) => x > 70 && x < 230), ys = on.map(([, y]) => y);
      if (ys.length && Math.max(...ys) - Math.min(...ys) > 70) { pts = null; cutIt(); }   // one slice down through the food
    };
    sc.onpointerup = sc.onpointercancel = () => { pts = null; const tr = sc.querySelector('#ktrail'); if (tr) tr.setAttribute('d', ''); };
    draw(); ask(`Slide down to cut the ${kname(chop[0])}.`);
  }
  function addTo(kind) {
    const list = D.ing.slice(), added = [];
    ctl.dataset.on = ''; ctl.className = 'k-ctl k-grid';
    const draw = () => sc.innerHTML = vessel(kind, added);
    ctl.innerHTML = list.map(k => `<button class="w-card" data-k="${k}">${ingPic(k)}<span>${k === 'egg' ? 'Crack egg' : esc(cap(kname(k)))}</span></button>`).join('');
    const put = b => {
      if (my !== wf || b.classList.contains('used')) return; const k = b.dataset.k;
      b.classList.add('used'); added.push(k); draw(); L().boop(); markNext(list.find(q => !added.includes(q)));
      if (added.length === list.length) next(kind === 'pan' ? 'Sizzle! All in the pan.' : D.k === 'salad' ? 'All in the bowl!' : 'All in the bowl! Mix, mix.');
      else talk(k === 'egg' ? 'Crack! In goes the egg.' : `In go the ${kname(k)}!`, my);
    };
    ctl.querySelectorAll('[data-k]').forEach(b => { b.onclick = () => { if (!b._drag) put(b); }; dragIn(b, () => true, () => put(b)); });
    markNext(list[0]);
    draw(); ask(kind === 'pan' ? 'Put each one in the pan.' : `Put each one in the bowl.${list.includes('egg') ? ' Crack the egg!' : ''}`);
  }
  function tin() {
    let n = 0; ctl.className = 'k-ctl'; ctl.innerHTML = '<p class="k-hint">Tap the muffin tin to fill each cup.</p>';
    const draw = () => sc.innerHTML = K.bg + '<rect y="250" width="350" height="80" fill="#C98D5C"/>'
      + T(80, 96, 1.6, '<path d="M-30 -2 H30 Q28 22 0 24 Q-28 22 -30 -2Z" fill="#fff" stroke="#9AA6B2"/><ellipse cx="0" cy="-2" rx="29" ry="6" fill="#E9CFA0"/>' + [[-10, -3], [6, -2], [14, -4]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2" fill="#3E4A9A"/>`).join(''))
      + '<rect x="40" y="170" width="270" height="74" rx="14" fill="#B8C2CC" stroke="#6B7480" stroke-width="2"/>'
      + [0, 1, 2, 3].map(q => `<ellipse cx="${88 + q * 58}" cy="207" rx="24" ry="20" fill="#6B7480"/><ellipse cx="${88 + q * 58}" cy="207" rx="21" ry="17" fill="#fff" stroke="#B9CBE2"/>`
        + (q < n ? `<g class="popin"><ellipse cx="${88 + q * 58}" cy="205" rx="18" ry="13" fill="#E9CFA0"/><circle cx="${82 + q * 58}" cy="203" r="2.4" fill="#3E4A9A"/><circle cx="${94 + q * 58}" cy="207" r="2.2" fill="#3E4A9A"/></g>` : '')).join('')
      + `<rect x="30" y="160" width="290" height="96" fill="transparent" id="tinhit" style="cursor:pointer"/>`;
    draw();
    sc.onclick = () => { if (my !== wf || n >= 4) return; n++; L().boop(); draw(); if (n === 4) next('All four cups are full!'); };
    ask('Pour the batter into the muffin tin. Tap to fill each cup.');
  }
  function stir(kind) {
    ctl.dataset.on = ''; ctl.className = 'k-ctl'; ctl.innerHTML = '<div class="w-prog"><i id="kprog"></i></div><p class="k-hint">Move your finger round and round.</p>';
    const [cx, cy, rx, ry] = kind === 'pan' ? [175, 150, 48, 9] : [175, 121, 44, 8];
    const bits = D.ing.map((k, q) => Array.from({ length: 3 }, (_, r) => { const a = q * 2.1 + r * 2; return `<rect x="${(cx + Math.cos(a) * rx * .7 - 5).toFixed(0)}" y="${(cy + Math.sin(a) * ry * .7 - 3).toFixed(0)}" width="10" height="6" rx="2" fill="${KBIT(k)}"/>`; }).join('')).join('');
    const base = kind === 'pot' ? K.stove + K.pot : K.stove + K.pan;
    const steam = [140, 210].map(x => `<path d="M${x} ${cy - 28} q-8 -12 0 -24 q8 -12 0 -24" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/>`).join('');
    // faint round-and-round arrow just outside the pot or pan
    const ax = rx + 30, ay = ry + 20, at = d => [(cx + ax * Math.cos(d * Math.PI / 180)).toFixed(1), (cy + ay * Math.sin(d * Math.PI / 180)).toFixed(1)];
    const [x0, y0] = at(200), [x1, y1] = at(140);
    const stirArrow = `<defs><marker id="kstir" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="3.4" markerHeight="3.4" orient="auto"><path d="M0 0 L10 5 L0 10Z" fill="#6E6A80"/></marker></defs>`
      + `<path class="karr" d="M${x0} ${y0} A${ax} ${ay} 0 1 1 ${x1} ${y1}" fill="none" stroke="#6E6A80" stroke-width="4.5" stroke-linecap="round" stroke-dasharray="9 8" marker-end="url(#kstir)" style="pointer-events:none"/>`;
    sc.innerHTML = K.bg + base + `<g id="kbits">${bits}</g><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="#fff" stroke-width="2.5" stroke-dasharray="7 6" class="glowo"/>${steam}${stirArrow}<g id="kspoon" transform="translate(${cx + rx} ${cy})">${K.spoon}</g>`;
    ask(kind === 'pot' ? 'Into the pot! Stir, stir, stir.' : 'Stir it in the pan. Round and round!');
    let acc = 0, last = null, done = false;
    const move = e => {
      if (done || my !== wf) return; const [x, y] = pt(e), a = Math.atan2((y - cy) / ry, (x - cx) / rx);
      $('#kspoon').setAttribute('transform', `translate(${(cx + rx * Math.cos(a)).toFixed(1)} ${(cy + ry * Math.sin(a)).toFixed(1)})`);
      $('#kbits').setAttribute('transform', `rotate(${(a * 20).toFixed(1)} ${cx} ${cy})`);
      if (last !== null) { let d = Math.abs(a - last); if (d > Math.PI) d = 2 * Math.PI - d; acc += d; }
      last = a; $('#kprog').style.width = Math.min(100, acc / (Math.PI * 6) * 100) + '%';
      if (acc >= Math.PI * 6) { done = true; next('It smells yummy! All cooked.'); }
    };
    sc.onpointerdown = e => { last = null; try { sc.setPointerCapture(e.pointerId); } catch (err) {} move(e); };
    sc.onpointermove = e => { if (e.buttons || e.pointerType === 'touch') move(e); };
    sc.onpointerup = () => { last = null; };
  }
  function flip() {
    let n = 0; ctl.className = 'k-ctl'; ctl.innerHTML = '<p class="k-hint">Tap the pan to flip.</p>';
    const draw = () => sc.innerHTML = K.bg + K.stove + K.pan + `<g id="cake" class="${n ? 'flip' : ''}" style="transform-box:fill-box;transform-origin:center"><ellipse cx="175" cy="148" rx="44" ry="11" fill="${n ? '#D9913E' : '#F4DDA8'}" stroke="#9C5A1E"/>${n ? '' : '<circle cx="160" cy="146" r="2" fill="#3E4A9A"/><circle cx="186" cy="149" r="2" fill="#3E4A9A"/>'}</g>`;
    draw(); ask('Cook the pancake. Tap to flip it!');
    sc.onclick = () => { if (my !== wf || n >= 2) return; n++; L().boop(); draw(); if (n === 2) next('Flip, flip! Golden pancakes.'); else talk('Flip! One more time.', my); };
  }
  function oven() {
    ctl.className = 'k-ctl'; ctl.innerHTML = '<div class="w-prog"><i id="kprog"></i></div><p class="k-hint">Tap the oven.</p>';
    const inside = D.k === 'muffins' ? '<rect x="110" y="160" width="130" height="30" rx="6" fill="#B8C2CC" stroke="#6B7480"/>' + [0, 1, 2, 3].map(q => `<path d="M${122 + q * 30} 162 q12 -22 24 0Z" fill="#D9A066" stroke="#8E5420"/>`).join('')
      : T(175, 150, 1.3, K.dish[D.k]);
    sc.innerHTML = K.bg + K.oven + `<g id="kwin" opacity=".5">${K.win}</g><g id="kin"></g><rect x="60" y="30" width="230" height="210" fill="transparent" style="cursor:pointer"/>`;
    ask(D.k === 'muffins' ? 'Put the muffin tin in the oven. Tap the oven.' : 'Into the oven! Tap the oven.');
    sc.onclick = async () => {
      sc.onclick = null; L().boop(); $('#kwin').setAttribute('opacity', 1); $('#kin').innerHTML = `<g class="popin">${inside}</g>`;
      setSay('Bake, bake… wait for the ding!'); talk('Bake, bake. Wait for the ding!', my);
      for (let t = 1; t <= 15; t++) { await sleep(200); if (my !== wf) return; $('#kprog').style.width = t * 100 / 15 + '%'; }
      next('Ding! It is ready!');
    };
  }
  function serve() {
    const table = K.bg + '<rect y="210" width="350" height="120" fill="#C98D5C"/><path d="M0 210 H350" stroke="#A8703E" stroke-width="4"/>';
    sc.innerHTML = table;
    const right = inBowl ? 'bowl' : 'plate';
    ctl.className = 'k-ctl k-two'; ctl.innerHTML = ['bowl', 'plate'].map(k => `<button class="w-card" data-k="${k}"><svg class="w-pic" viewBox="-40 -30 80 60">${K['empty_' + k]}</svg><span>${cap(k)}</span></button>`).join('');
    ask('Time to serve. A bowl, or a plate?');
    ctl.querySelectorAll('[data-k]').forEach(b => b.onclick = () => {
      if (b.dataset.k !== right) { L().boop(); b.classList.remove('wrong'); void b.offsetWidth; b.classList.add('wrong'); talk(`${D.name} goes ${inBowl ? 'in a bowl' : 'on a plate'}.`, my); return; }
      L().chime(); lead = `${D.name}, ${inBowl ? 'in a bowl' : 'on a plate'}!`; next('');
    });
  }
  function done() {
    const table = K.bg + '<rect y="210" width="350" height="120" fill="#C98D5C"/><path d="M0 210 H350" stroke="#A8703E" stroke-width="4"/>';
    finish({ title: 'Pumpkin kitchen', msg: `You made ${D.name.toLowerCase()}! Yum, yum!`, art: table + `<g class="popin">${T(175, 196, 2.6, K.dish[D.k])}</g>`, vb: '0 0 350 330', again: () => kitchen() });
  }
  run();
}
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

// a little wooden math shed with a 1 2 3 sign, so the mushroom game is easy to spot on the map
const MUSH_SHED = '<g aria-hidden="true"><ellipse cx="292" cy="969" rx="36" ry="5" fill="#000" opacity=".08"/>'
  + '<rect x="267" y="926" width="50" height="42" rx="4" fill="#F3D3A0" stroke="#A8783E" stroke-width="2"/>'
  + '<path d="M270 936 H314 M270 946 H314 M270 956 H314" stroke="#E2BC82" stroke-width="1.5"/>'
  + '<path d="M260 930 L292 904 L324 930Z" fill="#D9734E" stroke="#A44D2F" stroke-width="2.5" stroke-linejoin="round"/>'
  + '<rect x="284" y="950" width="16" height="18" rx="6" fill="#8E5A36"/><circle cx="296" cy="960" r="1.4" fill="#F2C94C"/>'
  + '<rect x="270" y="930" width="44" height="17" rx="5" fill="#fff" stroke="#A8783E" stroke-width="1.5"/>'
  + [['1', 281, '#E8505B'], ['2', 292, '#2F6FD6'], ['3', 303, '#3F9A5E']].map(([d, x, c]) => `<text x="${x}" y="943" font-size="13" font-weight="800" text-anchor="middle" fill="${c}" font-family="ui-rounded,'SF Pro Rounded',system-ui,sans-serif">${d}</text>`).join('')
  + '</g>';
/* Drag a choice card onto a picture (cart, table, scene, basket, bowl…). A plain tap still works through the card's
   onclick, which should check b._drag. ok([x, y]) gets the drop point in the picture's own units. */
function dragCard(b, sc, ok, accept, live) {
  b.style.touchAction = 'none';
  b.onpointerdown = e => {
    if (!live() || b.classList.contains('used')) return;
    const sx = e.clientX, sy = e.clientY; let ghost = null;
    try { b.setPointerCapture(e.pointerId); } catch (err) {}
    const at = ev => { const q = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(sc.getScreenCTM().inverse()); return [q.x, q.y]; };
    const over = ev => { const r = sc.getBoundingClientRect(); if (ev.clientX < r.left || ev.clientX > r.right || ev.clientY < r.top || ev.clientY > r.bottom) return false; return ok(at(ev)); };
    b.onpointermove = ev => {
      if (!ghost && Math.hypot(ev.clientX - sx, ev.clientY - sy) < 10) return;
      if (!ghost) { ghost = document.createElement('div'); ghost.className = 'k-ghost'; ghost.innerHTML = (b.querySelector('svg, .w-emo') || b).outerHTML; document.body.appendChild(ghost); b.style.opacity = .35; }
      ghost.style.transform = `translate(${ev.clientX - 42}px, ${ev.clientY - 60}px)`;
      sc.classList.toggle('k-over', over(ev));
    };
    b.onpointerup = b.onpointercancel = ev => {
      b.onpointermove = b.onpointerup = b.onpointercancel = null;
      if (!ghost) return;
      ghost.remove(); b.style.opacity = ''; sc.classList.remove('k-over');
      b._drag = true; setTimeout(() => { b._drag = false; }, 400);
      if (ev.type === 'pointerup' && live() && over(ev)) accept();
    };
  };
}
const HALO_BLUE = 'filter:drop-shadow(0 0 3px rgba(255,255,255,1)) drop-shadow(0 0 10px rgba(47,111,214,.75))';
const HALO = 'filter:drop-shadow(0 0 4px rgba(255,214,102,.95)) drop-shadow(0 0 12px rgba(255,205,80,.7))';
/* Follow-the-model builder: the next outline glows; tap or drag the matching piece.
   win: the words said at the end ('' = none, when a finish screen speaks next; left out = praise + "You built …"). */
function builder({ title, name, bg, pieces, vb, back, done, levelNote, win }) {
  const my = ++wf; hush();
  const S = L().S;
  const placed = new Set();
  let tray = shuffle(pieces.map(p => p.id)), justPlaced = null;
  const byId = id => pieces.find(p => p.id === id);
  const next = () => pieces.find(p => !placed.has(p.id));
  const [mx, my0, mw, mh] = bbOf(pieces);
  const outline = (p, glow) => glow && p.oln
    ? `<g class="halo" style="${HALO_BLUE}">${p.oln}</g>`   // bee hive: white spot with a blue edge stands out on the honey
    : p.ol
    ? (glow ? `<g class="halo" style="${HALO_BLUE}"><g opacity=".55">${p.svg}</g>${p.ol}</g>` : `<g opacity="${p.oln ? .4 : .3}">${p.ol}</g>`)
    : (glow ? `<g class="halo" style="${HALO_BLUE}"><g opacity=".6">${p.svg}</g></g>` : `<g opacity=".12" style="filter:grayscale(1)">${p.svg}</g>`);
  screen(`<header class="w-head"><button class="ib" id="whome" aria-label="Back">🏠</button><div class="w-dots" id="wdots"></div><button class="w-rt" id="wback">Farm</button></header>
    <div class="w-model"><svg viewBox="${mx - 8} ${my0 - 8} ${mw + 16} ${mh + 16}" aria-hidden="true">${pieces.map(p => p.svg).join('')}</svg><div><small>Look! Make this:</small><b>${esc(cap(name))}</b></div></div>
    <div class="w-say" id="wsay"></div>
    <svg class="w-board" id="wboard" viewBox="${vb}" preserveAspectRatio="xMidYMid meet"></svg>
    <div class="w-tray" id="wtray"></div>`);
  bindHome(home); $('#wback').onclick = () => { hush(); back(); };
  const draw = () => {
    const n = next();
    $('#wdots').innerHTML = pieces.map((p, i) => `<i class="${placed.has(p.id) ? 'on' : p === n ? 'now' : ''}"></i>`).join('');
    $('#wboard').innerHTML = bg + pieces.map(p => placed.has(p.id) ? `<g data-id="${p.id}" class="${p.id === justPlaced ? 'popin' : ''}">${p.svg}</g>` : outline(p, p === n)).join('');
    // one button for each kind of piece (8 track pieces are only 3 or 4 kinds)
    const shown = []; tray.forEach(id => { if (!shown.some(x => byId(x).label === byId(id).label)) shown.push(id); });
    $('#wtray').innerHTML = shown.map(id => { const p = byId(id), [x, y, w, h] = p.bb, m = Math.max(w, h) * .08; return `<button data-p="${id}" aria-label="${esc(p.label)}"><svg viewBox="${x - m} ${y - m} ${w + 2 * m} ${h + 2 * m}" aria-hidden="true">${p.svg}</svg></button>`; }).join('');
    bindTray();
  };
  const ask = (first) => { const n = next(); if (!n) return; const t = first ? `Look! Let's build ${/^(a|an) /.test(name) ? name : 'the ' + name}. Find the ${n.label}.` : `Now find the ${n.label}.`; setSay(`Find the ${n.label}.`); talk(t, my); };
  const choose = async (id, btn) => {
    const n = next(); if (!n || my !== wf) return;
    const p = byId(id);
    if (p.label === n.label) {
      tray = tray.filter(x => x !== id); placed.add(n.id); justPlaced = n.id; L().chime(); draw();
      if (!next()) { const built = `You built ${/^(a|an) /.test(name) ? name : 'the ' + name}!`, words = win ?? `${praise()} ${built}`; setSay(win || built); L().fanfare(); hush(); if (words) await say(words); if (my === wf) done(my); return; }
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

/* Mushroom math: 3 rounds, each a different kind picked from 4: count them, fill the number baskets,
   halves (cut one in half, or share fairly), and adding or taking away up to 10. */
const MSH = '<path d="M-7 0 Q-9 16 -6 22 Q0 25 6 22 Q9 16 7 0Z" fill="#F6ECDC" stroke="#B8A58A" stroke-width="1.2"/>'
  + '<path d="M-22 2 C -26 -6, -18 -22, 0 -22 C 18 -22, 26 -6, 22 2 C 12 6, -12 6, -22 2Z" fill="#E0484F" stroke="#8E1A24" stroke-width="1.2"/>'
  + '<circle cx="-10" cy="-10" r="3.4" fill="#FFF6EE"/><circle cx="5" cy="-15" r="2.8" fill="#FFF6EE"/><circle cx="12" cy="-5" r="2.4" fill="#FFF6EE"/><circle cx="-2" cy="-4" r="2" fill="#FFF6EE"/>';
const MSH_OUT = '<path d="M-7 0 Q-9 16 -6 22 Q0 25 6 22 Q9 16 7 0Z M-22 2 C -26 -6, -18 -22, 0 -22 C 18 -22, 26 -6, 22 2 C 12 6, -12 6, -22 2Z" fill="none" stroke="#6E6A80" stroke-width="1.6" stroke-dasharray="3 3"/>';
// a hand with the pointing finger out; the fingertip is at 0,0 and it taps on a slant
// a pointing finger (emoji); its tip is at 0,0 and it taps on a slant
const HAND = '<g style="pointer-events:none"><animateTransform attributeName="transform" type="translate" additive="sum" values="10 14;0 0;10 14" dur="1.1s" repeatCount="indefinite"/>'
  + '<text x="4" y="-4" font-size="30" text-anchor="middle" dominant-baseline="hanging" transform="rotate(-18)">👆</text></g>';
const MU = (x, y, s = 1.25, attr = '') => `<g ${attr} transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s})" style="cursor:pointer">${MSH}</g>`;
const MBG = '<rect width="350" height="300" rx="22" fill="#D3EDBD"/><ellipse cx="175" cy="300" rx="230" ry="60" fill="#BFE0A3"/>'
  + [[30, 40], [300, 30], [60, 270], [320, 250], [170, 22]].map(([x, y]) => `<path d="M${x} ${y} l3 -9 l3 9 M${x + 7} ${y} l3 -7 l3 7" stroke="#8CC46E" stroke-width="2" fill="none"/>`).join('');
const MBASKET = (x, y, n, on) => `<g transform="translate(${x} ${y})">${on ? `<ellipse cx="0" cy="6" rx="52" ry="40" fill="#fff" opacity=".7" class="halo" style="${HALO}"/>` : ''}`
  + '<path d="M-40 -8 H40 L32 30 Q30 36 22 36 H-22 Q-30 36 -32 30Z" fill="#C98D5C" stroke="#7A4A28" stroke-width="2"/>'
  + '<path d="M-36 4 H36 M-34 18 H34 M-20 -8 L-16 36 M0 -8 V36 M20 -8 L16 36" stroke="#9C6A3A" stroke-width="2"/><path d="M-30 -8 Q0 -46 30 -8" stroke="#7A4A28" stroke-width="5" fill="none"/>'
  + `<circle cx="0" cy="56" r="17" fill="#fff" stroke="#4F6FA8" stroke-width="3"/><text x="0" y="66" font-size="26" font-weight="800" text-anchor="middle" fill="#3D3B4F">${n}</text></g>`;
const mSpots = (n, x0, y0, w, h) => { const rows = n <= 5 ? 1 : 2, per = Math.ceil(n / rows), out = [];
  for (let i = 0; i < n; i++) { const r = Math.floor(i / per), c = i % per, inRow = r === rows - 1 ? n - per * (rows - 1) : per; out.push([x0 + w * (c + .5) / inRow, y0 + (rows === 1 ? h / 2 : h * (r + .5) / rows)]); } return out; };
function mushrooms() {
  const my = ++wf; hush();
  const kinds = pickN(['count', 'basket', 'half', 'sum'], 3); let ri = 0, lead = '';
  screen(`<header class="w-head"><button class="ib" id="whome" aria-label="Home">🏠</button><div class="w-dots" id="wdots"></div><button class="w-rt" id="wback">Farm</button></header>
    <div class="w-model"><svg viewBox="-30 -28 60 56" aria-hidden="true">${MSH}</svg><div><small>Mushroom math</small><b id="mtitle"></b></div></div>
    <div class="w-say" id="wsay"></div><svg class="w-board" id="mb" viewBox="0 0 350 300" role="img" aria-label="Mushrooms"></svg><div class="m-ctl" id="mc"></div>`);
  bindHome(); $('#wback').onclick = () => { hush(); farm(); };
  const sc = $('#mb'), ctl = $('#mc');
  const dots = () => $('#wdots').innerHTML = kinds.map((_, j) => `<i class="${j < ri ? 'on' : j === ri ? 'now' : ''}"></i>`).join('');
  const ask = t => { setSay(t); talk(lead ? `${lead} ${t}` : t, my); lead = ''; };
  const next = async words => { L().chime(); setSay(words); ctl.innerHTML = ''; sc.onclick = sc.onpointerdown = sc.onpointermove = sc.onpointerup = null; hush(); await say(words); await sleep(300); if (my !== wf) return; ri++; run(); };
  const run = () => { if (my !== wf) return; dots(); if (ri >= kinds.length) return end(); ({ count, basket, half, sum })[kinds[ri]](); };
  // three number buttons; the right one moves on
  const numbers = (n, words, onRight) => {
    const o = new Set([n]); while (o.size < 3) { const v = n + [-2, -1, 1, 2][rnd(4)]; if (v >= 1 && v <= 10) o.add(v); }
    ctl.innerHTML = `<div class="m-nums">${shuffle([...o]).map(v => `<button data-n="${v}">${v}</button>`).join('')}</div>`;
    ctl.querySelectorAll('[data-n]').forEach(b => b.onclick = () => {
      if (+b.dataset.n === n) { onRight && onRight(); return next(words); }
      L().boop(); b.classList.remove('wrong'); void b.offsetWidth; b.classList.add('wrong');
      if (L().S.errorless) ctl.querySelectorAll('[data-n]').forEach(x => +x.dataset.n === n ? x.classList.add('glow') : x.classList.add('faded'));
      talk(`That's ${b.dataset.n}. Count again.`, my);
    });
  };
  // 1. tap each mushroom to count it, then pick how many
  function count() {
    $('#mtitle').textContent = 'Count them';
    const n = 3 + rnd(6), at = mSpots(n, 20, 50, 310, 200).map(([x, y]) => [x + rnd(14) - 7, y + rnd(14) - 7]), num = []; let k = 0;
    const draw = () => { const h = at.findIndex((_, i) => !num[i]);
      sc.innerHTML = MBG + at.map(([x, y], i) => MU(x, y, 1.3, `data-i="${i}"`) + (num[i] ? `<g class="popin"><circle cx="${x}" cy="${y - 36}" r="13" fill="#fff" stroke="#4F6FA8" stroke-width="2.5"/><text x="${x}" y="${y - 30}" font-size="17" font-weight="800" text-anchor="middle" fill="#3D3B4F">${num[i]}</text></g>` : '')).join('')
        + (h >= 0 ? `<g transform="translate(${at[h][0] + 4} ${at[h][1] - 8})">${HAND}</g>` : ''); };
    draw(); ctl.innerHTML = '';
    sc.onclick = e => { const g = e.target.closest('[data-i]'); if (!g || num[g.dataset.i]) return; num[g.dataset.i] = ++k; draw(); L().chime(); hush(); say(String(k));
      if (k === n) { sc.onclick = null; setTimeout(() => { if (my !== wf) return; ask('How many?'); numbers(n, `Yes, ${n}!`); }, 700); } };
    ask('Tap and count.');
  }
  // 2. drag the right number of mushrooms into each basket. Starts with 3 to 5 mushrooms; one more each time, up to 9.
  function basket() {
    $('#mtitle').textContent = 'Fill the baskets';
    const lv = store('ll-mush') || 3, total = Math.min(9, lv + rnd(3)); store('ll-mush', Math.min(7, lv + 1));
    const nb = total <= 4 ? 2 : 2 + rnd(2); let want;
    do { want = Array.from({ length: nb }, () => 1 + rnd(4)); } while (want.reduce((a, b) => a + b) !== total);
    const bx = nb === 2 ? [105, 245] : [62, 175, 288], have = want.map(() => 0); let pile = total, drag = null, shown = false;
    const cur = () => have.findIndex((h, i) => h < want[i]);
    const draw = () => {
      const left = mSpots(pile, 20, 40, 310, 90), b = cur();
      sc.innerHTML = MBG + want.map((n, i) => MBASKET(bx[i], 196, n, i === b) + Array.from({ length: have[i] }, (_, j) => MU(bx[i] - (Math.min(have[i], 4) - 1) * 11 + (j % 4) * 22, 186 - Math.floor(j / 4) * 14, .62)).join('')).join('')
        + left.map(([x, y], i) => MU(x, y, 1.05, `data-i="${i}" data-x="${x}" data-y="${y}"`)).join('')
        // until the first drop, a hand shows the way: from a mushroom down into the glowing basket
        + (!shown && left[0] && b >= 0 ? `<g style="pointer-events:none"><animateTransform attributeName="transform" type="translate" values="${left[0][0]} ${left[0][1]};${bx[b]} 190;${bx[b]} 190" keyTimes="0;.7;1" dur="2s" repeatCount="indefinite"/>${HAND}</g>` : '');
    };
    const askB = () => { const b = cur(); ask(b === 0 ? `Put ${want[b]} in this basket.` : `Now ${want[b]} in this one.`); };
    const svgPt = e => { const p = sc.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(sc.getScreenCTM().inverse()); };
    draw(); ctl.innerHTML = ''; noScroll(sc);
    sc.onpointerdown = e => {
      const g = e.target.closest('[data-i]'); if (!g || cur() < 0) return;
      try { sc.setPointerCapture(e.pointerId); } catch (err) {}
      g.style.pointerEvents = 'none'; sc.appendChild(g); drag = g; const p = svgPt(e); g.setAttribute('transform', `translate(${p.x} ${p.y}) scale(1.15)`);
    };
    sc.onpointermove = e => { if (!drag) return; const p = svgPt(e); drag.setAttribute('transform', `translate(${p.x} ${p.y}) scale(1.15)`); };
    sc.onpointerup = sc.onpointercancel = e => {
      if (!drag) return; const p = svgPt(e); drag = null;
      const i = bx.findIndex(x => Math.abs(p.x - x) < 60 && p.y > 140);
      if (i < 0) return draw();                                    // dropped outside: back to the pile
      if (have[i] >= want[i]) { L().boop(); draw(); return talk("That one's full.", my); }
      have[i]++; pile--; shown = true; L().chime(); hush(); say(String(have[i])); draw();
      if (cur() < 0) { sc.onpointerdown = sc.onpointermove = sc.onpointerup = null; return setTimeout(() => next('All full!'), 600); }
      if (have[i] === want[i]) setTimeout(() => { if (my === wf) askB(); }, 700);
    };
    askB();
  }
  // 3. halves: cut one mushroom into two halves, or share mushrooms fairly, half each
  function half() {
    $('#mtitle').textContent = 'Half';
    const MON = `<g transform="translate(290 150) scale(.9)">${ART.monster ? ART.monster.svg : ''}</g>`;
    if (rnd(2)) {
      // the outer group holds the position; the inner one pops in (a CSS animation would otherwise replace the position)
      const big = (dx, side, attr = '') => `<g ${attr} transform="translate(${150 + dx} 150) scale(3)"><g class="${attr ? 'popin' : ''}"><clipPath id="mh${side}"><rect x="${side === 'L' ? -30 : 0}" y="-30" width="30" height="60"/></clipPath><g clip-path="url(#mh${side})">${MSH}</g></g></g>`;
      const SLICE = `<g style="pointer-events:none"><animateTransform attributeName="transform" type="translate" values="150 70;150 220;150 220" keyTimes="0;.75;1" dur="1.6s" repeatCount="indefinite"/><text x="4" y="-4" font-size="30" text-anchor="middle" dominant-baseline="hanging">👆</text></g>`;
      sc.innerHTML = MBG + MON + `<g id="mwhole">${big(0, 'L')}${big(0, 'R')}</g><path d="M150 62 V238" stroke="#3D3B4F" stroke-width="3" stroke-dasharray="8 7" class="glowo"/><path id="mtrail" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".9"/>${SLICE}`;
      ctl.innerHTML = ''; noScroll(sc);
      let pts = null, cut = false;
      const svgP = e => { const p = sc.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(sc.getScreenCTM().inverse()); };
      sc.onpointerdown = e => { if (cut) return; try { sc.setPointerCapture(e.pointerId); } catch (err) {} pts = [svgP(e)]; };
      sc.onpointermove = e => {
        if (!pts || cut) return; const p = svgP(e); pts.push(p);
        sc.querySelector('#mtrail').setAttribute('d', 'M' + pts.map(q => `${q.x.toFixed(0)} ${q.y.toFixed(0)}`).join(' L'));
        const across = pts.filter(q => Math.abs(q.x - 150) < 45), ys = across.map(q => q.y);
        if (ys.length && Math.max(...ys) - Math.min(...ys) > 80) {   // a slice right through the mushroom
          cut = true; pts = null; L().chime();
          sc.innerHTML = MBG + MON + big(-18, 'L', 'data-h="L" style="cursor:pointer"') + big(18, 'R', 'data-h="R" style="cursor:pointer"') + FRAC(99, 'L') + FRAC(201, 'R');
          ask('Two halves! Give one to the monster.');
          feedable();
        }
      };
      sc.onpointerup = sc.onpointercancel = () => { pts = null; const t = sc.querySelector('#mtrail'); if (t) t.setAttribute('d', ''); };
      // ½ written the math way, with an arrow down to the top of each half
      const FRAC = (x, side) => `<g class="mfin" data-f="${side}" style="pointer-events:none"><text x="${x}" y="30" font-size="22" font-weight="800" text-anchor="middle" fill="#3D3B4F">1</text>`
        + `<path d="M${x - 11} 37 H${x + 11}" stroke="#3D3B4F" stroke-width="3" stroke-linecap="round"/><text x="${x}" y="58" font-size="22" font-weight="800" text-anchor="middle" fill="#3D3B4F">2</text>`
        + `<path d="M${x} 64 V80 M${x - 6} 74 L${x} 81 L${x + 6} 74" stroke="#6E6A80" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`;
      // tap a half, or drag it to the monster
      const feedable = () => {
        let dh = null, moved = false, start = null, pos = null, fed = false;
        const home = g => [g.dataset.h === 'L' ? 132 : 168, 150];
        const feed = async (g, from) => {
          if (fed) return; fed = true; sc.onpointerdown = sc.onpointermove = sc.onpointerup = sc.onpointercancel = null;
          const f = sc.querySelector(`[data-f="${g.dataset.h}"]`); if (f) f.style.display = 'none';
          const [x0, y0] = from || home(g), s0 = from ? 2.6 : 3;
          g.removeAttribute('transform'); g.style.transform = `translate(${x0}px, ${y0}px) scale(${s0})`; void g.getBoundingClientRect();
          g.style.transition = 'transform .8s ease-in-out'; g.style.transform = `translate(${g.dataset.h === 'L' ? 262 : 232}px, 160px) scale(1.3)`; L().chime();
          await sleep(900); if (my === wf) next('Two halves make one!');
        };
        sc.onpointerdown = e => { const g = e.target.closest('[data-h]'); if (!g || fed) return; dh = g; moved = false; start = svgP(e); try { sc.setPointerCapture(e.pointerId); } catch (err) {} };
        sc.onpointermove = e => {
          if (!dh) return; const p = svgP(e); if (!moved && Math.hypot(p.x - start.x, p.y - start.y) < 8) return;
          if (!moved) { moved = true; sc.appendChild(dh); const f = sc.querySelector(`[data-f="${dh.dataset.h}"]`); if (f) f.style.display = 'none'; }
          pos = [p.x, p.y]; dh.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) scale(2.6)`);
          sc.classList.toggle('k-over', p.x > 215);
        };
        sc.onpointerup = sc.onpointercancel = e => {
          if (!dh) return; const g = dh; dh = null; sc.classList.remove('k-over');
          if (!moved) return feed(g);                                        // a tap
          if (e.type === 'pointerup' && pos[0] > 215) return feed(g, pos);   // dropped on the monster
          const [hx, hy] = home(g); g.setAttribute('transform', `translate(${hx} ${hy}) scale(3)`);
          const f = sc.querySelector(`[data-f="${g.dataset.h}"]`); if (f) f.style.display = '';
        };
      };
      ask('Slide down to cut.');
    } else {
      let bag = store('ll-share') || []; if (!bag.length) bag = shuffle([2, 4, 6, 8]); const n = bag.pop(), each = n / 2, got = [0, 0]; store('ll-share', bag); let left = n;
      const plate = (x, who) => `<ellipse cx="${x}" cy="262" rx="62" ry="16" fill="#fff" stroke="#C9CED6" stroke-width="2"/><text x="${x}" y="296" font-size="15" font-weight="800" text-anchor="middle" fill="#6E6A80">${who}</text>`;
      const draw = () => sc.innerHTML = MBG + `<g transform="translate(78 150) scale(.7)">${ART.monster ? ART.monster.svg : ''}</g><text x="268" y="168" font-size="52" text-anchor="middle">🧒</text>` + plate(78, 'Monster') + plate(268, 'You')
        + [0, 1].map(p => Array.from({ length: got[p] }, (_, j) => MU((p ? 268 : 78) - (Math.min(got[p], 4) - 1) * 13 + (j % 4) * 26, 250 - Math.floor(j / 4) * 16, .7)).join('')).join('')
        + mSpots(left, 30, 30, 290, 70).map(([x, y], i) => MU(x, y, 1, `data-i="${i}"`)).join('');
      draw(); ctl.innerHTML = ''; noScroll(sc);
      const give = p => {
        if (got[p] >= each) { L().boop(); draw(); return talk(`That plate has ${each}.`, my); }
        got[p]++; left--; draw(); L().chime(); hush(); say(p ? 'You.' : 'Monster.');
        if (!left) { sc.onclick = sc.onpointerdown = sc.onpointermove = sc.onpointerup = sc.onpointercancel = null; setTimeout(() => next(`Half of ${n} is ${each}!`), 900); }
      };
      const svgQ = e => { const q = sc.createSVGPoint(); q.x = e.clientX; q.y = e.clientY; return q.matrixTransform(sc.getScreenCTM().inverse()); };
      let dm = null, moved = false, st0 = null;
      sc.onpointerdown = e => { const g = e.target.closest('[data-i]'); if (!g) return; dm = g; moved = false; st0 = svgQ(e); try { sc.setPointerCapture(e.pointerId); } catch (err) {} };
      sc.onpointermove = e => {
        if (!dm) return; const q = svgQ(e); if (!moved && Math.hypot(q.x - st0.x, q.y - st0.y) < 8) return;
        if (!moved) { moved = true; sc.appendChild(dm); }
        dm.setAttribute('transform', `translate(${q.x.toFixed(1)} ${q.y.toFixed(1)}) scale(1.1)`);
      };
      sc.onpointerup = sc.onpointercancel = e => {
        if (!dm) return; const g = dm; dm = null;
        if (!moved) return give(got[0] <= got[1] ? 0 : 1);                  // a tap: share in turn
        const q = svgQ(e);
        if (e.type === 'pointerup' && q.y > 170) give(q.x < 175 ? 0 : 1); else draw();
      };
      ask(`Share ${n}. Give one to each.`);
    }
  }
  // 4. add some more, or the monster eats some: how many now?
  function sum() {
    const add = rnd(2) === 0;
    $('#mtitle').textContent = add ? 'Add' : 'Take away';
    if (add) {
      const a = 1 + rnd(5), b = 1 + rnd(Math.min(4, 9 - a)), n = a + b, at = mSpots(n, 20, 60, 310, 170);
      sc.innerHTML = MBG + at.map(([x, y], i) => i < a ? MU(x, y, 1.2) : `<g class="mgrow" style="animation-delay:${.9 + (i - a) * .35}s">${MU(x, y, 1.2)}</g>`).join('')
        + `<text id="meq" x="175" y="278" font-size="34" font-weight="800" text-anchor="middle" fill="#3D3B4F">${a} + ${b} = ?</text>`;
      ask(`${a}, and ${b} more. How many?`);
      numbers(n, `Yes, ${n}!`, () => sc.querySelector('#meq').textContent = `${a} + ${b} = ${n}`);
    } else {
      const a = 3 + rnd(6), b = 1 + rnd(Math.min(3, a - 1)), n = a - b, at = mSpots(a, 20, 60, 250, 170);
      sc.innerHTML = MBG + `<g transform="translate(312 120) scale(.62)">${ART.monster ? ART.monster.svg : ''}</g>` + at.map(([x, y], i) => i >= n ? `<g class="meat" style="animation-delay:${1 + (i - n) * .45}s">${MU(x, y, 1.15)}</g><g class="mout" style="animation-delay:${1 + (i - n) * .45}s" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(1.15)">${MSH_OUT}</g>` : MU(x, y, 1.15)).join('')
        + `<text id="meq" x="175" y="278" font-size="34" font-weight="800" text-anchor="middle" fill="#3D3B4F">${a} − ${b} = ?</text>`;
      ask(`${a}. Monster eats ${b}. How many left?`);
      numbers(n, `Yes, ${n} left!`, () => sc.querySelector('#meq').textContent = `${a} − ${b} = ${n}`);
    }
  }
  function end() {
    finish({ title: 'Mushroom math', msg: 'Super math!', art: MBG + mSpots(7, 30, 80, 290, 160).map(([x, y]) => MU(x, y, 1.3)).join(''), vb: '0 0 350 300', again: () => mushrooms() });
  }
  run();
}

/* Strawberry patch: dig, sow, water, sunshine, bees, then pick and count. Once grown it stays grown on the map. */
function grow() {
  const my = ++wf; hush();
  const G = GROW, X = G.cols, STEPS = ['Dig', 'Sow', 'Water', 'Sun', 'Bees', 'Pick'];
  let si = 0, lead = '', drag = null, held = null, sunny = false, bee = [40, 70], picked = 0;
  const dug = X.map(() => false), seeded = X.map(() => false), wet = X.map(() => 0), stage = X.map(() => ''), green = X.map(() => [true, true]);
  const nb = X.map(() => 1 + rnd(2)); // 1 or 2 strawberries on each plant
  const berries = X.flatMap((x, i) => [[x - 12.6, 231], [x + 13.5, 235]].slice(0, nb[i]).map(([bx, by]) => ({ x: bx, y: by, i, got: false })));
  screen(`<header class="w-head"><button class="ib" id="whome" aria-label="Home">🏠</button><h1>Strawberry patch</h1><button class="w-rt" id="wback">Farm</button></header><div class="w-chips" id="wchips"></div>
    <div class="w-say" id="wsay"></div><svg class="w-board" id="gs" viewBox="0 0 350 300" role="img" aria-label="Strawberry patch" style="touch-action:none"></svg><div class="m-ctl" id="gc"></div>`, '', '#F3FAFF');
  bindHome(); $('#wback').onclick = () => { hush(); farm(); };
  const sc = $('#gs'), ctl = $('#gc'); noScroll(sc);
  const svgP = e => { const p = sc.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(sc.getScreenCTM().inverse()); };
  const finger = (x, y, path) => path
    ? `<g style="pointer-events:none"><animateTransform attributeName="transform" type="translate" values="${path}" keyTimes="0;.7;1" dur="2s" repeatCount="indefinite"/><text x="4" y="-4" font-size="30" text-anchor="middle" dominant-baseline="hanging">👆</text></g>`
    : `<g transform="translate(${x} ${y})">${HAND}</g>`;
  const plant = i => { const x = X[i], st = stage[i]; if (!st) return '';
    if (st === 'sprout') return T(x, 240, 1, G.sprout);
    let g = T(x, 262, 1, G.leaves);
    if (st === 'flower') g += [[x - 12.6, 226], [x + 13.5, 229.6]].map(([fx, fy], k) => green[i][k] ? T(fx, fy, 1, G.flower) : T(fx, fy + 5, .9 / .9, G.berryG)).join('');
    if (st === 'red') g += berries.filter(b => b.i === i && !b.got && b !== drag).map(b => `<g data-b="${berries.indexOf(b)}" style="cursor:pointer">${T(b.x, b.y, 1, G.berryR)}<circle cx="${b.x}" cy="${b.y + 3}" r="16" fill="transparent"/></g>`).join('');
    return g; };
  const draw = (extra = '') => {
    sc.innerHTML = G.sky + T(262, 74, 1, G.sun) + (sunny ? '' : `<g id="gcloud" style="cursor:pointer;transition:transform 1s ease-in">${T(244, 82, 1, G.cloud)}</g>`) + G.bed
      + X.map((x, i) => (stage[i] ? '' : (dug[i] ? T(x, 238, 1, G.hole) : T(x, 238, 1, G.spot)) + (seeded[i] ? T(x, 234, 1, G.seed) : '')) + plant(i)).join('') + extra;
    $('#wchips').innerHTML = STEPS.map((c, k) => `<span class="${k < si ? 'done' : k === si ? 'now' : ''}">${k < si ? '✓' : c}</span>`).join('');
  };
  const ask = t => { setSay(t); talk(lead ? `${lead} ${t}` : t, my); lead = ''; };
  const next = async words => { L().chime(); setSay(words); ctl.innerHTML = ''; sc.onclick = sc.onpointerdown = sc.onpointermove = sc.onpointerup = sc.onpointercancel = null; hush(); await say(words); await sleep(300); if (my !== wf) return; si++; run(); };
  const run = () => { if (my !== wf) return; [dig, sow, water, sun, bees, pick, done][si](); };
  // 1. tap each spot to dig a hole
  function dig() {
    const show = () => { const k = dug.indexOf(false); draw(k >= 0 ? finger(X[k] + 4, 244) : ''); };
    show(); ask('Tap to dig.');
    sc.onclick = e => { const p = svgP(e), k = X.findIndex((x, i) => !dug[i] && Math.abs(p.x - x) < 32 && p.y > 196 && p.y < 284); if (k < 0) return;
      dug[k] = true; L().chime(); hush(); say(String(dug.filter(Boolean).length)); show(); if (dug.every(Boolean)) next('Four holes!'); };
  }
  // 2. drag seeds from the packet into the holes
  function sow() {
    const show = () => { const k = seeded.indexOf(false), shown = seeded.some(Boolean);
      draw(T(60, 110, 1, G.packet) + (drag ? T(drag.x, drag.y, 1.6, G.seed) : '') + (!shown && !drag && k >= 0 ? finger(0, 0, `60 110;${X[k]} 230;${X[k]} 230`) : '')); };
    show(); ask('A seed in each hole.');
    sc.onpointerdown = e => { const p = svgP(e); if (Math.hypot(p.x - 60, p.y - 110) > 44) return; try { sc.setPointerCapture(e.pointerId); } catch (err) {} drag = { x: p.x, y: p.y }; show(); };
    sc.onpointermove = e => { if (!drag) return; const p = svgP(e); drag = { x: p.x, y: p.y }; show(); };
    sc.onpointerup = sc.onpointercancel = () => { if (!drag) return; const k = X.findIndex((x, i) => !seeded[i] && Math.abs(drag.x - x) < 34 && drag.y > 190 && drag.y < 290); drag = null;
      if (k >= 0) { seeded[k] = true; L().chime(); hush(); say(`${seeded.filter(Boolean).length}`); } show(); if (seeded.every(Boolean)) next('Seeds in!'); };
  }
  // 3. move the watering can over each seed until it sprouts
  function water() {
    ctl.innerHTML = '<div class="w-prog"><i id="gprog"></i></div>';
    const show = () => { const at = held || [290, 150], k = stage.indexOf('');
      draw(T(at[0], at[1], 1, G.can) + (held ? T(at[0], at[1], 1, G.drops) : '') + (!held && k >= 0 ? finger(296, 156) : '')
        + (k >= 0 ? `<ellipse cx="${X[k]}" cy="236" rx="24" ry="13" fill="none" stroke="#4F8FD9" stroke-width="3" stroke-dasharray="7 6" class="glowo"/>` : ''));
      $('#gprog').style.width = (stage.filter(Boolean).length / X.length * 100) + '%'; };
    show(); ask('Water the seeds.');
    sc.onpointerdown = e => { const p = svgP(e); try { sc.setPointerCapture(e.pointerId); } catch (err) {} held = [p.x, p.y]; show(); };
    sc.onpointermove = e => { if (!held) return; const p = svgP(e); held = [p.x, p.y];
      const wx = p.x - 55, wy = p.y + 38, k = X.findIndex((x, i) => !stage[i] && Math.abs(wx - x) < 30 && Math.abs(wy - 234) < 40);
      if (k >= 0 && (wet[k] += .07) >= 1) { stage[k] = 'sprout'; L().chime(); hush(); say('Sprout!'); }
      show(); if (stage.every(Boolean)) { held = null; show(); next("They're growing!"); } };
    sc.onpointerup = sc.onpointercancel = () => { held = null; show(); };
  }
  // 4. tap the cloud away: sunshine makes leaves and flowers
  function sun() {
    draw(finger(248, 90)); ask('Tap the cloud away!');
    sc.onclick = async e => { if (!e.target.closest('#gcloud')) return; sc.onclick = null; L().chime();
      sc.querySelector('#gcloud').style.transform = 'translateX(200px)'; await sleep(900); if (my !== wf) return;
      sunny = true; stage.fill('leaves'); draw(); hush(); say('Leaves!'); await sleep(1200); if (my !== wf) return;
      stage.fill('flower'); draw(); next('Flowers!'); };
  }
  // 5. tap the bee: it visits every flower, and each flower turns into a little green strawberry
  function bees() {
    const BEE = () => `<g id="gbee" transform="translate(${bee[0]} ${bee[1]})" style="cursor:pointer">${G.bee}<circle r="22" fill="transparent"/></g>`;
    draw(BEE() + finger(bee[0] + 6, bee[1] + 10)); ask('Tap the bee.');
    sc.onclick = async e => { if (!e.target.closest('#gbee')) return; sc.onclick = null; L().chime();
      const stops = X.flatMap((x, i) => [[x - 12.6, 218, i, 0], [x + 13.5, 222, i, 1]]);
      for (const [fx, fy, i, k] of stops) {
        const [x0, y0] = bee, t0 = performance.now();
        await new Promise(res => { const step = now => { const t = Math.min(1, (now - t0) / 450); bee = [x0 + (fx - x0) * t, y0 + (fy - y0) * t - Math.sin(t * Math.PI) * 20]; draw(BEE()); t < 1 && my === wf ? requestAnimationFrame(step) : res(); }; requestAnimationFrame(step); });
        if (my !== wf) return; green[i][k] = false; draw(BEE()); await sleep(150);
      }
      setSay('Buzz buzz! Green strawberries!'); hush(); await say('Buzz buzz! Green strawberries!'); await sleep(400); if (my !== wf) return;
      stage.fill('red'); bee = [40, 70]; draw(); next("Now they're red!");
    };
  }
  // 6. drag each red strawberry into the basket, counting, then say how many
  function pick() {
    const n = berries.length;
    const basket = () => T(70, 110, 1, G.basket) + Array.from({ length: picked }, (_, j) => T(48 + (j % 4) * 14, 98 - Math.floor(j / 4) * 9, .8, G.berryR)).join('');
    const show = () => { const b = berries.find(x => !x.got); draw(basket() + (drag ? T(drag.x, drag.y, 1.2, G.berryR) : '') + (!picked && !drag && b ? finger(0, 0, `${b.x} ${b.y};70 104;70 104`) : '')); };
    show(); ask('Put them in the basket.');
    sc.onpointerdown = e => { const g = e.target.closest('[data-b]'); if (!g) return; try { sc.setPointerCapture(e.pointerId); } catch (err) {} const p = svgP(e); drag = berries[+g.dataset.b]; drag.x0 = drag.x; drag.y0 = drag.y; drag = Object.assign(drag, {}); drag.dx = p.x; drag.dy = p.y; dragAt(p); };
    const dragAt = p => { drag.x = p.x; drag.y = p.y; show(); };
    sc.onpointermove = e => { if (drag) dragAt(svgP(e)); };
    sc.onpointerup = sc.onpointercancel = () => { if (!drag) return; const b = drag; drag = null;
      if (Math.abs(b.x - 70) < 52 && b.y > 60 && b.y < 160) { b.got = true; picked++; L().chime(); hush(); say(String(picked)); }
      b.x = b.x0; b.y = b.y0; show();
      if (picked === n) { sc.onpointerdown = sc.onpointermove = sc.onpointerup = null;
        setTimeout(() => { if (my !== wf) return; ask('How many?');
          const o = new Set([n]); while (o.size < 3) { const v = n + [-2, -1, 1, 2][rnd(4)]; if (v >= 1 && v <= 9) o.add(v); }
          ctl.innerHTML = `<div class="m-nums">${shuffle([...o]).map(v => `<button data-n="${v}">${v}</button>`).join('')}</div>`;
          ctl.querySelectorAll('[data-n]').forEach(btn => btn.onclick = () => { if (+btn.dataset.n === n) return next(`Yes, ${n}!`);
            L().boop(); btn.classList.remove('wrong'); void btn.offsetWidth; btn.classList.add('wrong'); talk(`That's ${btn.dataset.n}. Count again.`, my); });
        }, 700); } };
  }
  function done() {
    store('ll-patch', true);
    stage.fill('red'); berries.forEach(b => b.got = false); green.forEach(g => g.fill(false));
    draw(); const art = sc.innerHTML;
    finish({ title: 'Strawberry patch', msg: 'We grew strawberries!', art, vb: '0 0 350 300', again: () => grow() });
  }
  run();
}

/* Carrot house: block building. Starts at the settings level (3 blocks); "Next" goes up one: 3, 4, 5, then back to 3. */
function blockProgress() {
  const S = L().S, start = S.blocks || 3;
  let p = store('ll-blocks'); if (!p || p.start !== start) p = { start, level: start, last: '' };
  return p;
}
function blocks(level) {
  const p = blockProgress(); level = level || p.level;
  // go through every model of this level before any comes back
  let seen = store('ll-blocks-seen') || [], models = BLOCKS[level].filter(m => m.name !== p.last && !seen.includes(m.name));
  if (!models.length) { seen = seen.filter(x => !BLOCKS[level].some(y => y.name === x)); models = BLOCKS[level].filter(m => m.name !== p.last); }
  const m = models[rnd(models.length)] || BLOCKS[level][0]; store('ll-blocks-seen', [...seen, m.name]);
  builder({ title: 'Carrot house', name: m.name, bg: BLOCK_BG, pieces: m.pieces, vb: '0 0 330 260', back: farm,
    done: async my => {
      const q = blockProgress(), nxt = level < 5 ? level + 1 : 3; q.level = nxt; q.last = m.name;
      store('ll-blocks', q); await sleep(500); if (my === wf) blocksDone(m, level, nxt);
    } });
}
function blocksDone(m, level, nxt) {
  ++wf;
  screen(`${head('Carrot house', '<button class="w-rt" id="wback">Farm</button>')}<div class="w-say">You built ${esc(m.name)}!</div>
    <svg class="w-board" viewBox="0 0 330 260">${BLOCK_BG}${m.pieces.map(p => p.svg).join('')}</svg>
    <div class="w-levels">${[3, 4, 5].map(n => `<span class="${n < level ? 'ok' : n === level ? 'now' : ''}">${n} blocks${n <= level ? ' ✓' : ''}</span>`).join('')}</div>
    <div class="w-btns"><button id="wnext">Next ›</button><button class="main" id="wfarm">Back to farm</button></div>`);
  bindHome(); $('#wback').onclick = $('#wfarm').onclick = () => { hush(); farm(); }; $('#wnext').onclick = () => { hush(); blocks(nxt); };
  L().fanfare();   // the builder has already said the praise
}

/* =====================================================================
   MY DAY: days out, routines, and places to fill
   ===================================================================== */
// In the order of a day: morning teeth, toilet, breakfast out, shopping, places and parties, bath at night.
const DAYS = [['teeth', 'Brush teeth', 'th_teeth', '#E0F2FA'], ['toilet', 'Potty time', 't_flush', '#E2F3DA'], ['cafe', 'Café', 'th_cafe', '#FCE4D2'],   ['shop', 'Supermarket', 'th_shop', '#FFF0D6'], ['places', 'Places & parties', 'th_places', '#FFF1BF'], ['bath', 'Baby bath', 'th_bath', '#DCEBFF']];
function myDay() {
  const my = ++wf; hush();
  screen(`${head('My Day')}<div class="w-tiles" style="grid-template-rows:repeat(3,minmax(0,1fr))">${DAYS.map(([id, n, a, c], i) => `<button class="w-tile" data-d="${id}" style="background:${c};animation-delay:${i * 60}ms">${svgOf(a)}<span><b class="w-num">${i + 1}</b> ${n}</span></button>`).join('')}</div>`);
  bindHome();
  app().querySelectorAll('[data-d]').forEach(b => b.onclick = () => { hush(); ({ teeth, toilet, cafe, shop: () => shop(myDay), places, bath })[b.dataset.d](); });
}
const BUB = (x, y, r) => `<g><circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity=".6" stroke="#BFE0F2" stroke-width="1.2"/><path d="M${x - r * .5} ${y - r * .3} a${r * .6} ${r * .6} 0 0 1 ${r * .5} ${-r * .4}" stroke="#fff" stroke-width="${Math.max(1.2, r * .18)}" fill="none" stroke-linecap="round"/></g>`;
const ghostSpot = (x, y, w, h, r = 16) => `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="${r}" fill="#fff" fill-opacity=".35" stroke="#5E8FC0" stroke-width="3" stroke-dasharray="8 7" class="glowo"/>`;
const emo = (e, x, y, size) => `<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" dominant-baseline="central">${e}</text>`;

/* A day of steps. Each step: chip, q, choices() -> [[key,label]], answer (optional), times (picks needed), pick(st,key) -> words to say. */
function day({ id, title, color, vb = '0 0 350 220', steps, scene, endText, again, back = myDay, backLabel = 'My Day', drag = false }) {
  const my = ++wf; hush();
  const st = { picks: [] }; let i = 0, n = 0, used = [], lead = '';
  const fromFarm = back === farm;
  screen(`${head(title, fromFarm ? '<button class="w-rt" id="wback">Farm</button>' : '')}<div class="w-chips" id="wchips"></div><div class="w-say" id="wsay"></div>
    <svg class="w-scene" id="wscene" viewBox="${vb}" role="img" aria-label="${esc(title)}"></svg><div class="w-cards" id="wcards"></div>`, '', color);
  if (fromFarm) { bindHome(); $('#wback').onclick = () => { hush(); farm(); }; } else bindHome(back);
  const draw = () => {
    const chips = [...new Set(steps.filter(x => !(x.skip && x.skip(st))).map(x => x.chip))];
    const s = steps[i], cur = s ? s.chip : null, ci = chips.indexOf(cur);
    $('#wchips').innerHTML = chips.map((c, k) => `<span class="${k < ci || !s ? 'done' : k === ci ? 'now' : ''}">${k < ci || !s ? '✓ ' : ''}${esc(c)}</span>`).join('');
    $('#wscene').innerHTML = scene(st, s);
  };
  const ask = () => {
    while (steps[i] && steps[i].skip && steps[i].skip(st)) i++;
    if (i >= steps.length) return end();
    const s = steps[i]; draw();
    const ch = s.choices(st).filter(([k]) => !used.includes(k));
    const box = $('#wcards'); box.className = 'w-cards' + (ch.length === 1 ? ' n1' : ch.length === 3 ? ' n3' : '');
    box.innerHTML = ch.map(([k, l]) => `<button class="w-card${ch.length === 1 ? ' glow' : ''}" data-k="${esc(k)}">${picOf(k)}<span>${esc(l)}</span></button>`).join('');
    const q = typeof s.q === 'function' ? s.q(st) : s.q;
    setSay(q); talk(lead ? `${lead} ${q}` : q, my); lead = '';
    box.querySelectorAll('.w-card').forEach(b => { b.onclick = () => { if (!b._drag) pick(s, b.dataset.k, b, ch); }; if (drag) dragCard(b, $('#wscene'), () => true, () => pick(s, b.dataset.k, b, ch), () => my === wf); });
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
    draw();
    n++; if (s.times && n < s.times) used.push(k); else { i++; n = 0; used = []; }
    setSay(words); lead = words; if (s.sound) s.sound(); await sleep(s.hold || 700); if (my !== wf) return;
    i < steps.length ? ask() : end();
  };
  const end = async () => {
    draw(); L().fanfare();
    $('#wcards').className = 'w-btns'; $('#wcards').style.flex = 'none';
    $('#wcards').innerHTML = `<button id="wagain">Again</button><button class="main" id="wmore">${esc(backLabel)}</button>`;
    $('#wagain').onclick = () => { hush(); again(); }; $('#wmore').onclick = () => { hush(); back(); };
    setSay(endText(st)); hush(); await say(endText(st)); lead = '';
  };
  ask();
}

// Café
function cafe() {
  const D = [['babycino', 'Babycino'], ['cocoa', 'Hot cocoa'], ['juice', 'Orange juice'], ['milk', 'Milk']];
  const F = [['croissant', 'Croissant'], ['pancakes', 'Pancakes'], ['bananacake', 'Banana cake'], ['waffle', 'Waffle']];
  day({ id: 'cafe', title: 'Café', color: '#FFF6E9', drag: true, again: cafe,
    steps: [
      { chip: 'Drink', q: 'What would you like to drink?', choices: () => D, pick: (s, k, l) => (s.drink = k, s.dl = l, `${l}, please!`) },
      { chip: 'Treat', q: 'What would you like to eat?', choices: () => F, pick: (s, k, l) => (s.treat = k, s.tl = l, `${l}, please! Thank you.`) },
      { chip: 'Pay', q: 'Time to pay. Card or coins?', choices: () => [['card', 'Card'], ['coins', 'Coins']], pick: (s, k) => (s.paid = k, k === 'card' ? 'Beep! Thank you!' : 'Clink, clink! Thank you!') }],
    scene: (s, step) => ART.cafe_bg.svg
      + (s.drink && !(s.ate || []).includes(s.drink) ? T(132, 100, .8, ART[s.drink].svg) : '')
      + (s.treat && !(s.ate || []).includes(s.treat) ? T(240, 118, .66, ART[s.treat].svg) : step && step.chip === 'Treat' ? ghostSpot(240, 114, 80, 50) : '')
      + (step && step.chip === 'Drink' ? ghostSpot(132, 104, 64, 60) : '')
      + (s.paid ? `<g class="popin">${T(300, 186, .4, ART[s.paid].svg)}</g>` : ''),
    endText: s => `Here is your ${s.tl.toLowerCase()} and ${s.dl.toLowerCase()}. Enjoy!` });
}
// Ice cream
function ice() {
  const FL = [['scoop_strawberry', 'Strawberry'], ['scoop_chocolate', 'Chocolate'], ['scoop_vanilla', 'Vanilla'], ['scoop_mint', 'Mint']];
  const TP = [['topi_sprinkles', 'Sprinkles'], ['topi_cherry', 'Cherry'], ['topi_sauce', 'Chocolate sauce'], ['topi_wafer', 'Wafer']];
  day({ id: 'ice', title: 'Ice cream', color: '#FFF6E9', drag: true, again: ice, back: places, backLabel: 'New place',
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
    endText: () => 'Here is your ice cream! Yum!' });
}
/* Baby bath, hands-on: rub soap in circles, shampoo the hair, pour water, wrap the towel, rub lotion, then pajamas one piece at a time. */
const SHOWER = '<g><path d="M30 -30 Q60 -40 64 -80" stroke="#9AA6B2" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M0 -14 L26 -36 L36 -26 L14 -2Z" fill="#DDE3E9" stroke="#6B7480" stroke-width="1.5"/>'
  + '<ellipse cx="0" cy="0" rx="22" ry="9" transform="rotate(-40)" fill="#EEF2F5" stroke="#6B7480" stroke-width="1.5"/>' + [-10, -4, 2, 8].map((d, k) => `<circle cx="${d * .8}" cy="${d * .6}" r="1.4" fill="#7FA8D9"/>`).join('') + '</g>';
const SPRAY = (x, y) => [-18, -9, 0, 9, 18].map((d, k) => `<path d="M${x + d * .6} ${y + 6} L${x + d * 1.6 - 10} ${y + 70}" stroke="#7FC8F0" stroke-width="3" stroke-linecap="round" stroke-dasharray="6 8" opacity=".85"><animate attributeName="stroke-dashoffset" values="0;-28" dur=".5s" repeatCount="indefinite"/></path>`).join('');
const TOWEL_WRAP = '<defs><linearGradient id="twr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF6D8"/><stop offset="1" stop-color="#F2D98A"/></linearGradient></defs>'
  + '<path d="M-27 -12 Q0 -18 27 -12 Q31 12 28 40 Q0 50 -28 40 Q-31 12 -27 -12Z" fill="url(#twr)" stroke="#C9A850" stroke-width="1.2"/>'
  + '<path d="M-26 -8 Q0 4 26 30" stroke="#C9A850" stroke-width="1.4" fill="none"/><path d="M-27 -12 Q0 -6 27 -12" stroke="#E0C470" stroke-width="3" fill="none"/>'
  + '<path d="M-28 34 Q0 44 28 34" stroke="#4F8FD9" stroke-width="3" fill="none"/><path d="M-28 30 Q0 40 28 30" stroke="#fff" stroke-width="2" fill="none"/>';
ART.r_shower = { vb: '-45 -60 90 90', svg: T(-6, 0, 1, SHOWER) + SPRAY(-6, 6).replace(/<animate[^>]*\/>/g, '') };
function bath() {
  const my = ++wf; hush();
  const R = ROUTINE;
  const STEPS = [
    { chip: 'Soap', tool: 'soap', kind: 'rub', zone: [175, 146, 52], q: 'Rub the soap on baby. Round and round!', words: 'Rub, rub, rub! Bubbles!' },
    { chip: 'Hair', tool: 'shampoo', kind: 'rub', zone: [175, 72, 40], q: "Now rub shampoo on baby's hair.", words: 'Scrub, scrub! Bubbly hair!' },
    { chip: 'Rinse', tool: 'shower', kind: 'pour', q: 'Rinse with the shower. Touch and hold over baby.', words: 'Splash! All clean!' },
    { chip: 'Towel', tool: 'towel', kind: 'put', q: 'Time to dry. Wrap baby in the towel.', words: 'Pat, pat. Warm and dry!' },
    { chip: 'Lotion', tool: 'lotion', kind: 'rub', zone: [175, 150, 62], q: 'Rub lotion on baby. Soft and smooth!', words: 'Soft and shiny!' },
    { chip: 'PJ top', tool: 'pj_top', kind: 'put', q: 'Put on the pajama top.', words: 'Arms in, head through!' },
    { chip: 'PJ pants', tool: 'pj_bot', kind: 'put', q: 'Now the pajama pants.', words: 'Legs in! All dressed!' }];
  const NAMES = { soap: 'Soap', shampoo: 'Shampoo', shower: 'Shower', towel: 'Towel', lotion: 'Lotion', pj_top: 'PJ top', pj_bot: 'PJ pants' };
  let i = 0, prog = 0, foam = [], hairFoam = [], shine = [], held = null, busy = false, lead = '';
  screen(`${head('Baby bath')}<div class="w-chips" id="wchips"></div><div class="w-say" id="wsay"></div>
    <svg class="w-scene b-scene" id="wscene" viewBox="0 0 350 300" role="img" aria-label="Baby bath"></svg><div class="k-ctl" id="wctl"></div>`, '', '#F5FAFC');
  bindHome(myDay);
  const sc = $('#wscene'), ctl = $('#wctl');
  const pt = e => { const m = sc.getScreenCTM().inverse(), q = new DOMPoint(e.clientX, e.clientY).matrixTransform(m); return [q.x, q.y]; };
  const BABY = (k, y = 128, s = 1.5) => T(175, y, s, R[k]);
  const ghost = svg => `<g class="halo" style="filter:drop-shadow(0 0 6px #FFD66A)"><g opacity=".4">${svg}</g></g>`;
  const scene = () => {
    const st = STEPS[i] || {}, c = i;
    let g;
    if (c <= 2) {
      const wet = c === 2 && prog >= 1;
      g = R.bath_bg + BABY(c === 2 ? 'baby_wet' : 'baby_bare') + (c < 2 || (c === 2 && prog < 1) ? foam.map(([x, y, r]) => BUB(x, y, r * (c === 2 ? 1 - prog : 1))).join('') + hairFoam.map(([x, y, r]) => BUB(x, y, r * (c === 2 ? 1 - prog : 1))).join('') : '') + R.tub_front;
      if (c === 2 && held) g += SPRAY(held[0], held[1] - 50) + T(held[0], held[1] - 50, 1, SHOWER);
    } else if (c === 3) {
      g = R.bath_bg + R.mat + BABY('baby_wet', 132, 1.55) + (prog >= 1 ? `<g class="popin">${T(175, 132, 1.55, TOWEL_WRAP)}</g>` : ghost(T(175, 132, 1.55, TOWEL_WRAP)));
    } else {
      const k = c >= 7 ? 'baby_dressed' : c === 6 ? (prog >= 1 ? 'baby_dressed' : 'baby_top') : c === 5 ? (prog >= 1 ? 'baby_top' : 'baby_diaper') : 'baby_diaper';
      g = R.warm_bg + R.mat5 + BABY(k, 132, 1.55) + (c === 4 || (c === 5 && prog < 1) ? shine : []).map(([x, y]) => `<path d="M${x} ${y - 6} l2 4 l4 2 l-4 2 l-2 4 l-2 -4 l-4 -2 l4 -2Z" fill="#fff" stroke="#F2C94C" stroke-width=".8"/>`).join('');
      if (c === 5 && prog < 1) g += ghost(BABY('pj_top', 132, 1.55));
      if (c === 6 && prog < 1) g += ghost(BABY('pj_bot', 132, 1.55));
    }
    if (held && st.kind === 'rub') g += T(held[0], held[1], 1, R[st.tool]);
    if (st.zone && prog < 1 && !held) g += `<ellipse cx="${st.zone[0]}" cy="${st.zone[1]}" rx="${st.zone[2] * .7}" ry="${st.zone[2] * .45}" fill="none" stroke="#4F8FD9" stroke-width="3" stroke-dasharray="7 6" class="glowo"/>`;
    sc.innerHTML = g;
    const chips = STEPS.map(x => x.chip);
    $('#wchips').innerHTML = chips.map((x, k) => `<span class="${k < i ? 'done' : k === i ? 'now' : ''}">${k < i ? '✓' : esc(x)}</span>`).join('');
  };
  const bar = () => { const b = $('#bprog'); if (b) b.style.width = Math.min(100, prog * 100) + '%'; };
  const ask = () => {
    const st = STEPS[i]; prog = 0; held = null; busy = false; scene();
    ctl.className = 'k-ctl';
    ctl.innerHTML = `<button class="w-card glow" id="btool">${svgOf('r_' + st.tool, 'w-pic')}<span>${NAMES[st.tool]}</span></button>`
      + (st.kind === 'put' ? '<p class="k-hint">Tap it, or drag it onto baby.</p>' : `<div class="w-prog"><i id="bprog"></i></div><p class="k-hint">${st.kind === 'pour' ? 'Touch and hold over baby.' : 'Touch baby and rub in circles.'}</p>`);
    setSay(st.q); talk(lead ? `${lead} ${st.q}` : st.q, my); lead = '';
    if (st.kind === 'put') {
      const put = () => { if (busy) return; busy = true; prog = 1; L().chime(); scene(); done(); };
      $('#btool').onclick = put;
      $('#btool').onpointerdown = e => { const up = ev => { removeEventListener('pointerup', up); const r = sc.getBoundingClientRect(); if (ev.clientY < r.bottom && ev.clientY > r.top) put(); }; addEventListener('pointerup', up); };
    }
  };
  const done = async () => {
    const st = STEPS[i]; held = null; scene(); setSay(st.words); lead = st.words; await sleep(800); if (my !== wf) return;
    if (st.tool === 'lotion') shine = [[140, 150], [208, 146], [160, 196], [192, 200], [175, 118], [126, 176], [224, 172]];
    i++; if (i < STEPS.length) return ask();
    scene(); L().fanfare(); ctl.className = 'w-btns'; ctl.innerHTML = '<button id="wagain">Again</button><button class="main" id="wmore">My Day</button>';
    $('#wagain').onclick = () => { hush(); bath(); }; $('#wmore').onclick = () => { hush(); myDay(); };
    const w = 'Clean, dry, and cozy! Good night, baby!'; setSay(w); hush(); say(w);
  };
  let lastP = null, pourT = null;
  sc.onpointerdown = e => {
    const st = STEPS[i]; if (!st || busy || st.kind === 'put') return;
    sc.setPointerCapture(e.pointerId); held = pt(e); lastP = held; scene();
    if (st.kind === 'pour') {
      clearInterval(pourT);
      pourT = setInterval(() => { if (my !== wf || !held) return clearInterval(pourT); prog += .05; bar(); scene(); if (prog >= 1 && !busy) { busy = true; clearInterval(pourT); done(); } }, 120);
    }
  };
  sc.onpointermove = e => {
    const st = STEPS[i]; if (!held || !st || busy) return;
    const p = pt(e); held = p;
    if (st.kind === 'rub') {
      const [zx, zy, zr] = st.zone, inside = Math.hypot(p[0] - zx, (p[1] - zy) * 1.3) < zr * 1.2;
      const d = Math.hypot(p[0] - lastP[0], p[1] - lastP[1]);
      if (inside && d > 8) {
        prog += d / 420; lastP = p;
        const r = 4 + Math.random() * 5;
        if (st.tool === 'soap') foam.push([p[0], p[1], r]); else if (st.tool === 'shampoo') hairFoam.push([p[0], Math.min(p[1], 76), r + 1]); else shine.push([p[0], p[1]]);
        if (foam.length > 18) foam.shift(); if (hairFoam.length > 16) hairFoam.shift(); if (shine.length > 10) shine.shift();
      }
      bar();
      if (prog >= 1) { busy = true; held = null; L().chime(); done(); return; }
    }
    scene();
  };
  sc.onpointerup = sc.onpointercancel = () => { held = null; clearInterval(pourT); if (!busy) scene(); };
  ask();
}
/* Brush teeth: toothpaste on the brush, brush the top teeth and the bottom teeth in little circles, spit, rinse. */
const TOOTH = {
  face: (open = true, clean = 0) => `<defs><radialGradient id="tfs" cx=".45" cy=".35" r=".8"><stop offset="0" stop-color="#FFE6D4"/><stop offset=".7" stop-color="#F6D2B5"/><stop offset="1" stop-color="#E8B898"/></radialGradient></defs>`
    + '<rect width="350" height="300" rx="24" fill="#E8F6FB"/><path d="M0 250 H350 V300 H0Z" fill="#CFE8F2"/>'
    + '<circle cx="175" cy="150" r="118" fill="url(#tfs)" stroke="#D9A88A" stroke-width="2"/><path d="M64 120 Q70 34 175 30 Q280 34 286 120 Q262 70 175 66 Q88 70 64 120Z" fill="#1B1B22"/>'
    + '<path d="M118 112 q14 -10 28 0 M204 112 q14 -10 28 0" stroke="#2B2B33" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="104" cy="168" r="16" fill="#F7A9A0" opacity=".5"/><circle cx="246" cy="168" r="16" fill="#F7A9A0" opacity=".5"/>'
    + (open ? '<path d="M110 160 Q175 150 240 160 Q238 236 175 240 Q112 236 110 160Z" fill="#7A2230" stroke="#B5475A" stroke-width="5"/><ellipse cx="175" cy="222" rx="38" ry="14" fill="#E87A8A"/>'
      + [0, 1, 2, 3, 4, 5].map(i => `<rect x="${121 + i * 18}" y="160" width="17" height="${i === 0 || i === 5 ? 14 : 18}" rx="5" fill="#fff" stroke="#E4DCCB"/>`).join('')
      + [0, 1, 2, 3, 4].map(i => `<rect x="${130 + i * 18}" y="${i === 0 || i === 4 ? 214 : 210}" width="17" height="16" rx="5" fill="#fff" stroke="#E4DCCB"/>`).join('')
      : '<path d="M128 190 Q175 230 222 190" stroke="#B5475A" stroke-width="7" fill="none" stroke-linecap="round"/>'),
  brush: (paste = false) => '<g><rect x="-6" y="0" width="12" height="80" rx="6" fill="#4F8FD9" stroke="#2E6AB0"/><rect x="-7" y="-26" width="14" height="28" rx="4" fill="#fff" stroke="#9AA6B2"/>'
    + [-20, -14, -8].map(y => `<path d="M-6 ${y} h-8" stroke="#BFE3F5" stroke-width="3" stroke-linecap="round"/>`).join('')
    + (paste ? '<path d="M-14 -26 q-6 6 0 12 q6 -2 0 -12Z M-14 -22 q-8 6 -2 12" fill="#fff" stroke="#7FD0C2" stroke-width="2"/>' : '') + '</g>',
  tube: '<g transform="rotate(-20)"><path d="M-12 -30 H12 L10 26 H-10Z" fill="#fff" stroke="#4F8FD9" stroke-width="2"/><path d="M-11 -10 H11" stroke="#4F8FD9" stroke-width="6"/><rect x="-6" y="26" width="12" height="10" rx="2" fill="#4F8FD9"/></g>',
  cup: '<path d="M-18 -24 H18 L14 26 Q0 30 -14 26Z" fill="#9FD3C8" stroke="#5EA89A" stroke-width="2"/><ellipse cx="0" cy="-24" rx="18" ry="5" fill="#BFE6F7" stroke="#5EA89A"/>'
};
ART.th_teeth = { vb: '0 0 350 300', svg: TOOTH.face(false) };
ART.tt_brush = { vb: '-45 -45 90 90', svg: T(0, -12, .7, TOOTH.brush(true)) };
ART.tt_paste = { vb: '-45 -45 90 90', svg: TOOTH.tube };
ART.tt_cup = { vb: '-45 -45 90 90', svg: TOOTH.cup };
ART.tt_spit = { vb: '-45 -45 90 90', svg: '<ellipse cx="0" cy="18" rx="34" ry="12" fill="#fff" stroke="#9AA6B2" stroke-width="2"/><ellipse cx="0" cy="16" rx="24" ry="7" fill="#DDEFF6"/>' + [[-6, -14], [6, -22], [0, -4]].map(([x, y]) => `<path d="M${x} ${y} q5 8 0 11 q-5 -3 0 -11Z" fill="#BFE6F7" stroke="#7FC8F0"/>`).join('') };
// Rinse: the cup comes to the mouth, then a splash of water is spat out into the sink below.
const SPIT = '<ellipse cx="175" cy="292" rx="70" ry="12" fill="#E8F2F8" stroke="#9AB4C6" stroke-width="2"/>'
  + '<g class="spcup"><g transform="translate(232 214) rotate(-20) scale(.8)"><path d="M-14 -22 H14 L10 18 H-10Z" fill="#BFE6F7" stroke="#4F8FD9" stroke-width="2"/><path d="M-12 -8 H12" stroke="#4F8FD9" stroke-width="1.5" opacity=".6"/></g></g>'
  + [0, .12, .24, .36, .48].map((b, k) => `<ellipse class="spd" style="animation-delay:${1.1 + b}s" cx="${168 + k * 4}" cy="206" rx="4" ry="6" fill="#7EC8E8"/>`).join('');
function teeth() {
  const my = ++wf; hush();
  const STEPS = [
    { chip: 'Paste', kind: 'put', tool: 'tt_paste', name: 'Toothpaste', q: 'Put a little toothpaste on the brush.', words: 'A little blob, like a pea!' },
    { chip: 'Top', kind: 'rub', zone: [175, 168, 70, 16], tool: 'tt_brush', name: 'Toothbrush', q: 'Brush the top teeth. Little circles!', words: 'Brush, brush, brush! Top teeth clean!' },
    { chip: 'Bottom', kind: 'rub', zone: [175, 218, 54, 14], tool: 'tt_brush', name: 'Toothbrush', q: 'Now the bottom teeth. Round and round!', words: 'Bottom teeth clean!' },
    { chip: 'Rinse', kind: 'put', tool: 'tt_cup', name: 'Cup of water', q: 'Rinse with water, and spit.', words: 'Swish, swish, spit!' }];
  let i = 0, prog = 0, held = null, busy = false, foam = [], last = null, lead = '';
  screen(`${head('Brush teeth')}<div class="w-chips" id="wchips"></div><div class="w-say" id="wsay"></div>
    <svg class="w-scene b-scene" id="wscene" viewBox="0 0 350 300" role="img" aria-label="Brushing teeth"></svg><div class="k-ctl" id="wctl"></div>`, '', '#F2FAFD');
  bindHome(myDay);
  const sc = $('#wscene'), ctl = $('#wctl');
  const pt = e => { const m = sc.getScreenCTM().inverse(), q = new DOMPoint(e.clientX, e.clientY).matrixTransform(m); return [q.x, q.y]; };
  const scene = () => {
    const st = STEPS[i] || {}, end = i >= STEPS.length;
    let g = TOOTH.face(!end && (i < 3 || prog < 1));
    if (i >= 1 && i <= 3) g += foam.map(([x, y, r]) => BUB(x, y, r)).join('');
    if (end) g += [[120, 186], [175, 206], [230, 186]].map(([x, y], k) => `<path d="M${x} ${y - 10} l3 7 l7 3 l-7 3 l-3 7 l-3 -7 l-7 -3 l7 -3Z" fill="#fff" stroke="#F2C94C" stroke-width="1.5"><animate attributeName="opacity" values="1;.2;1" dur="1.2s" begin="${k * .3}s" repeatCount="indefinite"/></path>`).join('');
    if (st.zone && prog < 1 && !held) g += `<ellipse cx="${st.zone[0]}" cy="${st.zone[1]}" rx="${st.zone[2]}" ry="${st.zone[3] + 8}" fill="none" stroke="#4F8FD9" stroke-width="3" stroke-dasharray="7 6" class="glowo"/>`;
    if (held && st.kind === 'rub') g += `<g transform="translate(${held[0]} ${held[1]}) rotate(-70)">${TOOTH.brush(true)}</g>`;
    if (i === 0 && prog >= 1) g += `<g class="popin" transform="translate(290 120) rotate(-30)">${TOOTH.brush(true)}</g>`;
    if (i === 3 && prog >= 1) g += SPIT;
    sc.innerHTML = g;
    $('#wchips').innerHTML = STEPS.map((x, k) => `<span class="${k < i ? 'done' : k === i ? 'now' : ''}">${k < i ? '✓' : esc(x.chip)}</span>`).join('');
  };
  const ask = () => {
    const st = STEPS[i]; prog = 0; held = null; busy = false; scene();
    ctl.className = 'k-ctl';
    ctl.innerHTML = `<button class="w-card glow" id="btool">${svgOf(st.tool, 'w-pic')}<span>${st.name}</span></button>`
      + (st.kind === 'put' ? '<p class="k-hint">Tap it.</p>' : '<div class="w-prog"><i id="bprog"></i></div><p class="k-hint">Touch the teeth and brush in little circles.</p>');
    setSay(st.q); talk(lead ? `${lead} ${st.q}` : st.q, my); lead = '';
    if (st.kind === 'put') $('#btool').onclick = () => { if (busy) return; busy = true; prog = 1; L().chime(); scene(); done(); };
  };
  const done = async () => {
    const st = STEPS[i]; held = null; scene(); setSay(st.words); lead = st.words; await sleep(i === 3 ? 2600 : 800); if (my !== wf) return;
    i++; if (i === 3) foam = []; if (i < STEPS.length) return ask();
    scene(); L().fanfare(); ctl.className = 'w-btns'; ctl.innerHTML = '<button id="wagain">Again</button><button class="main" id="wmore">My Day</button>';
    $('#wagain').onclick = () => { hush(); teeth(); }; $('#wmore').onclick = () => { hush(); myDay(); };
    const w = 'Sparkly clean teeth! Big smile!'; setSay(w); hush(); say(w);
  };
  sc.onpointerdown = e => { const st = STEPS[i]; if (!st || busy || st.kind !== 'rub') return; try { sc.setPointerCapture(e.pointerId); } catch (err) {} held = pt(e); last = held; scene(); };
  sc.onpointermove = e => {
    const st = STEPS[i]; if (!held || !st || busy) return;
    const p = pt(e); held = p; const [zx, zy, rx, ry] = st.zone;
    const inside = Math.abs(p[0] - zx) < rx + 14 && Math.abs(p[1] - zy) < ry + 22, d = Math.hypot(p[0] - last[0], p[1] - last[1]);
    if (inside && d > 8) { prog += d / 420; last = p; foam.push([p[0], p[1], 4 + Math.random() * 4]); if (foam.length > 14) foam.shift(); }
    const b = $('#bprog'); if (b) b.style.width = Math.min(100, prog * 100) + '%';
    if (prog >= 1) { busy = true; L().chime(); done(); return; }
    scene();
  };
  sc.onpointerup = sc.onpointercancel = () => { held = null; if (!busy) scene(); };
  ask();
}
/* Toilet time: practise the order. Wee: lid up and stand. Poo: sit and wait, then ask Mama to wipe. Then pants up, flush, wash hands. */
function toilet() {
  const R = ROUTINE;
  const OTH = { t_pants_down: 'Pants down', t_pants_up: 'Pants up', t_flush: 'Flush', t_wash: 'Wash hands', t_lid_up: 'Lid up', t_sit: 'Sit and wait', t_wipe: 'Wipe' };
  // one card each step, glowing: the child is guided through the steps in order
  const step = (chip, q, ans, words, set, more = {}) => ({ chip, q, choices: () => [[ans, OTH[ans]]], pick: st => (set(st), words), ...more });
  const bubble = t => `<g transform="translate(236 64)"><rect x="-62" y="-26" width="124" height="40" rx="18" fill="#fff" stroke="#4F6FA8" stroke-width="2.5"/><path d="M-20 14 L-34 34 L-6 14" fill="#fff" stroke="#4F6FA8" stroke-width="2.5" stroke-linejoin="round"/><text x="0" y="1" font-size="16" font-weight="700" text-anchor="middle" fill="#3D3B4F">${t}</text></g>`;
  // a swirl of water in the bowl while it flushes
  const SWIRL = '<g transform="translate(210 150)"><g><animateTransform attributeName="transform" type="rotate" values="0;-720" dur="1.6s" repeatCount="indefinite"/>'
    + '<path d="M-22 0 A22 8 0 0 1 22 0 M-14 2 A14 5 0 0 1 14 2 M-6 3 A6 2 0 0 1 6 3" stroke="#4F9FD9" stroke-width="3" fill="none" stroke-linecap="round"/></g></g>';
  day({ id: 'toilet', title: 'Potty time', color: '#F7FBF0', vb: '0 0 350 300', again: toilet,
    steps: [
      { chip: 'Go', q: 'Do you need a wee, or a poo?', choices: () => [['r_wee', 'Wee'], ['r_poo', 'Poo']], pick: (st, k) => (st.kind = k === 'r_wee' ? 'wee' : 'poo', `I need to go ${st.kind}! Let's go to the potty.`) },
      step('Pants ↓', 'First, pants down.', 't_pants_down', 'Pants down.', st => st.down = 1),
      step('Wee', 'Lift the lid, and stand.', 't_lid_up', 'Lid up, and stand. Wee wee!', st => st.wee = 1, { skip: st => st.kind !== 'wee' }),
      step('Poo', 'Sit on the toilet, and wait.', 't_sit', 'Sit and wait. One, two, three. Poo!', st => st.sat = 1, { skip: st => st.kind !== 'poo' }),
      step('Wipe', 'All done! Ask Mama to wipe.', 't_wipe', 'Mama, please wipe my bottom! Thank you, Mama.', st => st.wiped = 1, { skip: st => st.kind !== 'poo' }),
      step('Pants ↑', 'Now, pants up.', 't_pants_up', 'Pants up!', st => st.up = 1),
      step('Flush', 'Push the button to flush.', 't_flush', 'Flush! Whoosh!', st => st.flush = 1, { sound: () => L().flush && L().flush(), hold: 2400 }),
      step('Wash', 'Wash your hands at the sink.', 't_wash', 'Soap, rub, rub, rinse. All clean!', st => st.wash = 1, { hold: 1600 })],
    scene: (st, s) => {
      // hands under the tap: before washing they are just under the water; after, bubbly then clean
      if (s && s.chip === 'Wash' || st.wash) return R.toilet_bg + T(175, 150, 1.6, R.sink) + T(108, 230, 1, R.hand_soap) + HANDS(st.wash);
      if (st.up) return R.toilet_bg + T(210, 176, 1.5, st.flush ? R.toilet_flush : R.toilet_down) + (st.flush ? SWIRL : '') + T(210, 238, 1, R.stool) + T(110, 178, 1.35, R.child);
      if (st.sat) return R.toilet_bg + T(175, 176, 1.5, R.toilet_up) + T(175, 232, 1.1, R.stool) + T(175, 140, 1.3, R.child_sit) + (st.wiped ? R.mama : '');
      if (st.wee) return R.toilet_bg + T(240, 176, 1.5, R.toilet_up) + T(176, 236, 1, R.stool) + T(172, 147, 1.35, R.child_down);
      return R.toilet_bg + T(240, 176, 1.5, R.toilet_down) + T(240, 238, 1, R.stool) + T(110, 178, 1.35, st.down ? R.child_down : R.child) + (st.kind ? '' : bubble('I need to go!'));
    },
    endText: () => 'Clean hands! Great job on the potty!' });
}
// A toddler's two hands under the tap (sleeves come in from the bottom), rubbing with bubbles while washing.
const HANDS = washing => {
  const arm = (x0, x1) => `<path d="M${x0} 300 Q${(x0 + x1) / 2} 220 ${x1} 176" stroke="#7FB3E6" stroke-width="15" fill="none" stroke-linecap="round"/><path d="M${x0} 300 Q${(x0 + x1) / 2} 220 ${x1} 176" stroke="#fff" stroke-width="3" fill="none" opacity=".35" stroke-dasharray="2 10"/>`;
  // a small hand: palm with four fingers pointing up and a thumb towards the middle
  const hand = (x, s) => `<g transform="translate(${x} 160) scale(${s} 1)"><path d="M-10 18 Q-13 4 -11 -8 Q-10 -14 -6 -13 Q-4 -20 0 -19 Q3 -22 6 -18 Q10 -19 11 -13 Q13 -6 12 6 Q14 2 18 2 Q21 4 18 9 Q14 16 8 22 Q0 26 -10 18Z" fill="#F6D2B5" stroke="#C99A7A" stroke-width="1.6" stroke-linejoin="round"/>`
    + '<path d="M-6 -12 V2 M0 -18 V0 M6 -17 V2" stroke="#D9AE90" stroke-width="1.2" stroke-linecap="round"/></g>';
  const rub = washing ? '<animateTransform attributeName="transform" type="translate" values="0 0;4 -2;0 0;-4 2;0 0" dur=".7s" repeatCount="indefinite"/>' : '';
  const bub = washing ? [[160, 150, 6], [176, 144, 7], [190, 152, 5], [168, 166, 5], [184, 168, 6], [152, 140, 4], [198, 140, 4]].map(([x, y, r]) => BUB(x, y, r)).join('') : '';
  const drops = [0, .3, .6].map(b => `<circle cx="175" cy="124" r="2.6" fill="#7EC8E8"><animate attributeName="cy" values="124;150" dur=".6s" begin="${b}s" repeatCount="indefinite"/></circle>`).join('');
  return arm(128, 158) + arm(222, 192) + `<g>${rub}${hand(160, 1)}</g><g>${hand(190, -1)}</g>` + drops + bub;
};
// Airport
function air() {
  const PACK = [['🧸', 'Teddy bear'], ['👕', 'T-shirt'], ['🪥', 'Toothbrush'], ['📚', 'Books'], ['🩴', 'Flip-flops']];
  day({ id: 'air', title: 'Airport', color: '#F4F1EA', again: air, back: places, backLabel: 'New place',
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
function shop(back = farm) {
  const ITEMS = [['🍎', 'Apples'], ['🥛', 'Milk'], ['🍞', 'Bread'], ['🍌', 'Bananas'], ['🥕', 'Carrots'], ['🧀', 'Cheese'], ['🥚', 'Eggs'], ['🍊', 'Oranges']];
  const list = pickN(ITEMS, 3);
  const find = ([e, l], j) => ({ chip: e, q: `Find the ${l.toLowerCase()}.`, answer: () => e, hint: () => `We need the ${l.toLowerCase()}. Look at the list.`,
    choices: () => shuffle([[e, l], ...pickN(ITEMS.filter(x => x[0] !== e), 3)]), pick: s => ((s.got = s.got || []).push(e), `${l}, in the cart!`) });
  day({ id: 'shop', title: 'Supermarket', color: '#FFF8EA', drag: true, again: () => shop(back), back, backLabel: back === farm ? 'Back to farm' : 'My Day',
    steps: [...list.map(find), { chip: 'Pay', q: 'Time to pay. Card or coins?', choices: () => [['card', 'Card'], ['coins', 'Coins']], pick: (s, k) => (s.paid = 1, k === 'card' ? 'Beep! Thank you!' : 'Clink, clink! Thank you!') }],
    scene: s => ART.shop_bg.svg
      + `<rect x="12" y="132" width="132" height="78" rx="12" fill="#fff" stroke="#E5DCCB" stroke-width="2"/><text x="78" y="150" font-size="14" font-weight="700" text-anchor="middle" fill="#3D3B4F">My list</text>`
      + list.map(([e], j) => { const got = (s.got || []).includes(e), now = !got && j === (s.got || []).length && !s.paid;
          return (now ? `<circle cx="${36 + j * 42}" cy="180" r="21" fill="#fff" stroke="#2F6FD6" stroke-width="3.5" class="halo" style="${HALO_BLUE}"/>` : '')
            + `<g opacity="${now || got ? 1 : .4}">${emo(e, 36 + j * 42, 180, now ? 34 : 30)}</g>` + (got ? `<path d="M${24 + j * 42} ${190} l8 8 l16 -18" stroke="#3F9A5E" stroke-width="5" fill="none" stroke-linecap="round"/>` : ''); }).join('')
      + (s.got || []).map((e, j) => emo(e, 238 + j * 22, 150 - (j % 2) * 6, 28)).join('') + T(250, 170, 1.05, ART.cart.svg)
      + (s.paid ? `<g class="popin">${emo('🛍️', 320, 120, 40)}</g>` : ''),
    endText: () => 'We got everything on the list! Good shopping!' });
}
// Places & parties: tap things to fill the place. Drawn items move a little once they arrive.
const PLACES = [
  { id: 'fire', name: 'Fire station', th: 'th_fire', bg: 'fire_bg', fx: 'fire', vb: '0 0 350 220', done: 'The fire station is ready!', items: [['pl_firetruck', 'fire truck', 108, 156, 1.1], ['pl_firefighter', 'firefighter', 232, 158, .95], ['pl_firedog', 'fire dog', 300, 170, .8]] },
  { id: 'winter', name: 'Winter', th: 'th_winter', bg: 'winter_bg', vb: '0 0 350 420', done: 'Winter is ready!', items: [['polarbear', 'polar bear', 256, 300, 140, 96], ['snowman', 'snowman', 80, 352, 82, 104], ['sled', 'sled', 240, 382, 106, 54]] },
  { id: 'lny', name: 'Lunar New Year', th: 'th_lny', bg: 'lny_bg2', vb: '0 0 350 220', done: 'Happy Lunar New Year!', items: [['pl_liondance', 'lion dance', 112, 140, .95, 10, 6], ['pl_redpacket', 'red packet', 222, 156, .7], ['pl_mandarinoranges', 'mandarin oranges', 292, 174, .7]] },
  { id: 'beach', name: 'Beach', th: 'th_beach', bg: 'beach_bg', fx: 'beach', vb: '0 0 350 220', done: 'The beach is ready!', items: [['pl_beachumbrella', 'beach umbrella', 80, 140, 1.1], ['pl_sandbucket', 'sand bucket', 190, 172, .75], ['pl_crab', 'crab', 285, 180, .7, 16, 5]] },
  { id: 'sea', name: 'Under the sea', th: 'th_sea', bg: 'sea_bg', fx: 'sea', vb: '0 0 350 220', done: 'The sea is full of friends!', items: [['pl_fish', 'fish', 110, 84, .85, 30, 8], ['pl_octopus', 'octopus', 250, 140, .9], ['pl_seaturtle', 'sea turtle', 170, 46, .75, 40, 12]] },
  { id: 'hall', name: 'Halloween', th: 'th_hall', bg: 'hall_bg', fx: 'hall', vb: '0 0 350 220', done: 'Happy Halloween!', items: [['pl_pumpkinlantern', 'pumpkin lantern', 96, 172, .85], ['pl_blackcat', 'black cat', 178, 174, .8], ['pl_skeleton', 'skeleton', 238, 160, .95], ['pl_candy', 'candy', 300, 186, .6]] },
  { id: 'air', name: 'Airport', th: 'th_air', go: () => air() },
  { id: 'ice', name: 'Ice cream', th: 'th_ice', go: () => ice() },
  { id: 'xmas', name: 'Christmas', th: 'th_xmas', bg: 'xmas_bg', vb: '0 0 350 220', done: 'Merry Christmas!', items: [['pl_christmastree', 'Christmas tree', 186, 150, 1.25], ['pl_presents', 'presents', 112, 176, .8], ['pl_santa', 'Santa', 60, 156, .95], ['pl_reindeer', 'reindeer', 286, 158, .9, -8, 7]] }];
function places() {
  const my = ++wf; hush();
  const m = new Date().getMonth(), first = m === 9 ? 'hall' : m === 11 ? 'xmas' : m <= 1 ? 'lny' : null;
  const list = first ? [PLACES.find(p => p.id === first), ...PLACES.filter(p => p.id !== first)] : PLACES;
  screen(`${head('Places & parties')}<div class="w-tiles" style="grid-template-rows:repeat(5,minmax(0,1fr))">${list.map((p, i) => `<button class="w-tile" data-p="${p.id}" style="background:#fff;animation-delay:${i * 50}ms">${svgOf(p.th)}<span>${p.name}</span></button>`).join('')}</div>`);
  bindHome(myDay);
  app().querySelectorAll('[data-p]').forEach(b => b.onclick = () => { hush(); const P = PLACES.find(p => p.id === b.dataset.p); P.go ? P.go() : place(P); });
  talk('Places and parties! Pick a place.', my);
}
function place(P) {
  const my = ++wf; hush();
  const done = new Set();
  const vbOf = k => ART[k].vb.split(' ').map(Number);
  const itemSvg = ([k, , x, y, w, h]) => {
    if (k.startsWith('pl_')) return T(x, y, w, ART[k].svg);
    const [vx, vy, vw, vh] = vbOf(k);
    return isArt(k) ? T(x, y, Math.min(w / vw, (h || w) / vh) * .95, `<g transform="translate(${-vx - vw / 2} ${-vy - vh / 2})">${ART[k].svg}</g>`) : emo(k, x, y, w);
  };
  const drawItem = it => { const [k, , , , , dx, dur] = it, body = itemSvg(it); return k.startsWith('pl_') && dx ? `<g><animateTransform attributeName="transform" type="translate" values="0 0;${dx} 0;0 0" dur="${dur}s" repeatCount="indefinite" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1"/>${body}</g>` : body; };
  const ghostOf = ([k, , x, y, w, h]) => k.startsWith('pl_') ? ghostSpot(x, y - 6 * w, 100 * w, 96 * w) : ghostSpot(x, y, h ? w : w * 1.3, h || w * 1.3);
  screen(`${head(P.name)}<div class="w-say" id="wsay">Tap to add to the ${esc(P.name.toLowerCase())}.</div>
    <svg class="w-scene" id="wscene" viewBox="${P.vb}" role="img" aria-label="${esc(P.name)}"></svg><div class="w-cards ${P.items.length === 4 ? '' : 'n3'}" id="wcards"></div>`);
  bindHome(places);
  const draw = () => {
    $('#wscene').innerHTML = ART[P.bg].svg + (P.fx && done.size === P.items.length ? PLACE_FX[P.fx] : '') + P.items.map(it => done.has(it[0]) ? `<g class="popin">${drawItem(it)}</g>` : ghostOf(it)).join('');
    $('#wcards').innerHTML = P.items.map(([k, l]) => `<button class="w-card${done.has(k) ? ' used' : ''}" data-k="${esc(k)}">${picOf(k)}<span>${esc(cap(l))}</span></button>`).join('');
    const add = async b => {
      if (my !== wf || b.classList.contains('used')) return; const it = P.items.find(x => x[0] === b.dataset.k); done.add(it[0]); L().chime(); draw();
      hush();
      if (done.size === P.items.length) {
        L().fanfare(); setSay(P.done); await say(`The ${it[1]}! ${P.done}`);
        if (my !== wf) return;
        $('#wcards').className = 'w-btns'; $('#wcards').innerHTML = `<button id="wagain">Again</button><button class="main" id="wmore">New place</button>`;
        $('#wagain').onclick = () => { hush(); place(P); }; $('#wmore').onclick = () => { hush(); places(); };
      } else await say(`The ${it[1]}!`);
    };
    $('#wcards').querySelectorAll('.w-card').forEach(b => { b.onclick = () => { if (!b._drag) add(b); }; dragCard(b, $('#wscene'), () => true, () => add(b), () => my === wf); });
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
      ['M6 494 Q165 396 324 494Z', 'island'],
      ['M112 470 Q140 414 136 364 Q142 316 160 278 Q172 240 186 204 L234 216 Q222 256 212 294 Q198 334 194 374 Q202 424 186 472Z', 'trunk'],
      ['M210 200 Q130 80 6 140 Q90 252 210 200Z M210 200 Q176 40 100 14 Q276 14 210 200Z M210 200 Q268 34 326 80 Q318 212 210 200Z', 'leaves'],
      ['M186 230 m-26 0 a26 26 0 1 0 52 0 a26 26 0 1 0 -52 0 M236 236 m-26 0 a26 26 0 1 0 52 0 a26 26 0 1 0 -52 0', 'coconuts'],
      ['M56 64 m-40 0 a40 40 0 1 0 80 0 a40 40 0 1 0 -80 0', 'sun']],
      spots: [[64, 462, -12], [262, 462, 10], [226, 482, 4]] } },
  { id: 'house', traceQ: L => `Help ${and(L)} climb to the top!`, traceDone: L => `${and(L)} are at the top of the tree!`,
    path: 'M50 480 C 140 450, 40 370, 150 350 S 290 300, 220 230 S 120 160, 230 110',
    top: '<path d="M200 110 L230 80 L260 110 V140 H200Z" fill="#F7941D" stroke="#111" stroke-width="2.5"/><rect x="222" y="118" width="16" height="22" fill="#9C6B3F" stroke="#111" stroke-width="2"/>',
    shape: { d: 'M95 220 H235 V360 H95Z', q: 'Draw a square window.', done: 'A square window!', fill: '#BFE6F7',
      extra: '<path d="M165 220 V360 M95 290 H235" stroke="#111" stroke-width="3" opacity=".25"/>' },
    color: { q: 'Color the house.', done: 'What a beautiful house!', regions: [
      ['M24 232 L165 98 L306 232Z', 'roof'], ['M46 232 H284 V420 H46Z', 'walls'], ['M178 300 H256 V420 H178Z', 'door'], ['M74 260 H152 V338 H74Z', 'window'],
      ['M288 52 m-34 0 a34 34 0 1 0 68 0 a34 34 0 1 0 -68 0', 'sun']],
      spots: [[80, 462, -6], [250, 462, 6], [165, 470, 0]] } }];
// Shapes to draw in round 2: a different one each time
const SHAPES = [
  { name: 'circle', d: 'M165 210 a85 85 0 1 0 0.1 0', fill: '#9C6B3F' }, { name: 'square', d: 'M85 200 H245 V360 H85Z', fill: '#BFE6F7' },
  { name: 'heart', d: 'M165 390 C 50 316, 50 196, 122 196 C 148 196, 165 216, 165 238 C 165 216, 182 196, 208 196 C 280 196, 280 316, 165 390Z', fill: '#E83E8C' },
  { name: 'triangle', d: 'M165 170 L268 370 H62Z', fill: '#FFD200' }, { name: 'tall rectangle', d: 'M115 150 H215 V390 H115Z', fill: '#8CC63F' },
  { name: 'short rectangle', d: 'M50 230 H280 V340 H50Z', fill: '#F7941D' }];
// Tracing lines: a new one each time. The end is always a coconut tree; the letters climb into its leaves.
const TRACE_LINES = [
  'M70 470 C 30 400, 250 420, 250 340 S 90 300, 110 230 S 270 170, 250 80',                       // S bends up to the top
  'M40 60 C 110 120, 170 200, 210 280 S 270 360, 272 392',                                          // top left to bottom right
  'M40 450 C 130 450, 220 400, 210 320 C 200 250, 110 250, 120 320 C 130 380, 240 360, 260 260 S 250 130, 236 90', // with a loop
  'M20 430 a40 70 0 0 1 80 0 a40 70 0 0 1 80 0 a40 70 0 0 1 80 0 Q 280 380, 280 250',            // big half loops in a row
  'M30 110 a42 76 0 0 0 84 0 a42 76 0 0 0 84 0 a42 76 0 0 0 84 0 Q 300 210, 250 300 S 210 400, 250 410', // half loops hanging down
  'M290 470 C 330 400, 60 430, 80 340 S 270 280, 240 200 S 80 140, 90 80'];                        // S bends, the other way
const PALM = (x, y) => {
  const h = Math.min(110, 492 - y), lean = x > 165 ? 26 : -26;
  return `<path d="M${x - 9} ${y + 8} Q${x + lean} ${y + h * .5} ${x - lean - 10} ${y + h} H${x - lean + 12} Q${x + lean + 18} ${y + h * .5} ${x + 9} ${y + 8}Z" fill="#9C6B3F" stroke="#111" stroke-width="2.5"/>`
    + [[-56, 6], [-40, -34], [6, -50], [48, -30], [58, 10]].map(([dx, dy]) => `<path d="M${x} ${y} Q${x + dx * .5} ${y + dy - 18} ${x + dx} ${y + dy} Q${x + dx * .55} ${y + dy * .4 - 2} ${x} ${y}Z" fill="#8CC63F" stroke="#111" stroke-width="2.5"/>`).join('')
    + `<circle cx="${x - 8}" cy="${y + 10}" r="8" fill="#7A4A28" stroke="#111" stroke-width="2"/><circle cx="${x + 8}" cy="${y + 12}" r="8" fill="#7A4A28" stroke="#111" stroke-width="2"/>`;
};
const and = L => L.length < 2 ? L.join('') : L.slice(0, -1).join(', ') + ' and ' + L[L.length - 1];
const LC = ['#E83E8C', '#1B5FD8', '#F7941D', '#8CC63F', '#8E44C9'];
const letterSay = ch => ({ a: 'ay', e: 'ee', i: 'eye', o: 'oh', u: 'you', y: 'why' }[ch.toLowerCase()] || ch.toLowerCase());
// 3 or 4 random letters for each round (no look-alikes together like b/d, p/q)
// some capital, some small (each round has at least one of each)
function pickLetters(n = Math.random() < .5 ? 3 : 4) {
  const pool = 'abcdefghijklmnoprstuvwyz'.split(''), out = [];
  while (out.length < n) { const c = pool[Math.floor(Math.random() * pool.length)]; if (!out.includes(c) && !(out.includes('b') && c === 'd') && !(out.includes('d') && c === 'b')) out.push(c); }
  const caps = out.map(() => Math.random() < .5); if (caps.every(Boolean)) caps[0] = false; if (!caps.some(Boolean)) caps[out.length - 1] = true;
  return out.map((c, i) => caps[i] ? c.toUpperCase() : c);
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
// iPhone: stop the page from treating a drawing finger as a scroll or zoom (that cancels the stroke part-way).
// only finger moves are stopped: stopping touchstart as well would also stop taps (clicks) on iPhone
const noScroll = el => { if (el.dataset.ns) return; el.dataset.ns = 1; el.addEventListener('touchmove', e => { if (e.cancelable) e.preventDefault(); }, { passive: false }); };
// every point of a fast finger move (iOS sends a few points per frame)
const allMoves = e => (e.getCoalescedEvents && e.getCoalescedEvents().length ? e.getCoalescedEvents() : [e]);
// Trace along a path from the green dot. Like ABC tracing: ink goes wherever the finger goes, and the line counts as
// done once most of it is covered, in order, with a finger-sized margin. Calls onDone at the end.
function tracer(svg, pathEl, { onProgress, onDone }) {
  const len = pathEl.getTotalLength(), pts = [];
  for (let d = 0; d <= len; d += 6) { const p = pathEl.getPointAtLength(d); pts.push([p.x, p.y, false]); }
  const a = pathEl.getPointAtLength(0), z = pathEl.getPointAtLength(len), closed = Math.hypot(a.x - z.x, a.y - z.y) < 10;
  // one way round, and for a closed shape also the other way (each keeps its own place along the line)
  const ways = [{ pts, reach: -1 }]; if (closed) ways.push({ pts: [pts[0], ...pts.slice(1).reverse()].map(q => [q[0], q[1], false]), reach: -1 });
  const trail = svg.querySelector('#trail'), cur = svg.querySelector('#cur'), NEAR = 42;
  const ink = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  ['fill', 'none', 'stroke', trail.getAttribute('stroke'), 'stroke-width', trail.getAttribute('stroke-width'), 'stroke-linecap', 'round', 'stroke-linejoin', 'round'].forEach((v, i, arr) => i % 2 || ink.setAttribute(v, arr[i + 1]));
  ink.setAttribute('id', 'ink'); trail.after(ink);
  let down = false, d = '', fin = false, last = null;
  const toSvg = e => { const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; return pt.matrixTransform(svg.getScreenCTM().inverse()); };
  const hit = (x, y) => ways.forEach(w => w.pts.forEach((q, i) => { if (i <= w.reach + 14 && Math.hypot(q[0] - x, q[1] - y) < NEAR) { q[2] = true; w.reach = Math.max(w.reach, i); } }));
  const check = () => {
    ways.forEach(w => { if (fin) return; const k = w.pts.filter(q => q[2]).length / w.pts.length; if (w === ways[0]) onProgress && onProgress(k, w.pts);
      if (k >= .78 && w.reach >= w.pts.length - 6) { fin = true; ink.setAttribute('d', ''); onDone(); } });
  };
  const at = p => {
    cur.setAttribute('transform', `translate(${p.x} ${p.y})`); cur.style.display = '';
    if (!down || fin) return;
    // fill in between the last point and this one, so a quick stroke still counts every bit it passed over
    const n = last ? Math.max(1, Math.ceil(Math.hypot(p.x - last.x, p.y - last.y) / 5)) : 1;
    for (let j = 1; j <= n; j++) hit(last ? last.x + (p.x - last.x) * j / n : p.x, last ? last.y + (p.y - last.y) * j / n : p.y);
    d += `${last ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)} `; ink.setAttribute('d', d); last = p;
    check();
  };
  noScroll(svg);
  svg.onpointerdown = e => { down = true; last = null; try { svg.setPointerCapture(e.pointerId); } catch (err) {} at(toSvg(e)); };
  svg.onpointermove = e => allMoves(e).forEach(ev => at(toSvg(ev)));
  svg.onpointerup = svg.onpointercancel = () => { down = false; last = null; if (!fin) check(); };
}
async function drawRound(set, r, lead = '') {
  const lp = lead ? lead + ' ' : '';
  const my = ++wf; hush();
  if (r === 0) {
    const LTS = pickLetters(), Q = set.traceQ(LTS), QD = set.traceDone(LTS), T = LTS.length === 3 ? [.25, .55, .8] : [.2, .42, .64, .84];
    drawShell(set, 0, Q);
    const pad = $('#pad');
    const lines = TRACE_LINES.filter(x => x !== store('ll-traceline')), path = lines[rnd(lines.length)]; store('ll-traceline', path);
    pad.innerHTML = `<path d="${path}" stroke="#E9E2D4" stroke-width="44" fill="none" stroke-linecap="round"/><g id="palm"></g><path id="tp" d="${path}" stroke="#111" stroke-width="3" stroke-dasharray="2 9" fill="none" stroke-linecap="round"/>
      <polyline id="trail" fill="none" stroke="#1B5FD8" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/><g id="lets"></g><circle id="startdot" r="14" fill="#8CC63F" stroke="#111" stroke-width="3"/><g id="cur" style="display:none;pointer-events:none">${PENCIL}</g>`;
    const tp = pad.querySelector('#tp'), len = tp.getTotalLength(), s0 = tp.getPointAtLength(0), top = tp.getPointAtLength(len);
    pad.querySelector('#palm').innerHTML = PALM(top.x, top.y);
    pad.querySelector('#startdot').setAttribute('cx', s0.x); pad.querySelector('#startdot').setAttribute('cy', s0.y);
    // each letter sits beside the line (to the side of its direction), alternating sides
    const stops = T.map((t, i) => { const a = tp.getPointAtLength(t * len), b2 = tp.getPointAtLength(Math.min(len, t * len + 4)), dx = b2.x - a.x, dy = b2.y - a.y, m = Math.hypot(dx, dy) || 1, sd = i % 2 ? 38 : -38; return { x: a.x - dy / m * sd, y: a.y + dx / m * sd }; }), arrived = LTS.map(() => false);
    const drawLets = () => pad.querySelector('#lets').innerHTML = LTS.map((ch, i) => arrived[i] ? LET(ch, top.x - 40 + i * 27, top.y - 24, LC[i], .8) : LET(ch, stops[i].x, stops[i].y, LC[i], 1.3)).join('');
    drawLets();
    tracer(pad, tp, {
      onProgress: (k, pts) => LTS.forEach((ch, i) => { const idx = Math.floor(T[i] * (pts.length - 1)); if (!arrived[i] && pts.slice(0, idx + 1).filter(q => q[2]).length > idx * .7) { arrived[i] = true; drawLets(); L().chime(); hush(); say(letterSay(ch)); } }),
      onDone: async () => { pad.querySelector('#trail').setAttribute('points', ''); tp.setAttribute('stroke', '#1B5FD8'); tp.setAttribute('stroke-width', '14'); tp.removeAttribute('stroke-dasharray'); arrived.fill(true); drawLets(); L().fanfare(); setSay(QD); await sleep(1100); if (my === wf) drawRound(set, 1, QD); } });
    talk(lp + Q + ' Start at the green dot.', my);
  } else if (r === 1) {
    const sh = SHAPES.filter(x => x.name !== store('ll-shape')), pick = sh[rnd(sh.length)]; store('ll-shape', pick.name);
    const an = /^[aeiou]/.test(pick.name) ? 'an' : 'a', S2 = { d: pick.d, fill: pick.fill, extra: '', q: `Draw ${an} ${pick.name}.`, done: `${cap(an)} ${pick.name}!` }; drawShell(set, 1, S2.q);
    const pad = $('#pad');
    pad.innerHTML = `${S2.extra}<path id="shapefill" d="${S2.d}" fill="none" stroke="none"/><path d="${S2.d}" stroke="#E9E2D4" stroke-width="40" fill="none" stroke-linejoin="round"/><path id="tp" d="${S2.d}" stroke="#111" stroke-width="3" stroke-dasharray="2 9" fill="none"/>
      <polyline id="trail" fill="none" stroke="#1B5FD8" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/><circle id="startdot" r="13" fill="#8CC63F" stroke="#111" stroke-width="3"/><g id="cur" style="display:none;pointer-events:none">${PENCIL}</g>`;
    const tp = pad.querySelector('#tp'), s0 = tp.getPointAtLength(0); pad.querySelector('#startdot').setAttribute('cx', s0.x); pad.querySelector('#startdot').setAttribute('cy', s0.y);
    tracer(pad, tp, { onDone: async () => { pad.querySelector('#trail').setAttribute('points', ''); const f = pad.querySelector('#shapefill'); f.setAttribute('fill', S2.fill); f.setAttribute('stroke', '#111'); f.setAttribute('stroke-width', '5'); f.classList.add('popin'); L().fanfare(); setSay(S2.done); await sleep(1100); if (my === wf) drawRound(set, 2, S2.done); } });
    talk(lp + S2.q + ' Start at the green dot.', my);
  } else if (r === 2) {
    const C = set.color, LTS = pickLetters(2 + rnd(2)); C.letters = LTS.map((ch, i) => [ch, ...C.spots[i]]); drawShell(set, 2, C.q);
    let col = COLORS[3];
    const pad = $('#pad');
    pad.innerHTML = '<defs>' + C.regions.map(([d], i) => `<clipPath id="cr${i}"><path d="${d}"/></clipPath>`).join('') + '</defs>'
      + C.regions.map(([d], i) => `<g data-r="${i}"><path class="rf" d="${d}" fill="#fff"/><g class="rs" clip-path="url(#cr${i})"></g><path d="${d}" fill="none" stroke="#111" stroke-width="4" stroke-linejoin="round" pointer-events="none"/></g>`).join('')
      + C.letters.map(([ch, x, y, rot], i) => `<g data-l="${i}">${LET(ch, x, y, '#fff', 1.6, rot)}</g>`).join('') + `<g id="cur" style="display:none;pointer-events:none">${CRAYON(col)}</g>`;
    $('#wfoot').innerHTML = `<div class="pal">${COLORS.map(c => `<button data-c="${c}" style="background:${c}" class="${c === col ? 'on' : ''}" aria-label="color"></button>`).join('')}</div>`;
    $('#wfoot').querySelectorAll('[data-c]').forEach(b => b.onclick = () => { col = b.dataset.c; $('#wfoot').querySelectorAll('[data-c]').forEach(x => x.classList.toggle('on', x === b)); pad.querySelector('#cur').innerHTML = CRAYON(col); });
    // Tap a shape to fill it, or scribble: the crayon only colors inside the shape you started in.
    const filled = new Set(); let finished = false, stroke = null;
    const toP = e => { const pt = pad.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; return pt.matrixTransform(pad.getScreenCTM().inverse()); };
    // each shape is a set of 10-unit cells; scribbles and taps paint cells
    const cells = C.regions.map((_, i) => { const rf = pad.querySelector(`[data-r="${i}"] .rf`), out = new Set();
      for (let x = 5; x < 330; x += 10) for (let y = 5; y < 500; y += 10) { let inside = false; try { inside = rf.isPointInFill(new DOMPoint(x, y)); } catch (e) { const b = rf.getBBox(); inside = x > b.x && x < b.x + b.width && y > b.y && y < b.y + b.height; } if (inside) out.add(`${x},${y}`); }
      return out; });
    const painted = C.regions.map(() => new Set());
    const paint = (i, x, y) => { for (let dx = -10; dx <= 10; dx += 10) for (let dy = -10; dy <= 10; dy += 10) { const k = `${Math.floor((x + dx) / 10) * 10 + 5},${Math.floor((y + dy) / 10) * 10 + 5}`; if (cells[i].has(k)) painted[i].add(k); } };
    const enough = () => { const tot = cells.reduce((a, c) => a + c.size, 0), got = painted.reduce((a, c) => a + c.size, 0);
      return painted.every(p => p.size > 0) && C.letters.every((_, i) => filled.has('l' + i)) && got >= tot * .55; };
    const mark = async key => {
      if (key[0] === 'r' && !filled.has(key)) tone();
      filled.add(key); if (key[0] === 'l') tone();
      if (!finished && enough()) { finished = true; L().fanfare(); setSay(C.done); hush(); await say(C.done); if (my === wf) drawEnd(set); }
    };
    noScroll(pad);
    let down = false;
    const shapeAt = e => { const el = document.elementFromPoint(e.clientX, e.clientY); return el && pad.contains(el) ? el.closest('[data-r],[data-l]') : null; };
    const begin = (e, t) => {
      const p = toP(e);
      if (t.dataset.l !== undefined) { t.querySelector('text').setAttribute('fill', col); mark('l' + t.dataset.l); return; }
      const pl = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
      pl.setAttribute('fill', 'none'); pl.setAttribute('stroke', col); pl.setAttribute('stroke-width', '18'); pl.setAttribute('stroke-linecap', 'round'); pl.setAttribute('stroke-linejoin', 'round');
      pl.setAttribute('points', `${p.x.toFixed(1)},${p.y.toFixed(1)}`); t.querySelector('.rs').appendChild(pl);
      stroke = { t, pl, pts: [[p.x, p.y]], len: 0 }; paint(+t.dataset.r, p.x, p.y); mark('r' + t.dataset.r);
    };
    pad.onpointerdown = e => {
      const p = toP(e), c = pad.querySelector('#cur'); c.style.display = ''; c.setAttribute('transform', `translate(${p.x} ${p.y})`);
      if (finished) return; down = true;
      try { pad.setPointerCapture(e.pointerId); } catch (err) {}
      const t = e.target.closest('[data-r],[data-l]') || shapeAt(e); if (t) { begin(e, t); if (stroke) stroke.tap = true; }   // only a stroke that starts on a shape can be a tap
    };
    const moveTo = e => {
      const p = toP(e); pad.querySelector('#cur').setAttribute('transform', `translate(${p.x} ${p.y})`);
      if (down && !stroke && !finished) { const t = shapeAt(e); if (t && t.dataset.r !== undefined) begin(e, t); }   // slid into a shape
      if (!stroke) return; const [lx, ly] = stroke.pts[stroke.pts.length - 1], d = Math.hypot(p.x - lx, p.y - ly); if (d < 3) return;
      stroke.pts.push([p.x, p.y]); stroke.len += d; stroke.pl.setAttribute('points', stroke.pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' '));
      paint(+stroke.t.dataset.r, p.x, p.y); mark('r' + stroke.t.dataset.r);
    };
    pad.onpointermove = e => allMoves(e).forEach(moveTo);
    pad.onpointerup = pad.onpointercancel = () => { down = false;
      if (stroke && stroke.tap && stroke.len < 10) { const i = +stroke.t.dataset.r; stroke.t.querySelector('.rf').setAttribute('fill', col); cells[i].forEach(k => painted[i].add(k)); mark('r' + i); }  // a tap fills the whole shape
      stroke = null;
    };
    const tone = () => { try { L().chime(); } catch (e) {} };
    talk(lp + C.q + ' Pick a color. Tap a shape, or scribble!', my);
  }
}
function drawEnd(set) {
  const my = ++wf;
  drawShell(set, 3, 'You drew it all!');
  $('#pad').outerHTML = `<div style="flex:1;display:grid;place-items:center;font-size:120px">🌟</div>`;
  $('#wfoot').innerHTML = `<div class="w-btns"><button id="wagain">Again</button><button class="main" id="whome2">Home</button></div>`;
  $('#wagain').onclick = () => { hush(); drawStart(); }; $('#whome2').onclick = () => { hush(); home(); };
  talk('You drew it all!', my);
}

window.WORLDS = { grow, mushrooms, home, farm, blocks, myDay, drawStart, places, cafe, ice, bath, toilet, teeth, air, shop, hive, park, kitchen, list: WORLDS };
})();
