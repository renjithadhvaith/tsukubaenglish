import type { CustomerMeta, FoodId, FoodMeta, OrderEntry } from './types';

/**
 * ============================================================================
 * EASY-TO-EDIT ORDER LIST
 * ============================================================================
 * Edit the 8 orders below! Each object has:
 *   - who:      'gama' | 'kitsune' | 'usagi' | 'hoot' | 'tora' | 'pan' | 'kame' | 'shiba'
 *   - items:    { foodId: count } using keys from FOODS below
 *   - sentence: The English sentence shown in the speech bubble & spoken aloud
 *
 * Progression: 1 item -> 2 items -> numbers up to 5!
 */
export const ORDERS: OrderEntry[] = [
  {
    who: 'gama',
    items: { takoyaki: 1 },
    sentence: "I'd like one takoyaki, please.",
  },
  {
    who: 'kitsune',
    items: { dango: 2 },
    sentence: "I'd like two dango, please.",
  },
  {
    who: 'usagi',
    items: { onigiri: 1, taiyaki: 1 },
    sentence: "I'd like one onigiri and one taiyaki, please.",
  },
  {
    who: 'hoot',
    items: { kakigori: 2, corn: 1 },
    sentence: "I'd like two kakigori and one corn, please.",
  },
  {
    who: 'tora',
    items: { yakisoba: 3 },
    sentence: "I'd like three yakisoba, please.",
  },
  {
    who: 'pan',
    items: { cotton_candy: 2, dango: 2 },
    sentence: "I'd like two cotton candy and two dango, please.",
  },
  {
    who: 'kame',
    items: { taiyaki: 4 },
    sentence: "I'd like four taiyaki, please.",
  },
  {
    who: 'shiba',
    items: { takoyaki: 3, onigiri: 2 },
    sentence: "I'd like three takoyaki and two onigiri, please.",
  },
];

/**
 * Separate sprite file per customer so art can easily be swapped later.
 * Filenames: gama.png, kitsune.png, usagi.png, hoot.png, tora.png, pan.png, kame.png, shiba.png
 */
export const CUSTOMERS: Record<OrderEntry['who'], CustomerMeta> = {
  gama: {
    id: 'gama',
    name: 'Gama',
    spritePath: 'assets/sprites/gama.webp',
    accentColor: 0x62b657,
  },
  kitsune: {
    id: 'kitsune',
    name: 'Kitsune',
    spritePath: 'assets/sprites/kitsune.webp',
    accentColor: 0xe67b35,
  },
  usagi: {
    id: 'usagi',
    name: 'Usagi',
    spritePath: 'assets/sprites/usagi.webp',
    accentColor: 0x4db5b0,
  },
  hoot: {
    id: 'hoot',
    name: 'Hoot',
    spritePath: 'assets/sprites/hoot.webp',
    accentColor: 0x9b6bc7,
  },
  tora: {
    id: 'tora',
    name: 'Tora',
    spritePath: 'assets/sprites/tora.webp',
    accentColor: 0xe3553e,
  },
  pan: {
    id: 'pan',
    name: 'Pan',
    spritePath: 'assets/sprites/pan.webp',
    accentColor: 0x56a868,
  },
  kame: {
    id: 'kame',
    name: 'Kame',
    spritePath: 'assets/sprites/kame.webp',
    accentColor: 0xe8b931,
  },
  shiba: {
    id: 'shiba',
    name: 'Shiba',
    spritePath: 'assets/sprites/shiba.webp',
    accentColor: 0xd9483b,
  },
};

export const FOODS: FoodMeta[] = [
  {
    id: 'takoyaki',
    label: 'Takoyaki',
    spritePath: 'assets/sprites/foods/takoyaki.webp',
    displayWidth: 74,
    displayHeight: 74,
    bodyWidth: 64,
    bodyHeight: 42,
  },
  {
    id: 'dango',
    label: 'Dango',
    spritePath: 'assets/sprites/foods/dango.webp',
    displayWidth: 44,
    displayHeight: 78,
    bodyWidth: 34,
    bodyHeight: 62,
  },
  {
    id: 'yakisoba',
    label: 'Yakisoba',
    spritePath: 'assets/sprites/foods/yakisoba.webp',
    displayWidth: 78,
    displayHeight: 78,
    bodyWidth: 68,
    bodyHeight: 40,
  },
  {
    id: 'onigiri',
    label: 'Onigiri',
    spritePath: 'assets/sprites/foods/onigiri.webp',
    displayWidth: 64,
    displayHeight: 64,
    bodyWidth: 52,
    bodyHeight: 50,
  },
  {
    id: 'kakigori',
    label: 'Kakigori',
    spritePath: 'assets/sprites/foods/kakigori.webp',
    displayWidth: 68,
    displayHeight: 68,
    bodyWidth: 50,
    bodyHeight: 58,
  },
  {
    id: 'taiyaki',
    label: 'Taiyaki',
    spritePath: 'assets/sprites/foods/taiyaki.webp',
    displayWidth: 76,
    displayHeight: 76,
    bodyWidth: 66,
    bodyHeight: 40,
  },
  {
    id: 'cotton_candy',
    label: 'Cotton Candy',
    spritePath: 'assets/sprites/foods/cotton_candy.webp',
    displayWidth: 68,
    displayHeight: 72,
    bodyWidth: 48,
    bodyHeight: 58,
  },
  {
    id: 'corn',
    label: 'Corn',
    spritePath: 'assets/sprites/foods/corn.webp',
    displayWidth: 82,
    displayHeight: 44,
    bodyWidth: 64,
    bodyHeight: 30,
  },
];

export const FOOD_BY_ID: Record<FoodId, FoodMeta> = FOODS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<FoodId, FoodMeta>
);
