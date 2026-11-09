/* 🎏 "Tsunagi and the Koi" (ツナギとコイ): a 7-page sumi-e / woodblock storybook opened from the island (Nov 2026).
   Language: I like ~ / colours / How many? numbers / This is ~. She is ~. / Where is ~? in, under, by.
   Each page is ONE voice line (en), so one American-voice clip per page; scripts/voice-tsunagi.ts lists them for the
   voice notebook. The scene drawings live in components/koibook/scenes.ts (same page order). */
export type KoiPage = { en: string; ja: string; task?: { en: string; ja: string } };

export const KOI_TITLE = { en: 'Tsunagi and the Koi', ja: 'ツナギとコイ' };

export const KOI_PAGES: KoiPage[] = [
  { en: "Hello! I'm Tsunagi. I like koi!", ja: 'こんにちは！わたしはツナギ。コイが大すき！' },
  { en: 'This is my pond. Look! A red koi. A white koi. A black koi.', ja: 'これはわたしの池。見て！赤いコイ。白いコイ。黒いコイ。' },
  {
    en: "How many koi? Let's count! One. Two. Three. Four. Five!", ja: 'コイは何びき？数えよう！1、2、3、4、5！',
    task: { en: 'Tap each koi to count!', ja: 'コイをタップして数えよう！' },
  },
  { en: 'This is Kin. She is gold. She is my friend.', ja: 'この子はキン。金色だよ。わたしのともだち。' },
  { en: 'Where is Kin? Under the bridge? No. By the rock? No…', ja: 'キンはどこ？橋の下？ちがう。岩のそば？ちがう…' },
  {
    en: 'In the lilies! There she is!', ja: 'スイレンの中！いた！',
    task: { en: 'Where is Kin? Tap to find her!', ja: 'キンはどこ？タップして見つけよう！' },
  },
  { en: 'Look! Koi in the sky! Do you like koi? What do you like?', ja: '見て！空にコイ！コイはすき？あなたは何がすき？' },
];

/** number words said while counting on page 3 */
export const KOI_COUNT = ['One!', 'Two!', 'Three!', 'Four!', 'Five!'];
export const KOI_DONE = 'Five koi! Great job!';

/** every line the storybook says (for the voice notebook) */
export const KOI_LINES: string[] = [...KOI_PAGES.map(p => p.en), ...KOI_COUNT, KOI_DONE];
