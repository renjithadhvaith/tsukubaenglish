/* 🧑‍🌾 Kakashi's storybook (Nov 2026) — the scarecrow's 2nd tap now opens THIS comic in the island's sumi-e
   storybook (like the creatures' tales), instead of jumping straight into the film. The last page is a little
   cinema: tap the screen (KAKASHI_TAP in koibook/scenes.ts) and the real "On watch for 24 hours" film plays.
   English stays at Grade 3–4 level. These lines are voice-pack lines (scripts/voice-tsunagi.ts). */
import type { TalePage } from '../../data/critterTales';

export const KAKASHI_TITLE = { en: "Kakashi's Day", ja: 'カカシの一日' };
export const KAKASHI_PAGES: (TalePage & { task?: { en: string; ja: string } })[] = [
  { en: "Good morning! I'm Kakashi. I stand in the rice field.", ja: 'おはよう！ぼくはカカシ。田んぼに立っているよ。' },
  { en: 'At noon, my friend the sparrow comes. Hello, little bird!', ja: 'おひるに、ともだちのスズメが来るよ。やあ、小鳥さん！' },
  { en: 'At night, I watch the stars. The sparrow sleeps in the tree. I am not sleepy!', ja: '夜は星を見ているよ。スズメは木の上でねんね。ぼくはねむくないよ！' },
  {
    en: 'My day is 24 hours long. Watch my little film!', ja: 'ぼくの一日は24時間。ぼくの映画を見てね！',
    task: { en: 'Tap the screen to play the film!', ja: 'スクリーンをタップすると映画が始まるよ！' },
  },
];
