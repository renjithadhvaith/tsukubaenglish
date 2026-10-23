// @ts-nocheck -- checked by Unit Arcade tests; skip strict type rules for this page
/* Statistics guide: plain-language explanations with worked examples, live readings of the
   class's own numbers, and a mini calculator so teachers can see how each number is made. */
import { useState } from 'react';
import './statsguide.css';

const r0 = (x: number) => Math.round(x);
const r1 = (x: number) => Math.round(x * 10) / 10;
const meanOf = (a: number[]) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
const medianOf = (a: number[]) => { if (!a.length) return 0; const s = a.slice().sort((x, y) => x - y); const m = Math.floor(s.length / 2); return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const sdOf = (a: number[]) => { if (a.length < 2) return 0; const m = meanOf(a); return Math.sqrt(a.reduce((t, x) => t + (x - m) ** 2, 0) / (a.length - 1)); };
const qOf = (a: number[], q: number) => { if (!a.length) return 0; const s = a.slice().sort((x, y) => x - y); const i = (s.length - 1) * q; const lo = Math.floor(i), hi = Math.ceil(i); return s[lo] + (s[hi] - s[lo]) * (i - lo); };

function Box({ title, ja, children, open: o0 }: { title: string; ja?: string; children: any; open?: boolean }) {
  const [open, setOpen] = useState(!!o0);
  return (
    <div className={'sgd-box' + (open ? ' open' : '')}>
      <button className="sgd-head" onClick={() => setOpen(x => !x)} aria-expanded={open}><span>{title}</span>{ja && <small lang="ja">{ja}</small>}<i aria-hidden="true">{open ? '−' : '+'}</i></button>
      {open && <div className="sgd-body">{children}</div>}
    </div>
  );
}
const Ex = ({ children }: { children: any }) => <div className="sgd-ex"><b>Example</b> {children}</div>;
const Do = ({ children }: { children: any }) => <p className="sgd-do">👩‍🏫 <b>What to do:</b> {children}</p>;

/** Mini calculator: type scores, see every number worked out step by step. */
function Calc() {
  const [txt, setTxt] = useState('40 70 80 90 100');
  const a = txt.split(/[\s,、，]+/).map(Number).filter(x => !isNaN(x) && x >= 0 && x <= 100);
  const s = a.slice().sort((x, y) => x - y); const m = meanOf(a); const md = medianOf(a); const sd = sdOf(a);
  return (
    <div className="sgd-calc">
      <label>Type some scores (%), separated by spaces <input value={txt} onChange={e => setTxt(e.target.value)} inputMode="numeric" /></label>
      {a.length >= 2 ? <ol>
        <li><b>Sorted:</b> {s.join(', ')}</li>
        <li><b>Mean</b> = ({a.join(' + ')}) ÷ {a.length} = {a.reduce((x, y) => x + y, 0)} ÷ {a.length} = <b>{r1(m)}%</b></li>
        <li><b>Median</b> = the middle of the sorted list{s.length % 2 ? '' : ' (two middles, so take halfway)'} = <b>{r1(md)}%</b></li>
        <li><b>SD</b> ≈ <b>{r1(sd)}</b>: on average, a score is about {r0(sd)} points away from {r0(m)}%.</li>
        <li><b>IQR</b> (middle half) = {r1(qOf(a, 0.25))}% to {r1(qOf(a, 0.75))}%: the middle 50% of scores are in this range.</li>
        <li>{m < md - 5 ? '➡️ Mean is lower than the median: a few low scores pull it down.' : m > md + 5 ? '➡️ Mean is higher than the median: a few very high scores pull it up.' : sd > 25 ? '➡️ Mean and median are close, but the spread is very wide: there may be two groups (strong and struggling). Look at the bar chart.' : '➡️ Mean and median are close: no extreme scores.'}</li>
      </ol> : <p className="u-small">Type at least 2 numbers from 0 to 100.</p>}
      <p className="u-small">Try: <button className="u-chip" onClick={() => setTxt('40 70 80 90 100')}>one low score</button> <button className="u-chip" onClick={() => setTxt('75 78 80 82 85')}>very even class</button> <button className="u-chip" onClick={() => setTxt('20 30 35 85 90 95')}>two groups</button></p>
    </div>
  );
}

/** Live reading of the class's own numbers. */
function Live({ p, words }: { p: number[]; words: any[] }) {
  if (!p.length) return <p className="u-small">No finished games yet in this period. Play a few games with a student account first.</p>;
  const m = meanOf(p), md = medianOf(p), sd = sdOf(p), q1 = qOf(p, 0.25), q3 = qOf(p, 0.75);
  const low = p.filter(x => x < 60).length; const high = p.filter(x => x >= 90).length;
  const sdTxt = sd < 10 ? 'very even: most games score about the same.' : sd <= 20 ? 'a normal spread for a mixed class.' : 'wide: the class has quite different levels (or some games were much harder).';
  const good = words.filter(w => !isNaN(w.d) && w.d >= 0.3).length; const neg = words.filter(w => !isNaN(w.d) && w.d < 0);
  return (
    <ul className="sgd-live">
      <li>📊 <b>{p.length}</b> finished games. A typical game scores <b>{r0(md)}%</b> (median); the average is <b>{r0(m)}%</b> (mean).</li>
      <li>📏 Spread (SD) = <b>{r0(sd)}</b>: {sdTxt}</li>
      <li>🎯 The middle half of games scored between <b>{r0(q1)}%</b> and <b>{r0(q3)}%</b>{q3 - q1 <= 20 ? ' (a narrow range: similar levels).' : ' (a wide range).'}</li>
      <li>🟥 <b>{low}</b> games ({r0(low / p.length * 100)}%) scored below 60%. 🟩 <b>{high}</b> games ({r0(high / p.length * 100)}%) scored 90% or more.{high / p.length > 0.6 ? ' Most games are very easy now: try harder games or turn off Relax mode.' : low / p.length > 0.3 ? ' Many games are hard: review the hardest words before playing again.' : ''}</li>
      {words.length > 0 && <li>🔤 {good} words are good test words (discrimination ≥ 0.3).{neg.length ? ` ⚠️ Check: ${neg.slice(0, 5).map(w => w.w).join(', ')} (strong students miss these more).` : ''}</li>}
    </ul>
  );
}

export function StatsGuide({ topic, p, words }: { topic: 'overview' | 'students' | 'words' | 'games' | 'activity'; p?: number[]; words?: any[] }) {
  if (topic === 'overview') return (
    <div className="st-card sgd">
      <h2>📘 How to read these numbers <small lang="ja">（数字の見方）</small></h2>
      <Box title="🔎 Your class right now" ja="今のクラス" open><Live p={p || []} words={words || []} /></Box>
      <Box title="Mean (average) and median" ja="平均値と中央値">
        <p><b>Mean</b>: add all scores and divide by how many. <b>Median</b>: sort the scores and take the middle one.</p>
        <Ex>Five games: 40, 70, 80, 90, 100. Mean = 380 ÷ 5 = <b>76%</b>. Median = the middle one = <b>80%</b>. The one low score (40) pulls the mean down, but not the median.</Ex>
        <Do>Use the <b>median</b> to describe a “typical” student. If the mean is much lower, a few students are struggling: find them in the Students tab.</Do>
      </Box>
      <Box title="Spread (SD, standard deviation)" ja="標準偏差（ばらつき）">
        <p>About how far a typical score is from the mean.</p>
        <Ex>Class A: 75, 78, 80, 82, 85 → SD ≈ 4 (everyone similar). Class B: 20, 30, 35, 85, 90, 95 → SD ≈ 34 (two very different groups). The means (80% and 59%) don’t tell you this, but the two classes need very different teaching!</Ex>
        <Do>Under 10: whole-class activities work well. 10–20: normal. Over 20: pair strong and weaker students, use Relax mode or easier games for some groups.</Do>
      </Box>
      <Box title="Middle half (IQR)" ja="四分位範囲（真ん中の半分）">
        <p>Sort the scores and cut them into four equal parts. The IQR is the range of the two middle parts: half of all games are inside it.</p>
        <Ex>IQR 70–90% means: a quarter of games scored below 70%, a quarter above 90%, and half between 70 and 90.</Ex>
        <Do>A narrow IQR (e.g. 80–90) means the class is at a similar level. A wide one (e.g. 40–90) means mixed levels.</Do>
      </Box>
      <Box title="Word accuracy" ja="単語の正答率">
        <p>Every single answer (each tap) counts. Accuracy = correct answers ÷ all answers.</p>
        <Ex>A student answers 20 words and gets 16 right → 80%.</Ex>
        <Do>About 70–85% is the best practice zone. Above 95%: too easy, move on. Below 60%: too hard, re-teach first.</Do>
      </Box>
      <Box title="Score distribution (the bar chart)" ja="得点の分布">
        <p>Each bar counts how many games scored in that range.</p>
        <Ex>One tall bar on the right = the class has mastered it. Two humps (left and right) = two groups. A long tail on the left = a few students need help.</Ex>
      </Box>
      <Box title="Hardest words and the 20% rule" ja="一番むずかしい単語">
        <p>A few words usually cause most mistakes.</p>
        <Ex>If 20% of the words cause 60% of the mistakes, re-teaching just those words fixes most of the problem.</Ex>
        <Do>Review the 🔥 words at the start of the next lesson (Flashcards or Listen &amp; Pick), then play again.</Do>
      </Box>
      <Box title="Most improved" ja="一番伸びた生徒">
        <p>Average of a student’s last 5 games minus the average of their first 5 games (students with 6+ games).</p>
        <Ex>First five: 50, 60, 55, 65, 70 (mean 60). Last five: 80, 75, 85, 90, 80 (mean 82). Improvement = <b>+22 points</b>.</Ex>
        <Do>Praise effort, not only high scores: “Hana improved the most this week!”</Do>
      </Box>
      <Box title="🧮 Try it yourself: mini calculator" ja="自分で計算してみよう"><Calc /></Box>
    </div>
  );
  const T: Record<string, { t: string; ja: string; body: any }> = {
    students: { t: '📘 How to read the Students table', ja: '生徒一覧の見方', body: <>
      <p><b>Games</b> = finished games. <b>Mean / Median / Best</b> = that student’s scores. <b>Accuracy</b> = right answers ÷ all answers. <b>Trend</b> = last 5 games minus first 5 games.</p>
      <Ex>Taro: 8 games, mean 55%, median 70%, trend +15. → Most of his games are fine (median 70), but one or two very low games pull his mean down, and he is getting better. Tap his name to see which game was low.</Ex>
      <Ex>Mika: 12 games, mean 92%, accuracy 97%, trend 0. → The unit is too easy for her. Give her a harder game or a helper role.</Ex>
      <Do>Sort by Mean (tap the column) to find students below 60% (red). Students with very few games may simply need more practice time, not more help.</Do></> },
    words: { t: '📘 How to read the Words table', ja: '単語分析の見方', body: <>
      <p><b>Error %</b> = how often the word was answered wrong. <b>Students tried / missed</b> = how many different students answered it / got it wrong at least once.</p>
      <Ex>“Wednesday”: 40 answers, error 45%, 18 students tried, 12 missed → a whole-class problem. Re-teach it. “Glasses”: error 45% but only 2 students missed → those two students need help, not the class.</Ex>
      <p><b>Discrimination</b> (−1 to +1) compares the strongest 27% of students with the weakest 27%.</p>
      <Ex>Top group got “umbrella” right 9 of 10 times (0.9), bottom group 3 of 10 (0.3). Discrimination = 0.9 − 0.3 = <b>0.6</b> → a great word for checking understanding.</Ex>
      <Ex>Discrimination around 0 → everyone gets it right (too easy) or everyone gets it wrong (too hard). <b>Negative</b> (e.g. −0.2) → strong students miss it more! Often the picture is confusing (👓 “glasses” or “eyes”?) or the audio is unclear. Fix it with Edit words.</Ex>
      <Do>Use words with discrimination ≥ 0.3 for checks and quizzes. Fix ⚠️ words first.</Do></> },
    games: { t: '📘 How to read the Games & units tables', ja: 'ゲーム・単元別の見方', body: <>
      <p>Each row shows how many times it was played and the scores.</p>
      <Ex>Unit 3: Listen &amp; Pick median 90%, Spell Rescue median 55%. The students recognize the words when they hear them but can’t spell them yet. That’s normal: listening comes before writing.</Ex>
      <Do>Compare games inside the same unit to see which skill is weak (listening, reading, spelling, sentences). A low unit average after many plays means the unit needs re-teaching.</Do></> },
    activity: { t: '📘 How to read the Activity charts', ja: '利用状況の見方', body: <>
      <p>When students play: per day, per weekday and per hour.</p>
      <Ex>Most games on Tuesdays 10–11 → that’s your lesson. Many games at 19–21 on weekdays → students practise at home. Nothing on weekends → try a weekend Daily Challenge.</Ex>
      <Do>If home practice is low, give a small home mission (“Play 2 games before Friday”) and check this chart next week.</Do></> },
  };
  const x = T[topic]; if (!x) return null;
  return <div className="st-card sgd"><Box title={x.t} ja={x.ja}>{x.body}</Box></div>;
}
