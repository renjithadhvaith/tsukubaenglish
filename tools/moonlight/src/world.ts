import type { CreatureDef } from './types';

/**
 * 8 Giant Original Cosmic Creatures positioned along "The Sky Garden" -> "Floating Islands" -> "Cosmic Sky & Castle Finale".
 */
export const CREATURES: CreatureDef[] = [
  {
    id: 'owl',
    name: 'Moon Owl',
    jpName: '月のフクロウ',
    textureKey: 'moon_owl_idle',
    zone: 0,
    worldX: 960,
    floatOffsetY: 0,
    accentColor: 0xb18cff,
    glowColor: 0x6cf2ff,
    transformType: 'bridge',
    grounded: true,
    usePerch: false, // Dec 8 2026: the owl stands on the painted path (the flat perch did not match the new art)
    opaqueHeight: 504,
  },
  {
    id: 'deer',
    name: 'Crystal Deer',
    jpName: 'クリスタルのシカ',
    textureKey: 'creature_deer',
    zone: 0,
    worldX: 2100,
    floatOffsetY: 0,
    accentColor: 0x6cf2ff,
    glowColor: 0xa78bfa,
    transformType: 'waterfall',
    grounded: true,
    opaqueHeight: 394,
  },
  {
    id: 'fox',
    name: 'Star Fox',
    jpName: '星ギツネ',
    textureKey: 'creature_fox',
    zone: 0,
    worldX: 3250,
    floatOffsetY: 0,
    accentColor: 0xff7ae5,
    glowColor: 0x8b5cf6,
    transformType: 'sky',
    grounded: true,
    opaqueHeight: 325,
  },
  {
    id: 'whale',
    name: 'Lantern Whale',
    jpName: 'ランタンのクジラ',
    textureKey: 'creature_whale',
    zone: 1,
    worldX: 4450,
    floatOffsetY: -65,
    accentColor: 0xffb703,
    glowColor: 0x6cf2ff,
    transformType: 'bridge',
    opaqueHeight: 246,
  },
  {
    id: 'dragon',
    name: 'Cloud Dragon',
    jpName: '雲のドラゴン',
    textureKey: 'creature_dragon',
    zone: 1,
    worldX: 5650,
    floatOffsetY: -55,
    accentColor: 0x5eead4,
    glowColor: 0xb18cff,
    transformType: 'waterfall',
    opaqueHeight: 304,
  },
  {
    id: 'crane',
    name: 'Nebula Crane',
    jpName: '星雲のツル',
    textureKey: 'creature_crane',
    zone: 1,
    worldX: 6850,
    floatOffsetY: -45,
    accentColor: 0xc084fc,
    glowColor: 0x6cf2ff,
    transformType: 'sky',
    opaqueHeight: 322,
  },
  {
    id: 'koi',
    name: 'Aurora Koi',
    jpName: 'オーロラのコイ',
    textureKey: 'creature_koi',
    zone: 2,
    worldX: 8100,
    floatOffsetY: -70,
    accentColor: 0xff7ae5,
    glowColor: 0x5eead4,
    transformType: 'bridge',
    opaqueHeight: 240,
  },
  {
    id: 'moth',
    name: 'Lotus Moth',
    jpName: 'ハスのチョウ',
    textureKey: 'creature_moth',
    zone: 2,
    worldX: 9350,
    floatOffsetY: -55,
    accentColor: 0xffd166,
    glowColor: 0xff7ae5,
    transformType: 'sky',
    opaqueHeight: 372,
  },
];

export const FINALE_WORLD_X = 10550;

export interface IslandDef {
  x: number;
  yOffset: number; // offset above baseline ground
  width: number;
  hasArchway?: boolean;
}

export const FLOATING_ISLANDS: IslandDef[] = [
  // Scenic background/midground archway islands in Zone 1 & 2
  { x: 460, yOffset: -95, width: 310, hasArchway: true },
  { x: 1450, yOffset: -110, width: 280 },
  { x: 2650, yOffset: -85, width: 320, hasArchway: true },
  { x: 3850, yOffset: -105, width: 290 },
  { x: 5050, yOffset: -90, width: 320, hasArchway: true },
  { x: 6250, yOffset: -110, width: 290 },
  { x: 7500, yOffset: -95, width: 310, hasArchway: true },
];
