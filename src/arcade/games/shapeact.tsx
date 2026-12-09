// @ts-nocheck -- checked by Learning Hub tests; skip strict type rules for this activity file
/* 🔺 Clay Shape Workshop (9 Dec 2026, Grade 3 · Let's Try 1 Unit 7 "This is for you").
   In the Sentence Machine Workshop's clay world (public/shapeshop/index.html, same painted workshop): the class asks
   “A red triangle, please.”, the clay press squishes the shape out and it flies into the picture (house, rocket, cat,
   robot, ice cream, boat, Mt. Tsukuba). Each picture ends with “How many triangles?”; then students make their own
   picture and give it: “This is for you!” Teacher setting 👂: the press asks instead (listening). Built for the class TV:
   ⛶ makes the workshop fill the screen. */
import { useEffect, useRef, useState } from 'react';
import type { GameCtx } from './types';
import { HowTo } from './howto';
import { Criteria, Dialogue, Plan } from './langacts';
import './activities.css';

function ShapeFrame() {
  const box = useRef<HTMLDivElement>(null); const [fs, setFs] = useState(false);
  useEffect(() => { const h = () => setFs(!!document.fullscreenElement && document.fullscreenElement === box.current); document.addEventListener('fullscreenchange', h); return () => document.removeEventListener('fullscreenchange', h); }, []);
  const full = () => {
    try {
      if (document.fullscreenElement) { void document.exitFullscreen(); return; }
      const el: any = box.current; const p = el?.requestFullscreen ? el.requestFullscreen() : el?.webkitRequestFullscreen?.();
      Promise.resolve(p).then(() => { try { void (screen.orientation as any)?.lock?.('landscape')?.catch?.(() => {}); } catch { /* ignore */ } }).catch(() => {});
    } catch { /* ignore */ }
  };
  const src = ((import.meta as any).env?.BASE_URL || '/') + 'shapeshop/index.html?embed=1';
  return (
    <div className="ss-wrap">
      <div className="u-row"><button className="u-btn u-main" onClick={full}>{fs ? '🗗 Leave full screen' : '⛶ Full screen (class TV)'}</button></div>
      <div ref={box} className={'ss-box' + (fs ? ' fs' : '')}>
        <iframe title="Clay Shape Workshop" src={src} allow="autoplay; fullscreen" />
        {fs && <button className="ss-exit" onClick={full} aria-label="Leave full screen">✕</button>}
      </div>
    </div>
  );
}

export function ShapeWorkshop({ ctx }: { ctx: GameCtx }) {
  return (
    <div className="u-sent act-wrap">
      <Plan title="Clay Shape Workshop" plan={{
        goals: ['Ask for shapes in English: “A red triangle, please.” The clay press makes them and they fly into the picture.', 'Count the shapes (“How many triangles?”), then make your own picture and give it: “This is for you.”'],
        tips: ['Students say the whole sentence before anyone taps. A different student taps each time.', 'For listening, ⚙️ → “The press asks”: it says “A blue square, please.” and the class finds it.', 'Free make at the end: pairs make a picture for a friend and present it: “This is for you.” “Thank you!”'],
        steps: [['🗣️', 'Ask', '“A red triangle, please.” Tap the colour, then the shape.'], ['🧩', 'Build', 'The shape flies into the picture. Wrong ones bounce back.'], ['🔢', 'Count + give', '“How many triangles?” Then make your own and give it.']],
      }} />
      <HowTo id="shapes" grade={ctx.grade} />
      <Criteria purpose="Finish the picture on the card, then give your own picture to a friend." gap="Only the speaker chooses which shape to ask for next (or only the press knows, in listening mode)." build="Students choose colours and shapes, and design their own picture at the end." />
      <Dialogue lines={[['A', 'A red triangle, please.'], ['B', 'Here you are.'], ['A', 'Thank you!'], ['B', 'How many triangles?'], ['A', 'Three triangles!'], ['A', 'This is for you.'], ['B', 'Thank you!']]} />
      <ShapeFrame />
    </div>
  );
}
export const SHAPE_ACTS: Record<string, (p: { ctx: GameCtx }) => any> = { shapes: ShapeWorkshop };
