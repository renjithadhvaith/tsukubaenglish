/* 🧸 Tsunagi's poses (2026-11-10): 66 cut-outs from Renjith's pose sheets (never redrawn, mirrored or stretched):
   the 50 he approved (cleaned with remove.bg) and 16 more with props (ukulele, trophy, gift, teddy…), all upscaled 3× (Dec 5 2026: redone on a Colab GPU with gentle Real-ESRGAN, scripts/colab/Tsunagi_HD.ipynb — the old Lanczos + sharpen copies looked grainy) to
   public/tsunagi/poses/<id>.webp. Used by 🏠 Tsunagi's House (a different pose and line every visit) and by the island's
   Tsunagi (a pose for each stop: look, wave, admire, nap, rest under the tree, the summit, waking up, the talk).
   Measured from the pictures (px, alpha > 24): w/h = picture size, x0/x1 = the figure's left/right edge, top/foot = its
   top and lowest row (the feet; for a jump, the motion lines under it), fig = the STANDING height of Tsunagi on the
   sheet this pose came from — so every pose from one sheet shares one scale and the sheets match each other.
   Kept apart from the drawing so it can be tested. The English lines are short, for grades 3–6. */

export type PoseMove = 'wave' | 'bounce' | 'sway' | 'breathe' | 'tilt' | 'pop' | 'run' | 'shake' | 'peek';
/** where it sits in the house: by the kotatsu, in front of it, on the floor on the left, by the bookshelf, or at the
    room's right edge (the peek: the door edge in that picture lines up with the side of the room) */
export type PoseSpot = 'kotatsu' | 'front' | 'floor' | 'shelf' | 'edge';
/** the island stops it can be used for (actor.ts); 'sleep' = the end of a nap, once the z's have floated up */
export type IslePart = 'greet' | 'wave' | 'look' | 'admire' | 'nap' | 'sleep' | 'rest' | 'summit' | 'wake';
export type TsuPose = {
  id: string; w: number; h: number; x0: number; x1: number; top: number; foot: number; fig: number;
  en: string; ja: string; sound: string; move: PoseMove; spot: PoseSpot; isle: IslePart[];
};

export const POSE_BASE = '/tsunagi/poses/';
export const poseSrc = (id: string) => POSE_BASE + id + '.webp';

export const TSU_POSES: TsuPose[] = [
  { id: '001-wave', w: 396, h: 411, x0: 19, x1: 375, top: 20, foot: 390, fig: 370,
    en: "Hi! Welcome to my house!", ja: "やあ！ぼくの家へようこそ！", sound: 'hello', move: 'wave', spot: 'kotatsu', isle: ['greet', 'wave'] },
  { id: '002-peace-wink', w: 360, h: 414, x0: 17, x1: 340, top: 18, foot: 396, fig: 370,
    en: "Peace! Say cheese!", ja: "ピース！はい、チーズ！", sound: 'camera', move: 'bounce', spot: 'kotatsu', isle: ['greet', 'wave'] },
  { id: '003-thumbs-up', w: 372, h: 420, x0: 18, x1: 351, top: 18, foot: 401, fig: 370,
    en: "Good job today! Thumbs up!", ja: "今日もよくがんばったね！グッド！", sound: 'ding', move: 'wave', spot: 'kotatsu', isle: ['greet', 'wave'] },
  { id: '004-cheer-fists', w: 390, h: 408, x0: 20, x1: 368, top: 19, foot: 387, fig: 370,
    en: "Yay! I finished my homework!", ja: "やったー！宿題がおわった！", sound: 'yay', move: 'bounce', spot: 'kotatsu', isle: ['summit', 'wave'] },
  { id: '005-reading-red-book', w: 327, h: 384, x0: 21, x1: 306, top: 21, foot: 363, fig: 370,
    en: "I'm reading a picture book. It's about a dragon!", ja: "絵本を読んでいるよ。りゅうのお話！", sound: 'page', move: 'sway', spot: 'shelf', isle: ['rest'] },
  { id: '006-happy-cheeks', w: 360, h: 384, x0: 19, x1: 337, top: 20, foot: 363, fig: 370,
    en: "I'm so happy you came!", ja: "来てくれてとってもうれしい！", sound: 'giggle', move: 'sway', spot: 'kotatsu', isle: ['admire'] },
  { id: '007-lying-chin-on-hands', w: 408, h: 327, x0: 20, x1: 386, top: 20, foot: 306, fig: 370,
    en: "I'm relaxing on the tatami. Ahh, nice!", ja: "たたみでゴロゴロ。気持ちいい～！", sound: 'giggle', move: 'sway', spot: 'floor', isle: [] },
  { id: '008-yawn-zzz', w: 414, h: 381, x0: 21, x1: 393, top: 21, foot: 360, fig: 370,
    en: "Yawn… I'm sleepy. Good night!", ja: "ふわぁ…ねむい。おやすみ！", sound: 'snore', move: 'breathe', spot: 'kotatsu', isle: ['nap'] },
  { id: '009-watching-tv', w: 456, h: 345, x0: 22, x1: 435, top: 20, foot: 324, fig: 370,
    en: "Shh! I'm watching cartoons.", ja: "シーッ！アニメを見ているの。", sound: 'giggle', move: 'breathe', spot: 'kotatsu', isle: [] },
  { id: '010-sleeping-in-bed', w: 345, h: 351, x0: 22, x1: 324, top: 21, foot: 329, fig: 370,
    en: "Zzz… It's bedtime. Good night!", ja: "スー…ねる時間だよ。おやすみ！", sound: 'snore', move: 'breathe', spot: 'floor', isle: [] },
  { id: '011-mug-of-tea', w: 363, h: 411, x0: 20, x1: 341, top: 20, foot: 392, fig: 370,
    en: "Hot tea is good on a cold day.", ja: "寒い日はあったかいお茶がいいね。", sound: 'pour', move: 'sway', spot: 'front', isle: ['rest'] },
  { id: '012-laptop', w: 405, h: 405, x0: 20, x1: 384, top: 20, foot: 384, fig: 370,
    en: "I'm writing an email to Mr. Renji.", ja: "レンジ先生にメールを書いているよ。", sound: 'typing', move: 'sway', spot: 'kotatsu', isle: [] },
  { id: '013-wondering-question', w: 345, h: 405, x0: 20, x1: 324, top: 19, foot: 384, fig: 370,
    en: "Hmm… What's for dinner?", ja: "うーん…晩ごはんは何かな？", sound: 'blink', move: 'tilt', spot: 'kotatsu', isle: ['look'] },
  { id: '014-idea-bulb', w: 426, h: 423, x0: 17, x1: 405, top: 22, foot: 402, fig: 370,
    en: "I have an idea! Let's play a game!", ja: "いいこと思いついた！ゲームしよう！", sound: 'idea', move: 'pop', spot: 'kotatsu', isle: ['admire'] },
  { id: '015-running-dust', w: 378, h: 423, x0: 20, x1: 359, top: 19, foot: 403, fig: 370,
    en: "I'm home! I ran all the way!", ja: "ただいま！ずっと走ってきたよ！", sound: 'whoosh', move: 'run', spot: 'kotatsu', isle: [] },
  { id: '016-peace-sign', w: 378, h: 354, x0: 20, x1: 357, top: 20, foot: 332, fig: 312,
    en: "Peace! I love English!", ja: "ピース！英語が大好き！", sound: 'yay', move: 'bounce', spot: 'kotatsu', isle: ['wave'] },
  { id: '017-thumbs-up', w: 312, h: 354, x0: 19, x1: 290, top: 20, foot: 333, fig: 312,
    en: "Nice! You can do it!", ja: "いいね！きみならできる！", sound: 'ding', move: 'wave', spot: 'kotatsu', isle: ['greet'] },
  { id: '018-wave', w: 360, h: 354, x0: 19, x1: 338, top: 20, foot: 333, fig: 312,
    en: "Hello! How are you?", ja: "こんにちは！元気？", sound: 'hello', move: 'wave', spot: 'kotatsu', isle: ['greet', 'wave'] },
  { id: '019-wink-fist', w: 327, h: 345, x0: 20, x1: 305, top: 20, foot: 324, fig: 312,
    en: "Let's do our best today!", ja: "今日もがんばろう！", sound: 'cheer', move: 'bounce', spot: 'kotatsu', isle: [] /* retired: see RETIRED_POSES */ },
  { id: '020-reading-red-book', w: 270, h: 324, x0: 20, x1: 251, top: 20, foot: 303, fig: 312,
    en: "Shh… I'm reading. This story is funny!", ja: "シーッ…読書中。このお話、おもしろい！", sound: 'page', move: 'sway', spot: 'shelf', isle: ['rest'] },
  { id: '021-popcorn', w: 249, h: 318, x0: 20, x1: 228, top: 19, foot: 297, fig: 312,
    en: "Popcorn! Do you want some?", ja: "ポップコーン！少しいる？", sound: 'popcorn', move: 'sway', spot: 'front', isle: ['rest'] },
  { id: '027-magnifying-glass', w: 249, h: 294, x0: 20, x1: 230, top: 19, foot: 274, fig: 312,
    en: "I'm a detective! Where is my sock?", ja: "ぼくは探偵！くつしたはどこ？", sound: 'blink', move: 'tilt', spot: 'kotatsu', isle: ['look'] },
  { id: '033-ok-sign', w: 252, h: 306, x0: 18, x1: 234, top: 19, foot: 286, fig: 312,
    en: "OK! Let's start the English class!", ja: "オーケー！英語の授業を始めよう！", sound: 'ding', move: 'pop', spot: 'kotatsu', isle: ['greet'] },
  { id: '034-pom-poms', w: 390, h: 312, x0: 18, x1: 372, top: 18, foot: 291, fig: 312,
    en: "Go, go, Tsukuba! Fight!", ja: "フレー、フレー、つくば！", sound: 'cheer', move: 'bounce', spot: 'kotatsu', isle: ['summit', 'wave'] },
  { id: '036-ukulele', w: 339, h: 306, x0: 18, x1: 318, top: 18, foot: 287, fig: 312,
    en: "I can play the ukulele. Listen!", ja: "ウクレレがひけるよ。聞いてね！", sound: 'guitar', move: 'sway', spot: 'front', isle: ['rest'] },
  { id: '039-backpack-walking', w: 258, h: 315, x0: 20, x1: 240, top: 17, foot: 296, fig: 312,
    en: "I'm going to school. See you later!", ja: "学校に行ってきます。またね！", sound: 'footsteps', move: 'run', spot: 'kotatsu', isle: [] },
  { id: '043-star', w: 336, h: 348, x0: 20, x1: 318, top: 17, foot: 330, fig: 332,
    en: "I got a gold star! Yay!", ja: "金の星をもらったよ！やったー！", sound: 'sparkle', move: 'pop', spot: 'kotatsu', isle: ['admire'] },
  { id: '053-teddy-bear', w: 297, h: 309, x0: 20, x1: 277, top: 18, foot: 290, fig: 332,
    en: "This is my teddy bear. His name is Kuma.", ja: "ぼくのテディベア。名前はクマ。", sound: 'aww', move: 'sway', spot: 'front', isle: ['rest'] },
  { id: '057-surprised', w: 288, h: 315, x0: 17, x1: 267, top: 18, foot: 296, fig: 332,
    en: "Wow! Is that a dragon at the window?", ja: "わっ！窓にりゅうがいる？", sound: 'wow', move: 'shake', spot: 'kotatsu', isle: ['wake'] },
  { id: '060-megaphone', w: 348, h: 321, x0: 18, x1: 327, top: 18, foot: 303, fig: 332,
    en: "Attention, please! It's English time!", ja: "みなさーん！英語の時間ですよ！", sound: 'cheer', move: 'bounce', spot: 'kotatsu', isle: ['wave'] },
  { id: '061-gift', w: 267, h: 315, x0: 17, x1: 249, top: 17, foot: 295, fig: 332,
    en: "Here's a present for you! Happy birthday!", ja: "プレゼントだよ！お誕生日おめでとう！", sound: 'tada', move: 'pop', spot: 'kotatsu', isle: ['greet'] },
  { id: '062-pencils', w: 342, h: 327, x0: 19, x1: 324, top: 19, foot: 306, fig: 332,
    en: "I'm drawing a picture of you!", ja: "きみの絵をかいているよ！", sound: 'scribble', move: 'sway', spot: 'front', isle: ['rest'] },
  { id: '068-reading-glasses', w: 306, h: 342, x0: 19, x1: 287, top: 18, foot: 324, fig: 302,
    en: "I'm reading the newspaper. I'm so smart!", ja: "新聞を読んでいるよ。かしこいでしょ！", sound: 'page', move: 'sway', spot: 'shelf', isle: ['rest'] },
  { id: '075-music-dance', w: 369, h: 345, x0: 19, x1: 348, top: 18, foot: 324, fig: 302,
    en: "La la la! Let's sing and dance!", ja: "ラララ！歌っておどろう！", sound: 'sing', move: 'bounce', spot: 'kotatsu', isle: ['wave'] },
  { id: '076-trophy', w: 321, h: 333, x0: 19, x1: 303, top: 18, foot: 312, fig: 302,
    en: "I won! I'm the jump rope champion!", ja: "優勝！なわとびチャンピオン！", sound: 'tada', move: 'pop', spot: 'kotatsu', isle: ['summit'] },
  { id: '082-teacher-pointer', w: 303, h: 309, x0: 20, x1: 284, top: 19, foot: 290, fig: 302,
    en: "Repeat after me: apple, banana, cherry!", ja: "まねして言ってね：アップル、バナナ、チェリー！", sound: 'chalk', move: 'wave', spot: 'kotatsu', isle: ['greet'] },
  { id: '083-confetti-cheer', w: 363, h: 300, x0: 18, x1: 345, top: 19, foot: 282, fig: 302,
    en: "Congratulations! You did it!", ja: "おめでとう！できたね！", sound: 'tada', move: 'bounce', spot: 'kotatsu', isle: ['summit'] },
  { id: '085-pointing', w: 378, h: 414, x0: 17, x1: 357, top: 20, foot: 393, fig: 373,
    en: "Look over there! Can you see the dragon?", ja: "あっちを見て！りゅうが見える？", sound: 'wow', move: 'tilt', spot: 'kotatsu', isle: ['look'] },
  { id: '086-reading-red-book', w: 375, h: 411, x0: 20, x1: 354, top: 19, foot: 390, fig: 373,
    en: "I like reading in English!", ja: "英語で読むのが好き！", sound: 'page', move: 'sway', spot: 'shelf', isle: ['rest'] },
  { id: '087-happy-sitting', w: 309, h: 393, x0: 17, x1: 291, top: 20, foot: 375, fig: 373,
    en: "I'm happy. Let's be friends!", ja: "うれしいな。友だちになろう！", sound: 'giggle', move: 'sway', spot: 'front', isle: ['admire'] },
  { id: '088-yawn-zzz', w: 339, h: 387, x0: 20, x1: 320, top: 19, foot: 369, fig: 373,
    en: "I'm tired. Time for a nap.", ja: "つかれた。お昼寝の時間。", sound: 'snore', move: 'breathe', spot: 'kotatsu', isle: ['nap'] },
  { id: '089-watching-tv', w: 498, h: 360, x0: 18, x1: 478, top: 20, foot: 340, fig: 373,
    en: "This show is so funny!", ja: "この番組、すごくおもしろい！", sound: 'giggle', move: 'sway', spot: 'kotatsu', isle: [] },
  { id: '090-laptop', w: 357, h: 399, x0: 19, x1: 336, top: 17, foot: 379, fig: 373,
    en: "I'm studying English on my computer.", ja: "パソコンで英語の勉強中。", sound: 'typing', move: 'sway', spot: 'kotatsu', isle: [] },
  { id: '091-popcorn', w: 321, h: 393, x0: 20, x1: 300, top: 20, foot: 372, fig: 373,
    en: "Popcorn and a movie. Yummy!", ja: "ポップコーンと映画。おいしい！", sound: 'popcorn', move: 'sway', spot: 'front', isle: ['rest'] },
  { id: '092-drink-straw', w: 348, h: 390, x0: 20, x1: 328, top: 20, foot: 371, fig: 373,
    en: "Orange juice. Glug, glug!", ja: "オレンジジュース。ごくごく！", sound: 'pour', move: 'sway', spot: 'front', isle: ['rest'] },
  { id: '093-jump-joy', w: 324, h: 387, x0: 18, x1: 305, top: 19, foot: 366, fig: 373,
    en: "Jump, jump! I'm so excited!", ja: "ジャンプ、ジャンプ！ワクワクする！", sound: 'boing', move: 'bounce', spot: 'kotatsu', isle: ['wave', 'wake'] },
  { id: '094-running', w: 441, h: 405, x0: 20, x1: 422, top: 20, foot: 384, fig: 373,
    en: "Run, run! I'm late for school!", ja: "走れ、走れ！学校に遅れちゃう！", sound: 'whoosh', move: 'run', spot: 'kotatsu', isle: [] },
  { id: '095-sleeping-on-pillow', w: 405, h: 360, x0: 20, x1: 385, top: 20, foot: 340, fig: 373,
    en: "Zzz… Mikan the cat is sleepy too.", ja: "スー…ネコのミカンもねむいって。", sound: 'snore', move: 'breathe', spot: 'floor', isle: ['sleep', 'rest'] },
  { id: '096-wondering-question', w: 354, h: 393, x0: 20, x1: 333, top: 20, foot: 375, fig: 373,
    en: "What's that sound? Is it the dragon?", ja: "今の音は何？りゅうかな？", sound: 'listen', move: 'tilt', spot: 'kotatsu', isle: ['look'] },
  { id: '097-crying', w: 342, h: 387, x0: 18, x1: 321, top: 20, foot: 367, fig: 373,
    en: "Boo-hoo! I dropped my ice cream!", ja: "えーん！アイスを落としちゃった！", sound: 'sad', move: 'shake', spot: 'kotatsu', isle: [] },
  { id: '098-heart-hug', w: 348, h: 417, x0: 20, x1: 327, top: 20, foot: 396, fig: 373,
    en: "I love my house. I love my friends!", ja: "ぼくの家が大好き。友だちも大好き！", sound: 'heart', move: 'sway', spot: 'kotatsu', isle: ['admire'] },
  { id: '099-wave', w: 402, h: 405, x0: 20, x1: 382, top: 20, foot: 384, fig: 364,
    en: "Hi! Nice to see you again!", ja: "やあ！また会えてうれしい！", sound: 'hello', move: 'wave', spot: 'kotatsu', isle: ['greet', 'wave'] },
  { id: '100-wave-sitting', w: 360, h: 402, x0: 20, x1: 341, top: 20, foot: 383, fig: 364,
    en: "Come in! Sit down, please.", ja: "どうぞ入って！すわってね。", sound: 'hello', move: 'wave', spot: 'front', isle: ['greet'] },
  { id: '101-jump-wink', w: 405, h: 432, x0: 21, x1: 385, top: 20, foot: 411, fig: 364,
    en: "Yahoo! It's a sunny day!", ja: "ヤッホー！いい天気！", sound: 'boing', move: 'bounce', spot: 'kotatsu', isle: ['wave', 'summit'] },
  { id: '102-sitting-smile', w: 357, h: 396, x0: 20, x1: 336, top: 20, foot: 376, fig: 364,
    en: "Let's sit by the kotatsu. It's warm!", ja: "こたつに入ろう。あったかいよ！", sound: 'giggle', move: 'sway', spot: 'front', isle: ['admire'] },
  { id: '103-reading-blue-book', w: 339, h: 387, x0: 20, x1: 319, top: 19, foot: 366, fig: 364,
    en: "This book is about stars. Twinkle, twinkle!", ja: "これは星の本。キラキラ！", sound: 'page', move: 'sway', spot: 'shelf', isle: ['rest'] },
  { id: '104-yawn-zzz', w: 393, h: 384, x0: 20, x1: 372, top: 20, foot: 363, fig: 364,
    en: "Good morning… I'm still sleepy.", ja: "おはよう…まだねむい。", sound: 'snore', move: 'breathe', spot: 'kotatsu', isle: ['nap'] },
  { id: '105-tv-beanbag', w: 495, h: 402, x0: 20, x1: 475, top: 20, foot: 379, fig: 364,
    en: "My beanbag is so soft. TV time!", ja: "ビーズクッション、ふわふわ。テレビの時間！", sound: 'squish', move: 'sway', spot: 'kotatsu', isle: [] },
  { id: '106-wondering-question', w: 348, h: 375, x0: 20, x1: 327, top: 18, foot: 354, fig: 364,
    en: "Where is my cat, Mikan?", ja: "ネコのミカンはどこかな？", sound: 'blink', move: 'tilt', spot: 'kotatsu', isle: ['look'] },
  { id: '107-cheer-excited', w: 363, h: 381, x0: 19, x1: 343, top: 20, foot: 360, fig: 364,
    en: "Wow! You came to my house!", ja: "わあ！ぼくの家に来てくれた！", sound: 'wow', move: 'bounce', spot: 'kotatsu', isle: ['wake', 'summit'] },
  { id: '108-heart-hug', w: 327, h: 372, x0: 18, x1: 307, top: 17, foot: 351, fig: 364,
    en: "Thank you for visiting!", ja: "遊びに来てくれてありがとう！", sound: 'heart', move: 'sway', spot: 'kotatsu', isle: ['admire'] },
  { id: '109-wink-sparkle', w: 402, h: 408, x0: 20, x1: 381, top: 20, foot: 388, fig: 364,
    en: "Ta-da! My room is clean today!", ja: "ジャーン！今日はお部屋がきれい！", sound: 'sparkle', move: 'pop', spot: 'kotatsu', isle: ['admire', 'summit'] },
  { id: '110-idea-bulb', w: 426, h: 441, x0: 21, x1: 405, top: 20, foot: 420, fig: 364,
    en: "I know! Let's read a book together!", ja: "そうだ！いっしょに本を読もう！", sound: 'idea', move: 'pop', spot: 'kotatsu', isle: ['admire'] },
  { id: '111-crying', w: 348, h: 390, x0: 20, x1: 328, top: 21, foot: 371, fig: 364,
    en: "Boo-hoo! My tea is too hot!", ja: "えーん！お茶が熱すぎる！", sound: 'sad', move: 'shake', spot: 'kotatsu', isle: [] },
  { id: '112-cheer-jump', w: 369, h: 444, x0: 19, x1: 348, top: 20, foot: 423, fig: 364,
    en: "Hooray! It's Saturday!", ja: "やったー！土曜日だ！", sound: 'cheer', move: 'bounce', spot: 'kotatsu', isle: ['summit', 'wave'] },
  { id: '113-peeking-wall', w: 321, h: 432, x0: 20, x1: 300, top: 21, foot: 409, fig: 364,
    en: "Peekaboo! I see you!", ja: "いないいない…ばあ！見つけた！", sound: 'giggle', move: 'peek', spot: 'edge', isle: [] },
  /* 114 (Dec 6 2026): Renjith's thinking pose (finger on chin), from his own picture; its checkerboard background removed
     with rembg (isnet), never redrawn. A newer 3D render than the sheet poses, so fig = its own standing height. Also used
     small in 🪟 Window Town. */
  { id: '114-thinking-chin', w: 339, h: 364, x0: 20, x1: 318, top: 20, foot: 343, fig: 323,
    en: "Hmm… What should we do today?", ja: "うーん…今日は何をしようかな？", sound: 'blink', move: 'tilt', spot: 'front', isle: ['look'] },
];
export const poseById = (id: string) => TSU_POSES.find((p) => p.id === id);
/** the poses the island can show for one kind of stop */
/** 😉 poses kept on disk but no longer shown (Nov 2026): 019's wink came out of the cut-out with the L nose fused onto the
    winking eye, so it looked odd. The house and the island use the clean winks instead (002 peace-wink, 109 wink-sparkle). */
export const RETIRED_POSES = new Set<string>(['019-wink-fist']);
export const islePoses = (part: IslePart) => TSU_POSES.filter((p) => p.isle.includes(part));
/** the pointing pose: the island's Tsunagi points at the clay book with it (the book is on its right on screen) */
export const POINT_POSE = '085-pointing';

/** a shuffle bag: every pose comes once before any comes again, and never the same one twice in a row */
export function nextFromBag(bag: string[], all: string[], last: string | null, rand: () => number = Math.random): { pick: string; bag: string[] } {
  let b = bag.filter((x) => all.includes(x));
  if (!b.length) {
    b = all.slice();
    for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [b[i], b[j]] = [b[j] as string, b[i] as string]; }
    if (b.length > 1 && b[b.length - 1] === last) [b[0], b[b.length - 1]] = [b[b.length - 1] as string, b[0] as string];
  }
  const pick = b.pop() as string;
  return { pick, bag: b };
}
