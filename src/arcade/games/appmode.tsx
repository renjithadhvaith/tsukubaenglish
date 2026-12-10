// @ts-nocheck -- checked by Learning Hub tests; DOM helper, skip strict type rules for this file
/* 🎮 Game screen + app feel (started by startAppMode() from games/sentences.tsx;
   package.json has "sideEffects": false, so a bare import would be dropped).
   - While a game is on screen (unit game page, Daily Challenge, or a Fun Zone game), html gets
     .ua-play: the site header, crumbs, footer and teacher tools hide, and a slim game bar appears
     at the top: ✕ Exit · title · 🧰 Tools · ⛶ Full screen · 🏠 Home.
   - ⛶ uses the browser's real full screen. Turned on once, it comes back by itself for the next game.
   - Fun Zone games (opened inside a card, not a page) fill the whole screen too.
   - App feel: the phone's status bar colour follows the current world, and Chrome's
     "Install app" offer becomes a small 📲 chip on the Home page.
   Our own elements live directly in <body>; nothing is added to Lovable's header or footer. */
import { takeReturn } from '../lib/returnTo';
import { store } from '../lib/core';
import { funGameLabels } from '../lib/trophies'; /* ⚡ the names the Fun Zone registers when it loads (no import of the whole Fun Zone) */
import { fullText } from './drawmode';

const R = () => document.documentElement;
/* `location` is always there in a browser, but a timer can still fire after a test has torn the page down */
const hash = () => (typeof location === 'undefined' ? '' : location.hash || '');
const unitGame = () => /^#\/g\d\/[^/]+\/[^/]+/.test(hash());
const daily = () => /^#\/daily\/[^/]+/.test(hash());
/** the Fun Zone card with a game (or its result) open, but not a unit's own game page */
const fzOpen = () => { const z = document.querySelector('.fz-zone'); return !!z && !z.closest('.u-stage') && !!z.querySelector('.fz-game, .fz-res'); };
const playing = () => unitGame() || daily() || fzOpen();

const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement;
const fsOK = () => !!(R().requestFullscreen || R().webkitRequestFullscreen);
let selfExit = false;
function fsOn() { try { const p = R().requestFullscreen ? R().requestFullscreen({ navigationUI: 'hide' }) : R().webkitRequestFullscreen(); if (p && p.catch) p.catch(() => { /* needs a tap first */ }); } catch { /* ignore */ } }
function fsOff() { try { if (!fsEl()) return; selfExit = true; const p = document.exitFullscreen ? document.exitFullscreen() : document.webkitExitFullscreen(); if (p && p.catch) p.catch(() => { /* ignore */ }); } catch { /* ignore */ } }

function title(): string {
  if (fzOpen()) { const id = document.querySelector('.fz-zone')?.getAttribute('data-fz') || ''; const g = funGameLabels()[id]; return g ? g.emoji + ' ' + g.name : '🎮 Fun Zone'; }
  if (daily()) return '🔥 Daily Challenge';
  return fullText(document.querySelector('.u-gtitle')).trim() || '🎮 Game';
}
function exitGame(home: boolean) {
  fsOff();
  if (fzOpen()) {
    const back = () => Array.from(document.querySelectorAll('.fz-zone > .u-row button')).find(b => /^←/.test(fullText(b).trim()));
    back()?.click(); // game → Fun Zone list
    if (home) setTimeout(() => { back()?.click(); window.scrollTo(0, 0); }, 60); // list → closed
    return;
  }
  if (!home) { const r = takeReturn(); if (r !== null) { location.hash = '#/' + r; return; } }
  const p = hash().replace(/^#\/?/, '').split('/');
  location.hash = '#/' + (home || daily() ? '' : p[0] + '/' + p[1]);
}

/* 🔎 Fit: on laptops and the class TV (wide screen, mouse), a tall game is shrunk a little so the
   whole game fits on one screen and nobody has to scroll down to the controls. Shrink only while the
   same game is open (no jumping). Touch screens keep normal scrolling. Firefly Maze sizes itself. */
const NOTES = '.u-small, p.u-small, .fz-swhelp, .fz-swlegend, .fz-swcredit, .u-note, .fz-top';
let fitKey = ''; let fitZ = 1; let fitEl: HTMLElement | null = null;
const fitAllowed = () => { try { return window.innerWidth >= 900 && window.innerWidth > window.innerHeight * 1.15 && !!window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches; } catch { return false; } };
function fitTarget(): HTMLElement | null {
  if (fzOpen()) return document.querySelector('.fz-zone .fz-game, .fz-zone .fz-res');
  if (unitGame()) return document.querySelector('.ua .u-stage');
  if (daily()) return document.querySelector('.ua > .u-main > *');
  return null;
}
function unfit() { if (fitEl) { fitEl.style.zoom = ''; fitEl = null; } fitZ = 1; }
function fit() {
  try {
    const el = fitTarget();
    if (fitEl && fitEl !== el) unfit();
    if (!el || !R().classList.contains('ua-play')) { unfit(); return; }
    const S = store.get<number>('playScale', 1) || 1; /* 🎛️ Knobs size */
    if (!fitAllowed() || !store.get<boolean>('playFit', true) || el.querySelector('.fz-firefly')) { const zs = Math.abs(S - 1) < 0.01 ? '' : String(S); if (el.style.zoom !== zs) el.style.zoom = zs; fitEl = el; fitZ = 1;
      if (!el.querySelector('.fz-firefly')) { const z0 = el.closest('.fz-zone') as HTMLElement | null; widthFit(el, z0 && getComputedStyle(z0).position === 'fixed' ? z0 : null); } return; }
    const key = hash() + '|' + (document.querySelector('.fz-zone')?.getAttribute('data-fz') || '') + '|' + R().classList.contains('ua-play-tools') + '|' + window.innerWidth + 'x' + window.innerHeight;
    const cur = parseFloat(el.style.zoom) || 1; const r = el.getBoundingClientRect();
    const zone = el.closest('.fz-zone') as HTMLElement | null; const inZone = !!zone && getComputedStyle(zone).position === 'fixed';
    const top = r.top + (inZone && zone ? zone.scrollTop : window.scrollY);
    /* small print at the very end (credits, colour keys, notes) may stay below the screen */
    let inner: Element = el; for (let k = 0; k < 3 && inner.children.length === 1; k++) inner = inner.children[0];
    /* the lowest real part of the game (question boxes floating on top, credits and notes don't count) */
    let bottom = 0;
    Array.from(inner.children).forEach(k => { if (k.matches(NOTES)) return; const pos = getComputedStyle(k).position; if (pos === 'absolute' || pos === 'fixed') return; bottom = Math.max(bottom, k.getBoundingClientRect().bottom); });
    if (!bottom) bottom = r.bottom;
    const natural = (Math.min(r.bottom, bottom + 6) - r.top) / cur; if (natural < 50) return; /* cur includes the size knob, so this is the 100% height */
    /* shrink down to 66% if that makes the whole game fit; if even that is not enough (long teacher
       activities), keep TV text bigger (78%) and let the page scroll */
    /* ⛶ full screen: a game that is smaller than the screen may also GROW (up to 130 %), so it fills the TV */
    const grow = fsEl() ? 1.3 : 1;
    const need = Math.min(grow, (window.innerHeight - top - 10) / natural);
    const want = need >= 0.66 ? need : (R().classList.contains('ua-tv') ? 0.78 : 0.66);
    const z = key !== fitKey || want - fitZ >= 0.1 ? want : Math.min(fitZ, want); fitKey = key; // small changes: only shrink (no jumping); big changes (a question box closed): grow back
    const zz = Math.floor(z * 50) / 50; fitEl = el;
    const fin = Math.round(Math.min(grow, zz) * S * 100) / 100; /* Fit first, then the teacher's size on top (bigger may scroll: the teacher asked for it) */
    if (Math.abs(fin - cur) >= 0.02 || (Math.abs(fin - 1) < 0.01 && el.style.zoom)) { el.style.zoom = Math.abs(fin - 1) < 0.01 ? '' : String(fin); }
    fitZ = Math.min(zz, grow);
    widthFit(el, zone && inZone ? zone : null);
  } catch { /* ignore */ }
}
/* 📐 Fit also checks WIDTH (11 Nov 2026). Fit used to look only at height, so a game wider than the screen (or the 🎛️ size
   knob above 100%) left a sideways scroll on the laptop and the class TV. If the page (or the Fun Zone card) is still wider
   than the screen, shrink a little more, at most down to 60%. Phones and tablets use the same check once. */
function widthFit(el: HTMLElement, zone: HTMLElement | null) {
  try {
    const box = zone || R();
    const over = box.scrollWidth - box.clientWidth; if (over <= 2) return;
    const cur = parseFloat(el.style.zoom) || 1;
    const next = Math.max(0.6, Math.floor(cur * (box.clientWidth - 8) / (box.clientWidth + over) * 50) / 50);
    if (next < cur - 0.005) { el.style.zoom = String(next); fitZ = Math.min(fitZ, next); }
  } catch { /* ignore */ }
}
let fitT = 0; let fitLast = 0;
function fitSoon(now?: boolean) {
  if (now) { fitLast = Date.now(); fit(); paint2(); return; }
  if (fitT) return; const wait = Math.max(0, 400 - (Date.now() - fitLast));
  fitT = setTimeout(() => { fitT = 0; fitLast = Date.now(); fit(); paint2(); }, wait) as any;
}
const paint2 = () => { if (R().classList.contains('ua-play')) paint(); };

let bar: HTMLElement | null = null;
function makeBar() {
  if (bar && document.body.contains(bar)) return bar;
  bar = document.createElement('div'); bar.id = 'ua-playbar'; bar.setAttribute('role', 'toolbar'); bar.setAttribute('aria-label', 'Game controls');
  bar.innerHTML = '<button class="ua-pb-exit" data-a="exit" aria-label="Exit the game" title="Exit (back to the games)">✕ <span>Exit</span></button>'
    + '<b class="ua-pb-title"></b>'
 + '<button data-a="fit" aria-label="Fit the game on the screen" title="Fit the whole game on the screen (no scrolling)">🔎 <span>Fit</span></button>'
    + '<button data-a="tools" aria-label="Teacher tools" title="Tools: words, who answers, team points, how to play">🧰</button>'
    + '<button data-a="full" aria-label="Full screen" title="Full screen (F)">⛶</button>'
    + '<button data-a="home" aria-label="Home" title="Home">🏠</button>';
  /* 10 Dec 2026 (audit): the bar can grow after it is measured (the Fit chip changes to "72%", a TV/Bubbly look makes its
     buttons bigger, a title wraps). The page's top space follows every change of its height, so scores never sit under it. */
  try { if (typeof ResizeObserver !== 'undefined') { const b0 = bar; new ResizeObserver(() => barSpace(b0)).observe(b0); } } catch { /* ignore */ }
  bar.addEventListener('click', e => {
    const b = e.target?.closest?.('button'); if (!b) return; const a = b.getAttribute('data-a');
    if (a === 'exit') exitGame(false);
    else if (a === 'home') exitGame(true);
    else if (a === 'tools') { R().classList.toggle('ua-play-tools'); window.scrollTo({ top: 0, behavior: 'smooth' }); paint(); setTimeout(() => fitSoon(true), 50); }
    else if (a === 'fit') { store.set('playFit', !store.get<boolean>('playFit', true)); fitKey = ''; fit(); paint(); }
    else if (a === 'full') { if (fsEl()) { store.set('playFull', false); fsOff(); } else { store.set('playFull', true); fsOn(); } }
  });
  document.body.appendChild(bar); return bar;
}
/* the page leaves exactly the bar's real height (+8 px) free at the top: big Bubbly/TV buttons make the bar taller */
let pbh = 0;
function barSpace(b: HTMLElement) { try { const h = Math.ceil(b.getBoundingClientRect().height); if (h > 20 && Math.abs(h - pbh) > 1) { pbh = h; R().style.setProperty('--ua-pbh', (h + 8) + 'px'); } } catch { /* ignore */ } }
function paint() {
  R().classList.toggle('ua-fs', !!fsEl() && R().classList.contains('ua-play'));
  const b = makeBar(); barSpace(b); const t = b.querySelector('.ua-pb-title'); const tt = title(); if (t && fullText(t) !== tt) t.textContent = tt;
  const f = b.querySelector('[data-a="full"]'); if (f) { f.style.display = fsOK() ? '' : 'none'; f.classList.toggle('on', !!fsEl()); f.setAttribute('aria-label', fsEl() ? 'Leave full screen' : 'Full screen'); }
  const ft = b.querySelector('[data-a="fit"]'); if (ft) { ft.style.display = fitAllowed() ? '' : 'none'; const on = store.get<boolean>('playFit', true); ft.classList.toggle('on', on); const sp = ft.querySelector('span'); const tx = on ? (fitZ < 0.995 ? Math.round(fitZ * 100) + '%' : 'Fit') : '100%'; if (sp && sp.textContent !== tx) sp.textContent = tx; }
  const tl = b.querySelector('[data-a="tools"]'); if (tl) { tl.style.display = fzOpen() && !fsEl() ? 'none' : ''; /* in full screen the Fun Zone's teacher row hides too, so 🧰 brings it back */ tl.classList.toggle('on', R().classList.contains('ua-play-tools')); }
}

let was = false; let wasKey = '';
function check() {
  const on = playing(); const r = R(); const key = hash() + '|' + fzOpen();
  r.classList.toggle('ua-play', on); r.classList.toggle('ua-play-fz', on && fzOpen());
  if (on) {
    paint();
    if (!was || key !== wasKey) { if (!fzOpen()) window.scrollTo(0, 0); else document.querySelector('.fz-zone')?.scrollTo?.(0, 0); }
    if (!was && store.get<boolean>('playFull', false) && !fsEl()) fsOn();
    if (!was || key !== wasKey) { fitKey = ''; fitSoon(true); setTimeout(() => fitSoon(true), 350); setTimeout(() => fitSoon(true), 1200); } else fitSoon();
  } else {
    unfit();
    r.classList.remove('ua-play-tools'); r.classList.remove('ua-fs');
    if (was && fsEl()) fsOff();
  }
  was = on; wasKey = key;
}

/* status-bar colour = the current page colour (installed app / Android Chrome) */
function themeColor() {
  try {
    let ms = Array.from(document.querySelectorAll('meta[name="theme-color"]:not([media])'));
    if (!ms.length) { const m = document.createElement('meta'); m.setAttribute('name', 'theme-color'); document.head.appendChild(m); ms = [m]; }
    const c = getComputedStyle(document.body).backgroundColor || '';
    const v = /rgba?\(0, 0, 0, 0\)|transparent/.test(c) ? (getComputedStyle(R()).getPropertyValue('--u-paper').trim() || '#EEF4FF') : c;
    ms.forEach(m => { if (m.getAttribute('content') !== v) m.setAttribute('content', v); });
  } catch { /* ignore */ }
}

/* 📲 Install chip (Chrome / Edge / Android only fire beforeinstallprompt) */
let offer: any = null;
function chip() {
  const home = !hash().replace(/^#\/?/, '');
  const show = !!offer && home && !store.get<boolean>('installChipOff', false) && !R().classList.contains('ua-standalone');
  let c = document.getElementById('ua-install');
  if (!show) { c?.remove(); return; }
  if (c) return;
  c = document.createElement('div'); c.id = 'ua-install';
  c.innerHTML = '<button data-a="go">📲 Install Learning Hub as an app <span lang="ja">アプリとして追加</span></button><button data-a="no" aria-label="Not now">✕</button>';
  c.addEventListener('click', async e => {
    const b = e.target?.closest?.('button'); if (!b) return;
    if (b.getAttribute('data-a') === 'no') { store.set('installChipOff', true); c?.remove(); return; }
    try { offer.prompt(); await offer.userChoice; } catch { /* ignore */ } offer = null; c?.remove();
  });
  document.body.appendChild(c);
}

const CSS = ''
  /* ---- the game screen ---- */
  + 'html.ua-play .u-top,html.ua-play .u-foot,html.ua-play .ua-clockbox,html.ua-play #ua-clockbox{display:none!important}'
  + 'html.ua-play .ua>.u-main{padding-top:var(--ua-pbh,calc(3.6rem + env(safe-area-inset-top,0px)))!important;padding-bottom:1rem}'
  + 'html.ua-play:not(.ua-play-tools) .u-gamebar,html.ua-play:not(.ua-play-tools) .u-gamebar+.u-btn,html.ua-play:not(.ua-play-tools) .u-stage~.sg-help,html.ua-play:not(.ua-play-tools) .u-gamebar~.sg-help{display:none!important}'
  + 'html.ua-play .u-gamebar{margin:.2rem 0 .5rem}html.ua-play .u-gtitle{font-size:1.3rem}html.ua-play .u-teambar{margin:0 0 .4rem}'
  + 'html.ua-play .u-h1{font-size:clamp(1.4rem,4vw,2rem);margin-top:0}'
  + '#ua-playbar{display:none}'
  + 'html.ua-play #ua-playbar{display:flex;position:fixed;z-index:36;top:0;left:0;right:0;align-items:center;gap:.45rem;padding:calc(.4rem + env(safe-area-inset-top,0px)) .6rem .4rem;background:var(--u-card);border-bottom:3px solid var(--u-line);box-shadow:0 3px 0 var(--u-shade);font-family:var(--u-body);color:var(--u-ink);animation:ua-pb-in .25s ease-out}'
  + '@keyframes ua-pb-in{from{transform:translateY(-100%)}to{transform:none}}'
  + '#ua-playbar button{all:unset;box-sizing:border-box;cursor:pointer;-webkit-tap-highlight-color:transparent;min-width:2.6rem;height:2.6rem;padding:0 .7rem;display:inline-flex;align-items:center;justify-content:center;gap:.3rem;border:3px solid var(--u-line);border-radius:12px;background:var(--u-soft);color:var(--u-ink);font:800 1.05rem/1 var(--u-body);box-shadow:0 3px 0 var(--u-shade);font-family:var(--u-body)}'
  + '#ua-playbar button:active{transform:translateY(2px);box-shadow:0 1px 0 var(--u-shade)}#ua-playbar button:focus-visible{outline:3px solid var(--u-ink);outline-offset:2px}'
  + '#ua-playbar button.on{background:var(--u-g3);color:#16203F}'
  + '#ua-playbar .ua-pb-exit{background:#FFE3E3;color:#8A1C1C}'
  + '#ua-playbar .ua-pb-title{flex:1;min-width:0;text-align:center;font-family:var(--u-display);font-size:1.2rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
  + '@media (max-width:480px){#ua-playbar .ua-pb-exit span{display:none}#ua-playbar .ua-pb-title{font-size:1rem}#ua-playbar button{min-width:2.4rem;height:2.4rem;padding:0 .5rem}}'
  + 'html.ua-tv #ua-playbar button{height:3rem;min-width:3rem}html.ua-tv.ua-play .ua>.u-main{padding-top:var(--ua-pbh,4.4rem)!important}'
  /* Fun Zone game: the card becomes the whole screen */
  + 'html.ua-play-fz body{overflow:hidden}'
  + 'html.ua-play-fz .fz-zone{position:fixed;inset:0;z-index:30;margin:0;border:0;border-radius:0;box-shadow:none;overflow:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding:calc(3.8rem + env(safe-area-inset-top,0px)) max(.8rem,env(safe-area-inset-right,0px)) calc(1.5rem + env(safe-area-inset-bottom,0px)) max(.8rem,env(safe-area-inset-left,0px));background:var(--u-paper)}'
  + 'html.ua-play-fz .fz-zone>.u-row.left:first-child{display:none}'
  + 'html.ua-play-fz .fz-zone:has(.fz-game) .fz-who{display:none}'
  + 'html.ua-play-fz .fz-zone .fz-game,html.ua-play-fz .fz-zone .fz-res{max-width:1000px;margin-left:auto;margin-right:auto}'
  + 'html.ua-play-fz .fz-zone .fz-top{max-width:1000px;margin:1.2rem auto 0}'
  /* real full screen: use the extra room */
  + 'html:fullscreen{overflow:auto}html:fullscreen body{min-height:100vh;min-height:100dvh}'
  /* ⛶ full screen = the game and its controls, nothing else (12 Nov 2026). Teacher rows, hints, notes, credits and
     Best scores hide; 🧰 Tools brings the teacher rows back for a moment. The game itself gets the room. */
  + 'html.ua-fs:not(.ua-play-tools) :is(.fz-teach,.fz-top,.fz-ffhint,.ps-help,.fz-swhelp,.fz-swlegend,.fz-swcredit,.u-note,.ib-teach,.u-teambar){display:none!important}'
  + 'html.ua-fs:not(.ua-play-tools) :is(.u-stage,.fz-game) :is(p.u-small,p.u-note){display:none!important}'
  + 'html.ua-fs .ua>.u-main{max-width:none;padding-left:max(.8rem,2vw);padding-right:max(.8rem,2vw);padding-bottom:1.5rem}'
  + 'html.ua-fs .u-stage{max-width:min(1600px,100%)}'
  + 'html.ua-fs.ua-play-fz .fz-zone .fz-game,html.ua-fs.ua-play-fz .fz-zone .fz-res{max-width:min(1500px,100%)}'
  + 'html.ua-fs.ua-play-fz .fz-zone{padding-top:calc(var(--ua-pbh,3.6rem) + .2rem)}'
  /* ---- app feel ---- */
  + 'html.ua-standalone,html.ua-standalone body{overscroll-behavior-y:none}'
  + '.ua button{-webkit-touch-callout:none}.ua button,.ua .u-pill{-webkit-user-select:none;user-select:none}'
  + '@media (max-width:519px){.u-crumbs:not(:has(button)){display:none}.u-top{padding-top:.5rem;padding-bottom:.5rem}}'
  + '#ua-install{position:fixed;z-index:34;left:50%;transform:translateX(-50%);bottom:calc(.8rem + env(safe-area-inset-bottom,0px));display:flex;gap:.3rem;align-items:center;max-width:calc(100vw - 1.6rem);animation:ua-pb-in2 .4s ease-out}'
  + '@keyframes ua-pb-in2{from{opacity:0;transform:translate(-50%,40px)}to{opacity:1;transform:translateX(-50%)}}'
  + '#ua-install button{all:unset;box-sizing:border-box;cursor:pointer;padding:.6rem .9rem;border:3px solid #16203F;border-radius:14px;background:#FFC83D;color:#16203F;font:800 1rem/1.25 var(--u-body);box-shadow:0 4px 0 #16203F}'
  + '#ua-install button[data-a="no"]{background:#fff;padding:.6rem .75rem}#ua-install span{font-size:.8rem;opacity:.8;margin-left:.3rem}';

let started = false;
/** called once from games/sentences.tsx */
export function startAppMode() {
  if (started || typeof window === 'undefined' || typeof document === 'undefined') return; started = true;
  const st = document.createElement('style'); st.id = 'ua-appmode-css'; st.textContent = CSS; document.head.appendChild(st);
  const sa = () => { try { R().classList.toggle('ua-standalone', !!(window.matchMedia && window.matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches) || (navigator as any).standalone === true); } catch { /* ignore */ } };
  sa();
  let pend = 0; const soon = () => { if (pend) return; pend = setTimeout(() => { pend = 0; if (typeof window === 'undefined' || typeof document === 'undefined') return; check(); chip(); }, 80) as any; };
  window.addEventListener('hashchange', soon);
  window.addEventListener('ua-refit', () => { fitKey = ''; fit(); paint2(); }); /* 🎛️ Knobs size changed */
  /* the Fun Zone opens and closes with taps, not page changes */
  /* v30 speed: sparkles and the game bar itself don't count as page changes */
  new MutationObserver(ms => { for (const m of ms) { const t = m.target as Element; if (t.closest && !t.closest('#ua-juice, #ua-playbar, #ua-install')) { soon(); return; } } }).observe(document.body, { childList: true, subtree: true });
  ['fullscreenchange', 'webkitfullscreenchange'].forEach(n => document.addEventListener(n, () => {
    if (!fsEl() && !selfExit && R().classList.contains('ua-play')) store.set('playFull', false); // Esc = "no full screen, please"
    selfExit = false; paint(); fitKey = ''; setTimeout(() => fitSoon(true), 250);
  }));
  let rz = 0; window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { fitKey = ''; fitSoon(true); }, 200) as any; });
  window.addEventListener('beforeinstallprompt', (e: any) => { e.preventDefault(); offer = e; chip(); });
  window.addEventListener('appinstalled', () => { offer = null; chip(); sa(); });
  themeColor(); window.addEventListener('hashchange', () => setTimeout(themeColor, 120)); /* v30: no more check every 1.5 s */
  setTimeout(() => { void import('../lib/quizbank').then(m => m.refreshCustom()).catch(() => undefined); }, 1500); // teacher-added quiz questions, ready before the first game (loaded on the side: ⚡ not part of Home's first download)
  window.addEventListener('click', () => setTimeout(themeColor, 120), true);
  soon();
}
