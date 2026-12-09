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

function ClayFrame({ path, title }: { path: string; title: string }) {
  const box = useRef<HTMLDivElement>(null); const [fs, setFs] = useState(false);
  useEffect(() => { const h = () => setFs(!!document.fullscreenElement && document.fullscreenElement === box.current); document.addEventListener('fullscreenchange', h); return () => document.removeEventListener('fullscreenchange', h); }, []);
  const full = () => {
    try {
      if (document.fullscreenElement) { void document.exitFullscreen(); return; }
      const el: any = box.current; const p = el?.requestFullscreen ? el.requestFullscreen() : el?.webkitRequestFullscreen?.();
      Promise.resolve(p).then(() => { try { void (screen.orientation as any)?.lock?.('landscape')?.catch?.(() => {}); } catch { /* ignore */ } }).catch(() => {});
    } catch { /* ignore */ }
  };
  const src = ((import.meta as any).env?.BASE_URL || '/') + path + '/index.html?embed=1';
  return (
    <div className="ss-wrap">
      <div className="u-row"><button className="u-btn u-main" onClick={full}>{fs ? '🗗 Leave full screen' : '⛶ Full screen (class TV)'}</button></div>
      <div ref={box} className={'ss-box' + (fs ? ' fs' : '')}>
        <iframe title={title} src={src} allow="autoplay; fullscreen" />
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
      <ClayFrame path="shapeshop" title="Clay Shape Workshop" />
    </div>
  );
}

/* 🍜 The Clay Diner (Grade 5, NH Elementary 5 Unit 6 At a restaurant): a real ramen-shop photo, clay chef and clay customers */
export function ClayDiner({ ctx }: { ctx: GameCtx }) {
  return (
    <div className="u-sent act-wrap">
      <Plan title="The Clay Diner" plan={{
        goals: ['Order food politely: “What would you like?” “I’d like a beef bowl and green tea, please.”', 'Ask and answer prices: “How much is it?” “It’s 530 yen.”'],
        tips: ['A student is the waiter and taps; the class says the order together first.', '⚙️ → “The customer orders”: the clay customer speaks and the class listens.', 'Finish with 🧾 My order: pairs plan a lunch for 1,000 yen and order it.'],
        steps: [['🗣️', 'Order', '“I’d like ramen and green tea, please.”'], ['🍜', 'Serve', 'Tap the dishes on the menu. Wrong ones bounce back.'], ['💴', 'Pay', '“How much is it?” Choose the right price.']],
      }} />
      <HowTo id="claydiner" grade={ctx.grade} />
      <Criteria purpose="Give every customer the right food at the right price." gap="Only the customer’s bubble (or voice) shows the order; the waiter must listen." build="In 🧾 My order, students choose their own lunch within 1,000 yen." />
      <Dialogue lines={[['A', 'Hello. What would you like?'], ['B', 'I’d like ramen and green tea, please.'], ['A', 'Here you are.'], ['B', 'How much is it?'], ['A', 'It’s 630 yen.'], ['B', 'Thank you. It’s delicious!']]} />
      <ClayFrame path="claydiner" title="The Clay Diner" />
    </div>
  );
}
/* 📒 My Best Memory Album (Grade 6, NH Elementary 6 Unit 7): real photos (Kyoto, sports day, camp, music festival, aquarium) + clay Sota */
export function MemAlbum({ ctx }: { ctx: GameCtx }) {
  return (
    <div className="u-sent act-wrap">
      <Plan title="My Best Memory Album" plan={{
        goals: ['Answer “What’s your best memory?” “What did you do?” “How was it?”', 'Turn the answers into a short speech: “My best memory is our school trip. We went to Kyoto. … It was fantastic.”'],
        tips: ['Students say each line before a helper taps the sticker.', '⚙️ → “Sota talks”: listen to Sota and find his memory (past-tense listening).', 'End with 🎤 Play my speech; the class reads along, then pairs give their own.'],
        steps: [['📸', 'Memory', '“My best memory is our sports day.”'], ['🎌', 'What did you do?', '“We enjoyed the relay.”'], ['🤩', 'How was it?', '“It was exciting.”']],
      }} />
      <HowTo id="memalbum" grade={ctx.grade} />
      <Criteria purpose="Make a 3-page memory album and give it as a speech." gap="Each student’s memory is different; partners ask to find out." build="Students choose the memory, the activity and the feeling." />
      <Dialogue lines={[['A', 'What’s your best memory?'], ['B', 'My best memory is our school trip.'], ['A', 'What did you do?'], ['B', 'We went to Kyoto. We saw many temples.'], ['A', 'How was it?'], ['B', 'It was fantastic.']]} />
      <ClayFrame path="memalbum" title="My Best Memory Album" />
    </div>
  );
}
export const SHAPE_ACTS: Record<string, (p: { ctx: GameCtx }) => any> = { shapes: ShapeWorkshop, claydiner: ClayDiner, memalbum: MemAlbum };
