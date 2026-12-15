// @ts-nocheck -- checked by Learning Hub tests; skip strict type rules for this activity file
/* 🔺 Clay Shape Workshop (9 Dec 2026, Grade 3 · Let's Try 1 Unit 7 "This is for you").
   In the Sentence Machine Workshop's clay world (public/shapeshop/index.html, same painted workshop): the class asks
   “A red triangle, please.”, the clay press squishes the shape out and it flies into the picture (house, rocket, cat,
   robot, ice cream, boat, Mt. Tsukuba). Each picture ends with “How many triangles?”; then students make their own
   picture and give it: “This is for you!” Teacher setting 👂: the press asks instead (listening). Built for the class TV:
   ⛶ makes the workshop fill the screen. */
import { useEffect, useRef, useState } from 'react';
import { DATA } from '../data/units';
import type { GameCtx } from './types';
import { HowTo } from './howto';
import { Criteria, Dialogue, Plan } from './langacts';
import './activities.css';

function ClayFrame({ path, title, query = '' }: { path: string; title: string; query?: string }) {
  const box = useRef<HTMLDivElement>(null); const [fs, setFs] = useState(false);
  useEffect(() => { const h = () => setFs(!!document.fullscreenElement && document.fullscreenElement === box.current); document.addEventListener('fullscreenchange', h); return () => document.removeEventListener('fullscreenchange', h); }, []);
  const full = () => {
    try {
      if (document.fullscreenElement) { void document.exitFullscreen(); return; }
      const el: any = box.current; const p = el?.requestFullscreen ? el.requestFullscreen() : el?.webkitRequestFullscreen?.();
      Promise.resolve(p).then(() => { try { void (screen.orientation as any)?.lock?.('landscape')?.catch?.(() => {}); } catch { /* ignore */ } }).catch(() => {});
    } catch { /* ignore */ }
  };
  const src = ((import.meta as any).env?.BASE_URL || '/') + path + '/index.html?embed=1' + query;
  return (
    <div className="ss-wrap">
      <div className="u-row"><button className="u-btn u-main" onClick={full}>{fs ? '🗗 Leave full screen' : '⛶ Full screen (class TV)'}</button></div>
      <div ref={box} className={'ss-box' + (fs ? ' fs' : '')}>
        <iframe title={title} src={src} allow="autoplay; fullscreen; microphone; camera" />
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
/* 🎬 Memory Movie Director (Grade 6, NH Elementary 6 Unit 7 My Best Memory): clay kids on real photos, students build and voice a 4-scene film */
export function MovieDir({ ctx }: { ctx: GameCtx }) {
  return (
    <div className="u-sent act-wrap">
      <Plan title="Memory Movie Director" plan={{
        goals: ['Say the unit speech line by line: “My best memory is our school trip.” “We went to Kyoto.” “We ate dango.” “It was fun.”', 'Retell a friend’s movie in the third person: “Ken’s best memory is the sports day. They went to …”'],
        tips: ['Show ▶ Watch a sample on the TV first.', '🎬 My film (default): one child directs their OWN memory and says every line; the ⭐ star and up to 2 friends are clay characters in it (alone “I went to …”, with friends “We went to …”). 👥 Our film: 2–3 children make one film together — everyone is equal (Cast 1–3, no star) and each says a line.', 'End with a class 🍿 premiere, 🏆 awards and the retell.'],
        steps: [['🧒', 'Cast', 'My film (solo) or Our film (group); choose the clay kids, hair and clothes.'], ['🏯', 'Build 4 scenes', 'Drag a place, food and things in; the sentence fills itself.'], ['🎙️', 'Voice + premiere', 'Record each line, then watch the movie together.']],
      }} />
      <HowTo id="moviedir" grade={ctx.grade} />
      <Criteria purpose="Make a short film of your best memory and show it at the class premiere." gap="Every pair’s memory, places and food are different; the audience finds out by watching and retells it." build="Students choose the cast, clothes, places, food, camera moves and feelings, and record their own voices." />
      <Dialogue lines={[['A', 'What’s your best memory?'], ['B', 'My best memory is our school trip.'], ['A', 'Where did you go?'], ['B', 'We went to Kyoto.'], ['A', 'What did you eat?'], ['B', 'We ate dango.'], ['A', 'How was it?'], ['B', 'It was fun!']]} />
      <ClayFrame path="moviedir" title="Memory Movie Director" />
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
/* 🐢 Clay Ocean Chain (Grade 6, NH Elementary 6 Unit 6 Save the animals.): real underwater photos + clay sea creatures & diver */
export function OceanChain({ ctx }: { ctx: GameCtx }) {
  return (
    <div className="u-sent act-wrap">
      <Plan title="Clay Ocean Chain" plan={{
        goals: ['Describe sea animals and real food chains: “Sea turtles live in the sea.” “Sea turtles eat jellyfish.”', 'Talk about ocean plastic and the 4Rs: “Plastic is a big problem.” “What can we do for the sea turtles?” “We can reuse bags.”'],
        tips: ['Students say the full sentence before dragging the bubble-string (or tapping).', '⚙️ → “Listen”: the diver speaks the pair and the class connects it.', 'Every round includes the plastic-bag twist and ends with a downloadable “Save the sea” poster.'],
        steps: [['🗣️', 'Say it', '“Sea turtles eat jellyfish.”'], ['🫧', 'Connect', 'Drag a glowing bubble-string from eater to food (or tap).'], ['♻️', 'Save the sea', 'Catch the plastic bag and choose from the 4Rs!']],
      }} />
      <HowTo id="oceanchain" grade={ctx.grade} />
      <Criteria purpose="Build a true ocean food chain and rescue the sea turtle from drifting plastic." gap="Only real marine predator–prey pairs link; wrong pairs bounce back with a funny reply." build="Students choose the 4Rs action to brighten the sea and create their class poster." />
      <Dialogue lines={[['A', 'Sea turtles live in the sea. What do sea turtles eat?'], ['B', 'Sea turtles eat jellyfish.'], ['A', 'Wait! Is it a jellyfish?'], ['B', 'No! It’s plastic!'], ['A', 'Plastic is a big problem. What can we do for the sea turtles?'], ['B', 'We can start from the 4Rs. We can reuse bags.']]} />
      <ClayFrame path="oceanchain" title="Clay Ocean Chain" />
    </div>
  );
}
/* 🕰️ Clay Clock Tower Day (Grade 4, Let's Try 2 Unit 4 What time is it?): clay clock tower + Hana & Tokei across real daily-life photos */
export function ClockTower({ ctx }: { ctx: GameCtx }) {
  return (
    <div className="u-sent act-wrap">
      <Plan title="Clay Clock Tower Day" plan={{
        goals: ['Ask and tell the time: “What time is it?” “It’s seven o’clock.” “It’s 8:30.”', 'Connect times with daily routines: “It’s breakfast time.” “It’s time to go.” “It’s lunch time.” “It’s bedtime.”'],
        tips: ['Tokei turns the clock; the class says the time before anyone taps an answer card.', '⚙️ → Listen: Hana says the time and a helper turns the hands (drag the minute hand, or tap −1h / +1h), then ✔.', 'Watch the sky smoothly turn from sunrise to golden evening to starry night with a rising clay moon.', 'Try 🧑 My Day so pairs set their own times and play back their day ribbon as a speech.'],
        steps: [['🕰️', 'Ask', 'Tokei turns the clock: “What time is it?”'], ['🗣️', 'Answer', '“It’s seven o’clock.” Then tap that card; Hana goes to breakfast.'], ['🌙', 'Follow the day', 'Watch the sky turn to night and hear Hana’s Day ribbon!']],
      }} />
      <HowTo id="clocktower" grade={ctx.grade} />
      <Criteria purpose="Move the clay clock from morning to bedtime so Hana finishes her day." gap="In Listen mode, Hana says the time and the class sets the clock without seeing the number." build="In 🧑 My Day, students set their own daily times and ask partners “How about you?”" />
      <Dialogue lines={[['A', 'What time is it?'], ['B', 'It’s seven o’clock. It’s breakfast time!'], ['A', 'What time is it?'], ['B', 'It’s eight o’clock. It’s time to go!'], ['A', 'What time is it?'], ['B', 'It’s nine o’clock. It’s bedtime!']]} />
      <ClayFrame path="clocktower" title="Clay Clock Tower Day" />
    </div>
  );
}
/* the unit the activity was opened from (#/g7/u5/…), so Flower Park can offer that unit's own sentences first */
function fpUnitQuery(ctx: GameCtx): string {
  try {
    const m = /^#\/(g\d)\/(u\d+)\b/.exec(location.hash); if (!m) return '';
    const g = DATA.find(x => x.id === m[1]); const u = g?.units.find(x => x.id === m[2]);
    return '&u=' + encodeURIComponent(m[1] + m[2]) + (u ? '&t=' + encodeURIComponent(u.title) : '');
  } catch { return ''; }
}
/* 🌷 Ibaraki Flower Park (Grade 5 – JHS 3): spot the mistake in a sentence; every fix grows a flower in a real garden */
export function FlowerPark({ ctx }: { ctx: GameCtx }) {
  return (
    <div className="u-sent act-wrap">
      <Plan title="Ibaraki Flower Park" plan={{
        goals: ['Notice and fix one grammar mistake in a sentence (a wrong word, a missing word, or an extra word).', 'Say the corrected sentence aloud with confidence.'],
        tips: ['Choose the garden for the grade: Nemophila Hills (G5–6), Tulip Fields & Rose Garden (JHS 1), Plum Garden & Sunflower Field (JHS 2), Kochia Hills (JHS 3).', 'The class discusses the mistake before anyone taps. Missing words: tap the little gap between two words.', 'The wrong sentence is never read aloud; only the fixed one is, so students hear correct English.', '⚙️ turns Japanese hints on or off and sets 4, 6 or 8 sentences.'],
        steps: [['🔍', 'Spot', 'Find the one mistake on the garden sign and tap it (or the gap).'], ['🌱', 'Fix', 'Choose the right seed packet; a flower grows from roots to bloom.'], ['🌙', 'Night garden', 'Fireflies rise; read all the fixed sentences together.']],
      }} />
      <HowTo id="flowerpark" grade={ctx.grade} />
      <Criteria purpose="Fix every garden sign so the whole flower bed blooms." gap="Some mistakes are missing words; students must look between the words, not only at them." build="Pairs write their own sentence with one mistake for another pair to find." />
      <Dialogue lines={[['A', 'I can baseball. Hmm… something is missing.'], ['B', 'I can play baseball!'], ['A', 'She play tennis every day.'], ['B', 'She plays tennis every day.']]} />
      <ClayFrame path="flowerpark" title="Ibaraki Flower Park" query={fpUnitQuery(ctx)} />
    </div>
  );
}
export const SHAPE_ACTS: Record<string, (p: { ctx: GameCtx }) => any> = { shapes: ShapeWorkshop, claydiner: ClayDiner, memalbum: MemAlbum, moviedir: MovieDir, oceanchain: OceanChain, clocktower: ClockTower, flowerpark: FlowerPark };
