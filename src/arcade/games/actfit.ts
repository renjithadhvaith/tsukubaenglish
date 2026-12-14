/* 🎯 Activities grade fit (8 Dec 2026, from the Activities review).
   Each activity has the grades it suits (3–6 = elementary, 7–9 = 中1–中3). The Activities tab shows only the activities that
   fit the unit's grade (teachers can press "Show all"), and puts up to three ⭐ picks first, chosen from the unit's own key
   sentences. Why: 28 of 32 activities showed in every unit, so Grade 3 Unit 1 offered Alibi (past tense) and Advice Hotline. */

export type Fit = { min: number; max?: number; why: string };
export const ACT_FIT: Record<string, Fit> = {
  claydiner: { min: 5, max: 6, why: 'NH Elementary 5 Unit 6 At a restaurant: “What would you like?” “I’d like …” “How much is it?”' },
  moviedir: { min: 6, max: 7, why: 'NH Elementary 6 Unit 7 My Best Memory: “My best memory is …” “We went to …” “We ate …” “It was …”, made into a movie and retold in the third person.' },
  memalbum: { min: 6, max: 7, why: 'NH Elementary 6 Unit 7 My Best Memory: “What’s your best memory?” past tense, “It was …”' },
  flowerpark: { min: 5, max: 9, why: 'Spot-the-mistake review: Grade 5–6 can/like/want, JHS 1 be/do/-s and past, JHS 2 will/than/to + verb, JHS 3 have + -ed, passive, who/that.' },
  oceanchain: { min: 6, max: 7, why: 'NH Elementary 6 Unit 6 Save the animals.: “___ live in the sea.” “___ eat ___.” “We can start from the 4Rs.”' },
  clocktower: { min: 4, max: 5, why: 'Let’s Try 2 Unit 4 What time is it?: “What time is it?” “It’s seven o’clock.” “It’s 8:30.” daily routines.' },
  shapes: { min: 3, max: 4, why: 'Let’s Try 1 Unit 7: shapes, colours, “___, please.”, “How many?”, “This is for you.”' },
  reveal: { min: 3, why: 'Ask the unit question; works with any picture words.' },
  spectrum: { min: 3, why: 'Like / can / how often: one true answer each.' },
  flashcount: { min: 3, max: 6, why: '“How many?” with numbers 1–20.' },
  secretnum: { min: 3, why: 'Numbers + Higher / Lower.' },
  mewo: { min: 3, why: 'in / on / under / by.' },
  zoom: { min: 3, why: 'Yes/No questions about a picture.' },
  sayitlike: { min: 3, why: 'Short lines said with a feeling.' },
  twin: { min: 3, why: '“Which do you like, A or B?”' },
  spyfall: { min: 3, why: 'Grades 3–4 play with unit words.' },
  spotdiff: { min: 3, why: '“Do you have…? How many?” (中1+: There is / are).' },
  monster: { min: 3, why: '“This is ___.” + one more sentence.' },
  orderup: { min: 4, why: 'Let’s Try 2: “What do you want?”; Grade 5+: “What would you like?”' },
  feud: { min: 4, why: '“What ___ do you like?” class survey.' },
  speedtalk: { min: 4, why: 'Needs a unit question to ask many partners.' },
  survey2: { min: 4, why: 'Ask, count, read a chart.' },
  dreamfriend: { min: 4, why: '“He / She has ___.”' },
  strike: { min: 4, why: 'Yes/No questions with “we”.' },
  jsteal: { min: 5, why: 'Ask + report a classmate’s answer.' },
  gacha: { min: 5, why: 'Short personal talk missions.' },
  psych: { min: 5, why: 'Questions about imagination; “If…” from 中3.' },
  hotline: { min: 5, why: 'Advice: “You can… / Let’s…”; needs reading the problem.' },
  haunted: { min: 5, why: 'Reading the scenes + reasons.' },
  escape: { min: 5, why: 'Clues read aloud: “Ken: I like apples.”' },
  island: { min: 5, why: '“We want ___. We can ___ with it.”' },
  magicstick: { min: 5, why: 'Students build their own questions.' },
  builder: { min: 5, why: 'Needs ___ sentences (Grade 5+ units).' },
  recrev: { min: 5, why: 'A 30-second speech.' },
  alibi: { min: 6, why: 'Past tense (“Where did you go?”) starts in Grade 6.' },
  fortunately: { min: 6, why: 'Story frames in the past tense.' },
  fsw: { min: 7, why: '中1–中3 unit grammar.' },
  opinion: { min: 7, why: '中1–中3 reasons.' },
  hotseat: { min: 7, why: '中1–中3 question missions.' },
};
export const fitsGrade = (id: string, grade: number) => { const f = ACT_FIT[id]; return !f || (grade >= f.min && grade <= (f.max ?? 9)); };

/** the hand-picked ⭐ for some units (was in langacts.tsx) */
export const BEST: Record<string, string[]> = {
  'g3/u3': ['flashcount', 'secretnum'], 'g3/u4': ['reveal', 'spectrum'], 'g3/u5': ['builder', 'spectrum'], 'g4/u2': ['reveal', 'spectrum'], 'g4/u3': ['reveal', 'spectrum'], 'g4/u4': ['builder', 'speedtalk'],
  'g5/u3': ['speedtalk', 'spectrum'], 'g5/u2': ['secretnum', 'speedtalk'], 'g6/u2': ['spectrum', 'builder'], 'g6/u3': ['builder', 'speedtalk'], 'g6/u7': ['builder', 'speedtalk'], 'g6/u8': ['builder', 'spectrum'],
};

/** ⭐ picks for a unit, from its key sentences and word groups (first match wins, at most 3, all fitting the grade) */
const RULES: [RegExp, string[]][] = [
  [/\bif (i|you|we) (were|had|could)\b|\bi wish\b/i, ['psych', 'hotline', 'opinion']],
  [/\bhave you ever\b|\bhave (been|lived|known|had|finished|seen)\b|\bhow long have\b/i, ['fsw', 'hotseat', 'spyfall']],
  [/\b(?:[a-z]+one|thing|person|people|[a-z]+s?) (?:who|which) (?:is|are|can|has|have|lives|plays|was|made|changed)\b|\b(?:something|someone|a [a-z]+) that [a-z]+s\b/, ['dreamfriend', 'zoom', 'spyfall']],
  [/\b(should|have to|has to|must)\b/i, ['hotline', 'opinion', 'island']],
  [/\bwould like\b|\bi'd like\b|what do you want\?|how much is it/i, ['claydiner', 'orderup', 'feud']],
  [/best memory|\bwe went to\b/i, ['moviedir', 'memalbum', 'hotseat']],
  [/spot the mistake|find the mistake|mistake|grammar review|まちがい/i, ['flowerpark', 'hotseat', 'fsw']],
  [/\beat\b.*\b(fish|jellyfish|plankton|krill)\b|save the animals|4Rs/i, ['oceanchain', 'hotline', 'island']],
  [/what time is it|o'clock|o’clock/i, ['clocktower', 'reveal', 'speedtalk']],
  [/\b(went|ate|saw|enjoyed|played|watched|visited)\b|\bdid you\b|\b(was|were) [a-z]+ing\b/i, ['alibi', 'fortunately', 'hotseat']],
  [/\bwhere is (the|my|your)\b|\b(under|on|by) the (desk|bed|table|box|chair|sofa|tree)\b/i, ['mewo', 'spotdiff']],
  [/\bthere (is|are)\b/i, ['spotdiff', 'escape']],
  [/\b(triangle|circle|square|rectangle|diamond|shapes?)\b|this is for you/i, ['shapes', 'flashcount', 'reveal']],
  [/\bhow many\b/i, ['flashcount', 'secretnum', 'spotdiff']],
  [/\bgoing to\b|\bwill you\b/i, ['speedtalk', 'gacha', 'hotseat']],
  [/\bcan you\b|\bi can\b|\bcan’t\b|\bcan't\b/i, ['builder', 'spectrum', 'strike']],
  [/\bwant to (go|be|visit)\b/i, ['speedtalk', 'twin', 'gacha']],
  [/\b(usually|always|sometimes|never)\b/i, ['spectrum', 'builder']],
  [/\bwhich do you like\b|\bwhich is\b|\b(better|more \w+|\w+er) than\b|\bthe best\b/i, ['twin', 'opinion', 'feud']],
  [/\b(he|she) (is|can|has|likes|plays)\b|\bthis is my\b/i, ['dreamfriend', 'jsteal']],
  [/\bwhat'?s this\b|\bis it\b/i, ['zoom', 'reveal']],
  [/\bwhat (color|food|sport|animal|fruit|subject|season)\b|\bfavorite\b/i, ['feud', 'spectrum', 'twin']],
  [/\bdo you (like|have)\b/i, ['strike', 'reveal']],
  [/\bweather\b|\bwhat day\b|\bhow'?s the\b/i, ['reveal', 'spectrum']],
  [/\bnice to meet you\b|\bhello\b|\bhow are you\b/i, ['sayitlike', 'monster']],
];
export function recommendActs(grade: number, text: string, groups: string[] = [], best: string[] = []): string[] {
  const out: string[] = [];
  const add = (id: string) => { if (out.length < 3 && !out.includes(id) && fitsGrade(id, grade)) out.push(id); };
  best.forEach(add);
  const t = text.replace(/’/g, "'");
  for (const [re, ids] of RULES) if (re.test(t)) ids.forEach(add);
  if (groups.some(g => /weather|days?$/i.test(g))) add('reveal');
  if (groups.some(g => /number/i.test(g))) { add('flashcount'); add('secretnum'); }
  if (groups.some(g => /food|drink|dessert/i.test(g))) add('orderup');
  if (grade >= 7) { add('fsw'); add('hotseat'); }
  ['reveal', 'spectrum', 'speedtalk', 'twin', 'secretnum'].forEach(add);
  return out;
}
