/* 📖 Paper Peek Comics (v36, 2026-11). Text for each comic; the paper art lives in games/paperart.tsx (same id).
   Rules (same as the quiz files): every sentence is natural and at the grade's level (NH word list + unit words),
   each quiz question has exactly one right option, wrong options are clearly wrong.
   Comic 1: NH3 Unit 6 "What does it mean to be a global citizen?" — I wish …, If I were you, I would …,
   noun + that-clause, + review of the present perfect (Unit 2) and want + to (Unit 3). Our own story. */
export type ComicLine = { who: 'mei' | 'sora' | 'lina' | 'nar'; en: string; ja: string; x: number; y: number; w?: number; tail?: 'l' | 'r' | 'b' | 'n'; letter?: boolean };
export type ComicPanel = { id: string; size: 'wide' | 'sq'; lines: ComicLine[]; peek: { en: string; ja: string } };
export type ComicQ = { q: string; ja: string; right: string; wrong: string[] };
export type Comic = { id: string; gid: string; units: string[]; title: string; titleJa: string; blurb: string; panels: ComicPanel[]; quiz: ComicQ[]; talk: { frame: string; ja: string; ex: string }[] };

export const COMICS: Comic[] = [
  {
    id: 'backpack', gid: 'g9', units: ['u6', 'mix'],
    title: 'My Backpack Goes Overseas', titleJa: 'わたしのランドセル、海をわたる',
    blurb: 'Mei has an old school backpack. Where will it go?',
    panels: [
      { id: 'p1', size: 'wide', peek: { en: 'unused', ja: '未使用の、使われていない' }, lines: [
        { who: 'nar', en: 'Saturday morning in Tsukuba.', ja: '土曜日の朝、つくばで。', x: 2.5, y: 4, w: 30, tail: 'n' },
        { who: 'mei', en: 'I have had this backpack for nine years.', ja: 'このランドセル、9年間ずっと持っているの。', x: 34, y: 6, w: 31, tail: 'b' },
        { who: 'sora', en: 'Wow! It still looks new!', ja: 'わあ！まだ新しく見えるね！', x: 72, y: 10, w: 25, tail: 'b' },
      ] },
      { id: 'p2', size: 'sq', peek: { en: 'donate', ja: '寄付する' }, lines: [
        { who: 'mei', en: 'I don’t use it now. What should I do?', ja: '今はもう使っていないの。どうしたらいいかな？', x: 4, y: 4, w: 52, tail: 'b' },
        { who: 'sora', en: 'If I were you, I would donate it.', ja: 'ぼくが君なら、寄付するよ。', x: 44, y: 30, w: 52, tail: 'b' },
      ] },
      { id: 'p3', size: 'sq', peek: { en: 'supply', ja: '必需品、用品' }, lines: [
        { who: 'mei', en: 'Look! This is a group that sends school supplies overseas.', ja: '見て！これは学用品を海外に送っている団体だよ。', x: 4, y: 4, w: 60, tail: 'b' },
        { who: 'sora', en: 'Let’s send a letter with it!', ja: 'いっしょに手紙も送ろうよ！', x: 50, y: 72, w: 46, tail: 'n' },
      ] },
      { id: 'p4', size: 'wide', peek: { en: 'overseas', ja: '海外へ' }, lines: [
        { who: 'nar', en: 'The backpack went on a long trip across the sea.', ja: 'ランドセルは、海をこえる長い旅に出た。', x: 2.5, y: 4, w: 40, tail: 'n' },
      ] },
      { id: 'p5', size: 'sq', peek: { en: 'in the open air', ja: '屋外で' }, lines: [
        { who: 'nar', en: 'In Lina’s town, children often study in the open air.', ja: 'リナの町では、子どもたちはよく外で勉強する。', x: 4, y: 3, w: 62, tail: 'n' },
        { who: 'lina', en: 'I wish I had pens and notebooks.', ja: 'ペンとノートがあればいいのになあ。', x: 3, y: 33, w: 46, tail: 'r' },
      ] },
      { id: 'p6', size: 'sq', peek: { en: 'ready', ja: '用意ができて' }, lines: [
        { who: 'lina', en: 'A backpack from Japan! There is a letter, too!', ja: '日本からのランドセル！手紙も入ってる！', x: 4, y: 4, w: 56, tail: 'b' },
        { who: 'lina', en: 'Now I’m ready for school!', ja: 'これで学校の準備ができた！', x: 62, y: 3, w: 35, tail: 'n' },
      ] },
      { id: 'p7', size: 'wide', peek: { en: 'abroad', ja: '外国に、海外に' }, lines: [
        { who: 'lina', letter: true, en: 'Dear Mei, thank you so much! I wish I could meet you someday. I want to be a teacher in the future. — Lina', ja: 'メイへ　本当にありがとう！いつか会えたらいいのにな。わたしは将来、先生になりたいです。リナより', x: 3, y: 6, w: 36, tail: 'n' },
        { who: 'mei', en: 'She has never been to Japan. I want to go abroad and meet her!', ja: 'リナは日本に来たことがないんだ。わたしが外国に行って会いたいな！', x: 60, y: 6, w: 37, tail: 'b' },
      ] },
      { id: 'p8', size: 'wide', peek: { en: 'connect', ja: '結びつける、つなぐ' }, lines: [
        { who: 'mei', en: 'Many things that we use every day come from overseas.', ja: 'わたしたちが毎日使う多くのものは、海外から来ているんだね。', x: 3, y: 5, w: 36, tail: 'b' },
        { who: 'sora', en: 'And now your backpack is overseas, too!', ja: 'そして今は、君のランドセルも海外にあるね！', x: 62, y: 5, w: 34, tail: 'b' },
        { who: 'mei', en: 'We are all connected.', ja: 'わたしたちはみんな、つながっているんだね。', x: 38, y: 74, w: 28, tail: 'n' },
      ] },
    ],
    quiz: [
      { q: 'How long has Mei had her backpack?', ja: 'メイはどれくらいの間ランドセルを持っている？', right: 'For nine years.', wrong: ['Since last week.', 'For three days.', 'Since she was twelve.'] },
      { q: 'If I ___ you, I would donate it.', ja: '「ぼくが君なら、寄付するよ。」', right: 'were', wrong: ['am', 'is', 'be'] },
      { q: 'What does the group send overseas?', ja: 'その団体は海外に何を送っている？', right: 'School supplies.', wrong: ['Winter coats.', 'Bikes.', 'Japanese food.'] },
      { q: 'Lina wishes she ___ pens and notebooks.', ja: 'リナはペンとノートがあればいいのにと思っている。', right: 'had', wrong: ['has', 'have', 'having'] },
      { q: 'Many things ___ we use every day come from overseas.', ja: '毎日使う多くのもの', right: 'that', wrong: ['who', 'where', 'when'] },
    ],
    talk: [
      { frame: 'I wish I could ___.', ja: '〜できたらいいのに。', ex: 'I wish I could speak five languages.' },
      { frame: 'If I had an unused backpack, I would ___.', ja: '使っていないランドセルがあったら、〜するだろう。', ex: 'If I had an unused backpack, I would donate it.' },
      { frame: 'What would you do if you could meet Lina? — I would ___.', ja: 'リナに会えたら何をする？', ex: 'I would show her Mount Tsukuba.' },
    ],
  },
];

export function comicsFor(gid: string, uid: string): Comic[] {
  return COMICS.filter(c => c.gid === gid && (c.units.includes(uid) || uid === 'mix'));
}
/** every line the comic says (for the voice notebook: voice-lines-v36.tsv) */
export function comicLines(c: Comic): string[] {
  const out: string[] = [c.title];
  c.panels.forEach(p => { p.lines.forEach(l => out.push(l.en.replace(/\s+—\s+Lina$/, ''))); out.push(p.peek.en); });
  c.quiz.forEach(q => out.push(q.q.includes('___') ? q.q.replace('___', q.right) : q.right)); // what the quiz says after an answer
  c.talk.forEach(t => out.push(t.ex));
  return out;
}
