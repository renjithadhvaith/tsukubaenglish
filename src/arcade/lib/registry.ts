/* 🔎 Central Auto-Generated Reachable Registry (Item 3)
   Dynamically built from the app's live routers, menus, and data sources (never hand-duplicated):
   - Grades & Units (DATA in lib/core.ts)
   - All Unit Games & Activities (GAME_META in games/meta.ts — including Grammar Roots, Tissue Flutter Olympics,
     Statue vs Actor, Chunk Dominoes, Monkey Escape, Criss Cross, Sound Lab sub-tools, and all 7 Part B features!)
   - Fun Zone Games & Blunder Radar (GAME_META Fun tab + requestFunZone)
   - Little Number World (#/numbers + Grade 3 3D activities)
   - Learning Universe views (DESTINATIONS, World Gateway, Skill Network, Curriculum Map, Living Rivers,
     Hidden English + all 84 HIDDEN_DISCOVERIES)
   - Comics & Stories (COMICS, DAYS, Tsunagi's Planet albums, KoiBook, CRITTERS tales, Kakashi 24h film)
   - Island & Tsunagi's House items (HOUSE_LINES, Renji's English Show, Tsunagi's Diary)
   Every entry is filtered through exact teacher locks (Grade, Unit, Section, Learning Universe, Tsunagi World extra
   locks, and Part B teacher switches + Student Preview) so students NEVER see locked content! */

import { DATA, lockIdFor, store, unitLabel, unitsOf } from './core';
import { partbVisible } from './partbVis';
import { go } from './router';
import { sectionVisible } from './sections';
import { universeVisible } from './universeVis';
import { visibleTo } from './view';
import { COMICS } from '../data/comics';
import { CRITTERS } from '../data/critterTales';
import { HOUSE_LINES } from '../data/houseShow';
import { DAYS } from '../data/tsunagiDays';
import { CLAY_COMICS } from '../data/clayComics';
import { funZoneGrades, requestFunZone } from '../games/homecards';
import { GAME_META } from '../games/meta';
import { HIDDEN_DISCOVERIES } from '../universe/hiddenEnglishData';
import { DESTINATIONS } from '../world/gatewayDestinations';

export type RegistryOpenAction =
  | { kind: 'route'; route: string }
  | { kind: 'funzone'; game?: string }
  | { kind: 'modal'; modal: 'day' | 'planet' | 'house' | 'koi' | 'kakashi' | 'diary'; episode?: string };

export interface RegistryEntry {
  id: string;
  icon: string;
  name: string;
  ja: string;
  where: string;          // e.g. "Grade 5 · NH5 Unit 5", "Fun Zone", "Learning Universe · Hidden English"
  action: RegistryOpenAction;
  searchBlob: string;     // pre-normalized EN + JA + Hiragana + Romaji + aliases
}

export interface LockSnapshot {
  ready?: boolean;
  teacher: boolean;
  isOpen: (id: string) => boolean;
  rows: Record<string, any>;
}

/* ---------- Lightweight Pure-TS Katakana <-> Hiragana <-> Romaji Normalizer ---------- */
export function kataToHira(s: string): string {
  return s.replace(/[\u30a1-\u30f6]/g, ch => String.fromCharCode(ch.charCodeAt(0) - 0x60));
}

const ROMAJI_PAIRS: readonly [string, string][] = [
  ['shya', 'しゃ'], ['sha', 'しゃ'], ['sya', 'しゃ'], ['shu', 'しゅ'], ['syu', 'しゅ'], ['sho', 'しょ'], ['syo', 'しょ'],
  ['chya', 'ちゃ'], ['cha', 'ちゃ'], ['tya', 'ちゃ'], ['chu', 'ちゅ'], ['tyu', 'ちゅ'], ['cho', 'ちょ'], ['tyo', 'ちょ'],
  ['jya', 'じゃ'], ['ja', 'じゃ'], ['zya', 'じゃ'], ['ju', 'じゅ'], ['zyu', 'じゅ'], ['jo', 'じょ'], ['zyo', 'じょ'],
  ['kya', 'きゃ'], ['kyu', 'きゅ'], ['kyo', 'きょ'], ['gya', 'ぎゃ'], ['gyu', 'ぎゅ'], ['gyo', 'ぎょ'],
  ['nya', 'にゃ'], ['nyu', 'にゅ'], ['nyo', 'にょ'], ['hya', 'ひゃ'], ['hyu', 'ひゅ'], ['hyo', 'ひょ'],
  ['bya', 'びゃ'], ['byu', 'びゅ'], ['byo', 'びょ'], ['pya', 'ぴゃ'], ['pyu', 'ぴゅ'], ['pyo', 'ぴょ'],
  ['mya', 'みゃ'], ['myu', 'みゅ'], ['myo', 'みょ'], ['rya', 'りゃ'], ['ryu', 'りゅ'], ['ryo', 'りょ'],
  ['tsu', 'つ'], ['shi', 'し'], ['chi', 'ち'],
  ['ka', 'か'], ['ki', 'き'], ['ku', 'く'], ['ke', 'け'], ['ko', 'こ'],
  ['ga', 'が'], ['gi', 'ぎ'], ['gu', 'ぐ'], ['ge', 'げ'], ['go', 'ご'],
  ['sa', 'さ'], ['si', 'し'], ['su', 'す'], ['se', 'せ'], ['so', 'そ'],
  ['za', 'ざ'], ['zi', 'じ'], ['ji', 'じ'], ['zu', 'ず'], ['ze', 'ぜ'], ['zo', 'ぞ'],
  ['ta', 'た'], ['ti', 'ち'], ['tu', 'つ'], ['te', 'て'], ['to', 'と'],
  ['da', 'だ'], ['di', 'ぢ'], ['du', 'づ'], ['de', 'で'], ['do', 'ど'],
  ['na', 'な'], ['ni', 'に'], ['nu', 'ぬ'], ['ne', 'ね'], ['no', 'の'],
  ['ha', 'は'], ['hi', 'ひ'], ['fu', 'ふ'], ['hu', 'ふ'], ['he', 'へ'], ['ho', 'ほ'],
  ['ba', 'ば'], ['bi', 'び'], ['bu', 'ぶ'], ['be', 'べ'], ['bo', 'ぼ'],
  ['pa', 'ぱ'], ['pi', 'ぴ'], ['pu', 'ぷ'], ['pe', 'ぺ'], ['po', 'ぽ'],
  ['ma', 'ま'], ['mi', 'み'], ['mu', 'む'], ['me', 'め'], ['mo', 'も'],
  ['ya', 'や'], ['yu', 'ゆ'], ['yo', 'よ'],
  ['ra', 'ら'], ['ri', 'り'], ['ru', 'る'], ['re', 'れ'], ['ro', 'ろ'],
  ['wa', 'わ'], ['wo', 'を'], ['nn', 'ん'], ["n'", 'ん'],
  ['a', 'あ'], ['i', 'い'], ['u', 'う'], ['e', 'え'], ['o', 'お'],
];

export function romajiToHira(input: string): string {
  let s = input.toLowerCase().trim();
  if (!/^[a-z' -]+$/.test(s)) return '';
  // Double consonants kk, tt, pp, ss -> っ
  s = s.replace(/([bcdfghjklmpqrstvwxyz])\1/g, 'っ$1');
  for (const [rom, hira] of ROMAJI_PAIRS) {
    s = s.split(rom).join(hira);
  }
  s = s.replace(/n(?![aiueoy])/g, 'ん');
  return s;
}

const GAME_ALIASES: Record<string, string> = {
  roots: 'grammar roots tree syntax sentence order 文法 ぶんぽう bunpou 根っこ ねっこ 語順',
  buildtree: 'build a tree grammar roots grow forest 文法の木 育てる 文法 bunpou',
  bugzoo: 'bug zoo grammar bugs jars mistakes まちがい虫 虫の動物園 文法',
  bughunt: 'bug hunt writing check sniff 作文チェック まちがい探し',
  tomstreet: "mystery on tom's street present perfect continuous トム 探偵 アリバイ",
  detective: 'grammar detective hidden english case 文法探偵 なぞ',
  timetrain: 'tense time machine timeline train 時制 電車 タイムマシン',
  politemeter: 'polite-o-meter polite requests ていねい 丁寧 依頼',
  doer: 'mystery doer passive voice 受け身 犯人探し',
  courier: 'classroom courier bring take 配達',
  grammarmagic: 'grammar magic video jhs 文法 マジック ぶんぽう bunpou',
  flutter: 'tissue flutter olympics puff aspiration p t k ティッシュ てぃっしゅ オリンピック 発音 息',
  statue: 'statue vs actor stative dynamic verb ing スタチュー アクター 状態動詞 動作動詞 どうし',
  dominoes: 'chunk dominoes phrase chain チャンク ドミノ どみの 文のかたまり',
  monkey: 'monkey escape jungle boss chase vine さる サル モンキー 脱出 ジャングル saru',
  crisscross: 'criss cross attack stand sit row column クリスクロス たてよこ チーム',
  radar: 'blunder radar chess lichess checkmate チェス ぶらんざー レーダー ミス',
  soundlab: 'sound lab sound garden sound forge stressscope 発音ラボ サウンドガーデン ストレススコープ アクセント',
  ride3d: 'tsukuba 3d ride town directions bike places school つくば3Dライド 道案内 自転車 町',
  voicemirror: 'voice mirror waveform race slow motion stress 声のミラー ボイスミラー 録音 波形 アクセント koe rokuga',
  teachtsunagi: 'students teach tsunagi mistake correction ツナギに教えよう 先生 まちがい探し oshieru',
  treasurejar: 'wrong answers are treasure friday reveal gem jar まちがいは宝もの 宝石 金曜リビール takara houseki',
  silentenglish: 'silent english no audio gesture pose サイレント 英語 ジェスチャー しずか shizuka',
  liedetector: 'lie detector two truths one lie うそ発見器 嘘 うそ uso ライディテクター',
  tomo: 'the invisible student tomo empty desk mic 見えない生徒 トモ とも 透明 机 tsukue',
  diary: "tsunagi's diary tsunagi diary storybook にっき 日記 nikki ツナギのにっき 絵本 ストーリーズ",
  ghost: 'the schwa heist detective vowel シュワ ハイスト あいまい母音',
};

const BLOB_CACHE = new Map<string, string>();

function makeBlob(...parts: Array<string | undefined>): string {
  const key = parts.filter(Boolean).join(' ');
  const hit = BLOB_CACHE.get(key);
  if (hit !== undefined) return hit;
  const raw = key.toLowerCase();
  const hira = kataToHira(raw);
  const out = `${raw} ${hira}`;
  BLOB_CACHE.set(key, out);
  return out;
}

const JHS_ONLY_IDS = new Set([
  'fsw', 'opinion', 'hotseat', 'grammarmagic', 'radar',
  'statue', 'tomstreet', 'detective', 'timetrain', 'doer',
]);
const G5_PLUS_IDS = new Set(['dominoes', 'politemeter', 'courier']);

function pickOpenTargetForGame(
  gameId: string,
  tab: string,
  L: LockSnapshot,
  pv: boolean,
): { gid: string; uid: string; where: string } | null {
  // Grade 3 specific counting games map to their exact Let's Try 1 units
  const g3Map: Record<string, string> = {
    g3howmany: 'u3',
    g3listenfind: 'u3',
    g3train: 'u3',
    g3missingnum: 'u3',
    g3qa: 'u3',
    g3fruitmarket: 'u5',
    g3shapes: 'u7',
    g3treasure: 'u8',
  };
  if (g3Map[gameId]) {
    const uid = g3Map[gameId]!;
    if (
      visibleTo(L as any, 'g3', pv) &&
      visibleTo(L as any, lockIdFor('g3', uid), pv) &&
      sectionVisible(L as any, 'g3', tab as any, pv)
    ) {
      return { gid: 'g3', uid, where: `Grade 3 · Unit ${uid.slice(1)} · ${tab}` };
    }
    return null;
  }

  if (gameId === 'shop') {
    if (
      visibleTo(L as any, 'g5', pv) &&
      visibleTo(L as any, lockIdFor('g5', 'u6'), pv) &&
      sectionVisible(L as any, 'g5', tab as any, pv)
    ) {
      return { gid: 'g5', uid: 'u6', where: `Grade 5 · Unit 6 · ${tab}` };
    }
    return null;
  }

  const lastG = typeof window !== 'undefined' ? store.get<string>('lastGrade', 'g5') : 'g5';
  const orderedGrades = [...DATA].sort((a, b) => (a.id === lastG ? -1 : b.id === lastG ? 1 : 0));

  for (const G of orderedGrades) {
    if (JHS_ONLY_IDS.has(gameId) && G.grade < 7) continue;
    if (G5_PLUS_IDS.has(gameId) && G.grade < 5) continue;
    if (gameId === 'carwash' && G.grade > 6) continue;
    if (!visibleTo(L as any, G.id, pv)) continue;
    if (!sectionVisible(L as any, G.id, tab as any, pv)) continue;

    const us = unitsOf(G.id).filter(u => u.id !== 'mix' && !u.review && visibleTo(L as any, lockIdFor(G.id, u.id), pv));
    const chosen = us[0] || unitsOf(G.id).find(u => visibleTo(L as any, lockIdFor(G.id, u.id), pv));
    if (chosen) {
      return {
        gid: G.id,
        uid: chosen.id,
        where: `Grade ${G.grade} (${G.book}) · ${tab}`,
      };
    }
  }
  return null;
}

const OPEN_FALLBACK_LOCKS: LockSnapshot = {
  ready: true,
  teacher: false,
  isOpen: () => true,
  rows: {},
};

/** Dynamically build the complete list of currently unlocked/reachable items for this user. */
export function buildReachableRegistry(L0: LockSnapshot | null | undefined, pv = false): RegistryEntry[] {
  const L: LockSnapshot = L0 ?? OPEN_FALLBACK_LOCKS;
  const entries: RegistryEntry[] = [];
  const isTeacherView = L.teacher && !pv;

  // 1. Little Explorer World (formerly Little Number World — always reachable from Home)
  entries.push({
    id: 'hub:numbers',
    icon: '🚛',
    name: 'Little Explorer World',
    ja: 'リトル・エクスプローラー・ワールド（のりもの・かず・ABC）',
    where: 'Home · Little Explorer World',
    action: { kind: 'route', route: 'numbers' },
    searchBlob: makeBlob('Little Explorer World Little Number World baby toddler trucks vehicles dump truck bulldozer ambulance police car monster truck crane tow truck train abc alphabet counting 1-10 numbers のりもの かず 数字 電車 リトルナンバーワールド kazu suuji'),
  });

  // 2. Fun Zone Hub + Fun Zone Games (when teacher or at least 1 grade's Fun tab is open)
  const fzOpen = isTeacherView || funZoneGrades(L).length > 0;
  if (fzOpen) {
    entries.push({
      id: 'hub:funzone',
      icon: '🎮',
      name: 'Fun Zone Arcade',
      ja: 'ファンゾーン（ゲームセンター）',
      where: 'Home · Fun Zone',
      action: { kind: 'funzone' },
      searchBlob: makeBlob('Fun Zone arcade games ファンゾーン ゲーム あそび geemu'),
    });
    entries.push({
      id: 'fz:radar-hub',
      icon: '🛡️',
      name: 'Blunder Radar (Chess Trainer)',
      ja: 'ブランダー・レーダー（チェス練習）',
      where: 'Home · Fun Zone',
      action: { kind: 'funzone' },
      searchBlob: makeBlob('Blunder Radar chess lichess lesson theatre game cinema チェス レーダー chesu'),
    });
    /* 🎮 27 Nov 2026: every Fun Zone game by name (Monkey Escape, Lily Leap…), opening that game directly */
    for (const g of [
      { id: 'livingart', name: "Tsunagi's Living Art Gallery", icon: '🎨', kw: 'アート 美術館 びじゅつかん 絵 うごく 形容詞 けいようし 説明 art gallery living art shader glsl moving pictures describe adjectives shiny round sticky comet honey dragon sunflower what is it look and say' },
      { id: 'puzzledojo', name: "Tsunagi's Puzzle Dojo", icon: '🥷', kw: 'パズル 道場 どうじょう 帯 ロジック 頭 brain puzzle logic tatham lantern flip word slide fifteen candy pop same game ninja mines minesweeper paint flood untangle yarn power town net peg jump color color code mastermind picture logic nonogram tents camp light up akari belt detective logic grid clues who has which pet battleships sea battle coordinates hashi bridges islands sudoku picture sudoku fruit 名たんてい 推理 数独 橋' },
      { id: 'ukiyoe', name: 'Ukiyo-e Express', icon: '🚂', kw: '浮世絵 うきよえ 汽車 電車 列車 旅 きっぷ 切符 富士山 筑波山 北斎 広重 ねんど 粘土 クレイ train ticket journey travel fuji tsukuba hokusai hiroshige vocabulary words' },
      { id: 'claymuseum', name: 'Night at the Clay Museum', icon: '🖼️', kw: 'ねんど 粘土 クレイ 美術館 博物館 絵 名画 アライグマ 前置詞 場所 on under in behind in front of next to between where is it museum painting art van gogh hokusai monet mona lisa' },
      { id: 'clayk', name: 'Clay Kitchen: Order Up!', icon: '🍔', kw: 'ねんど 粘土 クレイ キッチン レストラン 注文 食べ物 飲み物 food order diner i\'d like can i have how much yen clay kitchen' },
      { id: 'sentmachine', name: 'Sentence Machine Workshop', icon: '🔧', kw: 'ねんど 粘土 クレイ マシン 機械 工房 語順 ならべかえ 並べ替え word order sentence chunks clay machine workshop build' },
      { id: 'txrush', name: 'Tsukuba Express Rush', icon: '🚆', kw: 'つくばエクスプレス TX 電車 でんしゃ 線路 秋葉原 音読 読む reading aloud read out loud voice microphone マイク train race readrash' },
      { id: 'moonlight', name: 'Moonlight Encore', icon: '🎸', kw: 'ムーンライト ギター 音楽 ミュージック 冒険 リズム 強弱 アクセント stress rhythm music guitar journey pillowfort' },
      { id: 'fireflies', name: 'Firefly Rice Fields', icon: '🌾', kw: 'ホタル 蛍 田んぼ 棚田 minimal pairs L R light right b v th 発音 聞き取り listening pronunciation pillowfort' },
      { id: 'taikotrain', name: 'Taiko Festival Train', icon: '🥁', kw: 'たいこ 太鼓 まつり 祭り 汽車 電車 train linking 音のつながり リンキング connected speech pronunciation 発音 pillowfort' },
      { id: 'surf', name: 'Sound Wave Surf', icon: '🌊', kw: 'サーフィン なみ 波 stress rhythm アクセント 強弱 リズム syllable pronunciation 発音 pillowfort' },
      { id: 'foodstall', name: "Tsunagi's Wobbly Food Stall", icon: '🏮', kw: 'やたい 屋台 まつり 祭り food stall what would you like i\'d like takoyaki numbers 注文 pillowfort' },
      { id: 'snowball', name: 'Snowball Sentence', icon: '❄️', kw: 'ゆきだま 雪だま 雪だるま snowman word order 語順 chunks sentence pillowfort' },
      { id: 'paperboat', name: 'Paper Boat River', icon: '⛵', kw: 'かみぶね 紙 船 ふね 川 かわ boat river directions prepositions under through next to between around pillowfort' },
      { id: 'windowtown', name: 'Window Town', icon: '🪟', kw: 'まど 窓 かげ 影 shadow present progressive ing what is he doing' },
      { id: 'monkey', name: 'Monkey Escape', icon: '🐵', kw: 'モンキー エスケープ さる 脱出' },
      { id: 'catapult', name: 'Catapult Critters', icon: '🐦', kw: 'カタパルト 鳥 とり' },
      { id: 'slicer', name: 'Word Slicer', icon: '🍉', kw: 'ワードスライサー フルーツ 切る' },
      { id: 'checkmate', name: 'Checkmate Quest', icon: '♟️', kw: 'チェックメイト チェス 詰め' },
      { id: 'wave', name: 'Wave Rider', icon: '🌊', kw: 'ウェーブライダー 波 なみ' },
      { id: 'skyfour', name: 'Sky Four', icon: '🛩️', kw: 'スカイフォー 飛行機 四目' },
      { id: 'reels', name: 'Lucky Reels', icon: '🎰', kw: 'ラッキーリール スロット' },
      { id: 'turtles', name: 'Turtle Dash', icon: '🐢', kw: 'タートルダッシュ かめ 亀' },
      { id: 'lily', name: 'Lily Leap', icon: '🐸', kw: 'リリーリープ かえる カエル 蛙 frog' },
      { id: 'swapsquad', name: 'Swap Squad', icon: '🔄', kw: 'スワップ 入れ替え' },
      { id: 'firefly', name: 'Firefly Maze', icon: '✨', kw: 'ホタル 迷路 めいろ' },
      { id: 'paint', name: 'Paint Splat', icon: '🎨', kw: 'ペイント 絵の具' },
      { id: 'snowfort', name: 'Snowball Fort', icon: '❄️', kw: '雪合戦 ゆきがっせん' },
      { id: 'blockquest', name: 'Block Quest', icon: '🧱', kw: 'ブロッククエスト' },
      { id: 'keygrab', name: 'Keyword Grab', icon: '🔑', kw: 'キーワード' },
    ]) {
      entries.push({
        id: 'fz:' + g.id, icon: g.icon, name: g.name, ja: g.kw.split(' ')[0] || '', where: 'Home · Fun Zone',
        action: { kind: 'funzone', game: g.id },
        searchBlob: makeBlob(g.name + ' fun zone game ' + g.kw + ' ' + (GAME_ALIASES[g.id] || '')),
      });
    }
  }

  // 3. Grades & Units (generated from DATA, respecting Grade & Unit locks)
  for (const G of DATA) {
    if (!visibleTo(L as any, G.id, pv)) continue;
    const gJa = G.grade >= 7 ? `中${G.grade - 6}（${G.book}）` : `${G.grade}年生（${G.book}）`;
    entries.push({
      id: `grade:${G.id}`,
      icon: '📗',
      name: `Grade ${G.grade} (${G.book})`,
      ja: gJa,
      where: 'Home · Grades',
      action: { kind: 'route', route: G.id },
      searchBlob: makeBlob(`Grade ${G.grade}`, G.book, gJa, `gakunen ${G.grade}nensei chuu${G.grade - 6}`),
    });

    for (const u of unitsOf(G.id)) {
      if (!visibleTo(L as any, lockIdFor(G.id, u.id), pv)) continue;
      const uLab = unitLabel(u);
      entries.push({
        id: `unit:${G.id}/${u.id}`,
        icon: u.emoji || '📘',
        name: `${G.book} ${uLab}: ${u.title}`,
        ja: u.goal || gJa,
        where: `Grade ${G.grade} (${G.book})`,
        action: { kind: 'route', route: `${G.id}/${u.id}` },
        searchBlob: makeBlob(G.book, uLab, u.title, u.goal, gJa),
      });
    }
  }

  // 4. All Unit Games & Activities from GAME_META (including Grammar Roots, Tissue Flutter Olympics,
  //    Statue vs Actor, Chunk Dominoes, Monkey Escape, Criss Cross, and all 7 Part B features!)
  for (const g of GAME_META) {
    if (!partbVisible(g.id, L, pv)) continue;
    const target = pickOpenTargetForGame(g.id, g.tab, L, pv);
    if (!target) continue;
    entries.push({
      id: `game:${g.id}`,
      icon: g.emoji,
      name: g.name,
      ja: g.desc,
      where: target.where,
      action: { kind: 'route', route: `${target.gid}/${target.uid}/${g.id}` },
      searchBlob: makeBlob(g.id, g.name, g.tab, g.desc, GAME_ALIASES[g.id]),
    });

    // Also surface Sound Lab's 3 famous embedded tools as direct search hits!
    if (g.id === 'soundlab') {
      for (const sub of [
        { k: 'garden', icon: '🌸', name: 'The Sound Garden', ja: '母音マップ＆舌スタジオ (Sound Lab)' },
        { k: 'forge', icon: '🔥', name: 'The Sound Forge', ja: '子音の息の道＆マイクゲーム (Sound Lab)' },
        { k: 'scope', icon: '📈', name: 'StressScope', ja: '英語のアクセント＆リズム可視化 (Sound Lab)' },
      ]) {
        entries.push({
          id: `soundsub:${sub.k}`,
          icon: sub.icon,
          name: sub.name,
          ja: sub.ja,
          where: `${target.where} · Sound Lab`,
          action: { kind: 'route', route: `${target.gid}/${target.uid}/soundlab` },
          searchBlob: makeBlob(sub.name, sub.ja, 'pronunciation vowels consonants stress 発音 母音 子音 アクセント'),
        });
      }
    }
  }

  // 5. Learning Universe Sections & All 84 Hidden English Discoveries (respecting home#universe lock!)
  if (universeVisible(L as any, pv)) {
    const uniViews: Array<{ id: string; icon: string; name: string; ja: string; route: string; kw: string }> = [
      { id: 'world', icon: '🗺️', name: 'World Gateway', ja: 'つくば英語ワールド入口', route: 'universe', kw: 'gateway popup map gama-chan 入口 ワールドマップ' },
      { id: 'explore', icon: '🌌', name: 'Tsukuba Learning Universe', ja: '全学年カリキュラム宇宙', route: 'universe/explore', kw: 'universe islands grades 3-9 宇宙 全学年' },
      { id: 'rivers', icon: '🐸', name: 'Living Learning Rivers', ja: 'ガマちゃんのまなびの川', route: 'universe/rivers', kw: 'rivers gama-chan frog stream まなびの川 ガマちゃん カエル' },
      { id: 'network', icon: '🕸️', name: 'Skill Network', ja: 'スキルのつながりネットワーク', route: 'universe/network', kw: 'skill network graph strands スキル つながり' },
      { id: 'map', icon: '🧭', name: 'Curriculum Map', ja: 'カリキュラム地図・マトリクス', route: 'universe/map', kw: 'curriculum map matrix directory カリキュラム マップ 一覧' },
      { id: 'microscope', icon: '🔬', name: 'Hidden English Lab', ja: '英語のふしぎ発見ラボ（全84話）', route: 'microscope', kw: 'hidden english mysteries microscope 英語のふしぎ なぞ 研究 fushigi nazo' },
    ];
    for (const v of uniViews) {
      entries.push({
        id: `uni:${v.id}`,
        icon: v.icon,
        name: v.name,
        ja: v.ja,
        where: 'Tsukuba Learning Universe',
        action: { kind: 'route', route: v.route },
        searchBlob: makeBlob(v.name, v.ja, v.kw),
      });
    }

    for (const dest of DESTINATIONS) {
      entries.push({
        id: `dest:${dest.id}`,
        icon: dest.emoji,
        name: `Gateway: ${dest.en}`,
        ja: `${dest.ja} — ${dest.tagline.ja}`,
        where: 'Learning Universe · World Gateway',
        action: { kind: 'route', route: 'universe' },
        searchBlob: makeBlob(dest.en, dest.ja, dest.tagline.en, dest.tagline.ja),
      });
    }

    for (const d of HIDDEN_DISCOVERIES) {
      entries.push({
        id: `disc:${d.id}`,
        icon: d.emoji,
        name: `Mystery #${d.number}: ${d.title}`,
        ja: d.jaTitle,
        where: `Learning Universe · Hidden English (${d.theme})`,
        action: { kind: 'route', route: `microscope/${d.id}` },
        searchBlob: makeBlob(
          d.id,
          d.title,
          d.jaTitle,
          d.theme,
          d.explorerCategory,
          d.originalExpression,
          d.mysteryQuestion,
          'hidden english mystery なぞ ふしぎ',
        ),
      });
    }
  }

  // 6. Comics & Island Stories (DAYS, COMICS, Tsunagi's Planet, KoiBook, Critter Tales, Kakashi)
  for (const ep of DAYS) {
    entries.push({
      id: `comic:day:${ep.id}`,
      icon: '📖',
      name: `Tsunagi’s Day: ${ep.title}`,
      ja: ep.titleJa,
      where: 'Home Island · Clay Comic',
      action: { kind: 'modal', modal: 'day' },
      searchBlob: makeBlob("Tsunagi's Day comic", ep.title, ep.titleJa, 'ツナギの一日 コミック まんが manga'),
    });
  }

  // Clay grammar comics (Dec 2026): one per grammar article, same reader as Tsunagi's Day
  for (const cc of CLAY_COMICS) {
    entries.push({
      id: `comic:clay:${cc.id}`,
      icon: '📖',
      name: `Clay Comic: ${cc.title}`,
      ja: cc.titleJa,
      where: `Grade ${cc.grade.replace(/^g/, '')} · Clay Comics · ${cc.grammar}`,
      action: { kind: 'modal', modal: 'day', episode: cc.id },
      searchBlob: makeBlob('clay comic grammar', cc.title, cc.titleJa, cc.grammar, cc.keywords, 'コミック まんが manga'),
    });
  }

  if (isTeacherView || L.isOpen('xtra.album5') || L.isOpen('xtra.album6')) {
    entries.push({
      id: 'comic:planet',
      icon: '🪐',
      name: 'Tsunagi’s Planet (Enjoy Communication Comics & Card Maker)',
      ja: 'ツナギのわくせい・カードメーカー',
      where: 'Home Island · Sun Portal',
      action: { kind: 'modal', modal: 'planet' },
      searchBlob: makeBlob("Tsunagi's Planet Enjoy Communication Card Maker comics ツナギの星 わくせい コミック カード"),
    });
  }

  entries.push(
    {
      id: 'story:koi',
      icon: '🎏',
      name: 'Tsunagi and the Koi',
      ja: 'ツナギとコイの物語（絵本）',
      where: 'Mt. Tsukuba Island · Storybook',
      action: { kind: 'modal', modal: 'koi' },
      searchBlob: makeBlob('Tsunagi and the Koi carp storybook コイ 鯉 絵本 物語 ehon koi'),
    },
    {
      id: 'story:kakashi',
      icon: '🌾',
      name: 'Kakashi: On Watch for 24 Hours',
      ja: 'かかしの一日（24時間3Dショートフィルム）',
      where: 'Mt. Tsukuba Island · Short Film',
      action: { kind: 'modal', modal: 'kakashi' },
      searchBlob: makeBlob('Kakashi scarecrow 24 hours film かかし 案山子 映画 フィルム kakashi'),
    },
  );

  for (const cr of CRITTERS) {
    entries.push({
      id: `critter:${cr.key}`,
      icon: cr.key === 'fox' ? '🦊' : cr.key === 'rabbit' ? '🐇' : cr.key === 'tanuki' ? '🦝' : cr.key === 'sparrow' ? '🐦' : '🐉',
      name: `Island Tale: ${cr.title.en}`,
      ja: cr.title.ja,
      where: 'Mt. Tsukuba Island · Critter Tales',
      action: { kind: 'modal', modal: 'koi' },
      searchBlob: makeBlob(cr.key, cr.title.en, cr.title.ja, cr.hi.en, cr.hi.ja, 'island critter tale どうぶつ 物語'),
    });
  }

  for (const cm of COMICS) {
    const u0 = cm.units.find(u => u !== 'mix') || cm.units[0] || 'u1';
    if (
      visibleTo(L as any, cm.gid, pv) &&
      visibleTo(L as any, lockIdFor(cm.gid, u0), pv) &&
      sectionVisible(L as any, cm.gid, 'Read & Write', pv)
    ) {
      entries.push({
        id: `papercomic:${cm.id}`,
        icon: '📖',
        name: `Comic: ${cm.title}`,
        ja: cm.titleJa,
        where: `${cm.gid.toUpperCase()} Unit ${u0.replace(/^u/, '')} · Paper Peek Comic`,
        action: { kind: 'route', route: `${cm.gid}/${u0}/papercomic` },
        searchBlob: makeBlob('paper peek comic', cm.title, cm.titleJa, cm.blurb, 'コミック まんが manga'),
      });
    }
  }

  // 7. Tsunagi's House & Room Items (generated from HOUSE_LINES + locks!)
  entries.push({
    id: 'house:main',
    icon: '🏡',
    name: 'Tsunagi’s House',
    ja: 'ツナギの家（筑波山のうしろの古民家）',
    where: 'Mt. Tsukuba Island · Farmhouse',
    action: { kind: 'modal', modal: 'house' },
    searchBlob: makeBlob("Tsunagi's House farmhouse room kotatsu mikan ツナギの家 部屋 こたつ ie heya"),
  });

  if (partbVisible('diary', L, pv)) {
    entries.push({
      id: 'house:diary',
      icon: '📔',
      name: 'Tsunagi’s Diary (Class Storybook)',
      ja: 'ツナギのにっき（クラス絵本・ツナギの家）',
      where: 'Tsunagi’s House · Kotatsu Desk',
      action: { kind: 'modal', modal: 'diary' },
      searchBlob: makeBlob("Tsunagi's Diary storybook mistakes class にっき 日記 nikki ツナギのにっき 絵本"),
    });
  }

  for (const [k, line] of Object.entries(HOUSE_LINES)) {
    if (k === 'intro' || k === 'tsunagi' || k === 'diary') continue;
    if (k === 'tv' && !isTeacherView && !L.isOpen('xtra.tv')) continue;
    const itemMeta: Record<string, { icon: string; name: string }> = {
      tv: { icon: '📺', name: 'Renji’s English Show (TV)' },
      cat: { icon: '🐱', name: 'Mikan the Cat' },
      clock: { icon: '🕰️', name: 'Wall Clock' },
      lamp: { icon: '💡', name: 'Kotatsu Room Lamp' },
      window: { icon: '🪟', name: 'Mt. Tsukuba Window & Dragon' },
      mikan: { icon: '🍊', name: 'Kotatsu Mikan Oranges' },
      books: { icon: '📚', name: 'Tsunagi’s Picture Books' },
      photo: { icon: '🖼️', name: 'Kerala Houseboat Photo' },
    };
    const meta = itemMeta[k] || { icon: '🏠', name: `House: ${k}` };
    entries.push({
      id: `house:${k}`,
      icon: meta.icon,
      name: meta.name,
      ja: line.ja,
      where: 'Tsunagi’s House',
      action: { kind: 'modal', modal: 'house' },
      searchBlob: makeBlob(k, meta.name, line.en, line.ja, "tsunagi's house ツナギの家"),
    });
  }

  // 8. Stickers & Teacher tools (teacher tools shown ONLY to teachers not in student preview!)
  entries.push({
    id: 'page:stickers',
    icon: '⭐',
    name: 'Sticker Book & Trophies',
    ja: 'シールちょう・トロフィー',
    where: 'Home · Rewards',
    action: { kind: 'route', route: 'stickers' },
    searchBlob: makeBlob('Sticker Book trophies coins rewards シール トロフィー shiiru'),
  });

  if (isTeacherView) {
    entries.push(
      {
        id: 'teacher:panel',
        icon: '🔑',
        name: 'Teacher Panel & Locks',
        ja: '先生パネル・ロック管理',
        where: 'Teacher Only',
        action: { kind: 'route', route: 'teacher' },
        searchBlob: makeBlob('teacher panel locks codes switches 先生 ロック パスワード sensei'),
      },
      {
        id: 'teacher:stats',
        icon: '📈',
        name: 'Class Statistics',
        ja: 'クラスの学習統計',
        where: 'Teacher Only',
        action: { kind: 'route', route: 'stats' },
        searchBlob: makeBlob('statistics scores answers accuracy 統計 スコア 成績 toukei'),
      },
    );
  }

  return entries;
}

/** Search the reachable registry using English, Japanese kanji, hiragana/katakana, romaji, and aliases. */
export function searchRegistry(
  query: string,
  L: LockSnapshot | null | undefined,
  pv = false,
  limit = 24,
): RegistryEntry[] {
  const raw = String(query || '').trim().toLowerCase();
  if (!raw) return [];
  const hiraQ = kataToHira(raw);
  const romaHira = romajiToHira(raw);
  const terms = raw.split(/\s+/).filter(Boolean);

  const all = buildReachableRegistry(L, pv);
  const scored: Array<{ entry: RegistryEntry; score: number }> = [];

  for (const entry of all) {
    const nameLow = entry.name.toLowerCase();
    const jaHira = kataToHira(entry.ja.toLowerCase());
    const blob = entry.searchBlob;

    const matchesAll = terms.every(term => {
      const tHira = kataToHira(term);
      const tRoma = romajiToHira(term);
      return (
        blob.includes(term) ||
        (tHira && blob.includes(tHira)) ||
        (tRoma && tRoma.length >= 2 && (blob.includes(tRoma) || jaHira.includes(tRoma)))
      );
    });

    const wholeMatch =
      blob.includes(raw) ||
      (hiraQ && blob.includes(hiraQ)) ||
      (romaHira && romaHira.length >= 2 && (blob.includes(romaHira) || jaHira.includes(romaHira)));

    if (!matchesAll && !wholeMatch) continue;

    let score = 10;
    if (nameLow === raw) score += 100;
    else if (nameLow.startsWith(raw)) score += 60;
    else if (nameLow.includes(raw)) score += 40;
    if (romaHira && jaHira.includes(romaHira)) score += 35;
    if (entry.id.startsWith('game:') || entry.id.startsWith('house:') || entry.id.startsWith('uni:')) score += 12;

    scored.push({ entry, score });
  }

  scored.sort((a, b) => b.score - a.score || a.entry.name.localeCompare(b.entry.name));
  return scored.slice(0, limit).map(s => s.entry);
}

/** Execute any RegistryEntry's action (route navigation, Fun Zone launch, or island/house/diary modal). */
export function openRegistryEntry(entry: RegistryEntry): void {
  const a = entry.action;
  if (a.kind === 'route') {
    go(a.route);
    return;
  }
  if (a.kind === 'funzone') {
    requestFunZone(a.game);
    return;
  }
  if (a.modal === 'day') void import('../components/tsunagiday/open').then(m => m.openTsunagiDay(undefined, a.episode));
  else if (a.modal === 'planet') void import('../components/open').then(m => m.openTsunagiPlanet());
  else if (a.modal === 'house') void import('../components/tsunagihouse/open').then(m => m.openTsunagiHouse());
  else if (a.modal === 'koi') void import('../components/koibook/open').then(m => m.openKoiBook());
  else if (a.modal === 'kakashi') void import('../components/kakashi/open').then(m => m.openKakashiFilm());
  else if (a.modal === 'diary') void import('../games/tsunagidiary').then(m => m.openTsunagiDiary());
}

/* 📍 "Where is it?" (Dec 11 2026, Renjith): the place chip on a search result is a button too. It takes you to the
   place that holds the item (its unit, grade, Fun Zone, the island…), so you can find it again without search.
   Returns null when the item has no place of its own. */
export type RegistryPlace =
  | { kind: 'route'; route: string; tab?: string | undefined; selector?: string }
  | { kind: 'funzone' }
  | { kind: 'home'; selector: string }
  | { kind: 'modal'; modal: 'house' }
  | { kind: 'search'; query: string };

export function placeOf(entry: RegistryEntry): RegistryPlace | null {
  const a = entry.action;
  const w = entry.where;
  if (a.kind === 'route') {
    const parts = a.route.split('/').filter(Boolean);
    if (parts.length > 2) {
      /* a game or activity inside a unit: open that unit on the right tab and light up its button */
      const tab = (w.split('·').pop() || '').trim();
      const last = parts[parts.length - 1]!;
      return { kind: 'route', route: parts.slice(0, -1).join('/'), tab: TAB_NAMES.has(tab) ? tab : undefined, selector: `[data-game="${last}"]` };
    }
    if (parts.length > 1) return { kind: 'route', route: parts.slice(0, -1).join('/') };
    if (/^Home/.test(w) || /^g\d/.test(a.route)) return { kind: 'home', selector: '.u-h1' };
    return null;
  }
  if (a.kind === 'funzone') return a.game ? { kind: 'funzone' } : null;
  if (entry.id.startsWith('comic:clay:')) {
    const cc = CLAY_COMICS.find(c => 'comic:clay:' + c.id === entry.id);
    return cc ? { kind: 'route', route: cc.grade, selector: '.cc-shelf' } : null;
  }
  if (/^Tsunagi.s House ·/.test(w)) return { kind: 'modal', modal: 'house' };
  if (/Island/.test(w)) return { kind: 'home', selector: '.tsu-cheerbox' };
  return null;
}

/** go to an item's place; 'search' places are handled by the search box itself */
const TAB_NAMES = new Set(['Warm up', 'Listen', 'Sounds', 'Speak', 'Read & Write', 'Sentences', 'Think!', 'Team', 'Activities', 'Fun']);
const flash = (selector: string, tries = 12) => {
  const el = document.querySelector(selector) as HTMLElement | null;
  if (!el) { if (tries > 0) window.setTimeout(() => flash(selector, tries - 1), 150); return; }
  el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  el.classList.add('hs-flash');
  window.setTimeout(() => el.classList.remove('hs-flash'), 1800);
};

export function openPlace(p: RegistryPlace): void {
  if (p.kind === 'route') {
    if (p.tab) store.set('tab', p.tab);
    go(p.route);
    if (p.selector) window.setTimeout(() => flash(p.selector!), 150);
  }
  else if (p.kind === 'funzone') requestFunZone();
  else if (p.kind === 'modal') void import('../components/tsunagihouse/open').then(m => m.openTsunagiHouse());
  else if (p.kind === 'home') {
    go('');
    window.setTimeout(() => flash(p.selector), 120);
  }
}
