/* 🧸 Clay photo art for the Activities (Dec 2026, phase 3). Made in Google Flow (Nano Banana, claymation prompts) and kept in
   public/clayart/. Every picture has an emoji fallback: if a file cannot load, the activity shows the emoji as before.
   - monsters/<id>.webp  12 clay monsters for Name the Monster (512 px)
   - zoom/<word>.webp     16 clay objects for Zoom Detective (800 px, so zooming in stays sharp)
   - cubby.webp, room.webp  Spot the Difference (a clay shelf box per square, a clay bedroom behind the shelf)
   - plate.webp, diner.webp Order Up! (the plate the waiter fills, the clay diner counter behind it) */
import { useState, type CSSProperties } from 'react';

export const CLAY = '/clayart/';
/** [id, emoji fallback] */
export const CLAY_MONSTERS: [string, string][] = [
  ['cyclops', '👾'], ['dino', '🦖'], ['frog', '🐸'], ['ghost', '👻'], ['hedgehog', '🦔'], ['octopus', '🐙'],
  ['potato', '🥔'], ['robot', '🤖'], ['sheep', '🐑'], ['snail', '🐌'], ['star', '⭐'], ['yeti', '👹'],
];
/** word → [file, emoji]; "ball" and "soccer" use the soccer ball, "onigiri" the rice ball */
export const CLAY_ZOOM: Record<string, [string, string]> = {
  apple: ['apple', '🍎'], banana: ['banana', '🍌'], bicycle: ['bicycle', '🚲'], bike: ['bicycle', '🚲'], cat: ['cat', '🐈'], dog: ['dog', '🐕'],
  elephant: ['elephant', '🐘'], guitar: ['guitar', '🎸'], octopus: ['octopus', '🐙'], panda: ['panda', '🐼'], penguin: ['penguin', '🐧'],
  pineapple: ['pineapple', '🍍'], 'rice ball': ['rice-ball', '🍙'], onigiri: ['rice-ball', '🍙'], 'soccer ball': ['soccer-ball', '⚽'], soccer: ['soccer-ball', '⚽'],
  ball: ['soccer-ball', '⚽'], strawberry: ['strawberry', '🍓'], umbrella: ['umbrella', '☂️'], watermelon: ['watermelon', '🍉'],
};
/** the 16 clay pictures, one per object (for Zoom Detective's clay set) */
export const CLAY_ZOOM_SET: { w: string; p: string }[] = ['apple', 'banana', 'strawberry', 'watermelon', 'pineapple', 'rice ball', 'cat', 'dog', 'panda', 'elephant', 'octopus', 'penguin', 'umbrella', 'bicycle', 'guitar', 'soccer ball']
  .map(w => ({ w, p: (CLAY_ZOOM[w] || ['', '❓'])[1] }));
export const clayZoomUrl = (w: string) => { const k = CLAY_ZOOM[(w || '').toLowerCase().replace(/s$/, '')] || CLAY_ZOOM[(w || '').toLowerCase()]; return k ? `${CLAY}zoom/${k[0]}.webp` : ''; };
export const monsterUrl = (id: string) => `${CLAY}monsters/${id}.webp`;

/** a clay photo that falls back to its emoji if the file is missing */
export function ClayImg({ src, e, className, style, alt = '' }: { src: string; e: string; className?: string; style?: CSSProperties; alt?: string }) {
  const [bad, setBad] = useState('');
  if (!src || bad === src) return <span className={(className || '') + ' clay-fallback'} style={style} aria-hidden={alt ? undefined : true}>{e}</span>;
  return <img className={className} style={style} src={src} alt={alt} draggable={false} decoding="async" onError={() => setBad(src)} />;
}
