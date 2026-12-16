/* 🏠 Tsunagi's House (components/tsunagihouse): the words of the little tale, what each thing says when you tap it,
   and 📺 Renji's English Show — Mr. Renji (the ALT from Kerala, India) asks questions from YOUR grade's quiz bank.
   Kept apart from the drawing so it can be tested. The English lines are voice-pack lines (voice-lines TSV). */
import { allEsQuiz, type EsQ } from './esQuiz';

/* the short tale you read as you come in (and what each thing says when you tap it) */
export const HOUSE_LINES: Record<string, { en: string; ja: string }> = {
  intro: { en: 'Behind Mount Tsukuba, there is a little house with a blue door. Who lives here? Tsunagi! Come in!', ja: '筑波山のうしろに、青いドアの小さな家があるよ。だれの家？ツナギの家！入ってね！' },
  tsunagi: { en: 'Welcome to my house! Let’s watch Renji’s English Show on TV!', ja: 'ぼくの家へようこそ！テレビでレンジ先生の英語番組を見よう！' },
  cat: { en: 'Meow! This is Mikan, my cat. She is sleepy.', ja: 'ニャー！ネコのミカンだよ。ねむたいんだって。' },
  clock: { en: 'Tick, tock! What time is it? It’s English time!', ja: 'チク、タク！今何時？英語の時間！' },
  lamp: { en: 'Click! Light on, light off.', ja: 'カチッ！電気をつけたり、消したり。' },
  window: { en: 'Look! Mount Tsukuba and the rice fields. Whoosh, a dragon!', ja: '見て！筑波山と田んぼ。ビューン、りゅうだ！' },
  mikan: { en: 'Mikan oranges on the kotatsu. Yum!', ja: 'こたつの上にみかん。おいしい！' },
  books: { en: 'My picture books. I like reading in English.', ja: 'ぼくの絵本。英語で読むのが好き。' },
  photo: { en: 'A photo from Mr. Renji. This is Kerala, India: palm trees and a houseboat!', ja: 'レンジ先生からの写真。インドのケララ：ヤシの木とハウスボート！' },
  diary: { en: 'My English Diary! Every unit unlocks a page — tap to help me fix my mistakes!', ja: 'ぼくの英語にっき！ユニットごとにページが増えるよ。まちがいを直してね！' },
  planet: { en: 'My home, Planet Kizuna! Tap the photo to visit!', ja: 'ぼくのふるさと、きずな星！写真をタップして遊びに行こう！' },
  tv: { en: 'Renji’s English Show! Tap the TV.', ja: 'レンジ先生の英語番組！テレビをタップしてね。' },
};
export const TAP_SOUND: Record<string, string> = { tsunagi: 'boing', cat: 'kitten', clock: 'clock', lamp: 'switch', window: 'whoosh', mikan: 'yum', books: 'page', diary: 'page', photo: 'camera', planet: 'whoosh' };

/* Mr. Renji's lines on the show (voice-pack lines; scripts list them for the notebook) */
export const RENJI = {
  hello: 'Hello! I’m Renji from Kerala, India. What grade are you in?',
  great: 'Great job!',
  nice: 'Nice try!',
};
export const SHOW_GRADES = [
  { id: 'g3', en: 'Grade 3', ja: '小3' }, { id: 'g4', en: 'Grade 4', ja: '小4' }, { id: 'g5', en: 'Grade 5', ja: '小5' }, { id: 'g6', en: 'Grade 6', ja: '小6' },
  { id: 'g7', en: 'JHS 1', ja: '中1' }, { id: 'g8', en: 'JHS 2', ja: '中2' }, { id: 'g9', en: 'JHS 3', ja: '中3' },
];
/** the questions Mr. Renji can ask a grade: that grade's own questions, each with one right and 2–3 wrong options */
export function showQuestions(gid: string): EsQ[] {
  return allEsQuiz().filter((q) => q.g === gid && q.q && q.a && q.x && q.x.length >= 2);
}
