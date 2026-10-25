// @ts-nocheck -- checked by Learning Hub tests; skip strict type rules for this file
/* 🏙️ Town skins: extra backgrounds besides light / dark.
   Each skin is an imaginary town. Hand-inked characters (the app's own drawings) walk, roll and fly
   along a little street at the bottom of the screen. Tap one → it says its word and shows a bubble.
   - The street is hidden while a game is open (so it never covers game buttons); the town sky stays.
   - Saved per device (store key 'townSkin'). 'plain' = the normal look.
   - Built with plain DOM appended to <body> after the page loads (never touches Lovable's header/footer). */
import { useEffect, useRef, useState } from 'react';
import { store } from '../lib/core';
import { drawingFor } from '../data/drawings';
import { say } from '../lib/speech';

type Walker = [emoji: string, word: string, kind?: 'fly' | 'roll'];
type Skin = { id: string; icon: string; name: string; ja: string; sky: string; ground: string; road: string; scene: string; walkers: Walker[] };

/* little scenery helpers (simple ink style to match the drawings) */
const INK = '#1d1b2e';
const house = (x: number, w: number, h: number, wall: string, roof: string, win: string) =>
  `<g stroke="${INK}" stroke-width="3" stroke-linejoin="round"><rect x="${x}" y="${200 - h}" width="${w}" height="${h}" fill="${wall}"/>`
  + `<polygon points="${x - 6},${200 - h} ${x + w / 2},${200 - h - w * 0.55} ${x + w + 6},${200 - h}" fill="${roof}"/>`
  + `<rect x="${x + w * 0.18}" y="${200 - h * 0.75}" width="${w * 0.22}" height="${w * 0.22}" fill="${win}"/>`
  + `<rect x="${x + w * 0.6}" y="${200 - h * 0.75}" width="${w * 0.22}" height="${w * 0.22}" fill="${win}"/>`
  + `<rect x="${x + w * 0.4}" y="${200 - h * 0.38}" width="${w * 0.2}" height="${h * 0.38}" fill="${roof}"/></g>`;
const tree = (x: number, s: number, top: string) =>
  `<g stroke="${INK}" stroke-width="3"><rect x="${x - 4}" y="${200 - 30 * s}" width="8" height="${30 * s}" fill="#8B5A2B"/><circle cx="${x}" cy="${200 - 40 * s}" r="${20 * s}" fill="${top}"/></g>`;
const cloud = (x: number, y: number, col: string) =>
  `<g fill="${col}" stroke="${INK}" stroke-width="2.5"><ellipse cx="${x}" cy="${y}" rx="34" ry="16"/><ellipse cx="${x + 22}" cy="${y - 10}" rx="22" ry="16"/><ellipse cx="${x - 20}" cy="${y - 6}" rx="18" ry="13"/></g>`;
const town = (wall: string[], roof: string[], win: string, top: string) =>
  [house(20, 70, 70, wall[0], roof[0], win), tree(125, 1, top), house(160, 90, 95, wall[1], roof[1], win), house(285, 60, 60, wall[2], roof[2], win),
   tree(375, 1.2, top), house(410, 100, 80, wall[0], roof[1], win), tree(540, 0.9, top), house(570, 75, 105, wall[1], roof[2], win),
   house(680, 85, 65, wall[2], roof[0], win), tree(795, 1.1, top), house(830, 70, 90, wall[0], roof[2], win), tree(930, 1, top)].join('');
const stars = () => { let s = ''; for (let i = 0; i < 26; i++) s += `<circle cx="${(i * 137) % 1000}" cy="${(i * 53) % 260 + 10}" r="${i % 3 ? 1.6 : 2.6}" fill="#FFF6C8"/>`; return s; };
const flakes = () => { let s = ''; for (let i = 0; i < 30; i++) s += `<circle cx="${(i * 97) % 1000}" cy="${(i * 71) % 520 + 10}" r="${i % 2 ? 3 : 5}" fill="#fff" stroke="#9EC9E8" stroke-width="1"/>`; return s; };
const petals = () => { let s = ''; for (let i = 0; i < 22; i++) s += `<ellipse cx="${(i * 113) % 1000}" cy="${(i * 67) % 480 + 20}" rx="6" ry="3.5" fill="#FFB7CF" transform="rotate(${i * 37} ${(i * 113) % 1000} ${(i * 67) % 480 + 20})"/>`; return s; };

export const SKINS: Skin[] = [
  { id: 'plain', icon: '⬜', name: 'Plain', ja: 'ふつう', sky: '', ground: '', road: '', scene: '', walkers: [] },
  { id: 'sunny', icon: '🌞', name: 'Sunny Town', ja: 'はれの町', sky: 'linear-gradient(#8FD3FF,#D9F2FF 70%)', ground: '#8BD46E', road: '#6B6F80',
    scene: `<circle cx="880" cy="80" r="46" fill="#FFD43B" stroke="${INK}" stroke-width="3"/>${cloud(160, 90, '#fff')}${cloud(520, 60, '#fff')}`,
    walkers: [['🐶', 'dog'], ['🐱', 'cat'], ['🚌', 'bus', 'roll'], ['🚲', 'bike', 'roll'], ['🚕', 'taxi', 'roll'], ['👦', 'boy'], ['👧', 'girl'], ['🐦', 'bird', 'fly'], ['🎈', 'balloon', 'fly'], ['⚽', 'soccer ball', 'roll']] },
  { id: 'night', icon: '🌙', name: 'Night Town', ja: 'よるの町', sky: 'linear-gradient(#0B1640,#24336E 75%)', ground: '#1F3B2C', road: '#2B2E3D',
    scene: `${stars()}<circle cx="850" cy="85" r="40" fill="#FFF1A8" stroke="${INK}" stroke-width="3"/><circle cx="868" cy="72" r="34" fill="#16245A"/>`,
    walkers: [['🐱', 'cat'], ['🦊', 'fox'], ['🐭', 'mouse'], ['🚓', 'police car', 'roll'], ['🚒', 'fire engine', 'roll'], ['🐕', 'dog'], ['🌙', 'moon', 'fly'], ['⭐', 'star', 'fly'], ['🚀', 'rocket', 'fly']] },
  { id: 'snow', icon: '⛄', name: 'Snow Town', ja: 'ゆきの町', sky: 'linear-gradient(#BFD9F2,#F2F8FF 75%)', ground: '#FFFFFF', road: '#9AA6B8',
    scene: `${flakes()}${cloud(300, 70, '#F4F7FB')}${cloud(760, 100, '#F4F7FB')}`,
    walkers: [['⛄', 'snowman'], ['🐧', 'penguin'], ['🐻', 'bear'], ['🦌', 'deer'], ['🐰', 'rabbit'], ['🧤', 'gloves'], ['🎄', 'Christmas tree'], ['❄️', 'snow', 'fly'], ['🔔', 'bell', 'fly']] },
  { id: 'sakura', icon: '🌸', name: 'Sakura Town', ja: 'さくらの町', sky: 'linear-gradient(#FFD9E6,#FFF4F8 75%)', ground: '#A8DD8A', road: '#8A7F86',
    scene: `${petals()}<circle cx="120" cy="80" r="40" fill="#FFE066" stroke="${INK}" stroke-width="3"/>`,
    walkers: [['🐰', 'rabbit'], ['🐸', 'frog'], ['🐢', 'turtle'], ['🐌', 'snail'], ['🚲', 'bike', 'roll'], ['🎒', 'school bag'], ['🦋', 'butterfly', 'fly'], ['🐦', 'bird', 'fly'], ['🌸', 'cherry blossom', 'fly']] },
  { id: 'beach', icon: '🏖️', name: 'Beach Town', ja: 'うみの町', sky: 'linear-gradient(#7FD8F0,#E8FBFF 70%)', ground: '#F4DFA0', road: '#3FA9D6',
    scene: `<circle cx="820" cy="90" r="44" fill="#FFB347" stroke="${INK}" stroke-width="3"/>${cloud(250, 80, '#fff')}`,
    walkers: [['🦀', 'crab'], ['🐢', 'turtle'], ['🐬', 'dolphin'], ['🐳', 'whale'], ['🐙', 'octopus'], ['🍉', 'watermelon', 'roll'], ['🍦', 'ice cream'], ['🕊️', 'bird', 'fly'], ['☀️', 'sun', 'fly']] },
];
const TOWN_COLORS: Record<string, [string[], string[], string, string]> = {
  sunny: [['#FFF3BF', '#FFD8A8', '#D0EBFF'], ['#E03131', '#1971C2', '#2F9E44'], '#A5D8FF', '#51CF66'],
  night: [['#3B4A7A', '#4C3F73', '#2E5266'], ['#1B1F3B', '#2B1B3B', '#13283A'], '#FFE066', '#2B8A3E'],
  snow: [['#E7F5FF', '#FFF5F5', '#F1F3F5'], ['#F8F9FA', '#E9ECEF', '#DEE2E6'], '#FFE8A3', '#E3F2FD'],
  sakura: [['#FFF0F6', '#FFF9DB', '#F3F0FF'], ['#D6336C', '#AE3EC9', '#E8590C'], '#C5F6FA', '#FFA8C5'],
  beach: [['#FFF9DB', '#E3FAFC', '#FFF0F6'], ['#1098AD', '#F76707', '#0CA678'], '#C5F6FA', '#40C057'],
};

const getSkin = () => { const id = store.get<string>('townSkin', 'plain'); return SKINS.find(s => s.id === id) || SKINS[0]; };
const subs = new Set<(id: string) => void>();
const isGameRoute = () => /^#\/(g\d|daily)\/[^/]+\/[^/]+/.test(location.hash || '') || /^#\/daily\/[^/]+\/./.test(location.hash || '');

function css() {
  if (document.getElementById('ua-town-css')) return;
  const st = document.createElement('style'); st.id = 'ua-town-css';
  st.textContent = 'html.ua-town-dark:root{--u-paper:#0C1330;--u-card:#18224B;--u-ink:#EEF2FF;--u-muted:#9BA8D6;--u-line:#02050F;--u-shade:#02050F;--u-soft:#222E63;--u-good:#3DDC8E;--u-bad:#FF6B7B;color-scheme:dark}'
    + 'html.ua-town{background:var(--ua-sky)!important;background-attachment:fixed!important}html.ua-town body,html.ua-town .ua{background:transparent!important}'
    + '#ua-town-bg{position:fixed;inset:0;z-index:-1;pointer-events:none;overflow:hidden}#ua-town-bg svg{position:absolute;left:0;width:100%}'
    + '#ua-town-bg .ua-tsky{top:0;height:70%}#ua-town-bg .ua-thouses{bottom:0;height:34vh;min-height:150px}'
    + '#ua-street{position:fixed;left:0;right:0;bottom:0;height:112px;z-index:40;pointer-events:none;overflow:hidden}'
    + '#ua-street .ua-road{position:absolute;left:0;right:0;bottom:0;height:22px;border-top:3px solid #1d1b2e;background:var(--ua-road)}'
    + '#ua-street .ua-road::after{content:"";position:absolute;left:0;right:0;top:9px;height:3px;background:repeating-linear-gradient(90deg,#fff 0 26px,transparent 26px 52px);opacity:.8}'
    + 'html.ua-town-street body{padding-bottom:116px!important}html.ua-town:not(.ua-town-street) #ua-street{display:none}'
    + '.ua-walk{position:absolute;left:0;bottom:14px;width:70px;height:70px;pointer-events:auto;cursor:pointer;animation:ua-go var(--d) linear var(--dl) infinite;will-change:transform;-webkit-tap-highlight-color:transparent;touch-action:manipulation}'
    + '.ua-walk.ua-back{animation-name:ua-goback}.ua-walk.ua-fly{bottom:56px;width:52px;height:52px}'
    + '.ua-walk .ua-bod{width:100%;height:100%;animation:ua-hop .55s ease-in-out infinite alternate}.ua-walk.ua-roll .ua-bod{animation:ua-rum .25s ease-in-out infinite alternate}.ua-walk.ua-fly .ua-bod{animation:ua-flap 1.4s ease-in-out infinite alternate}'
    + '.ua-walk .ua-bod svg{width:100%;height:100%;display:block}.ua-walk.ua-back .ua-bod svg{transform:scaleX(-1)}.ua-walk .ua-emo{font-size:52px;line-height:70px;text-align:center;font-family:var(--u-emoji)}'
    + '.ua-walk.ua-pop .ua-bod{animation:ua-pop .5s ease-out}'
    + '.ua-bub{position:absolute;bottom:100%;left:50%;transform:translateX(-50%);background:#fff;color:#1d1b2e;border:3px solid #1d1b2e;border-radius:14px;padding:.15rem .6rem;font:800 1.15rem var(--u-display);white-space:nowrap;box-shadow:0 3px 0 #1d1b2e;animation:ua-bub 1.6s ease-out forwards;pointer-events:none}'
    + '.ua-walk.ua-fly .ua-bub{bottom:auto;top:100%}'
    + '@keyframes ua-go{from{transform:translateX(-90px)}to{transform:translateX(calc(100vw + 20px))}}'
    + '@keyframes ua-goback{from{transform:translateX(calc(100vw + 20px))}to{transform:translateX(-90px)}}'
    + '@keyframes ua-hop{from{transform:translateY(0) rotate(-3deg)}to{transform:translateY(-9px) rotate(3deg)}}'
    + '@keyframes ua-rum{from{transform:translateY(0)}to{transform:translateY(-2px)}}'
    + '@keyframes ua-flap{from{transform:translateY(0)}to{transform:translateY(-22px)}}'
    + '@keyframes ua-pop{0%{transform:scale(1)}40%{transform:scale(1.45) rotate(-8deg)}100%{transform:scale(1)}}'
    + '@keyframes ua-bub{0%{opacity:0;transform:translate(-50%,6px) scale(.7)}15%{opacity:1;transform:translate(-50%,0) scale(1)}80%{opacity:1}100%{opacity:0}}'
    + '#ua-street.ua-paused .ua-walk{animation-play-state:paused}'
    + '@media (prefers-reduced-motion:reduce){.ua-walk,.ua-walk .ua-bod{animation-duration:0s!important;animation-iteration-count:1!important}.ua-walk{transform:translateX(var(--x))!important;animation:none!important}}'
    + 'html.ua-tv #ua-street{height:150px}html.ua-tv .ua-walk{width:96px;height:96px}html.ua-tv .ua-walk.ua-fly{width:70px;height:70px;bottom:80px}html.ua-tv.ua-town-street body{padding-bottom:154px!important}'
    + '.ua-skinwrap{position:relative;display:inline-block;margin-right:.4rem}.ua-skinmenu{position:absolute;right:0;top:calc(100% + 6px);z-index:60;display:flex;flex-direction:column;gap:.3rem;padding:.5rem;background:var(--u-card);border:3px solid var(--u-line);border-radius:14px;box-shadow:0 5px 0 var(--u-shade);min-width:12rem}'
    + '.ua-skinmenu button{color:var(--u-ink)!important;text-align:left;justify-content:flex-start}.ua-skinmenu button[aria-pressed="true"]{outline:3px solid var(--u-good)}';
  document.head.appendChild(st);
}

function makeWalker(skin: Skin, w: Walker, i: number, n: number) {
  const [emo, word, kind] = w;
  const el = document.createElement('div');
  const back = i % 3 === 1;
  el.className = 'ua-walk' + (kind ? ' ua-' + kind : '') + (back ? ' ua-back' : '');
  const d = kind === 'roll' ? 11 + (i % 3) * 3 : kind === 'fly' ? 20 + (i % 4) * 4 : 24 + (i % 5) * 4;
  el.style.setProperty('--d', d + 's');
  el.style.setProperty('--dl', (-(i / n) * d * 1.7).toFixed(1) + 's');
  el.style.setProperty('--x', Math.round((i + 0.5) * (100 / n)) + 'vw');
  el.setAttribute('role', 'button'); el.setAttribute('aria-label', word); el.dataset['word'] = word;
  const bod = document.createElement('div'); bod.className = 'ua-bod';
  const svg = drawingFor(emo);
  if (svg) bod.innerHTML = svg; else { bod.className += ' ua-emo'; bod.textContent = emo; }
  el.appendChild(bod);
  el.addEventListener('click', ev => {
    ev.stopPropagation();
    say(word, 0.8);
    el.classList.remove('ua-pop'); void el.offsetWidth; el.classList.add('ua-pop');
    el.querySelectorAll('.ua-bub').forEach(b => b.remove());
    const b = document.createElement('div'); b.className = 'ua-bub'; b.textContent = word; el.appendChild(b);
    setTimeout(() => { b.remove(); el.classList.remove('ua-pop'); }, 1600);
  });
  return el;
}

function render() {
  if (typeof document === 'undefined' || !document.body) return;
  css();
  const skin = getSkin(); const r = document.documentElement;
  document.getElementById('ua-town-bg')?.remove(); document.getElementById('ua-street')?.remove();
  if (skin.id === 'plain') { r.classList.remove('ua-town', 'ua-town-street', 'ua-town-dark'); r.style.removeProperty('--ua-sky'); r.style.removeProperty('--ua-road'); return; }
  r.classList.add('ua-town'); r.classList.toggle('ua-town-dark', skin.id === 'night'); r.style.setProperty('--ua-sky', skin.sky); r.style.setProperty('--ua-road', skin.road);
  const [wall, roof, win, top] = TOWN_COLORS[skin.id];
  const bg = document.createElement('div'); bg.id = 'ua-town-bg'; bg.setAttribute('aria-hidden', 'true');
  bg.innerHTML = `<svg class="ua-tsky" viewBox="0 0 1000 520" preserveAspectRatio="xMidYMin slice">${skin.scene}</svg>`
    + `<svg class="ua-thouses" viewBox="0 0 1000 230" preserveAspectRatio="xMidYMax slice"><rect x="-10" y="195" width="1020" height="40" fill="${skin.ground}" stroke="${INK}" stroke-width="3"/>${town(wall, roof, win, top)}</svg>`;
  const st = document.createElement('div'); st.id = 'ua-street';
  st.innerHTML = '<div class="ua-road"></div>';
  skin.walkers.forEach((w, i) => st.appendChild(makeWalker(skin, w, i, skin.walkers.length)));
  document.body.appendChild(bg); document.body.appendChild(st);
  route();
}
function route() { const r = document.documentElement; r.classList.toggle('ua-town-street', r.classList.contains('ua-town') && !isGameRoute()); }
function ensure() { if (getSkin().id !== 'plain' && (!document.getElementById('ua-street') || !document.getElementById('ua-town-bg'))) render(); }

export function setSkin(id: string) { store.set('townSkin', id); render(); subs.forEach(f => f(id)); }

(function start() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const go = () => setTimeout(() => { render(); setInterval(ensure, 3000); }, 400);
  if (document.readyState === 'complete') go(); else window.addEventListener('load', go);
  window.addEventListener('hashchange', route);
  document.addEventListener('visibilitychange', () => document.getElementById('ua-street')?.classList.toggle('ua-paused', document.hidden));
})();

/** 🏙️ Town button: pick a background skin. */
export function SkinButton() {
  const [id, setId] = useState(() => getSkin().id);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { const f = (v: string) => setId(v); subs.add(f); return () => { subs.delete(f); }; }, []);
  useEffect(() => {
    if (!open) return;
    const close = (e: any) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('pointerdown', close); return () => document.removeEventListener('pointerdown', close);
  }, [open]);
  const cur = SKINS.find(s => s.id === id) || SKINS[0];
  return (
    <div className="ua-skinwrap" ref={ref}>
      <button className="u-btn ua-skinbtn" aria-expanded={open} title="Background / 背景" onClick={() => setOpen(!open)}>{cur.id === 'plain' ? '🏙️ Town' : cur.icon + ' ' + cur.name}</button>
      {open && <div className="ua-skinmenu" role="menu">
        {SKINS.map(s => <button key={s.id} className="u-btn" role="menuitemradio" aria-pressed={s.id === id} onClick={() => { setSkin(s.id); setOpen(false); }}>
          {s.icon} {s.name} <span lang="ja" style={{ opacity: .7, marginLeft: '.3rem', fontSize: '.85em' }}>{s.ja}</span></button>)}
      </div>}
    </div>
  );
}
