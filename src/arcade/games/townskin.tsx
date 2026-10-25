// @ts-nocheck -- checked by Learning Hub tests; skip strict type rules for this file
/* 🏙️ Town skins: extra backgrounds besides light / dark.
   Each skin is an imaginary town. Hand-inked characters (the app's own drawings) walk, roll and fly
   along a little street at the bottom of the screen. Tap one → it says its word and shows a bubble.
   - The street is hidden while a game is open (so it never covers game buttons); the town sky stays.
   - Picked with the 🌓 button in the header: Light → Dark → Sunny → Night → Snow → Sakura → Beach → Light.
   - Side gaps are filled with tappable characters; tap = word + sound word, then a new character pops in.
   - Town clock + date board (tap = says the time / date). Airplane with a key-sentence banner (tap = new sentence).
   - Saved per device (store key 'townSkin'). 'plain' = the normal look.
   - Built with plain DOM appended to <body> after the page loads (never touches Lovable's header/footer). */
import { store } from '../lib/core';
import { drawingFor } from '../data/drawings';
import { say } from '../lib/speech';
import { sfx } from '../lib/sfx';
import { DATA } from '../data/units';
import { KEY_SENTENCES } from '../data/keySentences';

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

const ORDER = ['sunny', 'night', 'snow', 'sakura', 'beach'];
const getSkin = () => { const id = store.get<string>('townSkin', 'plain'); return SKINS.find(s => s.id === id) || SKINS[0]; };
const isGameRoute = () => /^#\/(g\d|daily)\/[^/]+\/[^/]+/.test(location.hash || '') || /^#\/daily\/[^/]+\/./.test(location.hash || '');
/* faces, hands, arrows and signs don't make good town characters */
const SKIP: [number, number][] = [[0x1F600, 0x1F64F], [0x1F910, 0x1F92F], [0x1F970, 0x1F97F], [0x1FAE0, 0x1FAFF], [0x1F440, 0x1F450], [0x1F918, 0x1F91F], [0x2190, 0x21FF], [0x2B00, 0x2BFF], [0x2900, 0x297F], [0x1F500, 0x1F53D], [0x2700, 0x2757], [0x1F6AB, 0x1F6AB], [0x1F4AC, 0x1F4AD], [0x261D, 0x261D], [0x1FAF0, 0x1FAFF], [0x25A0, 0x25FF], [0x1F536, 0x1F53D], [0x2795, 0x2797], [0x1F195, 0x1F198]];
const skipEmo = (e: string) => { const c = e.codePointAt(0) || 0; return SKIP.some(([a, b]) => c >= a && c <= b); };
const rnd = <T,>(a: T[]): T => a[Math.floor(Math.random() * a.length)];

/* ---------- word pool: every emoji that has a drawing, with its English word from units.ts ---------- */
let POOL: Walker[] | null = null;
function pool(): Walker[] {
  if (POOL) return POOL;
  const best: Record<string, string> = {};
  try {
    DATA.forEach(G => G.units.forEach(U => (U.text || '').split('\n').forEach(line => {
      if (!line || line[0] === '#') return;
      const [w, pic] = line.split('|'); if (!w || !pic || !drawingFor(pic) || skipEmo(pic)) return;
      const word = w.trim(); if (word.length > 18 || !/^[a-z][a-z' .-]*$/.test(word)) return;
      const old = best[pic]; const lower = /^[a-z]/.test(word);
      if (!old || (lower && !/^[a-z]/.test(old))) best[pic] = word;
    })));
  } catch { /* ignore */ }
  POOL = Object.keys(best).map(k => [k, best[k]] as Walker);
  if (POOL.length < 5) POOL = SKINS[1].walkers.slice();
  return POOL;
}

/* ---------- onomatopoeia ---------- */
const ONO: [RegExp, string][] = [
  [/\bdog|puppy/i, 'Woof woof!'], [/\bcat\b|kitten/i, 'Meow!'], [/frog/i, 'Ribbit!'], [/bird|chick|duck|owl/i, 'Tweet tweet!'], [/\bcow\b/i, 'Moo!'],
  [/pig/i, 'Oink oink!'], [/lion|tiger/i, 'Roar!'], [/horse/i, 'Neigh!'], [/sheep/i, 'Baa!'], [/mouse/i, 'Squeak!'], [/monkey|gorilla/i, 'Ooh ooh ah ah!'],
  [/bee\b/i, 'Buzz!'], [/snake/i, 'Hiss!'], [/elephant/i, 'Toot!'], [/chicken|rooster/i, 'Cock-a-doodle-doo!'], [/fox/i, 'Yip yip!'], [/bear/i, 'Grr!'],
  [/car\b|taxi|bus|truck|engine/i, 'Beep beep!'], [/train/i, 'Choo choo!'], [/plane|rocket/i, 'Zoom!'], [/bike|bicycle/i, 'Ring ring!'], [/bell/i, 'Ding dong!'],
  [/clock|watch/i, 'Tick tock!'], [/phone/i, 'Ring ring!'], [/drum/i, 'Boom boom!'], [/rain|water|swim|fish|whale|dolphin/i, 'Splash!'], [/ball|soccer|tennis|basketball|baseball/i, 'Bounce!'],
  [/apple|banana|melon|cookie|carrot|pizza|rice|bread|cake|ice cream|food/i, 'Yum yum!'], [/wind|fly|kite/i, 'Whoosh!'], [/fire/i, 'Crackle!'], [/sleep|bed/i, 'Zzz…'],
];
const POPS = ['Pop!', 'Boing!', 'Ta-da!', 'Zing!', 'Ding!', 'Wow!', 'Yay!'];
const onoFor = (w: string) => { for (const [re, o] of ONO) if (re.test(w)) return o; return rnd(POPS); };

function bubble(host: HTMLElement, word: string, ono: string) {
  host.querySelectorAll('.ua-bub').forEach(b => b.remove());
  const b = document.createElement('div'); b.className = 'ua-bub'; b.innerHTML = '';
  const a = document.createElement('b'); a.textContent = word; const o = document.createElement('span'); o.className = 'ua-ono'; o.textContent = ono;
  b.appendChild(a); b.appendChild(o); host.appendChild(b);
  setTimeout(() => b.remove(), 1800);
}
function fill(bod: HTMLElement, emo: string) {
  const svg = drawingFor(emo);
  bod.className = 'ua-bod'; if (svg) bod.innerHTML = svg; else { bod.className += ' ua-emo'; bod.textContent = emo; }
}
/** tap: say the word + sound word, bubble, then a different character pops in */
function tapChar(el: HTMLElement, swap = true) {
  if (el.dataset['busy']) return; el.dataset['busy'] = '1';
  const word = el.dataset['word'] || ''; const ono = onoFor(word);
  say(word + '! ' + ono, 0.85); try { sfx.boing(); } catch { /* ignore */ }
  el.classList.remove('ua-pop'); void el.offsetWidth; el.classList.add('ua-pop');
  bubble(el, word, ono);
  setTimeout(() => {
    if (!swap) { el.classList.remove('ua-pop'); delete el.dataset['busy']; return; }
    el.classList.add('ua-out'); try { sfx.pop(); } catch { /* ignore */ }
    setTimeout(() => {
      const P = pool(); let n = rnd(P); for (let k = 0; k < 6 && n[1] === word; k++) n = rnd(P);
      const bod = el.querySelector('.ua-bod') as HTMLElement; if (bod) fill(bod, n[0]);
      el.dataset['word'] = n[1]; el.setAttribute('aria-label', n[1]);
      el.classList.remove('ua-out', 'ua-pop'); el.classList.add('ua-in');
      setTimeout(() => { el.classList.remove('ua-in'); delete el.dataset['busy']; }, 450);
    }, 280);
  }, 1500);
}

/* ---------- key sentences for the airplane ---------- */
function sentence(): string {
  const m = (location.hash || '').match(/^#\/(g\d)\/(u\d+)/);
  let key = m ? m[1] + '/' + m[2] : '';
  if (!KEY_SENTENCES[key]) key = rnd(Object.keys(KEY_SENTENCES));
  const list = KEY_SENTENCES[key] || ['Hello!'];
  const [g, u] = key.split('/');
  const U = DATA.find(G => G.id === g)?.units.find(x => x.id === u);
  const words = (U?.text || '').split('\n').filter(l => l && l[0] !== '#').map(l => l.split('|')[0].trim()).filter(Boolean);
  const ok = (t: string) => t.length <= 60 && !/\.\.\.|…|\bA or B\b|\/|[()]|\?,|___/.test(t);
  const make = (t: string) => t.replace(/___(\([^)]*\))?/g, () => (words.length ? rnd(words) : '___')).replace(/\s+/g, ' ').trim();
  const good = list.map(make).filter(ok);
  if (good.length) return rnd(good);
  for (let k = 0; k < 30; k++) { const t = rnd(rnd(Object.values(KEY_SENTENCES)) || []) || ''; if (ok(t)) return t; }
  return 'Hello! How are you?';
}

function css() {
  if (document.getElementById('ua-town-css')) return;
  const st = document.createElement('style'); st.id = 'ua-town-css';
  const TB = 'button[aria-label="Switch light or dark"]';
  st.textContent = 'html.ua-town-dark:root{--u-paper:#0C1330;--u-card:#18224B;--u-ink:#EEF2FF;--u-muted:#9BA8D6;--u-line:#02050F;--u-shade:#02050F;--u-soft:#222E63;--u-good:#3DDC8E;--u-bad:#FF6B7B;color-scheme:dark}'
    + 'html.ua-town{background:var(--ua-sky)!important;background-attachment:fixed!important}html.ua-town body,html.ua-town .ua{background:transparent!important}'
    + `html.ua-town ${TB}{font-size:0!important}html.ua-town ${TB}::after{content:var(--ua-ico);font-size:1.5rem;line-height:1;font-family:var(--u-emoji)}`
    + '#ua-town-bg{position:fixed;inset:0;z-index:-1;pointer-events:none;overflow:hidden}#ua-town-bg svg{position:absolute;left:0;width:100%}'
    + '#ua-town-bg .ua-tsky{top:0;height:70%}#ua-town-bg .ua-thouses{bottom:0;height:34vh;min-height:150px}'
    + '#ua-street{position:fixed;left:0;right:0;bottom:0;height:112px;z-index:40;pointer-events:none;overflow:hidden}'
    + '#ua-street .ua-road{position:absolute;left:0;right:0;bottom:0;height:22px;border-top:3px solid #1d1b2e;background:var(--ua-road)}'
    + '#ua-street .ua-road::after{content:"";position:absolute;left:0;right:0;top:9px;height:3px;background:repeating-linear-gradient(90deg,#fff 0 26px,transparent 26px 52px);opacity:.8}'
    + 'html.ua-town-street body{padding-bottom:116px!important}html.ua-town:not(.ua-town-street) #ua-street,html.ua-town:not(.ua-town-street) .ua-side,html.ua-town:not(.ua-town-street) #ua-plane{display:none}'
    + '.ua-walk{position:absolute;left:0;bottom:14px;width:70px;height:70px;pointer-events:auto;cursor:pointer;animation:ua-go var(--d) linear var(--dl) infinite;will-change:transform;-webkit-tap-highlight-color:transparent;touch-action:manipulation;user-select:none}'
    + '.ua-walk.ua-back{animation-name:ua-goback}.ua-walk.ua-fly{bottom:56px;width:52px;height:52px}'
    + '.ua-walk .ua-bod,.ua-sc .ua-bod{width:100%;height:100%;animation:ua-hop .55s ease-in-out infinite alternate}.ua-walk.ua-roll .ua-bod{animation:ua-rum .25s ease-in-out infinite alternate}.ua-walk.ua-fly .ua-bod{animation:ua-flap 1.4s ease-in-out infinite alternate}'
    + '.ua-bod svg{width:100%;height:100%;display:block}.ua-walk.ua-back .ua-bod svg{transform:scaleX(-1)}.ua-emo{font-size:52px;line-height:70px;text-align:center;font-family:var(--u-emoji)}'
    + '.ua-pop .ua-bod{animation:ua-pop .5s ease-out!important}.ua-out .ua-bod{animation:ua-out .28s ease-in forwards!important}.ua-in .ua-bod{animation:ua-in .45s cubic-bezier(.3,1.6,.5,1)!important}'
    + '.ua-bub{position:absolute;bottom:100%;left:50%;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;background:#fff;color:#1d1b2e;border:3px solid #1d1b2e;border-radius:14px;padding:.15rem .6rem;font:800 1.1rem var(--u-display);white-space:nowrap;box-shadow:0 3px 0 #1d1b2e;animation:ua-bub 1.8s ease-out forwards;pointer-events:none;z-index:5;line-height:1.15}'
    + '.ua-bub .ua-ono{color:#E8590C;font-size:.85em}.ua-walk.ua-fly .ua-bub{bottom:auto;top:100%}'
    + '.ua-side{position:fixed;z-index:39;pointer-events:none}.ua-sc{position:absolute;pointer-events:auto;cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation;user-select:none}'
    + '.ua-sc.ua-patrol{animation:ua-patrol var(--d) ease-in-out var(--dl) infinite alternate}.ua-sc .ua-bod{animation-duration:var(--hb)}'
    + '.ua-side.ua-right .ua-bub{left:auto;right:0;transform:none;animation-name:ua-bub2}.ua-side.ua-left .ua-bub{left:0;transform:none;animation-name:ua-bub2}'
    + '#ua-plane{position:fixed;top:4px;left:0;z-index:45;display:flex;align-items:center;gap:0;pointer-events:none;animation:ua-plane 26s linear infinite;will-change:transform}'
    + '#ua-plane>*{pointer-events:auto;cursor:pointer}#ua-plane svg{width:62px;height:40px;flex:none}'
    + '#ua-plane .ua-rope{width:22px;height:2px;background:#1d1b2e;pointer-events:none}'
    + '#ua-plane .ua-banner{background:#FFF9DB;color:#1d1b2e;border:3px solid #1d1b2e;border-radius:6px 14px 14px 6px;padding:.1rem .7rem;font:800 1.05rem var(--u-display);white-space:nowrap;box-shadow:0 3px 0 rgba(0,0,0,.25);animation:ua-wave 1.2s ease-in-out infinite alternate}'
    + '#ua-plane.ua-pop .ua-banner{animation:ua-pop .5s ease-out}'
    + '.ua-clockbox{position:absolute;z-index:38;display:flex;align-items:center;gap:.7rem;pointer-events:none}.ua-clockbox>*{pointer-events:auto;cursor:pointer}'
    + '.ua-clock svg{width:64px;height:78px;display:block}.ua-board{background:#111;border:3px solid #1d1b2e;border-radius:10px;padding:.25rem .65rem;box-shadow:0 4px 0 #1d1b2e;text-align:center;font-family:"Courier New",ui-monospace,monospace;font-weight:900;color:#FFB300;text-shadow:0 0 6px #FF8F00;line-height:1.15;letter-spacing:.08em}'
    + '.ua-board .ua-bd1{font-size:1.15rem}.ua-board .ua-bd2{font-size:.8rem;color:#7CFC9A;text-shadow:0 0 6px #2ECC71}.ua-clockbox .ua-pop{animation:ua-pop .5s ease-out}'
    + '.ua-toast{position:fixed;top:84px;left:50%;transform:translateX(-50%);z-index:70;background:var(--u-card);color:var(--u-ink);border:3px solid var(--u-line);border-radius:16px;padding:.35rem 1rem;font:800 1.15rem var(--u-display);box-shadow:0 4px 0 var(--u-shade);animation:ua-bub 1.8s ease-out forwards;pointer-events:none}'
    + '@keyframes ua-go{from{transform:translateX(-90px)}to{transform:translateX(calc(100vw + 20px))}}'
    + '@keyframes ua-goback{from{transform:translateX(calc(100vw + 20px))}to{transform:translateX(-90px)}}'
    + '@keyframes ua-plane{from{transform:translateX(100vw)}to{transform:translateX(-100%)}}'
    + '@keyframes ua-patrol{from{transform:translateY(0)}to{transform:translateY(var(--py))}}'
    + '@keyframes ua-wave{from{transform:skewY(-2deg)}to{transform:skewY(2deg)}}'
    + '@keyframes ua-hop{from{transform:translateY(0) rotate(-3deg)}to{transform:translateY(-9px) rotate(3deg)}}'
    + '@keyframes ua-rum{from{transform:translateY(0)}to{transform:translateY(-2px)}}'
    + '@keyframes ua-flap{from{transform:translateY(0)}to{transform:translateY(-22px)}}'
    + '@keyframes ua-pop{0%{transform:scale(1)}40%{transform:scale(1.45) rotate(-8deg)}100%{transform:scale(1)}}'
    + '@keyframes ua-out{to{transform:scale(0) rotate(180deg);opacity:0}}@keyframes ua-in{from{transform:scale(0)}to{transform:scale(1)}}'
    + '@keyframes ua-bub{0%{opacity:0;transform:translate(-50%,6px) scale(.7)}15%{opacity:1;transform:translate(-50%,0) scale(1)}80%{opacity:1}100%{opacity:0}}'
    + '@keyframes ua-bub2{0%{opacity:0;transform:scale(.7)}15%{opacity:1;transform:scale(1)}80%{opacity:1}100%{opacity:0}}'
    + '.ua-paused .ua-walk,.ua-paused .ua-sc,.ua-paused#ua-plane{animation-play-state:paused}'
    + '@media (prefers-reduced-motion:reduce){.ua-walk{transform:translateX(var(--x))!important;animation:none!important}.ua-bod,.ua-sc,#ua-plane .ua-banner{animation:none!important}#ua-plane{animation-duration:60s}}'
    + 'html.ua-tv #ua-street{height:150px}html.ua-tv .ua-walk{width:96px;height:96px}html.ua-tv .ua-walk.ua-fly{width:70px;height:70px;bottom:80px}html.ua-tv.ua-town-street body{padding-bottom:154px!important}';
  document.head.appendChild(st);
}

function makeWalker(w: Walker, i: number, n: number) {
  const [emo, word, kind] = w;
  const el = document.createElement('div');
  const back = i % 3 === 1;
  el.className = 'ua-walk' + (kind ? ' ua-' + kind : '') + (back ? ' ua-back' : '');
  const d = kind === 'roll' ? 11 + (i % 3) * 3 : kind === 'fly' ? 20 + (i % 4) * 4 : 24 + (i % 5) * 4;
  el.style.setProperty('--d', d + 's');
  el.style.setProperty('--dl', (-(i / n) * d * 1.7).toFixed(1) + 's');
  el.style.setProperty('--x', Math.round((i + 0.5) * (100 / n)) + 'vw');
  el.setAttribute('role', 'button'); el.setAttribute('aria-label', word); el.dataset['word'] = word;
  const bod = document.createElement('div'); fill(bod, emo); el.appendChild(bod);
  /* street characters keep their kind (bus rolls, bird flies), so they don't swap */
  el.addEventListener('click', ev => { ev.stopPropagation(); tapChar(el, false); });
  return el;
}

/* ---------- side gaps ---------- */
let lastSig = '';
function contentBox(): [number, number] | null {
  const m = document.querySelector('main.u-main') as HTMLElement | null; if (!m) return null;
  let L = Infinity, R = -Infinity;
  Array.from(m.children).forEach(c => { const r = (c as HTMLElement).getBoundingClientRect(); if (r.width > 120) { L = Math.min(L, r.left); R = Math.max(R, r.right); } });
  if (!isFinite(L)) { const r = m.getBoundingClientRect(); L = r.left; R = r.right; }
  return [L, R];
}
function sides() {
  const box = contentBox(); const W = window.innerWidth, H = window.innerHeight;
  const gapL = box ? box[0] : 0, gapR = box ? W - box[1] : 0;
  const sig = [Math.round(gapL / 10), Math.round(gapR / 10), Math.round(H / 40), getSkin().id].join(',');
  if (sig === lastSig) return; lastSig = sig;
  document.querySelectorAll('.ua-side').forEach(e => e.remove());
  if (getSkin().id === 'plain') return;
  const top = 110, bottom = H - 125; const span = bottom - top; if (span < 120) return;
  [['ua-left', gapL, 0], ['ua-right', gapR, 1]].forEach(([cls, gap, right]: any) => {
    if (gap < 64) return;
    const size = Math.min(90, gap - 12); const zone = document.createElement('div');
    zone.className = 'ua-side ' + cls; zone.style.top = top + 'px'; zone.style.height = span + 'px';
    zone.style.width = gap + 'px'; zone.style[right ? 'right' : 'left'] = '0px';
    const cols = Math.max(1, Math.floor(gap / (size + 14))); const rows = Math.max(1, Math.floor(span / (size + 22)));
    let k = 0;
    for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) {
      const [emo, word] = rnd(pool());
      const el = document.createElement('div'); el.className = 'ua-sc';
      const x = (gap - cols * size) / (cols + 1) * (c + 1) + c * size;
      const y = r * (span / rows) + ((c % 2) * (span / rows) / 2) % (span - size);
      el.style.cssText = `left:${Math.round(x)}px;top:${Math.round(Math.min(y, span - size))}px;width:${size}px;height:${size}px;--hb:${(0.5 + Math.random() * 0.5).toFixed(2)}s`;
      if (k % 3 === 1 && rows > 1) { el.classList.add('ua-patrol'); const py = (r === rows - 1 ? -1 : 1) * Math.round(span / rows * 0.8);
        el.style.setProperty('--py', py + 'px'); el.style.setProperty('--d', (3 + Math.random() * 3).toFixed(1) + 's'); el.style.setProperty('--dl', (-Math.random() * 4).toFixed(1) + 's'); }
      el.setAttribute('role', 'button'); el.setAttribute('aria-label', word); el.dataset['word'] = word;
      const bod = document.createElement('div'); fill(bod, emo); el.appendChild(bod);
      el.addEventListener('click', ev => { ev.stopPropagation(); tapChar(el, true); });
      zone.appendChild(el); k++;
    }
    document.body.appendChild(zone);
  });
}

/* ---------- clock + date board ---------- */
const CLOCK_SVG = `<svg viewBox="0 0 64 78"><g stroke="${INK}" stroke-width="3" stroke-linejoin="round"><polygon points="8,26 32,4 56,26" fill="#E03131"/><rect x="10" y="24" width="44" height="52" fill="#FFE8A3"/><circle cx="32" cy="46" r="17" fill="#fff"/></g>`
  + `<g stroke="${INK}" stroke-linecap="round"><line class="ua-hh" x1="32" y1="46" x2="32" y2="37" stroke-width="3.5"/><line class="ua-mh" x1="32" y1="46" x2="32" y2="32" stroke-width="2.5"/><line class="ua-sh" x1="32" y1="46" x2="32" y2="31" stroke-width="1.2" stroke="#E03131"/></g><circle cx="32" cy="46" r="2.4" fill="${INK}"/></svg>`;
const DAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'], MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
function tick() {
  const box = document.getElementById('ua-clockbox'); if (!box) return; const d = new Date();
  const h = d.getHours() % 12, m = d.getMinutes(), s = d.getSeconds();
  const rot = (sel: string, deg: number) => { const l = box.querySelector(sel); if (l) l.setAttribute('transform', `rotate(${deg} 32 46)`); };
  rot('.ua-hh', h * 30 + m * 0.5); rot('.ua-mh', m * 6); rot('.ua-sh', s * 6);
  const b1 = box.querySelector('.ua-bd1'), b2 = box.querySelector('.ua-bd2');
  if (b1) b1.textContent = `${DAYS[d.getDay()]} ${MON[d.getMonth()]} ${d.getDate()}`;
  if (b2) b2.textContent = `${String(d.getHours()).padStart(2, '0')}:${String(m).padStart(2, '0')} · ${d.getFullYear()}`;
}
function popEl(el: Element) { el.classList.remove('ua-pop'); void (el as HTMLElement).offsetWidth; el.classList.add('ua-pop'); setTimeout(() => el.classList.remove('ua-pop'), 520); }
function makeClock() {
  const box = document.createElement('div'); box.id = 'ua-clockbox'; box.className = 'ua-clockbox';
  box.innerHTML = `<div class="ua-clock" role="button" aria-label="Town clock">${CLOCK_SVG}</div><div class="ua-board" role="button" aria-label="Date board"><div class="ua-bd1"></div><div class="ua-bd2"></div></div>`;
  box.querySelector('.ua-clock')!.addEventListener('click', e => { e.stopPropagation(); const d = new Date();
    const t = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }); say(`What time is it? It's ${t}.`, 0.85); try { sfx.coin(); } catch { /* */ } popEl(e.currentTarget as Element); });
  box.querySelector('.ua-board')!.addEventListener('click', e => { e.stopPropagation(); const d = new Date();
    const n = d.getDate(); const th = n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th';
    say(`What day is it today? It's ${d.toLocaleDateString('en-US', { weekday: 'long' })}. Today is ${d.toLocaleDateString('en-US', { month: 'long' })} ${n}${th}.`, 0.85);
    try { sfx.coin(); } catch { /* */ } popEl(e.currentTarget as Element); });
  document.body.appendChild(box); tick();
}
/** put the clock in the empty middle of the header, else in a side gap, else hide it */
function placeClock() {
  const box = document.getElementById('ua-clockbox') as HTMLElement | null; if (!box) return;
  const tools = document.querySelector('.u-tools') as HTMLElement | null; const hdr = tools?.parentElement;
  const bw = box.offsetWidth || 230;
  if (tools && hdr) {
    const hr = hdr.getBoundingClientRect(); let L = hr.left;
    hdr.querySelectorAll('*').forEach(c => { if (tools.contains(c) || c.children.length) return; const r = (c as HTMLElement).getBoundingClientRect(); if (r.width > 0 && r.width < hr.width * 0.45 && r.right < tools.getBoundingClientRect().left) L = Math.max(L, r.right); });
    const tr = tools.getBoundingClientRect();
    const clk = box.querySelector('.ua-clock') as HTMLElement;
    clk.style.display = ''; box.style.display = '';
    let w = box.offsetWidth || bw;
    if (tr.left - L < w + 30) { clk.style.display = 'none'; w = box.offsetWidth || 150; }
    if (tr.left - L >= w + 30) {
      box.style.display = ''; box.style.left = Math.round(L + (tr.left - L - w) / 2) + 'px';
      box.style.top = Math.round(tr.top + window.scrollY + tr.height / 2 - (box.offsetHeight || 78) / 2) + 'px'; return;
    }
  }
  box.style.display = 'none';
}

/* ---------- airplane ---------- */
const PLANE_SVG = `<svg viewBox="0 0 62 40"><g stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"><path d="M4 22 Q10 14 26 15 L50 16 Q60 18 58 24 Q56 28 46 28 L14 28 Q6 27 4 22 Z" fill="#fff"/><path d="M28 16 L40 2 L46 2 L40 17 Z" fill="#4DABF7"/><path d="M28 27 L38 38 L44 38 L40 27 Z" fill="#4DABF7"/><path d="M50 17 L58 6 L61 7 L58 20 Z" fill="#E03131"/></g><g fill="#74C0FC"><circle cx="16" cy="21" r="2.4"/><circle cx="24" cy="21" r="2.4"/><circle cx="32" cy="21" r="2.4"/></g></svg>`;
function makePlane() {
  const pl = document.createElement('div'); pl.id = 'ua-plane';
  pl.innerHTML = `<div class="ua-pbody" role="button" aria-label="Airplane">${PLANE_SVG}</div><div class="ua-rope"></div><div class="ua-banner" role="button"></div>`;
  const ban = pl.querySelector('.ua-banner') as HTMLElement; ban.textContent = sentence();
  const tap = (e: Event) => { e.stopPropagation(); say(ban.textContent || '', 0.85); try { sfx.whoosh(); } catch { /* */ } popEl(pl);
    setTimeout(() => { ban.textContent = sentence(); }, 1800 + (ban.textContent || '').length * 60); };
  pl.querySelector('.ua-pbody')!.addEventListener('click', tap); ban.addEventListener('click', tap);
  pl.addEventListener('animationiteration', e => { if (e.target === pl) ban.textContent = sentence(); });
  document.body.appendChild(pl);
}

function clear() { ['ua-town-bg', 'ua-street', 'ua-plane', 'ua-clockbox'].forEach(id => document.getElementById(id)?.remove()); document.querySelectorAll('.ua-side').forEach(e => e.remove()); lastSig = ''; }
function render() {
  if (typeof document === 'undefined' || !document.body) return;
  css(); clear();
  const skin = getSkin(); const r = document.documentElement;
  if (skin.id === 'plain') { r.classList.remove('ua-town', 'ua-town-street', 'ua-town-dark'); ['--ua-sky', '--ua-road', '--ua-ico'].forEach(v => r.style.removeProperty(v)); return; }
  r.classList.add('ua-town'); r.classList.toggle('ua-town-dark', skin.id === 'night');
  r.style.setProperty('--ua-sky', skin.sky); r.style.setProperty('--ua-road', skin.road); r.style.setProperty('--ua-ico', `"${skin.icon}"`);
  const [wall, roof, win, top] = TOWN_COLORS[skin.id];
  const bg = document.createElement('div'); bg.id = 'ua-town-bg'; bg.setAttribute('aria-hidden', 'true');
  bg.innerHTML = `<svg class="ua-tsky" viewBox="0 0 1000 520" preserveAspectRatio="xMidYMin slice">${skin.scene}</svg>`
    + `<svg class="ua-thouses" viewBox="0 0 1000 230" preserveAspectRatio="xMidYMax slice"><rect x="-10" y="195" width="1020" height="40" fill="${skin.ground}" stroke="${INK}" stroke-width="3"/>${town(wall, roof, win, top)}</svg>`;
  const st = document.createElement('div'); st.id = 'ua-street';
  st.innerHTML = '<div class="ua-road"></div>';
  skin.walkers.forEach((w, i) => st.appendChild(makeWalker(w, i, skin.walkers.length)));
  document.body.appendChild(bg); document.body.appendChild(st);
  makePlane(); makeClock(); route();
}
function route() { const r = document.documentElement; r.classList.toggle('ua-town-street', r.classList.contains('ua-town') && !isGameRoute()); lastSig = ''; layout(); }
function layout() { if (getSkin().id === 'plain') return; try { sides(); placeClock(); } catch { /* ignore */ } }
function ensure() { if (getSkin().id !== 'plain' && (!document.getElementById('ua-street') || !document.getElementById('ua-town-bg') || !document.getElementById('ua-clockbox'))) render(); else layout(); }
function toast(t: string) { document.querySelectorAll('.ua-toast').forEach(e => e.remove()); const d = document.createElement('div'); d.className = 'ua-toast'; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 1800); }

export function setSkin(id: string) { store.set('townSkin', id); render(); }

/* 🌓 button: Light → Dark → Sunny → Night → Snow → Sakura → Beach → Light (Lovable's own button, no new header DOM) */
const isDark = () => { const t = document.documentElement.dataset['theme']; return t ? t === 'dark' : !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches); };
function themeClick(e: any) {
  const b = e.target?.closest?.('button'); if (!b || b.getAttribute('aria-label') !== 'Switch light or dark' || !b.closest('.u-tools')) return;
  const cur = getSkin().id;
  if (cur === 'plain') {
    if (!isDark()) { setTimeout(() => toast('🌑 Dark'), 0); return; } // Lovable: light → dark
    setTimeout(() => { setSkin(ORDER[0]); toast(SKINS[1].icon + ' ' + SKINS[1].name + ' · ' + SKINS[1].ja); }, 0); return; // Lovable: dark → light, then Sunny Town
  }
  e.preventDefault(); e.stopImmediatePropagation(); e.stopPropagation();
  const i = ORDER.indexOf(cur); const next = ORDER[i + 1];
  if (next) { const s = SKINS.find(x => x.id === next)!; setSkin(next); toast(s.icon + ' ' + s.name + ' · ' + s.ja); }
  else { setSkin('plain'); toast(isDark() ? '🌑 Dark' : '☀️ Light'); }
}

(function start() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const go = () => setTimeout(() => { render(); setInterval(ensure, 1500); setInterval(tick, 1000); }, 400);
  if (document.readyState === 'complete') go(); else window.addEventListener('load', go);
  window.addEventListener('click', themeClick, true);
  window.addEventListener('hashchange', () => setTimeout(route, 60));
  let rz = 0; window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(layout, 150) as any; });
  document.addEventListener('visibilitychange', () => ['ua-street', 'ua-plane'].forEach(id => document.getElementById(id)?.classList.toggle('ua-paused', document.hidden)));
})();

/** kept so an older pages/main.tsx still builds; the picker now lives in the 🌓 button */
export function SkinButton() { return null; }
