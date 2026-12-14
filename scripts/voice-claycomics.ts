// 🎙️ Clay Grammar Comics (Dec 2026): the voice lists for data/clayComics.ts.
// Run:  bun scripts/voice-claycomics.ts
//   → scripts/colab/voice-batches/claycomics.tsv     English bubbles + grammar card (American voice af_heart, Colab step 6)
//   → scripts/colab/voice-batches/claycomics-ja.tsv  Japanese bubbles + grammar card (Kokoro jf_alpha, scripts/voice-onnx/claycomics_ja.py)
// Japanese text has no ASCII voice key of its own, so each Japanese line is stored under jaKey(episode, panel, n)
// (data/tsunagiDays.ts); the reader plays it after the English line when あ is on.
// Lines public/voice/index.json already has are left out.
import { readFileSync, writeFileSync } from "node:fs";
import { voiceRow } from "../src/arcade/lib/pronounce";
import { vkey } from "../src/arcade/lib/voicepack";
import { CLAY_COMICS } from "../src/arcade/data/clayComics";
import { jaKey } from "../src/arcade/data/tsunagiDays";

const have = new Set(Object.keys((JSON.parse(readFileSync("public/voice/index.json", "utf8")) as { lines: Record<string, unknown> }).lines));
const HEAD = "key\tpack\ttext\tspeech";
const en: string[] = [];
const ja: string[] = [];
const seen = new Set<string>();
const addEn = (t: string) => {
  const k = vkey(t);
  if (!k || seen.has(k) || have.has(k)) return;
  seen.add(k);
  en.push(voiceRow(t, "claycomics"));
};
/* how the Japanese voice should read letters, numbers and English words inside the Japanese lines */
const READ: [RegExp, string][] = [
  /* "The Walking Tree" (G9, Dec 2026) */
  [/\bfalling leaf\b/g, "フォーリング リーフ"],
  [/\bfallen leaf\b/g, "フォールン リーフ"],
  [/\bdragging\b/g, "ドラッギング"],
  [/\bwalking\b/g, "ウォーキング"],
  [/\bwalked\b/g, "ウォークト"],
  [/\bfallen\b/g, "フォールン"],
  [/-ing\b/g, "イング"],
  /* "The Question You Can't Ask" (G9, Dec 2026): whole questions first, then the single words */
  [/Kitsune is eating what\?/g, "キツネ イズ イーティング ワット"],
  [/What is Kitsune eating\?/g, "ワット イズ キツネ イーティング？"],
  [/You're eating dango and what\?/g, "ユア イーティング ダンゴ アンド ワット"],
  [/\bdango and what\??/g, "ダンゴ アンド ワット"],
  [/Do you know where my mochi is\?/g, "ドゥー ユー ノウ ウェア マイ モチ イズ？"],
  [/\bwhere my mochi is\b/g, "ウェア マイ モチ イズ"],
  [/Do you know where she lives\?/g, "ドゥー ユー ノウ ウェア シー リブズ？"],
  [/\bwhere does she live\b/g, "ウェア ダズ シー リブ"],
  [/Do you know/g, "ドゥー ユー ノウ"],
  [/\band\b(?= は)/g, "アンド"],
  /* "Some of Them" (G8, Dec 2026): the ladder words, and the arrows read as a pause */
  [/ ?→ ?/g, "、"],
  [/\bthe best\b/g, "ザ ベスト"],
  [/\bbetter\b/g, "ベター"],
  [/\bgood\b/g, "グッド"],
  [/\bsome\b/g, "サム"],
  [/\bmost\b/g, "モースト"],
  [/\ball\b/g, "オール"],
  /* "Who Ate the Cake?" (G9, Dec 2026). Whole sentences first, then the words. */
  [/I ate the cake yesterday/g, "アイ エイト ザ ケーキ イエスタデイ"],
  [/I have eaten the cake/g, "アイ ハブ イートゥン ザ ケーキ"],
  [/I ate it yesterday/g, "アイ エイト イット イエスタデイ"],
  [/I have eaten it/g, "アイ ハブ イートゥン イット"],
  [/I ate it\b/g, "アイ エイト イット"],
  [/\bhave eaten\b/g, "ハブ イートゥン"],
  [/\blast week\b/g, "ラスト ウィーク"],
  [/\balready\b/g, "オールレディ"],
  [/\byet\b/g, "イェット"],
  [/\bago\b/g, "アゴー"],
  [/\bhad eaten\b/g, "ハッド イートゥン"],
  [/\byesterday\b/g, "イエスタデイ"],
  [/\bate\b/g, "エイト"],
  [/\bnow\b/g, "ナウ"],
  [/\bjust\b/g, "ジャスト"],
  [/\bhave\b/g, "ハブ"],
  [/Cの/g, "シーの"],
  [/we \/ our \/ the/g, "ウィー、アワー、ザ"],
  [/100円/g, "ひゃくえん"],
  [/1ぴき/g, "いっぴき"],
  [/「you have」/g, "、ユー ハブ "],
  [/「I have」/g, "、アイ ハブ "],
  [/「we have」/g, "、ウィー ハブ "],
  [/OK/g, "オーケー"],
  [/「I」/g, "アイ "],
  [/「we」/g, "ウィー "],
  [/10回/g, "じゅっかい"],
  /* "The Wish That Couldn't" (G9, Dec 2026) */
  [/\bcould\b/g, "クッド"],
  [/\bcan\b/g, "キャン"],
  [/\bwish\b/g, "ウィッシュ"],
  [/\bhope\b/g, "ホープ"],
  [/\bhad\b/g, "ハッド"],
  [/\bhave\b/g, "ハブ"],
  /* "The Empty Plate" (G9, Dec 2026) */
  [/\bneither\b/g, "ニーザー"],
  [/\beither\b/g, "イーザー"],
  [/\bboth\b/g, "ボウス"],
  [/\btoo\b/g, "トゥー"],
  [/\bnot\b/g, "ノット"],
  [/1つ/g, "ひとつ"],
  [/3つ/g, "みっつ"],
  [/4つ/g, "よっつ"],
  /* "A Cup of the Sea?" (G8, Dec 2026) */
  [/at sea/g, "アット シー"],
  [/by sea/g, "バイ シー"],
  [/on land/g, "オン ランド"],
  [/\bthe\b/g, "ザ"],
  [/1ぱい/g, "いっぱい"],
  /* "One Plastic?" (G6, Dec 2026) */
  [/\bglass\b/g, "グラス"],
  [/\ba\b/g, "ア"],
  [/2つ/g, "ふたつ"],
  /* "The Kanto?" (G6, Dec 2026) */
  [/\bKanto\b/g, "カントー"],
  [/\barea\b/gi, "エリア"],
  [/\bocean\b/gi, "オーシャン"],
  [/\bRiver\b/g, "リバー"],
  [/\bTone\b/g, "トネ"],
  [/\bPacific\b/gi, "パシフィック"],
  [/\bMt\./g, "マウント"],
  [/\bMount\b/g, "マウント"],
  [/\bLake\b/g, "レイク"],
  [/2番目/g, "にばんめ"],
  /* "Which Left?" (G5, Dec 2026) */
  [/\bto your left\b/g, "トゥー ユア レフト"],
  [/\bon your left\b/g, "オン ユア レフト"],
  [/\bin\b/g, "イン"],
  [/\bL\b/g, "エル"],
  /* "Bring or Take?" (G8, Dec 2026) */
  [/I'm coming!/g, "アイム カミング！"],
  [/\bbring\b/g, "ブリング"],
  [/\btake\b/g, "テイク"],
  [/\bcome\b/g, "カム"],
  /* "Five-Year-Old Shiba" (G9, Dec 2026). -ly first, then longer words first. */
  [/-ly(?=[ 　])/g, "エル ワイ"],
  [/\byears\b/g, "イヤーズ"],
  [/\byear\b/g, "イヤー"],
  [/\bfive\b/g, "ファイブ"],
  [/\bold\b/g, "オールド"],
  [/\bone\b/g, "ワン"],
  [/\btwo\b/g, "ツー"],
  [/\bthree\b/g, "スリー"],
  [/\bhour\b/g, "アワー"],
  [/\bday\b/g, "デイ"],
  [/\bbite\b/g, "バイト"],
  [/\bcookies\b/g, "クッキーズ"],
  [/\bparty\b/g, "パーティー"],
  [/\btrip\b/g, "トリップ"],
  [/\bShiba\b/g, "シバ"],
  [/\bdog\b/g, "ドッグ"],
  [/\bcake\b/g, "ケーキ"],
  [/\bred\b/g, "レッド"],
  [/\bis\b/g, "イズ"],
  [/\bs\b/g, "エス"],
  [/(?<=[ァ-ヿ])-(?=[ァ-ヿ])/g, " "],
];
const reading = (t: string) => READ.reduce((s, [a, b]) => s.replace(a, b), t);
/* Japanese lines whose text changed after they were recorded: their position key is already in index.json, so they
   would be skipped. Listed here they are made again (the newest pack wins in index.json). Empty this list once the
   new recording is merged. */
const REDO_JA = new Set<string>([]);
const addJa = (key: string, t: string, say = reading(t)) => {
  const k = vkey(key);
  if (seen.has(k) || (have.has(k) && !REDO_JA.has(key))) return;
  seen.add(k);
  ja.push([k, "claycomics-ja", t, say].join("\t"));
};
for (const c of CLAY_COMICS) {
  const pages = c.intro ? [c.intro, ...(c.intro.more ?? [])] : [];
  pages.forEach((pg, i) => {
    pg.en.forEach(addEn);
    pg.ja.forEach((t, n) => addJa(jaKey(c.id, i === 0 ? "intro" : "intro" + i, n), t, pg.jaSay?.[n] ?? t));
    /* the timeline slider's sentences (TimeSlider, Dec 14 2026): English by text, Japanese under "<part> tl <n>" */
    pg.timeline?.forEach((st, n) => {
      addEn(st.en);
      addJa(jaKey(c.id, (i === 0 ? "intro" : "intro" + i) + " tl", n), st.ja);
    });
  });
  for (const p of c.panels)
    p.lines.forEach((l, n) => {
      if (!l.mute) addEn(l.en); /* a wrong sentence on purpose is never recorded */
      if (l.ja) addJa(jaKey(c.id, p.id, n), l.ja);
    });
}
writeFileSync("scripts/colab/voice-batches/claycomics.tsv", [HEAD, ...en].join("\n") + "\n");
writeFileSync("scripts/colab/voice-batches/claycomics-ja.tsv", [HEAD, ...ja].join("\n") + "\n");
console.log(`${en.length} English, ${ja.length} Japanese line(s) to record`);
