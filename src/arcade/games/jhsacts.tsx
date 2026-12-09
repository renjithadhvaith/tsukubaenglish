// @ts-nocheck -- checked by Unit Arcade tests; skip strict type rules for this game file
/* Unit Arcade: more LANGUAGE ACTIVITIES for JHS (New Horizon 1–3), following the language-activity brief.
   Each unit has its own Find-Someone-Who cells, an opinion decision and Hot Seat question missions,
   written for that unit's grammar. Shared-screen facilitators: one TV or one tablet. */
import { CLAY } from './clayart';
import { VocabularyEmoji } from '../components/vocabemoji';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { GameCtx } from './types';
import { say } from '../lib/speech';
import { sfx } from '../lib/sfx';
import { Criteria, Dialogue, Plan } from './langacts';
import { HowTo } from './howto';
import './activities.css';

type Pack = { fsw: ([string, string] | [string, string, string])[]; op: { s: string; o: string[]; f: string }; hot: string[] };
/* fsw: [what the person does (3rd person, for the report), question to ask, report with {n} when “Ken + what” doesn’t read well] */
const P: Record<string, Pack> = {
  'g7/u0': { fsw: [['likes cats', 'Do you like cats?'], ['likes natto', 'Do you like natto?'], ['likes math', 'Do you like math?'], ['likes summer', 'Do you like summer?'], ['likes soccer', 'Do you like soccer?'], ['likes ramen', 'Do you like ramen?']], op: { s: 'Our class party: which snack should we buy?', o: ['pizza', 'onigiri', 'cake', 'ice cream'], f: 'I like ___. Do you like ___?' }, hot: ['Do you like ___?', 'Are you ___?'] },
  'g7/u1': { fsw: [['has a pet', 'Do you have a pet?'], ['plays the piano', 'Do you play the piano?'], ['is a fan of anime', 'Are you a fan of anime?'], ['is hungry now', 'Are you hungry now?'], ['plays a sport', 'Do you play a sport?'], ['is from Ibaraki', 'Are you from Ibaraki?']], op: { s: 'Which club should our new ALT visit first?', o: ['soccer club', 'brass band', 'art club', 'tennis club'], f: 'I like the ___. I am in the ___.' }, hot: ['Are you ___?', 'Do you ___?', 'Do you like ___?'] },
  'g7/u2': { fsw: [['can swim 50 meters', 'Can you swim 50 meters?'], ['can cook curry', 'Can you cook curry?'], ['can play the guitar', 'Can you play the guitar?'], ['can speak Chinese', 'Can you speak Chinese?'], ['can draw anime characters', 'Can you draw anime characters?'], ['can ride a unicycle', 'Can you ride a unicycle?']], op: { s: 'Which welcome gift should we give our new teacher?', o: ['a handmade card', 'a class song', 'a school T-shirt', 'Tsukuba sweets'], f: 'She/He can ___. I think ___ is good.' }, hot: ['Can you ___?', 'Are you ___?', 'Is your ___ ___?'] },
  'g7/u3': { fsw: [['comes to school by bike', 'How do you come to school?'], ['walks to school', 'How do you come to school?'], ['likes P.E. the best', 'What is your favorite subject?'], ['likes the library the best', 'What is your favorite place in our school?'], ['likes curry the best for school lunch', 'What is your favorite school lunch?'], ['likes a singer from Korea', 'Who is your favorite singer?']], op: { s: 'Visitors are coming. Which place in our school should we show them first?', o: ['the library', 'the gym', 'the music room', 'the school garden'], f: 'What is it? It is ___. I like it because ___.' }, hot: ['What is your favorite ___?', 'Who is your favorite ___?', 'How do you ___?'] },
  'g7/u4': { fsw: [['gets up before 6:30', 'What time do you get up?'], ['has two or more brothers or sisters', 'How many brothers and sisters do you have?'], ['plays two sports', 'What sports do you play?'], ['goes to bed after 11', 'What time do you go to bed?'], ['has more than ten comic books', 'How many comic books do you have?'], ['eats breakfast at 7', 'What time do you eat breakfast?']], op: { s: 'Our friend from New Zealand visits on Sunday. What should we do?', o: ['climb Mt. Tsukuba', 'play baseball', 'eat sushi', 'go to the science museum'], f: 'Let’s ___ at ___. What time do you ___?' }, hot: ['How many ___ do you have?', 'What time do you ___?', 'What sports do you play?'] },
  'g7/u5': { fsw: [['has a brother or sister. He / She plays soccer.', 'Does your brother or sister play soccer?', '{n}’s brother or sister plays soccer.'], ['has a family member. He / She speaks English.', 'Does anyone in your family speak English?', 'Someone in {n}’s family speaks English.'], ['lives with a grandparent', 'Does your grandmother or grandfather live with you?'], ['has a mother or father. He / She cooks every day.', 'Does your mother or father cook every day?', '{n}’s mother or father cooks every day.'], ['has a pet. It sleeps on the bed.', 'Does your pet sleep on your bed?', '{n}’s pet sleeps on the bed.'], ['has a cousin. He / She lives far away.', 'Does your cousin live far away?', '{n}’s cousin lives far away.']], op: { s: 'A family member’s birthday is next week. What is the best present?', o: ['flowers', 'a cake', 'a letter', 'a game'], f: 'My ___ likes ___, so I think ___ is good.' }, hot: ['Does your ___ ___?', 'What does your ___ like?', 'Where does your ___ live?'] },
  'g7/u6': { fsw: [['likes winter better', 'Which do you like, summer or winter?'], ['chooses udon', 'Which do you like, ramen or udon?'], ['chooses books', 'Which do you like, books or movies?'], ['chooses the mountains', 'Which do you like, the sea or the mountains?'], ['knows a rakugo story', 'Do you know a rakugo story?'], ['chooses morning', 'Which do you like, morning or night?']], op: { s: 'Which color should our sports day class T-shirt be?', o: ['red', 'blue', 'green', 'yellow'], f: 'Which do you like, ___ or ___? I like ___.' }, hot: ['Which do you like, ___ or ___?', 'Whose ___ is this?', 'Do you know him/her?'] },
  'g7/u7': { fsw: [['is wearing something blue now', 'Are you wearing something blue now?'], ['is wearing a watch now', 'Are you wearing a watch now?'], ['is sitting next to a window now', 'Are you sitting next to a window now?'], ['usually reads before bed', 'Do you usually read before bed?'], ['usually walks a dog', 'Do you usually walk a dog?'], ['is thinking about lunch now', 'Are you thinking about lunch now?']], op: { s: 'Online tour: which UK place should we visit?', o: ['Big Ben', 'Stonehenge', 'Edinburgh Castle', 'a London market'], f: 'I want to see ___. People are ___ing there.' }, hot: ['What are you doing ___?', 'Are you ___ing ___?', 'What do you usually do ___?'] },
  'g7/u8': { fsw: [['wants to go abroad', 'Do you want to go abroad?'], ['wants to be a teacher', 'What do you want to be?'], ['wants to learn the guitar', 'Do you want to learn the guitar?'], ['wants to visit Okinawa', 'Where do you want to go?'], ['wants to use less plastic', 'Do you want to use less plastic?'], ['wants to try a new sport', 'Do you want to try a new sport?']], op: { s: 'What can our class do for the environment this month?', o: ['bring our own bottles', 'pick up trash', 'turn off the lights', 'use both sides of paper'], f: 'I want to ___ because ___.' }, hot: ['What do you want to ___?', 'Do you want to ___?', 'Why do you want to ___?'] },
  'g7/u9': { fsw: [['went to a shrine in winter vacation', 'Did you go to a shrine in winter vacation?'], ['ate mochi', 'Did you eat mochi?'], ['saw snow', 'Did you see snow?'], ['stayed home on New Year’s Day', 'Did you stay home on New Year’s Day?'], ['watched a movie', 'Did you watch a movie?'], ['got up after 10 one day', 'Did you get up after 10?']], op: { s: 'What was the best winter vacation activity?', o: ['going skiing', 'playing games', 'eating New Year food', 'visiting family'], f: 'I ___ during winter vacation. It was ___.' }, hot: ['Did you ___?', 'Where did you go?', 'What did you eat?'] },
  'g7/u10': { fsw: [['was sleeping at 10 p.m. last night', 'What were you doing at 10 p.m. last night?'], ['was watching TV at 8 p.m.', 'What were you doing at 8 p.m. last night?'], ['was at home on Sunday afternoon', 'Where were you on Sunday afternoon?'], ['was very happy this morning', 'Were you happy this morning?'], ['was eating breakfast at 7 a.m.', 'What were you doing at 7 a.m.?'], ['was in a concert this year', 'Were you in a concert this year?']], op: { s: 'What was our best memory this year?', o: ['sports day', 'the school trip', 'the chorus contest', 'the school festival'], f: 'I think ___ was the best. We were ___.' }, hot: ['What were you doing at ___?', 'Were you ___?', 'Where were you ___?'] },
  'g8/u1': { fsw: [['is going to watch a movie this weekend', 'Are you going to watch a movie this weekend?'], ['is going to study tonight', 'Are you going to study tonight?'], ['will travel abroad someday', 'Will you travel abroad someday?'], ['is going to get up early tomorrow', 'Are you going to get up early tomorrow?'], ['is going to eat curry for dinner', 'What are you going to eat for dinner?'], ['will be busy on Saturday', 'Will you be busy on Saturday?']], op: { s: 'Plan our class trip. Where are we going to go?', o: ['Singapore', 'Kyoto', 'Okinawa', 'Hokkaido'], f: 'We are going to ___. We will ___ there.' }, hot: ['What are you going to do ___?', 'Will you ___?', 'Where will you ___?'] },
  'g8/u2': { fsw: [['feels happy when eating sweets', 'Do you feel happy when you eat sweets?'], ['thinks school lunch is delicious', 'Do you think that school lunch is delicious?'], ['stays home if it rains', 'What do you do if it rains on Sunday?'], ['feels sleepy when it is hot', 'Do you feel sleepy when it is hot?'], ['thinks local food is important', 'Do you think that local food is important?'], ['eats natto because it is healthy', 'Why do you eat natto?']], op: { s: 'Visitors come to Ibaraki. Which local food should we introduce?', o: ['natto', 'melon', 'sweet potatoes', 'chestnuts'], f: 'I think (that) ___ is the best because ___. If visitors come, ___.' }, hot: ['What do you do when ___?', 'Do you think that ___?', 'Why ___? — Because ___.'] },
  'g8/u3': { fsw: [['wants a job to help people', 'What kind of job do you want?'], ['studies English to travel', 'Why do you study English?'], ['goes to the library to read', 'Why do you go to the library?'], ['has something to do tonight', 'Do you have something to do tonight?'], ['thinks it is fun to cook', 'Is it fun to cook?'], ['has a dream to work abroad', 'Do you have a dream to work abroad?']], op: { s: 'Our job fair: which job talk should we invite?', o: ['a vet', 'a game designer', 'a pilot', 'a nurse'], f: 'I want to be ___ to ___. It is ___ to ___.' }, hot: ['Why do you ___? — To ___.', 'What do you want to be?', 'Is it easy for you to ___?'] },
  'g8/u4': { fsw: [['has to get up before 6:30', 'Do you have to get up before 6:30?'], ['enjoys cooking', 'Do you enjoy cooking?'], ['is good at drawing', 'Are you good at drawing?'], ['has to practice every day', 'Do you have to practice every day?'], ['likes reading', 'Do you like reading?'], ['has to help at home', 'Do you have to help at home?']], op: { s: 'A friend is going to a homestay. What is the most important rule?', o: ['saying thank you', 'cleaning your room', 'trying new food', 'speaking English'], f: 'I think ___ is important. You have to ___.' }, hot: ['Do you have to ___?', 'What do you enjoy ___ing?', 'Are you good at ___ing?'] },
  'g8/u5': { fsw: [['knows how to fold a paper crane', 'Do you know how to fold a paper crane?'], ['knows how to play shogi', 'Do you know how to play shogi?'], ['knows how to make onigiri', 'Do you know how to make onigiri?'], ['knows how to swim butterfly', 'Do you know how to swim butterfly?'], ['knows how to make a video', 'Do you know how to make a video?'], ['knows what to do in an earthquake', 'Do you know what to do in an earthquake?']], op: { s: 'Which universal design idea should our school try first?', o: ['picture signs', 'ramps', 'big-letter signs', 'a quiet room'], f: 'It makes people ___. It shows us how to ___.' }, hot: ['Do you know how to ___?', 'Can you tell me how to ___?', 'What makes you ___?'] },
  'g8/u6': { fsw: [['thinks summer is better than winter', 'Which is better, summer or winter?'], ['thinks math is easier than English', 'Which is easier, math or English?'], ['thinks dogs are cuter than cats', 'Which are cuter, dogs or cats?'], ['thinks Tokyo is more exciting than Tsukuba', 'Which is more exciting, Tokyo or Tsukuba?'], ['likes P.E. the best', 'Which subject do you like the best?'], ['thinks curry is as good as ramen', 'Is curry as good as ramen?']], op: { s: 'Which is the best way to give our presentation?', o: ['slides', 'a poster', 'a video', 'a skit'], f: 'I think ___ is better than ___ because ___.' }, hot: ['Which is ___er, A or B?', 'Which ___ do you like the best?', 'Is ___ as ___ as ___?'] },
  'g8/u7': { fsw: [['has something made in Japan in their bag', 'Do you have something made in Japan in your bag?'], ['has something made of wood', 'Do you have something made of wood?'], ['has a book written in English', 'Do you have a book written in English?'], ['likes songs sung in Korean', 'Do you like songs sung in Korean?'], ['has a pet named after a food', 'Is your pet named after a food?'], ['visited a place loved by tourists last year', 'Did you visit a place loved by tourists last year?']], op: { s: 'Our class trip: which World Heritage Site should we visit?', o: ['Mt. Fuji', 'Himeji Castle', 'Nikko', 'Shirakawa-go'], f: 'It is visited by many people. It was built ___.' }, hot: ['Is it made in ___?', 'Where is ___ spoken?', 'When was ___ built?'] },
  'g9/u1': { fsw: [['has been to Tokyo Disneyland', 'Have you ever been to Tokyo Disneyland?'], ['has seen a shooting star', 'Have you ever seen a shooting star?'], ['has climbed Mt. Tsukuba', 'Have you ever climbed Mt. Tsukuba?'], ['has watched an anime movie twice', 'How many times have you watched your favorite anime movie?'], ['has never been on a plane', 'Have you ever been on a plane?'], ['has made a cake', 'Have you ever made a cake?']], op: { s: 'Which Japanese pop culture should we show to students abroad?', o: ['anime', 'manga', 'J-pop', 'video games'], f: 'I have ___ many times. I think ___ is the best because ___.' }, hot: ['Have you ever ___?', 'How many times have you ___?', 'What makes you ___?'] },
  'g9/u2': { fsw: [['has lived in Tsukuba for more than ten years', 'How long have you lived in Tsukuba?'], ['has already finished today’s homework', 'Have you finished today’s homework yet?'], ['has played a sport for five years or more', 'How long have you played your sport?'], ['has known a best friend since elementary school', 'How long have you known your best friend?'], ['has had the same bag for three years', 'How long have you had your bag?'], ['has not eaten lunch yet', 'Have you eaten lunch yet?']], op: { s: 'How should we choose clothes for our school trip?', o: ['by color', 'by price', 'by comfort', 'by brand'], f: 'I have liked ___ since ___. I choose clothes by ___.' }, hot: ['How long have you ___?', 'Have you ___ yet?', 'Have you already ___?'] },
  'g9/u3': { fsw: [['thinks it is easy to get up early', 'Is it easy for you to get up early?'], ['wants their family to get a pet', 'Do you want your family to get a pet?'], ['thinks it is important to recycle', 'Is it important for you to recycle?'], ['wants a friend to teach them a game', 'Do you want a friend to teach you a game?'], ['thinks it is hard to save water', 'Is it hard for you to save water?'], ['wants teachers to give less homework', 'Do you want teachers to give less homework?']], op: { s: 'What is the best way for our class to help animals?', o: ['use less plastic', 'plant trees', 'make posters', 'collect money'], f: 'It is important for us to ___. I want people to ___.' }, hot: ['Is it easy for you to ___?', 'What do you want me to ___?', 'Do you want your ___ to ___?'] },
  'g9/u4': { fsw: [['knows where the emergency bag is at home', 'Do you know where the emergency bag is at home?'], ['knows what to do in an earthquake', 'Do you know what to do in an earthquake?'], ['knows where their family will meet in a disaster', 'Do you know where your family will meet in a disaster?'], ['knows how many students are in our class', 'Do you know how many students are in our class?'], ['knows when the next school event is', 'Do you know when the next school event is?'], ['knows who makes our school lunch menu', 'Do you know who makes our school lunch menu?']], op: { s: 'Which item is the most important for an emergency bag?', o: ['water', 'a flashlight', 'food', 'a radio'], f: 'I think ___ is the most important because ___. Do you know where ___?' }, hot: ['Do you know where ___?', 'Can you tell me what ___?', 'Do you know why ___?'] },
  'g9/u5': { fsw: [['has a friend who can speak three languages', 'Do you have a friend who can speak three languages?'], ['has a book that changed their life', 'Do you have a book that changed your life?'], ['knows someone who lives abroad', 'Do you know someone who lives abroad?'], ['has a hero who is a sports player', 'Is your hero someone who plays a sport?'], ['has a pet that is older than five', 'Do you have a pet that is older than five?'], ['has a teacher who made them love a subject', 'Is there a teacher who made you love a subject?']], op: { s: 'Choosing our class leader: what is the most important?', o: ['someone who listens', 'someone who is kind', 'someone who has ideas', 'someone who works hard'], f: 'A good leader is someone who ___ because ___.' }, hot: ['Who is the person who ___?', 'What is the thing that ___?', 'Do you know anyone who ___?'] },
  'g9/u6': { fsw: [['wishes they could fly', 'Do you wish you could fly?'], ['would go to space if they could', 'Would you go to space if you could?'], ['wishes they had a pet', 'Do you wish you had a pet?'], ['would live abroad if they were an adult', 'Would you live abroad if you were an adult?'], ['wishes they could speak five languages', 'Do you wish you could speak five languages?'], ['would be a teacher if they could choose', 'Would you be a teacher if you could choose any job?']], op: { s: 'If we were the mayor of Tsukuba, what would we do first?', o: ['build a new park', 'add more buses', 'give free Wi-Fi', 'clean the river'], f: 'If I were the mayor, I would ___ because ___.' }, hot: ['What would you do if ___?', 'What do you wish ___?', 'If you could ___, what would you ___?'] },
};
const ROOM = [['bed', '🛏️'], ['desk', '🪑'], ['cat', '🐈'], ['ball', '⚽'], ['book', '📕'], ['clock', '⏰'], ['lamp', '💡'], ['plant', '🪴'], ['guitar', '🎸'], ['bag', '🎒'], ['cap', '🧢'], ['apple', '🍎'], ['dog', '🐕'], ['camera', '📷'], ['umbrella', '☂️']];

function key(ctx: GameCtx): string { try { const p = window.location.hash.replace(/^#\/?/, '').split('/'); return p[0] + '/' + (p[1] || ''); } catch { return ''; } }
function packFor(ctx: GameCtx): Pack | null {
  const k = key(ctx); if (P[k]) return P[k];
  if (/\/mix$/.test(k)) { const ks = Object.keys(P).filter(x => x.startsWith(ctx.gid + '/')); if (ks.length) return P[ks[Math.floor(Math.random() * ks.length)]]; }
  return null;
}
export function jhsNeed(id: string): string | null {
  const k = (() => { try { const p = window.location.hash.replace(/^#\/?/, '').split('/'); return p[0] + '/' + (p[1] || ''); } catch { return ''; } })();
  if (id === 'spotdiff') return null;
  const ok = !!P[k] || (/^g[789]\/mix$/.test(k));
  return ok ? null : 'This activity is for JHS units (中1–中3). For elementary, try Mystery Reveal, Secret Sentence or Class Spectrum.';
}

/* =====================================================================
   1. 🙋 Find Someone Who (mingle + report)
   ===================================================================== */
/** the class report: “Ken likes cats.” / “Ken’s pet sleeps on the bed.” */
export const fswReport = (c: string[], n: string) => (c[2] ? c[2].replace('{n}', n) : `${n} ${c[0]}${/[.!?]$/.test(c[0]) ? '' : '.'}`);
export function FindSomeone({ ctx }: { ctx: GameCtx }) {
  const pk = useMemo(() => packFor(ctx), [ctx]);
  const [names, setNames] = useState<Record<number, string>>({}); const [sel, setSel] = useState(-1); const [left, setLeft] = useState(0); const [mins, setMins] = useState(6); const t = useRef<any>(null);
  useEffect(() => () => clearInterval(t.current), []);
  if (!pk) return <p className="u-msg">This activity is for JHS units.</p>;
  const start = () => { setLeft(mins * 60); clearInterval(t.current); t.current = setInterval(() => setLeft(l => { if (l <= 1) { clearInterval(t.current); sfx.boom(); say('Time is up! Go back to your seats.'); return 0; } return l - 1; }), 1000); sfx.whoosh(); };
  const found = Object.values(names).filter(Boolean).length;
  const cur = pk.fsw[sel];
  return (
    <div className="u-sent act-wrap">
      <Plan title="Find Someone Who" plan={{ goals: ['Students ask the unit’s target question many times to real classmates, with a reason: to fill their sheet.', 'Each “Yes” leads to one follow-up question, and the class report uses the third person.'], tips: ['Janken rule: only the winner asks; the loser immediately finds a new partner, so nobody waits.', 'One name per cell: students must talk to six different people.', 'Before asking, students guess one classmate for each cell (prediction adds purpose).', 'Print the sheet (no cutting) or students copy the grid into notebooks.'], steps: [['Model', '3 min', 'ALT and T1 model one exchange with a follow-up (A1 → B1 → A2 → B2).'], ['Mingle', '6–8 min', 'Start the timer. Students janken, ask, write names and notes.'], ['Report', '5 min', 'Tap a cell; volunteers report with the frame, e.g. “Ken has climbed Mt. Tsukuba. He went there last spring.”'], ['Reflect', '2 min', 'Which answer surprised you? Why?']] }} />
      <HowTo id="fsw" grade={ctx.grade} />
      <Criteria purpose="Complete the sheet by finding real classmates for each cell, then tell the class something new." gap="Nobody knows which classmates fit each cell until they ask." build="Answers come from each student’s life; askers add their own follow-up question and the report is their own sentence." />
      <Dialogue lines={[['A', pk.fsw[0][1]], ['B', 'Yes! / No, sorry.'], ['A', 'Really? When? / Why?'], ['B', '(own answer)'], ['A', 'Thank you! (writes the name)'], ['B', 'Your turn: janken!']]} />
      <div className="u-row"><button className="u-btn u-main u-big-btn" disabled={left > 0} onClick={start}>⏱️ Start mingle</button><label className="u-sel">Time <select value={mins} onChange={e => setMins(+e.target.value)}>{[4, 6, 8, 10].map(m => <option key={m} value={m}>{m} min</option>)}</select></label><button className="u-btn" onClick={() => window.print()}>🖨️ Print the sheet</button></div>
      {left > 0 && <p className="la-q">⏱️ {Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</p>}
      <div className="jh-fsw bk-print-fsw">
        {pk.fsw.map(([what, q], i) => (
          <button key={i} className={'jh-cell' + (sel === i ? ' on' : '') + (names[i] ? ' done' : '')} onClick={() => { setSel(i); say(q); }}>
            <small>Find someone who…</small><b>{what}</b><span className="jh-qq">“{q}”</span>{names[i] ? <em>✅ {names[i]}</em> : <em className="jh-line">Name: ________</em>}
          </button>
        ))}
      </div>
      {cur && (
        <div className="la-layer">
          <h3>📣 Report: who did you find?</h3>
          <input className="act-input" value={names[sel] || ''} onChange={e => setNames({ ...names, [sel]: e.target.value })} placeholder="Classmate’s name (e.g. Ken)" aria-label="Classmate's name" />
          <p className="act-report">{fswReport(cur, names[sel] || '___')}</p>
          <p className="u-muted">Add one more sentence from your follow-up: “He / She ___.”</p>
          <div className="u-row"><button className="u-btn" onClick={() => say(fswReport(cur, names[sel] || 'Someone'))}>🔊 Read it</button></div>
        </div>
      )}
      <div className="u-row"><button className="u-btn" disabled={!found} onClick={() => ctx.finish(found, pk.fsw.length, { title: found + ' classmates found!' })}>Finish</button></div>
    </div>
  );
}

/* =====================================================================
   2. 🗳️ Opinion Line: vote → reasons → re-vote (the class decides)
   ===================================================================== */
export function OpinionLine({ ctx }: { ctx: GameCtx }) {
  const pk = useMemo(() => packFor(ctx), [ctx]);
  const [phase, setPhase] = useState<'think' | 'vote1' | 'reasons' | 'vote2'>('think'); const [v1, setV1] = useState<number[]>([0, 0, 0, 0]); const [v2, setV2] = useState<number[]>([0, 0, 0, 0]); const [rs, setRs] = useState<number[]>([0, 0, 0, 0]);
  if (!pk) return <p className="u-msg">This activity is for JHS units.</p>;
  const O = pk.op.o; const bump = (a: number[], set: (x: number[]) => void, i: number) => { const c = a.slice(); c[i]++; set(c); sfx.coin(); };
  const top = (a: number[]) => a.indexOf(Math.max(...a)); const tot = (a: number[]) => a.reduce((x, y) => x + y, 0);
  const moved = phase === 'vote2' && tot(v2) ? O.map((_, i) => v2[i] - v1[i]) : [];
  return (
    <div className="u-sent act-wrap">
      <Plan title="Opinion Line" plan={{ goals: ['The class makes a real decision together, using the unit’s grammar to give reasons.', 'Students listen to classmates’ reasons and may change their mind (that shows real listening).'], tips: ['Think time first: every student writes their choice and one reason in their notebook.', 'Students stand in the corner/line for their choice; one student taps the count.', 'Each group must give at least one reason with the frame before the re-vote.', 'Useful phrases: “I agree because…”, “That’s a good point, but…”'], steps: [['Think', '2 min', 'Read the situation. Choose and write one reason.'], ['Vote 1', '1 min', 'Stand on the line / in corners. Count.'], ['Reasons', '6 min', 'Groups share reasons; tap 💬 for each reason heard.'], ['Vote 2', '1 min', 'Vote again. Did anyone change? Why?'], ['Decide', '2 min', 'The class decision: write one sentence each.']] }} />
      <HowTo id="opinion" grade={ctx.grade} />
      <Criteria purpose="The class makes a real decision together." gap="Nobody knows classmates’ choices and reasons until they speak." build="Each student chooses, gives their own reason, and may change their mind after listening." />
      <p className="la-q">{pk.op.s} <button className="u-btn" onClick={() => say(pk.op.s)}>🔊</button></p>
      <p className="u-center"><b>Frame:</b> {pk.op.f}</p>
      <div className="la-chips">{(['think', 'vote1', 'reasons', 'vote2'] as const).map((p, i) => <button key={p} className={'u-chip' + (phase === p ? ' on' : '')} onClick={() => setPhase(p)}>{i + 1}. {{ think: '🤔 Think', vote1: '🗳️ Vote', reasons: '💬 Reasons', vote2: '🔁 Vote again' }[p]}</button>)}</div>
      <div className="jh-ops">{O.map((o, i) => (
        <button key={o} className="jh-op" onClick={() => phase === 'vote1' ? bump(v1, setV1, i) : phase === 'reasons' ? bump(rs, setRs, i) : phase === 'vote2' ? bump(v2, setV2, i) : say(o)}>
          <b>{o}</b>
          {phase !== 'think' && <span>🗳️ {v1[i]}{phase === 'vote2' ? ` → ${v2[i]}` : ''}</span>}
          {(phase === 'reasons' || phase === 'vote2') && <span>💬 {rs[i]} reasons</span>}
        </button>
      ))}</div>
      {phase === 'think' && <p className="u-center u-muted">Everyone: choose one and write one reason in your notebook. 自分の考えと理由を書こう。</p>}
      {phase === 'reasons' && <div className="la-layer"><p>Each group gives a reason with the frame. Tap the option for each reason you hear.</p><div className="la-chips">{['I agree because…', 'That’s a good point, but…', 'I think so, too.', 'I don’t think so, because…'].map(x => <button key={x} className="u-chip" onClick={() => say(x)}>{x}</button>)}</div></div>}
      {phase === 'vote2' && tot(v2) > 0 && <div className="la-layer"><p className="act-report">Our class decision: {O[top(v2)]}!</p><p>{moved.some(m => m !== 0) ? `Some classmates changed their minds (${O.map((o, i) => (moved[i] ? `${o} ${moved[i] > 0 ? '+' : ''}${moved[i]}` : '')).filter(Boolean).join(', ')}). Ask them: “Why did you change?”` : 'Nobody changed their mind. Which reason was the strongest?'}</p></div>}
      <div className="u-row"><button className="u-btn" onClick={() => { setV1([0, 0, 0, 0]); setV2([0, 0, 0, 0]); setRs([0, 0, 0, 0]); setPhase('think'); }}>Reset</button><button className="u-btn" disabled={!tot(rs)} onClick={() => ctx.finish(Math.min(tot(rs), 6), 6, { title: tot(rs) + ' reasons shared!' })}>Finish</button></div>
    </div>
  );
}

/* =====================================================================
   3. 🔥 Hot Seat: one student answers, teams complete question missions
   ===================================================================== */
export function HotSeat({ ctx }: { ctx: GameCtx }) {
  const pk = useMemo(() => packFor(ctx), [ctx]);
  const [done, setDone] = useState<Record<number, number>>({}); const [team, setTeam] = useState(0); const [pts, setPts] = useState([0, 0]); const [left, setLeft] = useState(0); const [fu, setFu] = useState(0); const [rounds, setRounds] = useState(0); const t = useRef<any>(null);
  useEffect(() => () => clearInterval(t.current), []);
  if (!pk) return <p className="u-msg">This activity is for JHS units.</p>;
  const start = () => { setDone({}); setFu(0); setLeft(120); clearInterval(t.current); t.current = setInterval(() => setLeft(l => { if (l <= 1) { clearInterval(t.current); sfx.boom(); say('Time! Thank you, hot seat!'); setRounds(r => r + 1); return 0; } if (l <= 5) sfx.tick(); return l - 1; }), 1000); };
  const score = (n: number) => { setPts(p => p.map((v, i) => (i === team ? v + n : v))); sfx.coin(); setTeam(x => 1 - x); };
  return (
    <div className="u-sent act-wrap">
      <Plan title="Hot Seat" plan={{ goals: ['Many real questions with the unit grammar to one classmate whose answers nobody knows.', 'Follow-up questions show real listening.'], tips: ['The hot-seat student may answer “That’s a secret!” once.', 'A question only scores if it is correct and the class did not know the answer.', 'Follow-ups (“Why?”, “When?”, “Really? How…?”) score a bonus point.', 'Rotate every 2 minutes so many students sit in the seat.'], steps: [['Model', '2 min', 'ALT sits in the hot seat; T1 asks two mission questions and a follow-up.'], ['Hot seat', '2 min', 'One student sits. Teams take turns asking.'], ['Score', 'live', 'Tap the mission when a correct question is asked; tap “Follow-up” for a bonus.'], ['Report', '2 min', 'Each team reports one new fact: “Yui has been to Okinawa.”']] }} />
      <HowTo id="hotseat" grade={ctx.grade} />
      <Criteria purpose="Find out as much as possible about the hot-seat classmate." gap="Only the hot-seat student knows the answers." build="Teams choose what to ask and follow up; the hot-seat student answers about their own life." />
      <Dialogue lines={[['A', pk.hot[0]], ['B', '(hot seat: true answer)'], ['A', 'Really? Why? / When?'], ['B', '(more detail)']]} />
      <div className="la-score"><span className={team === 0 ? 'jh-turn' : ''}>🔴 Team A: {pts[0]}</span><span className={team === 1 ? 'jh-turn' : ''}>🔵 Team B: {pts[1]}</span></div>
      <div className={'la-timer' + (left === 0 && rounds ? ' switch' : '')}>{left > 0 ? <><span className="la-big">🔥 Hot seat!</span><b>{left}s</b></> : rounds ? '🔄 New hot seat!' : '🪑 Choose the hot-seat student'}</div>
      <div className="u-row"><button className="u-btn u-main u-big-btn" disabled={left > 0} onClick={start}>▶ Start 2 minutes</button></div>
      <h3 className="u-center">🎯 Question missions</h3>
      <div className="jh-ops">{pk.hot.map((q, i) => <button key={i} className={'jh-op' + (done[i] ? ' done' : '')} disabled={!left} onClick={() => { setDone({ ...done, [i]: (done[i] || 0) + 1 }); score(1); }}><b>{q}</b><span>{done[i] ? '✅ ×' + done[i] : '+1'}</span></button>)}
        <button className="jh-op bonus" disabled={!left} onClick={() => { setFu(f => f + 1); score(1); }}><b>💡 Follow-up question</b><span>Why? / When? / How? (+1) ×{fu}</span></button></div>
      <div className="u-row"><button className="u-btn" disabled={!rounds} onClick={() => ctx.finish(Math.max(...pts), Math.max(1, pts[0] + pts[1]), { title: pts[0] === pts[1] ? 'It’s a tie!' : pts[0] > pts[1] ? 'Team A wins!' : 'Team B wins!' })}>Finish</button></div>
    </div>
  );
}

/* =====================================================================
   4. 🔍 Spot the Difference Talk: A and B peek at different rooms, then talk
   ===================================================================== */
function makeRooms() {
  const pick = ROOM.slice().sort(() => Math.random() - 0.5).slice(0, 12);
  const A = pick.slice(0, 9).map(([w, p]) => ({ w, p, n: 1 + Math.floor(Math.random() * 3) }));
  const B = A.map(x => ({ ...x })); const idx = [0, 1, 2, 3, 4, 5, 6, 7, 8].sort(() => Math.random() - 0.5).slice(0, 3);
  idx.forEach((i, k) => { if (k === 0) { const [w, p] = pick[9 + k]; B[i] = { w, p, n: A[i].n }; } else B[i] = { ...A[i], n: A[i].n === 3 ? 1 : A[i].n + 1 }; });
  return { A, B, diff: idx };
}
export function SpotDiff({ ctx }: { ctx: GameCtx }) {
  const [R, setR] = useState(makeRooms); const [peek, setPeek] = useState<'' | 'A' | 'B'>(''); const [found, setFound] = useState<Record<number, boolean>>({}); const [reveal, setReveal] = useState(false); const [rounds, setRounds] = useState(0); const t = useRef<any>(null);
  useEffect(() => () => clearTimeout(t.current), []);
  const jhs = ctx.grade >= 7;
  const look = (who: 'A' | 'B') => { setPeek(who); sfx.flip(); clearTimeout(t.current); t.current = setTimeout(() => setPeek(''), ctx.relax ? 12000 : 7000); };
  /* 🧸 Dec 2026: a clay bedroom (Google Flow) with a clay cubby shelf; each cubby holds the word's picture n times */
  const shelf = (cells: any) => <div className="jh-clayroom" style={{ backgroundImage: `url("${CLAY}room.webp")` }}>{cells}</div>;
  const grid = (g: any[]) => shelf(<div className="jh-room">{g.map((x, i) => <button key={i} className={'jh-rc jh-cubby' + (reveal && R.diff.includes(i) ? ' diff' : '') + (found[i] ? ' found' : '')} onClick={() => { if (reveal || peek) return; setFound({ ...found, [i]: !found[i] }); }}><span className="jh-items">{Array.from({ length: x.n }, (_, k) => <VocabularyEmoji key={k} word={x.w} p={x.p} className="jh-pic" />)}</span><small>{x.n} {x.n > 1 ? (/(s|sh|ch|x)$/.test(x.w) ? x.w + 'es' : x.w + 's') : x.w}</small></button>)}</div>);
  const q = jhs ? ['Is there a ___ in your room?', 'How many ___s are there?', 'Are there two ___s?'] : ['Do you have a ___?', 'How many ___s?', 'Is it a ___?'];
  return (
    <div className="u-sent act-wrap">
      <Plan title="Spot the Difference Talk" plan={{ goals: ['Partners ask and answer about pictures only they can see, to find 3 differences.', jhs ? 'Target: There is / There are, How many…?' : 'Target: Do you have…? How many…?'], tips: ['Partner B looks away while A peeks (7 seconds), then swap. Peek again if needed.', 'No pointing at the screen: only English!', 'When you think you found a difference, tap that square (no peeking).', 'Pairs on one tablet, or the whole class on TV with two volunteers.'], steps: [['Model', '2 min', 'ALT and T1 model: “Is there a cat in your room?” “Yes, there is. There are two cats.”'], ['Peek', '30 s', 'A peeks, then B peeks.'], ['Talk', '4 min', 'Ask and answer to find 3 differences; tap the squares.'], ['Check', '1 min', 'Press Check. Report one difference: “In my room there is a lamp, but in Ken’s room there is a guitar.”']] }} />
      <HowTo id="spotdiff" grade={ctx.grade} />
      <Criteria purpose="Find the 3 differences between the two rooms." gap="Each partner only sees their own room." build="Partners choose their own questions and describe their room in their own words." />
      <Dialogue lines={jhs ? [['A', 'Is there a cat in your room?'], ['B', 'Yes, there is.'], ['A', 'How many cats are there?'], ['B', 'There are two cats.'], ['A', 'Oh! In my room, there is one cat. That’s a difference!']] : [['A', 'Do you have a cat?'], ['B', 'Yes, I do.'], ['A', 'How many cats?'], ['B', 'Two cats.'], ['A', 'Oh! I have one cat. Different!']]} />
      <div className="u-row"><button className="u-btn u-main" onClick={() => look('A')}>🅰️ A: peek (B looks away!)</button><button className="u-btn u-main" onClick={() => look('B')}>🅱️ B: peek (A looks away!)</button></div>
      {peek ? <div className="la-layer"><h3>{peek === 'A' ? '🅰️ Room A' : '🅱️ Room B'} — remember it!</h3>{grid(peek === 'A' ? R.A : R.B)}</div>
        : reveal ? <div className="jh-two"><div><h3>🅰️ Room A</h3>{grid(R.A)}</div><div><h3>🅱️ Room B</h3>{grid(R.B)}</div></div>
          : <div className="la-layer"><h3>🙈 Talk to find 3 differences. Tap the squares where you think they are.</h3>{shelf(<div className="jh-room">{R.A.map((_, i) => <button key={i} className={'jh-rc jh-cubby' + (found[i] ? ' found' : '')} onClick={() => setFound({ ...found, [i]: !found[i] })}>{found[i] ? '❗' : '❓'}</button>)}</div>)}<div className="la-chips">{q.map(x => <button key={x} className="u-chip" onClick={() => say(x.replace('___', 'cat'))}>{x}</button>)}</div></div>}
      <div className="u-row">{!reveal ? <button className="u-btn u-main u-big-btn" onClick={() => { setReveal(true); setPeek(''); setRounds(r => r + 1); const ok = R.diff.filter(i => found[i]).length; if (ok === 3) sfx.win(); else sfx.good(); say(ok === 3 ? 'Perfect! You found all three!' : `You found ${ok}!`); }}>✅ Check</button> : <><p className="act-report">You found {R.diff.filter(i => found[i]).length} of 3!</p><button className="u-btn u-main" onClick={() => { setR(makeRooms()); setFound({}); setReveal(false); }}>🔄 New rooms</button></>}</div>
      <div className="u-row"><button className="u-btn" disabled={!rounds} onClick={() => ctx.finish(R.diff.filter(i => found[i]).length, 3, { title: 'Great detectives!' })}>Finish</button></div>
    </div>
  );
}

export const JHS_ACTS: Record<string, (p: { ctx: GameCtx }) => any> = { fsw: FindSomeone, opinion: OpinionLine, hotseat: HotSeat, spotdiff: SpotDiff };
