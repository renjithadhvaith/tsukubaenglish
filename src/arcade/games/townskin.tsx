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
import { say, speakLine } from '../lib/speech';
import { sfx } from '../lib/sfx';
import { critterKeyFor, cuteKey, playCritter, stopCritter, preloadCritters, critterAudible } from '../lib/critters';
import { DATA } from '../data/units';

type Walker = [emoji: string, word: string, kind?: 'fly' | 'roll'];
type Skin = { id: string; icon: string; name: string; ja: string; sky: string; ground: string; road: string; scene: string; walkers: Walker[]; jhs?: boolean; skyline?: string };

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


/* ---------- JHS worlds (dark cards, own skyline, home-page music) ---------- */
const rng = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const starfield = (n: number, cols: string[], seed = 7, h = 500) => { const R = rng(seed); let s = ''; for (let i = 0; i < n; i++) { const r = R(); s += `<circle cx="${Math.round(R() * 1000)}" cy="${Math.round(R() * h)}" r="${(r * 2.2 + 0.6).toFixed(1)}" fill="${cols[i % cols.length]}" opacity="${(0.5 + R() * 0.5).toFixed(2)}"/>`; } return s; };
const glow = (id: string, c: string) => `<radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity=".9"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
const NEON_SCENE = `<defs><linearGradient id="nsun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE45E"/><stop offset=".5" stop-color="#FF6EC7"/><stop offset="1" stop-color="#7B2FF7"/></linearGradient>${glow('nglow', '#FF2E88')}</defs>`
  + starfield(60, ['#fff', '#7DF9FF', '#FF9DE2'], 3, 300)
  + `<circle cx="500" cy="300" r="170" fill="url(#nglow)"/><circle cx="500" cy="300" r="110" fill="url(#nsun)"/>`
  + [0, 1, 2, 3, 4, 5].map(i => `<rect x="380" y="${300 + i * 16}" width="240" height="${3 + i}" fill="#2B0A4F"/>`).join('')
  + `<path d="M40 120 l30 -8 l-10 22 l40 -6" stroke="#7DF9FF" stroke-width="3" fill="none" opacity=".8"/><ellipse cx="820" cy="110" rx="60" ry="14" fill="none" stroke="#FF2E88" stroke-width="3"/><circle cx="820" cy="110" r="28" fill="#3A0CA3" stroke="#7DF9FF" stroke-width="3"/>`;
const NEON_SKY = (() => { let s = '<rect x="0" y="195" width="1000" height="40" fill="#14002E"/>'; const R = rng(11);
  for (let x = 0; x < 1000;) { const w = 40 + Math.round(R() * 60), h = 60 + Math.round(R() * 130), c = R() > .5 ? '#7DF9FF' : '#FF2E88';
    s += `<rect x="${x}" y="${200 - h}" width="${w}" height="${h}" fill="#12052E" stroke="${c}" stroke-width="2.5"/>`;
    for (let yy = 200 - h + 10; yy < 190; yy += 16) for (let xx = x + 7; xx < x + w - 8; xx += 13) if (R() > .45) s += `<rect x="${xx}" y="${yy}" width="6" height="7" fill="${R() > .5 ? '#FFE45E' : c}" opacity=".85"/>`;
    if (R() > .7) s += `<line x1="${x + w / 2}" y1="${200 - h}" x2="${x + w / 2}" y2="${180 - h}" stroke="${c}" stroke-width="2"/><circle cx="${x + w / 2}" cy="${178 - h}" r="3" fill="#FF2E88"/>`;
    x += w + 6; }
  for (let i = 0; i < 9; i++) s += `<line x1="${i * 125}" y1="200" x2="${500 + (i * 125 - 500) * 2}" y2="235" stroke="#FF2E88" stroke-width="1.5" opacity=".7"/>`;
  return s; })();
const DEEP_SCENE = `<defs><radialGradient id="disk" cx=".5" cy=".5" r=".5"><stop offset=".55" stop-color="#FFF3B0" stop-opacity="0"/><stop offset=".62" stop-color="#FFD166"/><stop offset=".8" stop-color="#F77F00"/><stop offset="1" stop-color="#D62828" stop-opacity="0"/></radialGradient>${glow('dglow', '#F77F00')}${glow('neb', '#5E60CE')}${glow('neb2', '#C77DFF')}</defs>`
  + `<ellipse cx="220" cy="160" rx="260" ry="120" fill="url(#neb)" opacity=".55"/><ellipse cx="760" cy="380" rx="240" ry="110" fill="url(#neb2)" opacity=".4"/>` + starfield(140, ['#fff', '#CDE7FF', '#FFE8C2'], 5, 520)
  + `<circle cx="680" cy="190" r="150" fill="url(#dglow)" opacity=".45"/><ellipse cx="680" cy="190" rx="170" ry="42" fill="url(#disk)" transform="rotate(-12 680 190)"/>`
  + `<circle cx="680" cy="190" r="56" fill="#000" stroke="#FFD166" stroke-width="2.5"/><path d="M560 200 Q680 150 800 180" stroke="#FFE8C2" stroke-width="5" fill="none" opacity=".75" transform="rotate(-12 680 190)"/>`
  + `<circle cx="140" cy="380" r="34" fill="#4361EE" stroke="#CDE7FF" stroke-width="2"/><ellipse cx="140" cy="380" rx="58" ry="11" fill="none" stroke="#CDE7FF" stroke-width="3" transform="rotate(-18 140 380)"/>`;
const DEEP_SKY = (() => { let s = ''; const R = rng(21);
  s += `<path d="M-10 235 L-10 190 ${Array.from({ length: 21 }, (_, i) => `Q${i * 50 + 25} ${170 + R() * 30} ${i * 50 + 50} ${185 + R() * 20}`).join(' ')} L1010 235 Z" fill="#23232F" stroke="#5E60CE" stroke-width="2"/>`;
  for (let i = 0; i < 16; i++) { const x = R() * 1000, y = 185 + R() * 30, r = 4 + R() * 12; s += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${r.toFixed(0)}" fill="#34344A" stroke="#1d1b2e" stroke-width="1.5"/>`; }
  s += `<g stroke="#CDE7FF" stroke-width="2.5" fill="#2E2E44"><rect x="760" y="140" width="70" height="45" rx="10"/><path d="M795 140 L795 110 M780 110 L810 110"/><circle cx="795" cy="104" r="6" fill="#FF6B6B"/><rect x="772" y="152" width="14" height="10" fill="#7DF9FF"/><rect x="804" y="152" width="14" height="10" fill="#7DF9FF"/></g>`;
  return s; })();
const ALIEN_SCENE = `<defs>${glow('ag1', '#00F5D4')}${glow('ag2', '#F72585')}${glow('ag3', '#B8F2E6')}</defs>` + starfield(70, ['#B8F2E6', '#fff'], 9, 300)
  + `<circle cx="180" cy="110" r="120" fill="url(#ag3)" opacity=".35"/><circle cx="180" cy="110" r="44" fill="#9EF01A" stroke="#1d1b2e" stroke-width="3" opacity=".9"/><circle cx="260" cy="70" r="16" fill="#F72585" stroke="#1d1b2e" stroke-width="2"/>`
  + (() => { let s = ''; const R = rng(4); for (let i = 0; i < 40; i++) { const x = R() * 1000, y = 120 + R() * 380, r = 2 + R() * 6; s += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(r * 3).toFixed(0)}" fill="url(#${R() > .5 ? 'ag1' : 'ag2'})"/><circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${r.toFixed(1)}" fill="${R() > .5 ? '#00F5D4' : '#FF8FD8'}"/>`; } return s; })();
const ALIEN_SKY = (() => { let s = '<rect x="-10" y="195" width="1020" height="40" fill="#05302C" stroke="#00F5D4" stroke-width="2"/>'; const R = rng(31);
  for (let i = 0; i < 14; i++) { const x = 20 + i * 72 + R() * 20, h = 50 + R() * 110, c = ['#00F5D4', '#F72585', '#9EF01A', '#4CC9F0'][i % 4];
    if (i % 3 === 0) s += `<path d="M${x} 200 Q${x - 25} ${200 - h / 2} ${x + 5} ${200 - h} Q${x + 30} ${200 - h / 2} ${x + 8} 200 Z" fill="#0B4F4A" stroke="${c}" stroke-width="2.5"/>${[0.3, .55, .8].map(k => `<circle cx="${x + 3}" cy="${200 - h * k}" r="4" fill="${c}"/>`).join('')}`;
    else s += `<rect x="${x - 4}" y="${200 - h * 0.6}" width="8" height="${h * 0.6}" fill="#0E6B63" stroke="#1d1b2e" stroke-width="2"/><ellipse cx="${x}" cy="${200 - h * 0.6}" rx="${22 + R() * 14}" ry="${14 + R() * 6}" fill="${c}" stroke="#1d1b2e" stroke-width="2.5" opacity=".9"/><ellipse cx="${x}" cy="${200 - h * 0.6}" rx="40" ry="26" fill="${c}" opacity=".18"/>`; }
  return s; })();
const swirl = (cx: number, cy: number, r: number, c: string) => [1, .72, .46].map((k, i) => `<path d="M${cx - r * k} ${cy} A${r * k} ${r * k * 0.8} 0 1 1 ${cx + r * k * 0.6} ${cy + r * k * 0.5}" fill="none" stroke="${i % 2 ? '#F6E27F' : c}" stroke-width="${7 - i * 2}" stroke-linecap="round"/>`).join('');
const STARRY_SCENE = `<defs>${glow('sg', '#F6E27F')}</defs>`
  + swirl(420, 210, 120, '#8EC5FF') + swirl(620, 170, 80, '#CDE7FF')
  + `<path d="M0 300 C150 250 300 340 450 290 S750 250 1000 300" fill="none" stroke="#8EC5FF" stroke-width="8" stroke-linecap="round" opacity=".7"/><path d="M0 330 C200 290 350 360 520 320 S820 280 1000 330" fill="none" stroke="#F6E27F" stroke-width="4" stroke-linecap="round" opacity=".6"/>`
  + [[120, 100, 18], [260, 70, 12], [790, 90, 14], [900, 200, 12], [180, 230, 10], [700, 330, 10]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r * 3}" fill="url(#sg)"/>${[1.9, 1.4].map(k => `<circle cx="${x}" cy="${y}" r="${r * k}" fill="none" stroke="#F6E27F" stroke-width="3" opacity=".8"/>`).join('')}<circle cx="${x}" cy="${y}" r="${r * 0.8}" fill="#FFF6C8"/>`).join('')
  + `<circle cx="900" cy="80" r="70" fill="url(#sg)"/><circle cx="900" cy="80" r="40" fill="#F6C84C" stroke="#E8A317" stroke-width="5"/><circle cx="918" cy="70" r="34" fill="#1E3F8A"/>`;
const STARRY_SKY = (() => { let s = '<rect x="-10" y="195" width="1020" height="40" fill="#1B3B2A"/>'; const R = rng(41);
  for (let i = 0; i < 16; i++) { const x = 160 + i * 52, h = 22 + R() * 26; s += `<g stroke="#0B1D51" stroke-width="2.5"><rect x="${x}" y="${200 - h}" width="40" height="${h}" fill="${['#3E5C8A', '#4F6D9A', '#2E4A72'][i % 3]}"/><polygon points="${x - 4},${200 - h} ${x + 20},${185 - h} ${x + 44},${200 - h}" fill="#22355E"/>${R() > .4 ? `<rect x="${x + 14}" y="${206 - h}" width="10" height="9" fill="#F6E27F"/>` : ''}</g>`; }
  s += `<g stroke="#0B1D51" stroke-width="2.5"><rect x="560" y="120" width="34" height="80" fill="#2E4A72"/><polygon points="560,120 577,40 594,120" fill="#22355E"/><rect x="571" y="140" width="12" height="16" fill="#F6E27F"/></g>`;
  s += `<path d="M70 205 C40 150 95 120 60 70 C90 40 70 10 85 -30 C110 20 100 50 120 80 C100 120 140 150 110 205 Z" fill="#101A12" stroke="#2F5D3A" stroke-width="4"/><path d="M80 190 C70 150 100 120 85 60" stroke="#3E7A4C" stroke-width="3" fill="none"/>`;
  return s; })();
const DESERT_SCENE = `<defs>${glow('dg1', '#FFD166')}${glow('dg2', '#FF7B00')}</defs>`
  + `<circle cx="760" cy="140" r="150" fill="url(#dg1)" opacity=".6"/><circle cx="760" cy="140" r="58" fill="#FFE29A" stroke="#1d1b2e" stroke-width="3"/><circle cx="880" cy="220" r="80" fill="url(#dg2)" opacity=".6"/><circle cx="880" cy="220" r="28" fill="#FF9F1C" stroke="#1d1b2e" stroke-width="3"/>`
  + `<circle cx="220" cy="130" r="70" fill="#C97B4A" stroke="#1d1b2e" stroke-width="3" opacity=".65"/><ellipse cx="220" cy="130" rx="120" ry="18" fill="none" stroke="#F4D35E" stroke-width="4" opacity=".7" transform="rotate(-15 220 130)"/>`
  + (() => { let s = ''; const R = rng(8); for (let i = 0; i < 30; i++) s += `<line x1="${(R() * 1000).toFixed(0)}" y1="${(250 + R() * 250).toFixed(0)}" x2="${(R() * 1000).toFixed(0)}" y2="${(250 + R() * 250).toFixed(0)}" stroke="#FFE8C2" stroke-width="1" opacity=".18"/>`; return s; })();
const DESERT_SKY = (() => { let s = ''; const R = rng(51);
  s += `<path d="M-10 235 L-10 180 Q120 150 260 182 T560 176 T860 170 T1010 180 L1010 235 Z" fill="#C46A2A" stroke="#1d1b2e" stroke-width="3"/>`;
  [[90, 90, 30], [300, 130, 26], [470, 70, 22], [640, 110, 34], [850, 80, 28]].forEach(([x, h, w], i) => {
    s += `<g stroke="#1d1b2e" stroke-width="2.5" fill="#4A2512"><path d="M${x} 190 L${x} ${190 - h} L${x + w * 0.4} ${180 - h} L${x + w * 0.7} ${195 - h} L${x + w} ${185 - h} L${x + w} 190 Z"/>${[0.3, 0.55].map(k => `<rect x="${x + w * 0.3}" y="${190 - h * (1 - k)}" width="${w * 0.35}" height="8" fill="${i % 2 ? '#FF7B00' : '#2A1408'}"/>`).join('')}</g>`; });
  s += `<g stroke="#1d1b2e" stroke-width="2.5"><path d="M380 190 A50 50 0 0 1 480 190 Z" fill="#7A3E1D"/><path d="M420 150 L432 140 L446 152" stroke="#FFD166" fill="none"/><path d="M700 190 A36 36 0 0 1 772 190 Z" fill="#7A3E1D"/></g>`;
  for (let i = 0; i < 8; i++) s += `<line x1="${R() * 1000}" y1="${200 + R() * 25}" x2="${R() * 1000}" y2="${200 + R() * 25}" stroke="#F4D35E" stroke-width="1.5" opacity=".35"/>`;
  return s; })();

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
  { id: 'neon', icon: '🌆', name: 'Neon Galaxy', ja: 'ネオン銀河', jhs: true, sky: 'linear-gradient(#0B0221,#2B0A4F 55%,#5A189A)', ground: '#14002E', road: '#1A0036', scene: NEON_SCENE, skyline: NEON_SKY,
    walkers: [['🏎️', 'race car', 'roll'], ['🎸', 'guitar'], ['🎮', 'video game'], ['📱', 'smartphone'], ['🎤', 'microphone'], ['💻', 'computer'], ['🚀', 'rocket', 'fly'], ['✨', 'sparkle', 'fly'], ['🎶', 'music', 'fly']] },
  { id: 'deep', icon: '🕳️', name: 'Deep Space', ja: '深宇宙とブラックホール', jhs: true, sky: 'linear-gradient(#000004,#070726 60%,#14143D)', ground: '#23232F', road: '#15151F', scene: DEEP_SCENE, skyline: DEEP_SKY,
    walkers: [['🧑‍🚀', 'astronaut'], ['🚀', 'rocket', 'fly'], ['🌍', 'Earth', 'fly'], ['🌕', 'full moon', 'fly'], ['🌑', 'new moon', 'fly'], ['⭐', 'star', 'fly'], ['💎', 'diamond', 'roll'], ['🔮', 'crystal ball', 'roll'], ['🛫', 'airplane', 'fly']] },
  { id: 'alien', icon: '🪼', name: 'Alien Glow', ja: '光る異星', jhs: true, sky: 'linear-gradient(#001014,#00303A 60%,#04695F)', ground: '#05302C', road: '#04221F', scene: ALIEN_SCENE, skyline: ALIEN_SKY,
    walkers: [['🐙', 'octopus'], ['🍄', 'mushroom'], ['🐌', 'snail'], ['🪲', 'beetle'], ['🦋', 'butterfly', 'fly'], ['🐠', 'tropical fish', 'fly'], ['🐟', 'fish', 'fly'], ['🦈', 'shark', 'fly'], ['🐬', 'dolphin', 'fly']] },
  { id: 'starry', icon: '🌌', name: 'Starry Night', ja: '星月夜', jhs: true, sky: 'linear-gradient(#0B1D51,#1E3F8A 60%,#2C5BA8)', ground: '#1B3B2A', road: '#152B22', scene: STARRY_SCENE, skyline: STARRY_SKY,
    walkers: [['🎻', 'violin'], ['🎹', 'piano'], ['🎨', 'art'], ['🖌️', 'paintbrush'], ['🌻', 'sunflower'], ['🐱', 'cat'], ['🕊️', 'dove', 'fly'], ['🌙', 'moon', 'fly'], ['⭐', 'star', 'fly']] },
  { id: 'desert', icon: '🏜️', name: 'Desert Planet', ja: '砂の惑星', jhs: true, sky: 'linear-gradient(#2A1206,#9C3D10 55%,#F4A259)', ground: '#C46A2A', road: '#5C2E12', scene: DESERT_SCENE, skyline: DESERT_SKY,
    walkers: [['🐪', 'camel'], ['🐍', 'snake'], ['🧳', 'suitcase', 'roll'], ['🏎️', 'buggy', 'roll'], ['🧑‍🚀', 'explorer'], ['🦅', 'eagle', 'fly'], ['🛫', 'airship', 'fly'], ['🔥', 'fire'], ['💎', 'crystal', 'roll']] },
];
const TOWN_COLORS: Record<string, [string[], string[], string, string]> = {
  sunny: [['#FFF3BF', '#FFD8A8', '#D0EBFF'], ['#E03131', '#1971C2', '#2F9E44'], '#A5D8FF', '#51CF66'],
  night: [['#3B4A7A', '#4C3F73', '#2E5266'], ['#1B1F3B', '#2B1B3B', '#13283A'], '#FFE066', '#2B8A3E'],
  snow: [['#E7F5FF', '#FFF5F5', '#F1F3F5'], ['#F8F9FA', '#E9ECEF', '#DEE2E6'], '#FFE8A3', '#E3F2FD'],
  sakura: [['#FFF0F6', '#FFF9DB', '#F3F0FF'], ['#D6336C', '#AE3EC9', '#E8590C'], '#C5F6FA', '#FFA8C5'],
  beach: [['#FFF9DB', '#E3FAFC', '#FFF0F6'], ['#1098AD', '#F76707', '#0CA678'], '#C5F6FA', '#40C057'],
};

const ORDER = ['sunny', 'night', 'snow', 'sakura', 'beach', 'neon', 'deep', 'alien', 'starry', 'desert'];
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
  b.textContent = word; host.appendChild(b);
  setTimeout(() => b.remove(), 1800);
}
function fill(bod: HTMLElement, emo: string) {
  const svg = drawingFor(emo);
  bod.className = 'ua-bod'; if (svg) bod.innerHTML = svg; else { bod.className += ' ua-emo'; bod.textContent = emo; }
}
/** v49: say the word (American voice), a short gap, then a REAL-sounding clip (woof woof, meow, ribbit, beep beep, ding dong…).
    Clips are in public/sfx/critters/ (see lib/critters.ts). A word with no special sound gets a random cute pop.
    If the clip cannot load, the old spoken sound word (still in the voice pack, voice-lines-v48-town.tsv) is read instead. */
const GAP_MS = 380; /* the little breath between the word and its sound */
let tapTok = 0;
function sayTwo(word: string, ono: string) {
  const my = ++tapTok;
  stopCritter();
  const key = critterKeyFor(word) || cuteKey();
  preloadCritters([key]); /* decoded while the word is being spoken, so the sound starts right on time */
  speakLine(word, 0.85, { onEnd: () => {
    if (my !== tapTok) return;
    setTimeout(() => {
      if (my !== tapTok) return;
      void playCritter(key).then(ok => { if (!ok && my === tapTok && critterAudible()) speakLine(ono, 0.85); });
    }, GAP_MS);
  } });
}
/** tap: say the word + sound word, bubble, then a different character pops in */
function tapChar(el: HTMLElement, swap = true) {
  if (el.dataset['busy']) return; el.dataset['busy'] = '1';
  const word = el.dataset['word'] || ''; const ono = onoFor(word);
  sayTwo(word, ono); try { sfx.boing(); } catch { /* ignore */ }
  el.classList.remove('ua-pop'); void el.offsetWidth; el.classList.add('ua-pop', 'ua-top'); setTimeout(() => el.classList.remove('ua-top'), 1900);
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

/* ✈️ Banner sentences: complete, checked model sentences for each unit, built from the
   "Key Sentence" column of the October 2026 resource sheet (blanks filled by hand, never at random). */
const BANNER: Record<string, string[]> = {
  'g3/u1': ["Hello, I'm Ken.", "I'm from Japan.", "Hello, I'm Emma. I'm from Canada."],
  'g3/u2': ['How are you?', "I'm happy.", "I'm hungry.", "I'm fine, thank you."],
  'g3/u3': ['How many apples?', 'Five apples.', 'How many cats? Three cats.'],
  'g3/u4': ['I like blue.', 'I like red and yellow.', 'Do you like green? Yes, I do.'],
  'g3/u5': ['I like bananas.', 'Do you like soccer?', 'What do you like? I like cats.'],
  'g3/u6': ['A, B, C, D, E, F, G!', 'What letter is this? It\u2019s M.'],
  'g3/u7': ['This is for you.', 'Thank you!', 'I like stars.'],
  'g3/u8': ['What\u2019s this?', 'It\u2019s a cat.', 'It\u2019s a fish!'],
  'g3/u9': ['Who are you?', "I'm a dog.", "I'm a cat. Meow!"],
  'g4/u1': ['Hello!', "I'm from Japan.", 'Hello from Australia!'],
  'g4/u2': ['Let\u2019s play cards.', 'How is the weather? It\u2019s sunny.', 'Let\u2019s play tag.'],
  'g4/u3': ['I like Mondays.', 'I have P.E. on Tuesdays.', 'What day is it? It\u2019s Friday.'],
  'g4/u4': ['What time is it?', 'It\u2019s 8 o\u2019clock.', 'It\u2019s breakfast time.'],
  'g4/u5': ['Do you have a pen?', 'Yes, I do.', "No, I don't."],
  'g4/u6': ['a, b, c, d, e, f, g!', 'I see a small b.'],
  'g4/u7': ['What do you want?', 'I want a tomato, please.', 'Here you are.'],
  'g4/u8': ['Go straight.', 'Turn left.', 'This is my favorite place.'],
  'g4/u9': ['I get up at 6.', 'This is my day.', 'I go to school at 8.'],
  'g5/u1': ["I'm Brian. Nice to meet you.", 'How do you spell your name?', 'What subject do you like?', 'I like music.'],
  'g5/u2': ['When is your birthday?', 'My birthday is May 5th.', 'What do you want for your birthday?', 'I want a new bike.'],
  'g5/u3': ['Can you play dodgeball?', 'Yes, I can.', 'I can swim fast.', "I can't cook well."],
  'g5/u4': ['Who is this?', 'This is my sister.', 'She is kind.', 'He can play the guitar well.'],
  'g5/u5': ['What do you have in your town?', 'We have a big park.', 'Where is the zoo?', 'Go straight for two blocks.'],
  'g5/u6': ['What would you like?', "I'd like curry and rice.", 'How much is it?', 'It\u2019s 700 yen.'],
  'g5/u7': ['Welcome to Japan!', 'Where do you want to go?', 'I want to go to Kyoto.', 'It\u2019s famous for its temples.'],
  'g5/u8': ['Who is your hero?', 'My hero is my father.', 'He is good at cooking.', 'She is a great teacher.'],
  'g6/u0': ['A, B, C\u2026 X, Y, Z!', 'Can you write the alphabet?'],
  'g6/u1': ["Hello, I'm Aiko.", 'What are you good at?', "I'm good at drawing.", 'What do you want to do?'],
  'g6/u2': ['What time do you get up?', 'I get up at 6:30.', 'I usually go to bed at 10.', 'I sometimes walk my dog.'],
  'g6/u3': ['How was your weekend?', 'It was great!', 'I went to the beach.', 'I ate ice cream.'],
  'g6/u4': ['Where is Italy?', 'Italy is in Europe.', 'Italy is famous for pizza.', 'I want to go to Italy.'],
  'g6/u5': ['Where is it from?', 'It\u2019s from China.', 'These are bananas.', 'This T-shirt is from Vietnam.'],
  'g6/u6': ['Where do pandas live?', 'Pandas live in forests.', 'We must protect animals.', 'Many animals are endangered.'],
  'g6/u7': ['What\u2019s your best memory?', 'My best memory is the school trip.', 'I went to Nikko.', 'It was exciting.'],
  'g6/u8': ['What do you want to be?', 'I want to be a doctor.', 'My dream is to travel the world.', 'I will study hard.'],
  'g6/u9': ['Thank you, everyone!', 'I enjoyed English class.', 'See you in junior high school!'],
  'g7/u0': ['Hello. Nice to meet you.', 'Good morning!', 'I like music.', 'Do you like dogs? Yes, I do.'],
  'g7/u1': ['I am Kota.', 'I like baseball.', 'Do you like tennis? No, I do not.', 'Are you from Tokyo? Yes, I am.'],
  'g7/u2': ['This is Ms. Brown.', 'She is our new teacher.', 'I can play the piano.', 'Can you swim? Yes, I can.'],
  'g7/u3': ['Who is your favorite singer?', 'How do you come to school?', 'I walk to school.', 'Where is the gym? It is near the library.'],
  'g7/u4': ['How many pets do you have?', 'I have two dogs.', 'What time is it? It is ten o\u2019clock.', 'Don\u2019t run in the hallway.'],
  'g7/u5': ['I live in Tsukuba.', 'My brother lives in Hawaii.', 'Does he live near the sea? Yes, he does.', 'He speaks English.'],
  'g7/u6': ['Do you know her?', 'Whose bag is this?', 'It is mine.', 'Which do you like, tea or coffee?'],
  'g7/u7': ['I play soccer every day.', 'I am reading a book now.', 'What are they doing? They are dancing.', 'What a beautiful castle!'],
  'g7/u8': ['She wants to help people.', 'What do you want to do?', 'I want to clean the river.', 'The children look happy.'],
  'g7/u9': ['I went to Hokkaido during winter vacation.', 'I ate ramen.', 'Did you eat soba? Yes, I did.', 'I bought a souvenir.'],
  'g7/u10': ['Were you busy yesterday? Yes, I was.', 'I was studying then.', 'There is a park near my house.', 'Are there any shops? Yes, there are.'],
  'g8/u0': ['I went to Kyoto.', 'I visited a famous temple.', 'I enjoyed my spring vacation.'],
  'g8/u1': ['I am going to visit Singapore tomorrow.', 'Are you going to visit Singapore? Yes, I am.', 'I will make a reservation.'],
  'g8/u2': ['When I go to a ramen restaurant, I order tonkotsu ramen.', 'I think local food is special.', 'If you come to Ibaraki, try natto.'],
  'g8/u3': ['I use a computer to study English.', 'I want to be a nurse.', 'I am interested in science.'],
  'g8/u4': ['You have to speak English.', 'You do not have to speak perfect English.', 'You must not be late for dinner.'],
  'g8/u5': ['I know how to use this machine.', 'Tell me where to go.', 'This design is easy to use.'],
  'g8/u6': ['Mt. Fuji is higher than Mt. Tsukuba.', 'This book is more interesting than that one.', 'Soccer is the most popular sport in my class.'],
  'g8/u7': ['This place is selected as a World Heritage site.', 'This temple was built a long time ago.', 'Many people visit Himeji Castle.'],
  'g9/u1': ['I have watched Japanese anime twice.', 'Eddy has never watched Japanese anime.', 'Have you ever read manga?'],
  'g9/u2': ['I have just finished my homework.', 'Have you finished your homework yet?', 'Yes, I have. I have already finished it.'],
  'g9/u3': ['It is important for us to understand this problem.', 'We should protect wild animals.', 'It is hard for animals to find food.'],
  'g9/u4': ['I know where the local shelter is.', 'Do you know where the local shelter is?', 'We should help each other in a disaster.'],
  'g9/u5': ['Where did you find this picture?', 'This is a picture I found on the internet.', 'A good leader listens to others.'],
  'g9/u6': ['I wish I could go to school.', 'I wish I had pens and notebooks.', 'What does it mean to be a global citizen?'],
};
let lastBanner = '';
function sentence(): string {
  const m = (location.hash || '').match(/^#\/(g\d)\/(u\d+)/);
  let list = m ? BANNER[m[1] + '/' + m[2]] : undefined;
  if (!list) {
    const g = (location.hash || '').match(/^#\/(g\d)/)?.[1];
    const keys = Object.keys(BANNER).filter(k => g ? k.startsWith(g + '/') : (getSkin().jhs ? /^g[789]\//.test(k) : /^g[3-6]\//.test(k)));
    list = keys.flatMap(k => BANNER[k]);
  }
  let t = rnd(list); for (let k = 0; k < 5 && t === lastBanner && list.length > 1; k++) t = rnd(list);
  lastBanner = t; return t;
}

function css() {
  if (document.getElementById('ua-town-css')) return;
  const st = document.createElement('style'); st.id = 'ua-town-css';
  const TB = 'button[aria-label="Switch light or dark"]';
  st.textContent = 'html.ua-town-dark:root{--u-paper:#0C1330;--u-card:#18224B;--u-ink:#EEF2FF;--u-muted:#9BA8D6;--u-line:#02050F;--u-shade:#02050F;--u-soft:#222E63;--u-good:#3DDC8E;--u-bad:#FF6B7B;color-scheme:dark}'
    + 'html.ua-town{background:transparent!important}html.ua-town body,html.ua-town .ua{background:transparent!important}'
    + `html.ua-town ${TB}{font-size:0!important;position:relative}html.ua-town ${TB}::after{content:var(--ua-ico);position:absolute;inset:0;display:grid;place-items:center;font-size:1.25rem;line-height:1;font-family:var(--u-emoji)}`
    + '#ua-town-bg{position:fixed;inset:0;z-index:-1;pointer-events:none;overflow:hidden;background:var(--ua-sky);transform:translateZ(0);contain:strict}#ua-town-bg svg{position:absolute;left:0;width:100%}'
    + '#ua-town-bg .ua-tsky{top:0;height:70%}#ua-town-bg .ua-thouses{bottom:0;height:34vh;min-height:150px}'
    + '#ua-street{position:fixed;left:0;right:0;bottom:0;height:112px;z-index:40;pointer-events:none;overflow:visible;contain:layout}'
    + '#ua-street .ua-road{position:absolute;left:0;right:0;bottom:0;height:22px;border-top:3px solid #1d1b2e;background:var(--ua-road)}'
    + '#ua-street .ua-road::after{content:"";position:absolute;left:0;right:0;top:9px;height:3px;background:repeating-linear-gradient(90deg,#fff 0 26px,transparent 26px 52px);opacity:.8}'
    + 'html.ua-town-jhs #ua-street .ua-road{border-top-color:#7DF9FF;box-shadow:0 -2px 12px rgba(125,249,255,.5)}html.ua-town-jhs .ua-bub{background:#0B0221;color:#fff;border-color:#7DF9FF;box-shadow:0 0 12px #7DF9FF}html.ua-town-jhs .ua-bub .ua-ono{color:#FFE45E}html.ua-town-jhs #ua-plane .ua-banner{background:#0B0221;color:#7DF9FF;border-color:#7DF9FF;box-shadow:0 0 10px #7DF9FF}'
    + 'html.ua-town-street body{padding-bottom:116px!important}html.ua-town:not(.ua-town-street) #ua-street,html.ua-town:not(.ua-town-street) .ua-side,html.ua-town:not(.ua-town-street) #ua-plane{display:none}'
    + '.ua-walk{position:absolute;left:0;bottom:14px;width:70px;height:70px;pointer-events:auto;cursor:pointer;will-change:transform;-webkit-tap-highlight-color:transparent;touch-action:manipulation;user-select:none}'
    + '.ua-walk.ua-fly{bottom:56px;width:52px;height:52px}.ua-walk{transform:translateX(var(--x))}'
    + '.ua-walk .ua-bod,.ua-sc .ua-bod{width:100%;height:100%}'
    + '.ua-bod svg{width:100%;height:100%;display:block}.ua-walk.ua-back .ua-bod svg{transform:scaleX(-1)}.ua-emo{font-size:52px;line-height:70px;text-align:center;font-family:var(--u-emoji)}'
    + '.ua-walk.ua-top,.ua-sc.ua-top{z-index:30}.ua-side:has(.ua-top){z-index:41}.ua-bub{z-index:31}'
    + '.ua-pop .ua-bod{animation:ua-pop .5s ease-out!important}.ua-out .ua-bod{animation:ua-out .28s ease-in forwards!important}.ua-in .ua-bod{animation:ua-in .45s cubic-bezier(.3,1.6,.5,1)!important}'
    + '.ua-bub{position:absolute;bottom:100%;left:50%;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;background:#fff;color:#1d1b2e;border:3px solid #1d1b2e;border-radius:14px;padding:.15rem .6rem;font:800 1.1rem var(--u-display);white-space:nowrap;box-shadow:0 3px 0 #1d1b2e;animation:ua-bub 1.8s ease-out forwards;pointer-events:none;z-index:5;line-height:1.15}'
    + '.ua-bub .ua-ono{color:#E8590C;font-size:.85em}.ua-walk.ua-fly .ua-bub{bottom:auto;top:100%}'
    + '.ua-side{position:fixed;z-index:39;pointer-events:none}.ua-sc{position:absolute;pointer-events:auto;cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation;user-select:none}'
    + '.ua-sc.ua-patrol{will-change:transform}'
    + '.ua-side.ua-right .ua-bub{left:auto;right:0;transform:none;animation-name:ua-bub2}.ua-side.ua-left .ua-bub{left:0;transform:none;animation-name:ua-bub2}'
    + '@media (max-width:699px){#ua-plane{display:none!important}}' /* phones: no room for the airplane (it crossed the buttons) */
    + '#ua-plane{position:fixed;top:4px;left:0;z-index:45;display:flex;align-items:center;gap:0;pointer-events:none;will-change:transform;transform:translateX(100vw)}'
    + '#ua-plane>*{pointer-events:auto;cursor:pointer}#ua-plane svg{width:62px;height:40px;flex:none}'
    + '#ua-plane .ua-rope{width:22px;height:2px;background:#1d1b2e;pointer-events:none}'
    + '#ua-plane .ua-banner{background:#FFF9DB;color:#1d1b2e;border:3px solid #1d1b2e;border-radius:6px 14px 14px 6px;padding:.1rem .7rem;font:800 1.05rem var(--u-display);white-space:nowrap;box-shadow:0 3px 0 rgba(0,0,0,.25)}'
    + '#ua-plane.ua-pop .ua-banner{animation:ua-pop .5s ease-out}'
    + ':where(html.ua-town) .u-top{position:relative}'
    /* the clock + date board live INSIDE the header (Nov 2026): before, they sat behind the frosted/solid top bar in many skins */
    + '.ua-clockbox{position:absolute;left:0;top:0;z-index:5;display:flex;align-items:center;gap:.6rem;pointer-events:none;margin:0}.ua-clockbox>*{pointer-events:auto;cursor:pointer}'
    + '.ua-clock svg{width:calc(var(--ua-ch,78px) * 64 / 78);height:var(--ua-ch,78px);display:block}.ua-board{background:#111;border:3px solid #1d1b2e;border-radius:10px;padding:.25rem .65rem;box-shadow:0 4px 0 #1d1b2e;text-align:center;font-family:"Courier New",ui-monospace,monospace;font-weight:900;color:#FFB300;text-shadow:0 0 6px #FF8F00;line-height:1.15;letter-spacing:.08em}'
    + '.ua-board .ua-bd1{font-size:1.15rem}.ua-board .ua-bd2{font-size:.8rem;color:#7CFC9A;text-shadow:0 0 6px #2ECC71}'
    + '.ua-cmp{gap:.4rem}.ua-cmp .ua-board{padding:.2rem .5rem;border-radius:9px}.ua-cmp .ua-board .ua-bd1{font-size:.9rem}.ua-cmp .ua-board .ua-bd2{font-size:.66rem}.ua-clockbox .ua-pop{animation:ua-pop .5s ease-out}'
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
/** older / smaller devices get fewer moving characters */
const lowEnd = () => { try { const n: any = navigator; return (n.hardwareConcurrency && n.hardwareConcurrency <= 4) || (n.deviceMemory && n.deviceMemory <= 4) || window.innerWidth < 700; } catch { return false; } };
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
    let k = 0; const cap = lowEnd() ? 4 : 8; // per side: enough to fill the gap without slowing the page
    for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) {
      if (k >= cap) break;
      const [emo, word] = rnd(pool());
      const el = document.createElement('div'); el.className = 'ua-sc';
      const x = (gap - cols * size) / (cols + 1) * (c + 1) + c * size;
      const y = r * (span / rows) + ((c % 2) * (span / rows) / 2) % (span - size);
      el.style.cssText = `left:${Math.round(x)}px;top:${Math.round(Math.min(y, span - size))}px;width:${size}px;height:${size}px;--hb:${(0.5 + Math.random() * 0.5).toFixed(2)}s`;
      if (k % 3 === 1 && rows > 1 && !lowEnd()) { el.classList.add('ua-patrol'); const py = (r === rows - 1 ? -1 : 1) * Math.round(span / rows * 0.8);
        patrol(el, py, 3000 + Math.random() * 3000); }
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
let clockEl: HTMLElement | null = null;
function tick() {
  const box = clockEl; if (!box) return; const d = new Date();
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
  clockEl = box; box.style.display = 'none'; tick(); placeClock();
}
/** put the clock INSIDE the header, centred in the empty space between "Home / Grade" and the buttons
    (shrunk to the board only, or hidden, when there is no room). Living in the header means it is always
    drawn on top of the top bar (frosted glass on Home, solid colour in other skins) and moves with it. */
function placeClock() {
  const box = clockEl; if (!box) return;
  const tools = document.querySelector('.u-top .u-tools') as HTMLElement | null; const hdr = tools?.closest('.u-top') as HTMLElement | null;
  if (!tools || !hdr) { box.style.display = 'none'; return; }
  if (box.parentElement !== hdr) hdr.insertBefore(box, tools);
  const hr = hdr.getBoundingClientRect(); const tr = tools.getBoundingClientRect();
  /* right edge of whatever sits on the SAME ROW as the buttons, to their left (logo, "Home / Grade / Unit") */
  let L = hr.left + hdr.clientLeft + 8;
  hdr.querySelectorAll('*').forEach(c => {
    if (tools.contains(c) || box.contains(c) || c.matches('.u-crumbs')) return; // the crumbs bar can be wide: use its own items
    const r = (c as HTMLElement).getBoundingClientRect(); if (r.width >= hr.width * 0.5) return;
    if (r.width > 0 && r.right <= tr.left && r.bottom > tr.top && r.top < tr.bottom) L = Math.max(L, r.right);
  });
  const free = tr.left - L;
  /* clock size follows the header height, so it never sticks out of the bar */
  const ch = Math.max(46, Math.min(78, Math.round(tr.height + 22), Math.round(hr.height - 6)));
  box.style.setProperty('--ua-ch', ch + 'px');
  const clk = box.querySelector('.ua-clock') as HTMLElement;
  box.style.visibility = 'hidden'; box.style.display = 'flex';
  /* try: full size → small size → small board only → hidden */
  const tries: [boolean, boolean][] = [[false, true], [true, true], [true, false]];
  let w = 0, fits = false;
  for (const [small, withClock] of tries) {
    box.classList.toggle('ua-cmp', small); clk.style.display = withClock ? '' : 'none';
    if (small) box.style.setProperty('--ua-ch', Math.min(ch, 54) + 'px');
    w = box.offsetWidth; if (free >= w + 20) { fits = true; break; }
  }
  if (!fits) { box.style.display = 'none'; box.style.visibility = ''; return; }
  const h = box.offsetHeight;
  const midY = tr.top + tr.height / 2 - hr.top - hdr.clientTop;
  box.style.left = Math.round(L - hr.left - hdr.clientLeft + (free - w) / 2) + 'px';
  box.style.top = Math.round(midY - h / 2) + 'px';
  box.style.visibility = '';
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
  document.body.appendChild(pl); flyPlane();
}


/* ---------- 🎵 JHS world music: made live with Web Audio (no files), only on the home page ---------- */
const isHome = () => { const h = location.hash || ''; return h === '' || h === '#' || h === '#/'; };
function soundVol(): number {
  try { if (document.querySelector('.u-tools button[aria-label="Sound off"]')) return 0; const st = store.get<any>('settings', {}); if (st && st.sound === false) return 0; return typeof st?.volume === 'number' ? st.volume : 0.7; } catch { return 0.7; }
}
const mtof = (m: number) => 440 * Math.pow(2, (m - 69) / 12);
type Song = { bpm: number; steps: number; play: (step: number, bar: number, t: number, sd: number) => void; drone?: [number, OscillatorType, number, number][] };
let M: { ctx: AudioContext; out: GainNode; delay: DelayNode; fb: GainNode; id: string; timer: any; next: number; step: number; drones: OscillatorNode[] } | null = null;
function vox(f: number, t: number, dur: number, type: OscillatorType = 'triangle', g = 0.2, cut = 2000, atk = 0.01, wet = 0.3) {
  if (!M) return; const a = M.ctx;
  const o = a.createOscillator(), gn = a.createGain(), lp = a.createBiquadFilter();
  o.type = type; o.frequency.setValueAtTime(f, t); lp.type = 'lowpass'; lp.frequency.value = cut;
  gn.gain.setValueAtTime(0.0001, t); gn.gain.linearRampToValueAtTime(g, t + atk); gn.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(lp); lp.connect(gn); gn.connect(M.out);
  if (wet > 0) { const w = a.createGain(); w.gain.value = wet; gn.connect(w); w.connect(M.delay); }
  o.start(t); o.stop(t + dur + 0.05);
}
function hit(t: number, g = 0.15, hp = 200, dur = 0.12) {
  if (!M) return; const a = M.ctx; const buf = a.createBuffer(1, Math.floor(a.sampleRate * dur), a.sampleRate);
  const d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const sr = a.createBufferSource(); sr.buffer = buf; const f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = hp; const gn = a.createGain(); gn.gain.value = g;
  sr.connect(f); f.connect(gn); gn.connect(M.out); sr.start(t);
}
const chordAt = (ch: number[][], bar: number) => ch[bar % ch.length];
const SONGS: Record<string, Song> = {
  /* synthwave: bass 8ths + arpeggio 16ths, Am F C G */
  neon: { bpm: 96, steps: 16, play(st, bar, t, sd) {
    const C = chordAt([[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]], bar);
    if (st % 2 === 0) vox(mtof(C[0] - 24), t, sd * 1.8, 'sawtooth', 0.16, 500, 0.005, 0);
    const arp = [0, 1, 2, 1, 2, 0, 1, 2]; vox(mtof(C[arp[st % 8]] + 12), t, sd * 0.9, 'square', 0.05, 1600, 0.005, 0.35);
    if (st === 0) C.forEach(n => vox(mtof(n), t, sd * 16, 'sawtooth', 0.025, 900, 0.6, 0.2));
    if (st % 4 === 0) hit(t, 0.12, 120, 0.15); if (st % 8 === 4) hit(t, 0.08, 2500, 0.1);
  } },
  /* deep space: low drone + slow shimmering pings */
  deep: { bpm: 54, steps: 8, drone: [[41.2, 'sine', 0.09, 0], [61.7, 'sine', 0.05, 0], [82.4, 'triangle', 0.02, 0]], play(st, bar, t, sd) {
    const L = [64, 66, 68, 71, 73, 76, 78, 83];
    if (st === 0 || (st === 5 && bar % 2)) vox(mtof(L[(bar * 3 + st) % L.length]), t, sd * 10, 'sine', 0.06, 4000, 0.3, 0.6);
    if (st === 0 && bar % 4 === 0) vox(mtof(40), t, sd * 16, 'sine', 0.08, 300, 2, 0.2);
  } },
  /* alien: random pentatonic plucks with echo, soft heartbeat */
  alien: { bpm: 84, steps: 16, drone: [[65.4, 'sine', 0.04, 0]], play(st, bar, t, sd) {
    const P = [72, 74, 77, 79, 81, 84, 86, 89];
    if (Math.random() < 0.32) vox(mtof(P[Math.floor(Math.random() * P.length)]), t, 0.45, 'triangle', 0.07, 3000, 0.003, 0.55);
    if (st === 0 || st === 3) vox(mtof(36), t, 0.4, 'sine', 0.14, 400, 0.01, 0);
    if (st % 4 === 2 && Math.random() < 0.4) vox(mtof(96 + Math.floor(Math.random() * 5)), t, 0.2, 'sine', 0.02, 6000, 0.002, 0.7);
  } },
  /* starry night: gentle waltz in E-flat (3/4 = 6 eighths) */
  starry: { bpm: 138, steps: 6, play(st, bar, t, sd) {
    const ch = chordAt([[51, 55, 58], [56, 60, 63], [58, 62, 65], [51, 55, 58], [48, 51, 55], [56, 60, 63], [58, 62, 65], [51, 55, 58]], bar);
    if (st === 0) vox(mtof(ch[0] - 12), t, sd * 5, 'triangle', 0.16, 1200, 0.01, 0.15);
    if (st === 2 || st === 4) ch.forEach(n => vox(mtof(n), t, sd * 1.8, 'triangle', 0.045, 1800, 0.01, 0.2));
    const mel = [[70, 0, 67, 0, 65, 67], [68, 0, 72, 0, 70, 68], [70, 0, 74, 0, 72, 70], [67, 0, 0, 0, 63, 65], [67, 0, 63, 0, 60, 63], [68, 0, 67, 0, 65, 63], [65, 0, 70, 0, 68, 65], [63, 0, 0, 0, 0, 0]][bar % 8];
    if (mel[st]) vox(mtof(mel[st] + 12), t, sd * (mel[st + 1] === 0 ? 2.6 : 1.2), 'sine', 0.08, 3000, 0.02, 0.35);
  } },
  /* desert planet: Hijaz drone + frame drum */
  desert: { bpm: 76, steps: 8, drone: [[73.4, 'sawtooth', 0.05, 0], [110, 'sawtooth', 0.025, 0]], play(st, bar, t, sd) {
    const H = [62, 63, 66, 67, 69, 70, 72, 74];
    if ([0, 3, 6].includes(st)) hit(t, st === 0 ? 0.22 : 0.12, st === 0 ? 90 : 300, 0.18);
    if (st === 0 && bar % 2 === 0 || st === 4 && Math.random() < 0.6) { const n = H[(bar * 5 + st) % H.length]; vox(mtof(n), t, sd * 3, 'sawtooth', 0.04, 1400, 0.05, 0.45); }
    if (st === 7 && bar % 4 === 3) vox(mtof(74), t, sd * 6, 'triangle', 0.05, 2000, 0.1, 0.6);
  } },
};
function stopMusic() {
  if (!M) return; const m = M; M = null; clearInterval(m.timer);
  try { m.out.gain.setTargetAtTime(0, m.ctx.currentTime, 0.25); } catch { /* ignore */ }
  setTimeout(() => { try { m.drones.forEach(o => o.stop()); m.ctx.close(); } catch { /* ignore */ } }, 900);
}
function music() {
  if (typeof window === 'undefined') return;
  const skin = getSkin(); const vol = soundVol();
  const want = !!skin.jhs && !!SONGS[skin.id] && isHome() && !gameOpen() && !document.hidden && vol > 0;
  if (!want) { stopMusic(); return; }
  if (M && M.id === skin.id) { if (M.ctx.state === 'suspended') M.ctx.resume().catch(() => {}); M.out.gain.setTargetAtTime(0.5 * vol, M.ctx.currentTime, 0.3); return; }
  stopMusic();
  let ctx: AudioContext; try { const C: any = (window as any).AudioContext || (window as any).webkitAudioContext; if (!C) return; ctx = new C(); } catch { return; }
  const out = ctx.createGain(); out.gain.value = 0; out.connect(ctx.destination); out.gain.setTargetAtTime(0.5 * vol, ctx.currentTime, 0.8);
  const delay = ctx.createDelay(1); delay.delayTime.value = 0.36; const fb = ctx.createGain(); fb.gain.value = 0.38; const dl = ctx.createBiquadFilter(); dl.type = 'lowpass'; dl.frequency.value = 2500;
  delay.connect(dl); dl.connect(fb); fb.connect(delay); dl.connect(out);
  const song = SONGS[skin.id];
  M = { ctx, out, delay, fb, id: skin.id, timer: 0, next: ctx.currentTime + 0.1, step: 0, drones: [] };
  (song.drone || []).forEach(([f, type, g]) => { const o = ctx.createOscillator(), gn = ctx.createGain(), lp = ctx.createBiquadFilter(); o.type = type; o.frequency.value = f; lp.type = 'lowpass'; lp.frequency.value = 500; gn.gain.value = g;
    const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 0.07 + Math.random() * 0.05; lg.gain.value = g * 0.6; lfo.connect(lg); lg.connect(gn.gain); lfo.start();
    o.connect(lp); lp.connect(gn); gn.connect(out); o.start(); M!.drones.push(o, lfo); });
  const sd = 60 / song.bpm / (song.steps === 6 ? 2 : song.steps === 8 ? 2 : 4);
  M.timer = setInterval(() => {
    if (!M) return; if (M.ctx.state === 'suspended') return;
    while (M.next < M.ctx.currentTime + 0.25) { const st = M.step % song.steps, bar = Math.floor(M.step / song.steps); try { song.play(st, bar, M.next, sd); } catch { /* ignore */ } M.next += sd; M.step++; }
    if (M.next < M.ctx.currentTime) M.next = M.ctx.currentTime + 0.05;
  }, 90);
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
}


/* ---------- motion: Web Animations with exact pixel values (the browser hands these to the graphics chip,
   so they cost almost nothing; CSS keyframes with 100vw / variables were redrawn every frame on the main thread) ---------- */
const still = () => { try { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch { return false; } };
const loop = (el: Element, k: Keyframe[], o: KeyframeAnimationOptions, at = 0) => { try { const a = el.animate(k, { iterations: Infinity, ...o }); if (at) a.currentTime = at; return a; } catch { return null; } };
let animW = 0;
function animWalkers() {
  const st = document.getElementById('ua-street'); if (!st) return; const W = window.innerWidth; animW = W;
  st.querySelectorAll('.ua-walk').forEach((el: any, i) => {
    el.getAnimations?.().forEach((a: Animation) => a.cancel()); if (still()) return;
    const d = (parseFloat(el.style.getPropertyValue('--d')) || 20) * 1000; const back = el.classList.contains('ua-back');
    const A = 'translateX(-90px)', B = `translateX(${W + 20}px)`;
    loop(el, back ? [{ transform: B }, { transform: A }] : [{ transform: A }, { transform: B }], { duration: d }, (i * 7919) % d);
    if (el.classList.contains('ua-fly')) loop(el, [{ translate: '0 0' }, { translate: '0 -10px' }], { duration: 1400, direction: 'alternate', easing: 'ease-in-out' });
    else if (el.classList.contains('ua-roll')) loop(el, [{ translate: '0 0' }, { translate: '0 -2px' }], { duration: 250, direction: 'alternate' });
    else loop(el, [{ rotate: '-4deg' }, { rotate: '4deg' }], { duration: 550, direction: 'alternate', easing: 'ease-in-out' });
  });
}
function patrol(el: HTMLElement, py: number, d: number) { if (!still()) loop(el, [{ transform: 'translateY(0)' }, { transform: `translateY(${py}px)` }], { duration: d, direction: 'alternate', easing: 'ease-in-out' }, Math.random() * d); }
let planeAnim: Animation | null = null;
/** keep the airplane just below the header (the header grows to 2 rows on phones, and again when the fonts arrive) */
function planeTop(pl: HTMLElement | null = document.getElementById('ua-plane')) {
  if (!pl) return; const hb = document.querySelector('.u-top') as HTMLElement | null;
  const top = hb ? Math.max(4, Math.round(hb.getBoundingClientRect().bottom + 6)) : 4;
  pl.style.top = (top < window.innerHeight * 0.45 ? top : 4) + 'px';
}
let hdrRO: ResizeObserver | null = null; let hdrEl: Element | null = null;
/** watch the header: when it changes size, move the airplane and the town clock out of its way (no restart) */
function watchHeader() {
  const hb = document.querySelector('.u-top'); if (!hb || hb === hdrEl || typeof ResizeObserver === 'undefined') return;
  try { hdrRO?.disconnect(); } catch { /* ignore */ } hdrEl = hb;
  hdrRO = new ResizeObserver(() => { try { planeTop(); placeClock(); } catch { /* ignore */ } }); hdrRO.observe(hb);
}
function flyPlane() {
  const pl = document.getElementById('ua-plane'); if (!pl) return;
  try { planeAnim?.cancel(); } catch { /* ignore */ }
  const W = window.innerWidth; const w = pl.offsetWidth || 400;
  /* fly BELOW the header so the airplane never covers the logo, "Home / Grade" or the buttons */
  planeTop(pl);
  try {
    planeAnim = pl.animate([{ transform: `translateX(${W}px)` }, { transform: `translateX(${-w - 10}px)` }], { duration: still() ? 60000 : 26000, easing: 'linear' });
    planeAnim.onfinish = () => { const ban = pl.querySelector('.ua-banner'); if (ban) ban.textContent = sentence(); if (document.getElementById('ua-plane') === pl) flyPlane(); };
  } catch { /* old browser: plane stays still */ }
}

function clear() { ['ua-town-bg', 'ua-street', 'ua-plane', 'ua-clockbox'].forEach(id => document.getElementById(id)?.remove()); clockEl?.remove(); clockEl = null; document.querySelectorAll('.ua-side').forEach(e => e.remove()); lastSig = ''; }
function render() {
  if (typeof document === 'undefined' || !document.body) return;
  css(); clear();
  const skin = getSkin(); const r = document.documentElement;
  if (skin.id === 'plain') { r.classList.remove('ua-town', 'ua-town-street', 'ua-town-dark', 'ua-town-jhs'); delete r.dataset['town']; music(); ['--ua-sky', '--ua-road', '--ua-ico'].forEach(v => r.style.removeProperty(v)); return; }
  r.dataset['town'] = skin.id; /* lets per-skin styles (e.g. Tsunagi's speech bubble in lib/clay.ts) match the skin */
  r.classList.add('ua-town'); r.classList.toggle('ua-town-dark', skin.id === 'night' || !!skin.jhs); r.classList.toggle('ua-town-jhs', !!skin.jhs);
  r.style.setProperty('--ua-sky', skin.sky); r.style.setProperty('--ua-road', skin.road); r.style.setProperty('--ua-ico', `"${skin.icon}"`);
  const TC = TOWN_COLORS[skin.id];
  const bg = document.createElement('div'); bg.id = 'ua-town-bg'; bg.setAttribute('aria-hidden', 'true');
  bg.innerHTML = `<svg class="ua-tsky" viewBox="0 0 1000 520" preserveAspectRatio="xMidYMin slice">${skin.scene}</svg>`
    + `<svg class="ua-thouses" viewBox="0 0 1000 230" preserveAspectRatio="xMidYMax slice">${skin.skyline || `<rect x="-10" y="195" width="1020" height="40" fill="${skin.ground}" stroke="${INK}" stroke-width="3"/>${town(TC[0], TC[1], TC[2], TC[3])}`}</svg>`;
  const st = document.createElement('div'); st.id = 'ua-street';
  st.innerHTML = '<div class="ua-road"></div>';
  const ws = lowEnd() ? skin.walkers.filter((_, i) => i % 3 !== 2) : skin.walkers;
  ws.forEach((w, i) => st.appendChild(makeWalker(w, i, ws.length)));
  document.body.appendChild(bg); document.body.appendChild(st);
  animWalkers(); makePlane(); makeClock(); route(); music();
}
/** a game is on screen: a game page, or the Fun Zone opened on the Home page */
const gameOpen = () => isGameRoute() || !!document.querySelector('.fz-zone, .fz-game');
let lastRoute = '';
function route() {
  const r = document.documentElement; const on = r.classList.contains('ua-town') && !gameOpen();
  r.classList.toggle('ua-town-street', on);
  const key = (location.hash || '') + '|' + on; if (key !== lastRoute) { lastRoute = key; lastSig = ''; }
  layout(); music();
}
function layout() { if (getSkin().id === 'plain') return; try { watchHeader(); planeTop(); sides(); placeClock(); if (window.innerWidth !== animW) { animWalkers(); flyPlane(); } } catch { /* ignore */ } }
function ensure() { route(); music(); if (getSkin().id !== 'plain' && (!document.getElementById('ua-street') || !document.getElementById('ua-town-bg') || !clockEl)) render(); else layout(); }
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

let started = false;
/** called from games/sentences.tsx (package.json has sideEffects:false, so a bare import would be dropped) */
export function startTown() {
  if (started || typeof window === 'undefined' || typeof document === 'undefined') return; started = true;
  const go = () => setTimeout(() => { render(); setInterval(ensure, 4000); setInterval(tick, 1000); }, 400);
  if (document.readyState === 'complete') go(); else window.addEventListener('load', go);
  window.addEventListener('click', themeClick, true);
  window.addEventListener('hashchange', () => setTimeout(route, 60));
  let rz = 0; window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(layout, 150) as any; });
  try { (document as any).fonts?.ready?.then(() => layout()); } catch { /* ignore */ } setTimeout(layout, 1200); setTimeout(layout, 3500);
  document.addEventListener('visibilitychange', () => { ['ua-street', 'ua-plane'].forEach(id => document.getElementById(id)?.classList.toggle('ua-paused', document.hidden)); music(); });
  /* browsers only allow sound after a tap: try again on every tap (cheap when already playing) */
  window.addEventListener('pointerdown', () => setTimeout(music, 30), true);
  /* opening / closing the Fun Zone happens with a tap, not a page change: check again right after each tap */
  window.addEventListener('click', () => setTimeout(route, 60), true);
}
startTown();

/** kept so an older pages/main.tsx still builds; the picker now lives in the 🌓 button */
export function SkinButton() { return null; }
