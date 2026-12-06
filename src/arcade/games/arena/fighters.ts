// @ts-nocheck -- checked by Unit Arcade tests; skip strict type rules for this file
/* ⚔️ Tsunagi Arena fighters — our own clay animal champions from around Mt. Tsukuba (Dec 2026).
   Art: public/arena/fighters/<id>.webp, made with scripts/colab/Tsunagi_Arena_Studio.ipynb (SDXL clay style + BiRefNet
   cut-out, same family as Truck Town / Little Explorer). Until those files are uploaded, the game shows the
   Microsoft Fluent 3D emoji (MIT) from public/f3d/ for the same animal, so it always works. */

export type Fighter = { id: string; name: string; animal: string; f3d: string; color: string; glow: string; move: string; win: string };

export const FIGHTERS: Fighter[] = [
  { id: 'gama', name: 'Gama', animal: 'frog', f3d: '1f438', color: '#3FB950', glow: '#B6F36A', move: 'Lily Pad Splash', win: 'Ribbit! Gama wins!' },
  { id: 'kitsune', name: 'Kitsune', animal: 'fox', f3d: '1f98a', color: '#FF8A3D', glow: '#FFC46B', move: 'Fox Fire', win: 'Kitsune wins! Great job!' },
  { id: 'usagi', name: 'Usagi', animal: 'rabbit', f3d: '1f430', color: '#F4A7C4', glow: '#FFE1EE', move: 'Moon Hop', win: 'Usagi wins! Hop hop hooray!' },
  { id: 'hoot', name: 'Hoot', animal: 'owl', f3d: '1f989', color: '#8E6BFF', glow: '#C9B8FF', move: 'Star Feather', win: 'Hoot wins! Whoo-hoo!' },
  { id: 'tora', name: 'Tora', animal: 'tiger', f3d: '1f42f', color: '#FFB020', glow: '#FFE07A', move: 'Thunder Roar', win: 'Tora wins! Roar!' },
  { id: 'pan', name: 'Pan', animal: 'panda', f3d: '1f43c', color: '#5B6B7A', glow: '#DDE6EE', move: 'Bamboo Spin', win: 'Pan wins! Nice!' },
  { id: 'kame', name: 'Kame', animal: 'turtle', f3d: '1f422', color: '#1FB5A8', glow: '#8FF2E6', move: 'Shell Wave', win: 'Kame wins! Slow and steady!' },
  { id: 'shiba', name: 'Shiba', animal: 'dog', f3d: '1f415', color: '#D9893B', glow: '#FFD3A1', move: 'Tail Whirl', win: 'Shiba wins! Woof!' },
];

export const artUrl = (f: Fighter) => '/arena/fighters/' + f.id + '.webp';
export const f3dUrl = (f: Fighter) => '/f3d/' + f.f3d + '.webp';
export const ARENA_BG = '/arena/arena-bg.webp';
