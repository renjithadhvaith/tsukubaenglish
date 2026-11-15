/* ⚡ The "can this game be played with these words?" checks that live inside the game files themselves.
   games/meta.ts loads this module on demand (loadNeeds), so the game list no longer pulls every game into the
   Home page's first download (speed audit, 15 Nov 2026). The Unit page waits for it; the game player imports it. */
export { abcNeed } from './abc';
export { sentenceNeed } from './sentences';
export { soundNeed } from './sounds';
export { slipNeed, comicNeed } from './gameNeeds';
export { langNeed } from './langacts';
export { jhsNeed } from './jhsacts';
export { typeNeed } from './typegames';
export { readAlongLines } from './readalong';
export { gmClipsFor } from './grammarmagic';
export { rallyQuestions } from './quizrally3d';
export { lwNeed } from './livingwords';
export { ibNeedMsg } from './ibaraki';
