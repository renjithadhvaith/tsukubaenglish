/* 🗺️ Tsukuba English World Gateway — the destination registry (Nov 2026).
   The Gateway is the entrance view of the Learning Universe (#/universe): a paper pop-up map of what ALREADY exists,
   never a copy of it. This file is pure (no React, no DOM, no storage): the map hands it a snapshot of real facts (open
   grades, lock state, stars recorded on this device, the Learning Universe's own counts) and gets back six
   destinations, each pointing at a real route or a real opener.
   - Every route is one Arcade.tsx's Shell already understands (tested in gatewayDestinations.test.ts).
   - Locks come from the existing switches only: universeVisible() (home#universe) for the three 🌌 places, the grade
     and unit locks for the Library, the Fun Zone's own grade rule for the Fun Zone. No new lock rows or settings.
   - A place that is not open lies folded flat (it has not popped up) with a bilingual note and NO links.
   - Status lines are counts of things that exist or were recorded on this device. They never claim mastery. */

export type DestId = 'home' | 'library' | 'arcade' | 'rivers' | 'discovery' | 'map';

export type Bi = { en: string; ja: string };

export type GatewayAction =
  | { kind: 'route'; route: string }
  | { kind: 'funzone' }
  | { kind: 'comic'; which: 'day' | 'planet' | 'house' | 'koi' | 'kakashi' };

export interface GatewayLink extends Bi {
  id: string;
  emoji: string;
  action: GatewayAction;
}

export interface DestinationMeta extends Bi {
  id: DestId;
  emoji: string;
  /** one short line: what you do there */
  tagline: Bi;
  /** what Gama-chan says when he arrives (short, friendly) */
  gama: Bi;
  /** uses the 🌌 Learning Universe switch (home#universe) */
  universe: boolean;
}

export const DESTINATIONS: readonly DestinationMeta[] = [
  {
    id: 'home', emoji: '⛰️', en: 'Home Village', ja: 'ホームの村', universe: false,
    tagline: { en: "Tsunagi's farmhouse at the foot of Mount Tsukuba, where every journey starts: back to the Home page.", ja: 'つくば山のふもと、ツナギの家。ホームにもどれるよ。' },
    gama: { en: 'Tsunagi says hello!', ja: 'ツナギがまってるよ！' },
  },
  {
    id: 'library', emoji: '📚', en: 'Learning Library', ja: 'まなびの図書館', universe: false,
    tagline: { en: 'Grades, units, words and clay comics. Choose a book, then a unit.', ja: '学年・ユニット・ことば・コミック。本をえらんでユニットへ。' },
    gama: { en: 'So many books!', ja: '本がいっぱい！' },
  },
  {
    id: 'arcade', emoji: '🏮', en: 'Festival Arcade', ja: 'おまつりゲーム', universe: false,
    tagline: { en: 'Fun Zone games, The Schwa Heist and Little Number World, all built from your words.', ja: 'ファンゾーン、シュワ・ハイスト、リトル・ナンバー・ワールド。' },
    gama: { en: "Let's play!", ja: 'あそぼう！' },
  },
  {
    id: 'rivers', emoji: '🐸', en: 'Learning Rivers', ja: 'まなびの川', universe: true,
    tagline: { en: 'Follow Gama-chan along rivers that carry one skill from grade to grade.', ja: 'ガマちゃんと川をたどろう。学年をこえてつながるよ。' },
    gama: { en: 'This is my river!', ja: 'ぼくの川だよ！' },
  },
  {
    id: 'discovery', emoji: '🔬', en: 'Discovery Hut', ja: 'はっけん小屋', universe: true,
    tagline: { en: 'Hidden English: the little mysteries inside everyday words.', ja: 'ことばにかくれた英語のふしぎを見つけよう。' },
    gama: { en: 'A mystery!', ja: 'ふしぎ発見！' },
  },
  {
    id: 'map', emoji: '🧭', en: "Explorer's Lookout", ja: 'たんけん見はらし台', universe: true,
    tagline: { en: 'See the whole curriculum from above: every unit, every skill, how they link.', ja: 'カリキュラム全体を上から見よう。' },
    gama: { en: 'I can see everything!', ja: 'ぜんぶ見える！' },
  },
] as const;

export const DEST_IDS: readonly DestId[] = DESTINATIONS.map(d => d.id);
export const destMeta = (id: DestId): DestinationMeta => DESTINATIONS.find(d => d.id === id) as DestinationMeta;

/** How the experiences really connect (each one is true in the app today). The map draws the way between them. */
export interface Connection extends Bi {
  from: DestId;
  to: DestId;
  /** river = they lie on the same water; path = a footpath (with stepping stones where it crosses the river) */
  kind: 'river' | 'path';
}
export const CONNECTIONS: readonly Connection[] = [
  { from: 'home', to: 'library', kind: 'path', en: 'Pick your grade on Home and you are in the Library.', ja: 'ホームで学年をえらぶと図書館へ。' },
  { from: 'home', to: 'arcade', kind: 'path', en: 'The Fun Zone and Number World start from Home.', ja: 'ファンゾーンはホームから。' },
  { from: 'library', to: 'arcade', kind: 'path', en: "Every unit's words become its games.", ja: 'ユニットのことばがゲームになるよ。' },
  { from: 'library', to: 'rivers', kind: 'river', en: 'Units are the stepping stones of each river.', ja: 'ユニットは川のとび石。' },
  { from: 'rivers', to: 'discovery', kind: 'path', en: 'The units along each river hold Hidden English mysteries.', ja: '川ぞいのユニットにふしぎがかくれているよ。' },
  { from: 'rivers', to: 'map', kind: 'river', en: "Each river is one path across the Explorer's map.", ja: '川は地図の上の一本の道。' },
  { from: 'discovery', to: 'library', kind: 'path', en: 'Each mystery links back to the unit where you met the words.', ja: 'ふしぎからユニットへもどれる。' },
  { from: 'map', to: 'library', kind: 'path', en: 'Every unit on the map leads back to its real unit page.', ja: '地図のユニットから本物のユニットへ行けるよ。' },
  { from: 'map', to: 'discovery', kind: 'path', en: 'The map marks which units hide a mystery.', ja: '地図でふしぎのあるユニットがわかる。' },
] as const;

export const connectionsOf = (id: DestId): Connection[] => CONNECTIONS.filter(c => c.from === id || c.to === id);

/** What the Gateway knows right now. All facts come from existing sources (see WorldGateway.tsx). */
export interface GatewayFacts {
  /** universeVisible(L, previewing) — teacher always, students only when the teacher switched it on */
  universeOpen: boolean;
  teacher: boolean;
  previewing: boolean;
  /** grades this person can see now (visibleTo), in book order */
  grades: { id: string; grade: number | string }[];
  /** first unit of a grade this person can open, or null */
  firstUnit: (gid: string) => string | null;
  /** the grade last played on this device ('' if none) */
  lastGrade: string;
  /** number of grades whose Fun Zone this person may play (FunZoneCard's own rule) */
  funGrades: number;
  funGameCount: number;
  /** units with at least one star recorded on this device */
  unitsWithStars: number;
  streak: number;
  /** the Learning Universe's own counts (null until known; never guessed) */
  universe: null | { rivers: number; discoveries: number; units: number; skills: number };
}

export interface Destination extends DestinationMeta {
  locked: boolean;
  /** a bilingual note on locked places, else null */
  lockNote: Bi | null;
  /** honest status (counts only) or null */
  status: Bi | null;
  /** the first link is the main "Go" */
  links: GatewayLink[];
}

export const MIST_NOTE: Bi = {
  en: 'This place has not opened yet. Your teacher can open it for the class.',
  ja: 'まだ開いていないよ。先生が開けてくれたら行けるよ。',
};
export const MIST_NOTE_LIBRARY: Bi = {
  en: 'The Library opens when your teacher opens a grade in class.',
  ja: '先生が学年を開けると、図書館が開くよ。',
};
export const MIST_NOTE_TEACHER: Bi = {
  en: 'Students cannot open this place yet. Open it on the Teacher page → 🌌 Tsukuba Learning Universe.',
  ja: '生徒はまだ開けません。先生ページの 🌌 で開けられます。',
};

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
/** 5 → 「5年生」, 7 → 「中1」 (junior high is counted again from 1, as in the Fun Zone's grade list) */
export const gradeJa = (grade: number | string): string => { const n = Number(grade); return n >= 7 ? '中' + (n - 6) : n + '年生'; };

/** the grade a "go play" link should use: the last one played if it is still visible, else the first visible one */
export function pickGrade(f: Pick<GatewayFacts, 'grades' | 'lastGrade'>): string | null {
  if (f.lastGrade && f.grades.some(g => g.id === f.lastGrade)) return f.lastGrade;
  return f.grades[0]?.id ?? null;
}

function linksFor(id: DestId, f: GatewayFacts): GatewayLink[] {
  switch (id) {
    case 'home': {
      const out: GatewayLink[] = [{ id: 'home', emoji: '🏠', en: "Back to Tsunagi's Home", ja: 'ホームへもどる', action: { kind: 'route', route: '' } }];
      out.push({ id: 'house', emoji: '🏡', en: "Tsunagi's House & Diary", ja: 'ツナギの家とにっき', action: { kind: 'comic', which: 'house' } });
      const g = pickGrade(f);
      if (g) out.push({ id: 'daily', emoji: '🔥', en: 'Daily Challenge', ja: 'デイリーチャレンジ', action: { kind: 'route', route: 'daily/' + g } });
      out.push({ id: 'stickers', emoji: '⭐', en: 'Sticker Book', ja: 'シールちょう', action: { kind: 'route', route: 'stickers' } });
      return out;
    }
    case 'library': {
      const out: GatewayLink[] = f.grades.map(g => ({ id: 'grade-' + g.id, emoji: '📗', en: 'Grade ' + g.grade, ja: gradeJa(g.grade), action: { kind: 'route', route: g.id } as GatewayAction }));
      out.push({ id: 'day', emoji: '📖', en: "Tsunagi's Day comic", ja: 'ツナギの一日', action: { kind: 'comic', which: 'day' } });
      out.push({ id: 'planet', emoji: '🪐', en: "Tsunagi's Planet albums", ja: 'ツナギのわくせい', action: { kind: 'comic', which: 'planet' } });
      out.push({ id: 'koi', emoji: '🎏', en: 'Tsunagi and the Koi', ja: 'ツナギとコイの物語', action: { kind: 'comic', which: 'koi' } });
      out.push({ id: 'kakashi', emoji: '🌾', en: 'Kakashi 24-Hour Watch', ja: 'かかしの一日（映画）', action: { kind: 'comic', which: 'kakashi' } });
      return out;
    }
    case 'arcade': {
      const out: GatewayLink[] = [];
      if (f.teacher || f.funGrades > 0) out.push({ id: 'funzone', emoji: '🎮', en: 'Fun Zone', ja: 'ファンゾーン', action: { kind: 'funzone' } });
      const g = pickGrade(f); const u = g ? f.firstUnit(g) : null;
      if (g && u) {
        out.push({ id: 'schwa', emoji: '👻', en: 'The Schwa Heist', ja: 'シュワ・ハイスト', action: { kind: 'route', route: `${g}/${u}/ghost` } });
        out.push({ id: 'grammarroots', emoji: '🌱', en: 'Grammar Roots', ja: '文法の根っこ', action: { kind: 'route', route: `${g}/${u}/grammarroots` } });
      }
      out.push({ id: 'numbers', emoji: '🌱', en: 'Little Number World', ja: 'リトル・ナンバー・ワールド', action: { kind: 'route', route: 'numbers' } });
      return out;
    }
    case 'rivers':
      return [{ id: 'rivers', emoji: '🐸', en: 'Follow the rivers', ja: '川をたどる', action: { kind: 'route', route: 'universe/rivers' } }];
    case 'discovery':
      return [{ id: 'lab', emoji: '🔬', en: 'Open the Discovery Lab', ja: 'はっけんラボへ', action: { kind: 'route', route: 'microscope' } }];
    case 'map':
      return [
        { id: 'curriculum', emoji: '🗺️', en: 'Curriculum Map', ja: 'カリキュラム地図', action: { kind: 'route', route: 'universe/map' } },
        { id: 'network', emoji: '🕸️', en: 'Skill Network', ja: 'スキルのつながり', action: { kind: 'route', route: 'universe/network' } },
        { id: 'overview', emoji: '🌌', en: 'All grades from above', ja: '全学年を上から', action: { kind: 'route', route: 'universe/explore' } },
      ];
  }
}

function statusFor(id: DestId, f: GatewayFacts): Bi | null {
  const U = f.universe;
  switch (id) {
    case 'home':
      return f.streak > 0 ? { en: `🔥 Daily streak on this device: ${plural(f.streak, 'day', 'days')}`, ja: `🔥 この端末の連続記録：${f.streak}日` } : null;
    case 'library': {
      const s = f.unitsWithStars > 0 ? ` · ⭐ stars recorded in ${plural(f.unitsWithStars, 'unit', 'units')} on this device` : '';
      const sj = f.unitsWithStars > 0 ? `・⭐ この端末で${f.unitsWithStars}ユニットに記録` : '';
      return { en: `${plural(f.grades.length, 'grade', 'grades')} open${s}`, ja: `${f.grades.length}学年ひらいているよ${sj}` };
    }
    case 'arcade':
      return f.teacher || f.funGrades > 0
        ? { en: `${f.funGameCount} Fun Zone games, no code needed`, ja: `ファンゾーンのゲーム ${f.funGameCount}こ` }
        : { en: 'The Fun Zone opens when your teacher opens a grade.', ja: '先生が学年を開けるとファンゾーンで遊べるよ。' };
    case 'rivers':
      return U ? { en: `${U.rivers} rivers across Grades 3–9`, ja: `3〜9年生をつなぐ ${U.rivers}本の川` } : null;
    case 'discovery':
      return U ? { en: `${U.discoveries} mysteries to explore`, ja: `ふしぎ ${U.discoveries}こ` } : null;
    case 'map':
      return U ? { en: `${U.units} units · ${U.skills} skills`, ja: `${U.units}ユニット・${U.skills}スキル` } : null;
  }
}

/** is this place closed for this person right now? (the existing switches only) */
function lockOf(meta: DestinationMeta, f: GatewayFacts): Bi | null {
  if (meta.universe && !f.universeOpen) return MIST_NOTE;
  if (meta.id === 'library' && !f.grades.length) return MIST_NOTE_LIBRARY;
  return null;
}

/** the six destinations for this person, right now */
export function buildGateway(f: GatewayFacts): Destination[] {
  return DESTINATIONS.map(meta => {
    const lockNote = lockOf(meta, f);
    const locked = !!lockNote;
    return { ...meta, locked, lockNote, status: locked ? null : statusFor(meta.id, f), links: locked ? [] : linksFor(meta.id, f) };
  });
}
