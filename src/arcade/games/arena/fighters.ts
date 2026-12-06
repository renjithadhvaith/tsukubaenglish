// @ts-nocheck -- checked by Unit Arcade tests; skip strict type rules for this file
/* ⚔️ Tsunagi Arena fighters — our own clay animal champions from around Mt. Tsukuba (Dec 2026).
   Art: Renjith's chibi animal-ninja set (Dec 2026) — public/arena/fighters/<id>.webp (cut-outs, all FACING LEFT, so the
   game mirrors Player 1) and public/arena/cards/<id>.webp (select-screen cards with name banners).
   If a file is missing, the Microsoft Fluent 3D emoji (MIT) of the same animal is shown instead. */

export type Fighter = { id: string; name: string; animal: string; f3d: string; color: string; glow: string; move: string; win: string };

export const FIGHTERS: Fighter[] = [
  { id: 'gama', name: 'Gama', animal: 'frog', f3d: '1f438', color: '#2F7BFF', glow: '#9ED8FF', move: 'Lily Pad Splash', win: 'Ribbit! Gama wins!' },
  { id: 'kitsune', name: 'Kitsune', animal: 'fox', f3d: '1f98a', color: '#E8453C', glow: '#FFB199', move: 'Fox Fire', win: 'Kitsune wins! Great job!' },
  { id: 'usagi', name: 'Usagi', animal: 'rabbit', f3d: '1f430', color: '#FF5FA8', glow: '#FFC7E3', move: 'Moon Hop', win: 'Usagi wins! Hop hop hooray!' },
  { id: 'hoot', name: 'Hoot', animal: 'owl', f3d: '1f989', color: '#8A4DFF', glow: '#CDB6FF', move: 'Star Feather', win: 'Hoot wins! Whoo-hoo!' },
  { id: 'tora', name: 'Tora', animal: 'tiger', f3d: '1f42f', color: '#FF9A1F', glow: '#FFE07A', move: 'Thunder Roar', win: 'Tora wins! Roar!' },
  { id: 'pan', name: 'Pan', animal: 'panda', f3d: '1f43c', color: '#33C44A', glow: '#B8F5A0', move: 'Bamboo Spin', win: 'Pan wins! Nice!' },
  { id: 'kame', name: 'Kame', animal: 'turtle', f3d: '1f422', color: '#18B4E8', glow: '#9FECFF', move: 'Shell Wave', win: 'Kame wins! Slow and steady!' },
  { id: 'shiba', name: 'Shiba', animal: 'dog', f3d: '1f415', color: '#F08A2E', glow: '#FFD3A1', move: 'Tail Whirl', win: 'Shiba wins! Woof!' },
];

export const artUrl = (f: Fighter) => '/arena/fighters/' + f.id + '.webp';
export const cardUrl = (f: Fighter) => '/arena/cards/' + f.id + '.webp';
export const f3dUrl = (f: Fighter) => '/f3d/' + f.f3d + '.webp';
export const ARENA_BG = '/arena/arena-bg.webp';
