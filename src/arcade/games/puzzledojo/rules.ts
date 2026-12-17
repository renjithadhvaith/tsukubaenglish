/* 🥷 Puzzle Dojo: full "How to play" for every puzzle (Dec 17 2026 — Renjith found some rules not obvious, e.g. what "1 1" means).
   steps = numbered rules (English + Japanese, same order); ex = small pictures with a caption; tip = one strategy hint.
   Squares in examples: ⬛ filled / ⬜ empty. Keep every line short enough for a phone. */
export type HowTo = { steps: [string, string][]; ex?: { pic: string[]; en: string; ja: string }[]; tip: [string, string] };

export const HOW: Record<string, HowTo> = {
  flip: {
    steps: [
      ['Every lantern is ON (lit) or OFF (dark). Light ALL of them.', 'ちょうちんは「ついている」か「消えている」。ぜんぶ光らせよう。'],
      ['Tapping a lantern switches it AND its neighbours up, down, left and right (not diagonals).', 'タップすると、そのちょうちんと上下左右のとなり（ななめはなし）が切りかわる。'],
      ['A corner tap switches 3 lanterns, an edge tap 4, a middle tap 5.', 'すみは3つ、はしは4つ、まん中は5つ切りかわる。'],
      ['Tapping the same lantern twice undoes it. The order of taps does not matter.', '同じちょうちんを2回タップすると元にもどる。タップの順番は関係ない。'],
      ['"Best possible" is the fewest taps. Solve it in that many for ⭐⭐⭐.', '「Best possible」は最少タップ数。その回数でとけば⭐⭐⭐。'],
    ],
    ex: [{ pic: ['⬜🟨⬜', '🟨🟨🟨', '⬜🟨⬜'], en: 'Tap the middle: the 5 yellow lanterns switch.', ja: 'まん中をタップ：黄色の5つが切りかわる。' }],
    tip: ['Fix the top row by tapping lanterns in the row BELOW it, then go down row by row.', '上の列は、その「下の列」をタップして直そう。1列ずつ下へ。'],
  },
  slide: {
    steps: [
      ['The tiles hold the letters of an English word, then ⭐ tiles, then one empty space.', 'タイルには英単語の文字、そのあとに⭐、そして空きマスが1つ。'],
      ['Tap a tile next to the empty space (or anywhere in the same row or column) to slide it into the gap.', '空きマスのとなり（同じ列ならどこでも）をタップすると、すべりこむ。'],
      ['Make the word shown at "Make:": read left → right, top → bottom. The ⭐ tiles come after the word; the gap ends in the bottom-right corner.', '「Make:」の単語を、左→右、上→下に作ろう。⭐は単語のあと、空きマスは右下。'],
      ['Green tiles are already in the right place.', '緑のタイルは正しい場所にある。'],
      ['Fewer moves = more stars. Tap 🔊 to hear the word.', '少ない手数ほど星が多い。🔊で単語を聞こう。'],
    ],
    tip: ['Finish the top row first, then the left column, then the rest.', 'まず一番上の列、次に左の列、最後に残りをそろえよう。'],
  },
  pop: {
    steps: [
      ['Candies of the same kind that touch (up, down, left, right) make a group.', '同じキャンディが上下左右でつながると、グループになる。'],
      ['Tap a group of 2 or more to pop it. One candy alone cannot pop.', '2つ以上のグループをタップすると消える。1つだけは消えない。'],
      ['Candies above fall down. Empty columns slide to the left.', '上のキャンディは下に落ちる。空いた列は左につまる。'],
      ['Big groups score much more: 2 candies = 10, 5 = 34, 10 = 114 points.', '大きいグループほど高得点：2個=10点、5個=34点、10個=114点。'],
      ['It ends when no group is left. 0 candies left = ⭐⭐⭐, 5 or fewer = ⭐⭐.', 'グループがなくなったら終わり。残り0個=⭐⭐⭐、5個以下=⭐⭐。'],
    ],
    tip: ['Don’t pop the biggest colour too early: pop other colours first so it can grow.', '一番多い色は早く消さないで。ほかの色を先に消して大きく育てよう。'],
  },
  mines: {
    steps: [
      ['Traps 💣 hide under some squares. Open every square that is NOT a trap.', 'いくつかのマスにワナ💣がかくれている。ワナではないマスをぜんぶ開けよう。'],
      ['Tap to open. Your first tap is always safe.', 'タップで開ける。最初のタップはいつも安全。'],
      ['A number = how many traps touch that square, in all 8 directions (diagonals too). A blank square has 0, and its neighbours open by themselves.', '数字＝そのマスにふれているワナの数（ななめもふくむ8方向）。空白は0で、まわりが自動で開く。'],
      ['Sure a square is a trap? Long-press it (or use 🚩 Flag mode) to plant a flag. Flags are just reminders.', 'ワナだと分かったら長押し（または🚩モード）で旗を立てよう。旗はメモ。'],
      ['Open a trap = 💥. Then try a new puzzle.', 'ワナを開けると💥。新しい問題にチャレンジ。'],
    ],
    ex: [{ pic: ['1️⃣⬜', '⬜🟫'], en: 'This 1 touches only ONE closed square 🟫, so that square is a trap.', ja: '「1」が閉じたマス🟫1つだけにふれている → そこがワナ。' }],
    tip: ['Look for a number that touches exactly that many closed squares: they are all traps.', '数字と同じ数だけ閉じたマスにふれていたら、ぜんぶワナ。'],
  },
  flood: {
    steps: [
      ['Your paint starts in the TOP-LEFT square. Every square joined to it in the same colour is your paint area.', 'ペイントは左上のマスから。つながった同じ色のマスがあなたのエリア。'],
      ['Choose a colour: your whole area turns that colour and swallows every touching square of that colour.', '色をえらぶと、エリア全体がその色になり、となりの同じ色を取りこむ。'],
      ['Make the whole board one colour before the moves run out.', '手数がなくなる前に、ボード全体を1色にしよう。'],
      ['Within the best number = ⭐⭐⭐, within the limit = ⭐⭐, over the limit = ⭐.', 'ベスト手数以内=⭐⭐⭐、制限以内=⭐⭐、オーバー=⭐。'],
      ['Say each colour in English as you choose it!', '色をえらぶとき、英語で色の名前を言おう！'],
    ],
    tip: ['Pick the colour that grows your area the most, and head for the far corner.', 'エリアが一番広がる色をえらび、反対のすみをめざそう。'],
  },
  untangle: {
    steps: [
      ['The yarn balls (dots) are joined by strings (lines).', '毛糸玉（点）は糸（線）でつながっている。'],
      ['Drag the balls anywhere. The strings stretch with them.', '毛糸玉はどこへでも動かせる。糸もいっしょにのびる。'],
      ['A red dashed string crosses another string. A green string crosses nothing.', '赤い点線は、ほかの糸と交わっている。緑の糸は交わっていない。'],
      ['Make every string green: no crossings at all.', 'ぜんぶの糸を緑にしよう（交わりゼロ）。'],
      ['Strings that only meet at a ball are fine.', '毛糸玉で出会うだけならOK。'],
    ],
    tip: ['Move the ball with the most red strings first, and spread the balls out.', '赤い糸が一番多い毛糸玉から動かして、広げよう。'],
  },
  net: {
    steps: [
      ['Every tile has a piece of wire. The ⚡ power station is in the middle.', 'どのタイルにも電線がある。まん中が⚡発電所。'],
      ['Tap a tile to turn it a quarter turn. Tiles never move, they only turn.', 'タップすると90度回る。タイルは動かず、回るだけ。'],
      ['Power flows only where two wire ends meet. Powered wires glow yellow; houses light up 🏠 (🏚️ = no power yet).', '電気は電線のはしどうしがつながる所だけ流れる。電気が来ると黄色に光り、家🏠が明るくなる（🏚️はまだ）。'],
      ['Win: every tile has power and no wire end points to nothing.', 'クリア：全部のタイルに電気が来て、どこにもつながらないはしがない。'],
      ['Fewer turns = more stars.', '少ない回数ほど星が多い。'],
    ],
    tip: ['Start at the edges and corners: a wire end can never point off the board.', 'はしとすみから始めよう。電線はボードの外を向けない。'],
  },
  pegs: {
    steps: [
      ['The board has holes; the brown balls are pegs.', 'ボードには穴があり、茶色の玉がペグ。'],
      ['Tap a peg (it turns green), then tap a glowing empty hole 2 steps away in a straight line (up, down, left, right).', 'ペグをタップ（緑になる）→ 2マス先の光っている空き穴をタップ（上下左右）。'],
      ['The peg jumps over the peg in between, and that middle peg is taken away.', 'ペグはとなりのペグをとびこえ、とびこえられたペグは消える。'],
      ['You can only jump over a peg into an empty hole. No diagonal jumps.', 'ペグをこえて空き穴にだけ着地できる。ななめはだめ。'],
      ['Finish with ONE peg. ↩️ Undo is free, but fewer undos = more stars.', '最後にペグを1本にしよう。↩️は何回でもOK、でも少ないほど星が多い。'],
    ],
    ex: [{ pic: ['🟤🟤⚪', '⚪⚪🟤'], en: 'Before → after: the left peg jumps over the middle peg; the middle peg is removed.', ja: '前 → 後：左のペグがまん中をとびこえ、まん中は消える。' }],
    tip: ['Keep pegs close together. A peg left alone far away can never be removed.', 'ペグはなるべくまとめて。遠くにひとりぼっちのペグは取れなくなる。'],
  },
  code: {
    steps: [
      ['A secret row of colours is hidden. Easy: 3 colours, no repeats. Hard: 5 colours that can repeat.', 'ひみつの色の列がかくれている。かんたん：3色・同じ色なし。むずかしい：5色・同じ色あり。'],
      ['Tap colour buttons to fill your guess (say each colour!). Tap a slot to clear it. Then ✔ Check.', '色ボタンで予想をうめよう（色を英語で！）。マスをタップで消せる。✔ Checkで確認。'],
      ['● black = a right colour in the right place. ○ white = a right colour in the wrong place.', '●黒＝色も場所も正解。○白＝色は正解、場所がちがう。'],
      ['The dots do not say WHICH colour is right. Use them to make a better guess.', '点は「どの色が」正解かは教えない。ヒントにして次の予想を立てよう。'],
      ['Crack the code before the tries run out. Fewer tries = more stars.', '回数がなくなる前にコードをとこう。少ないほど星が多い。'],
    ],
    ex: [{ pic: ['Secret: 🔴🔵🟢', 'Guess:  🔴🟢🟡  →  ● ○'], en: 'Red is right and in the right place (●). Green is right but in the wrong place (○). Yellow is not in the code.', ja: '赤は色も場所も正解（●）。緑は色だけ正解（○）。黄色はない。' }],
    tip: ['Change one colour at a time to find out which dot belongs to it.', '1色ずつ変えると、どの点がどの色か分かる。'],
  },
  picture: {
    steps: [
      ['Each number is a block of filled squares side by side, with no gap inside the block.', '数字は「つながってぬられたマスのかたまり」の長さ。'],
      ['Row numbers read left → right. Column numbers read top → bottom.', '行の数字は左→右、列の数字は上→下の順。'],
      ['Between two blocks there is at least one empty square.', 'かたまりとかたまりの間には、少なくとも1マス空ける。'],
      ['"1 1" = 1 filled square, a gap, then 1 more filled square. "5" on a row of 5 = fill the whole row. "0" = nothing in that line.', '「1 1」＝1マスぬる・空ける・1マスぬる。5マスの行の「5」＝全部ぬる。「0」＝その列は何もぬらない。'],
      ['■ Fill paints; ✖ Mark empty puts an X where you know nothing goes. Drag to paint many squares.', '■ Fillでぬる、✖ Mark emptyで「ぬらない」マスに×。ドラッグでまとめてぬれる。'],
      ['A clue turns pale when its line is right. When every line is right, an English word appears!', '列が正しいと数字がうすくなる。全部正しいと英単語の絵が出てくる！'],
    ],
    ex: [
      { pic: ['1 1  →  ⬛⬜⬛⬜⬜', '      or ⬜⬛⬜⬜⬛'], en: '"1 1": two single squares with a gap between (many places are possible).', ja: '「1 1」：間を空けた1マスが2つ（場所はいろいろ）。' },
      { pic: ['3  →  ⬜⬜⬛⬜⬜'], en: '"3" on 5 squares: wherever it goes, the middle square is always filled.', ja: '5マスに「3」：どこに置いても、まん中は必ずぬる。' },
    ],
    tip: ['Start with the biggest numbers and the 0s, then use ✖ to mark squares that must stay empty.', '大きい数字と0から始めて、ぬらないマスには✖を。'],
  },
  tents: {
    steps: [
      ['Every tree 🌳 gets its own tent ⛺ right next to it: up, down, left or right (not diagonal).', '木🌳1本に、テント⛺を1つ、上下左右のとなりに（ななめはなし）。'],
      ['There are as many tents as trees.', 'テントの数＝木の数。'],
      ['Tents never touch each other, not even at a corner.', 'テントどうしはくっつかない（ななめのすみもだめ）。'],
      ['The numbers on the right = tents in that row. The numbers below = tents in that column. Green = correct, red = too many.', '右の数字＝その行のテントの数、下の数字＝その列のテントの数。緑＝正解、赤＝多すぎ。'],
      ['Tap a square: ⛺ tent → 🌱 grass (sure: no tent) → empty.', 'マスをタップ：⛺テント → 🌱草（テントなし）→ 空。'],
    ],
    ex: [{ pic: ['⛺🌳⬜', '⬜⬜⬜', '⬜🌳⛺'], en: 'Each tree has its own tent beside it, and the two tents do not touch.', ja: 'どの木にもとなりにテントがあり、テントどうしはくっついていない。' }],
    tip: ['Rows and columns with 0 → fill them with 🌱. Squares not next to any tree can never hold a tent.', '0の行・列は🌱でうめよう。木のとなりでないマスにはテントは置けない。'],
  },
  detective: {
    steps: [
      ['Each person has ONE thing in each group (one pet, one color…), and no two people have the same thing.', '1人に1つずつ（ペット1ぴき、色1つ…）。同じものを持つ人は2人いない。'],
      ['Read each clue. "Ken doesn\'t have the cat." → put ✗ where Ken meets 🐱.', 'ヒントを読もう。「Ken doesn\'t have the cat.」→ Kenと🐱のマスに✗。'],
      ['"The person with the dog likes red." → whoever gets 🐶 must also get 🔴.', '「The person with the dog likes red.」→ 🐶の人は🔴も好き。'],
      ['When a row or column has only one empty square left, it must be ✓. A ✓ puts ✗ in the rest of its row and column for you.', '行か列で空きが1つだけなら、そこは✓。✓を置くと、同じ行と列の残りに自動で✗。'],
      ['Tap a square: ✗ (no) → ✓ (yes) → empty. Tap a clue to hear it and tick it off. Solved when every ✓ is right.', 'マスをタップ：✗（ちがう）→ ✓（そう）→ 空。ヒントをタップすると読み上げ＆チェック。ぜんぶの✓が正しければクリア。'],
    ],
    ex: [{ pic: ['    🐶 🐱 🐰', 'Ken ✗ ✓ ✗', 'Yui ✓ ✗ ✗', 'Mei ✗ ✗ ✓'], en: 'One ✓ in every row and every column: Ken 🐱, Yui 🐶, Mei 🐰.', ja: 'どの行・列にも✓は1つ：Ken 🐱、Yui 🐶、Mei 🐰。' }],
    tip: ['Do the "doesn\'t" clues first: many ✗ quickly leave only one possible square.', 'まず「doesn\'t」のヒントで✗をたくさん置こう。すぐに残りが1マスになる。'],
  },
  sea: {
    steps: [
      ['The ships shown above the sea are hidden in the grid. Ships are straight lines (across or down).', '海の上に出ている船が、グリッドにかくれている。船はまっすぐ（たてか横）。'],
      ['The numbers on the right = ship squares in that row. The numbers below = ship squares in that column. Green = correct, red = too many.', '右の数字＝その行の船のマス数、下の数字＝その列の船のマス数。緑＝正解、赤＝多すぎ。'],
      ['Ships never touch each other, not even at a corner.', '船どうしはくっつかない（ななめもだめ）。'],
      ['Squares with an orange frame are given: ship or 🌊 water.', 'オレンジのわくのマスは最初から決まっている（船か🌊水）。'],
      ['Tap: 🚢 ship → 🌊 water → empty. Say the square out loud: "B-4!" (letter across, number down).', 'タップ：🚢船 → 🌊水 → 空。マスの名前を言おう：「B-4！」（横がアルファベット、たてが数字）。'],
    ],
    ex: [{ pic: ['  A B C', '1 ⬛⬛🌊', '2 🌊🌊🌊', '3 ⬛🌊⬛'], en: 'A 2-ship at A1–B1 and two 1-ships at A3 and C3. None of them touch.', ja: 'A1–B1に2マスの船、A3とC3に1マスの船。どれもくっついていない。' }],
    tip: ['A row or column with 0 → all 🌊 water. Around every ship square, the corners are always water.', '0の行・列はぜんぶ🌊。船のマスのななめは、いつも水。'],
  },
  bridges: {
    steps: [
      ['Each circle is an island. Its number = how many bridges must touch it.', '丸は島。数字＝その島につながる橋の数。'],
      ['Tap one island, then another island in a straight line (across or down). Tap again for 2 bridges, again to remove.', '島をタップ → まっすぐ先の島をタップで橋1本。もう一度で2本、もう一度で消える。'],
      ['Bridges go straight, never cross another bridge, and never jump over an island.', '橋はまっすぐ。ほかの橋と交わらない。島をとびこえない。'],
      ['At most 2 bridges between the same two islands.', '同じ2つの島の間は2本まで。'],
      ['All the islands must be joined into one group. Green island = finished, red = too many.', 'ぜんぶの島が1つにつながればクリア。緑＝OK、赤＝多すぎ。'],
    ],
    ex: [{ pic: ['②══①', '║', '①'], en: 'The top-left 2 has two bridges: one to each 1.', ja: '左上の2には橋が2本：それぞれの1へ1本ずつ。' }],
    tip: ['Start with islands that have only one neighbour, and with big numbers in corners (a corner 4 = 2 + 2).', 'となりが1つしかない島や、すみの大きい数字から始めよう（すみの4＝2本＋2本）。'],
  },
  sudoku: {
    steps: [
      ['Every row has each fruit exactly once.', 'どの行にも、それぞれのフルーツが1つずつ。'],
      ['Every column has each fruit exactly once.', 'どの列にも、それぞれのフルーツが1つずつ。'],
      ['Every box (inside the thick lines) has each fruit exactly once.', '太い線でかこまれたブロックにも、1つずつ。'],
      ['Choose a fruit at the top, then tap squares to place it (tap again to remove). Say its name!', '上でフルーツをえらび、マスをタップして置こう（もう一度で消える）。名前を言おう！'],
      ['Yellow squares are given. A red square clashes with the same fruit in its row, column or box.', '黄色のマスは最初から。赤いマスは同じ行・列・ブロックに同じフルーツがある。'],
    ],
    ex: [{ pic: ['🍎🍌│🍇🍊', '🍇🍊│🍎🍌', '────┼────', '🍌🍎│🍊🍇', '🍊🍇│🍌🍎'], en: 'A finished 4×4: no fruit repeats in any row, column or 2×2 box.', ja: '完成した4×4：どの行・列・2×2ブロックにも同じフルーツはない。' }],
    tip: ['Look for a row, column or box with only one empty square: the missing fruit goes there.', '空きが1つだけの行・列・ブロックをさがそう。足りないフルーツがそこに入る。'],
  },
  akari: {
    steps: [
      ['Light squares are rooms. Black squares are walls.', '明るいマスは部屋、黒いマスはかべ。'],
      ['Tap a room to put a lantern 🏮. It lights its own square and shines up, down, left and right until it hits a wall.', '部屋をタップでちょうちん🏮。自分のマスと、上下左右へかべまで照らす。'],
      ['Every room must be lit.', '全部の部屋を明るくしよう。'],
      ['Two lanterns must never shine on each other (red = clash).', 'ちょうちんどうしが照らし合ってはだめ（赤＝ぶつかり）。'],
      ['A number on a wall = exactly that many lanterns touching it (up, down, left, right). 0 = none. A wall with no number can have any.', 'かべの数字＝そのかべの上下左右にあるちょうちんの数ぴったり。0＝なし。数字のないかべは自由。'],
      ['Tap again for · (sure: no lantern here), again to clear.', 'もう一度タップで・（ちょうちんなし）、もう一度で消える。'],
    ],
    ex: [{ pic: ['⬜🏮⬜', '🏮4️⃣🏮', '⬜🏮⬜'], en: 'A 4 wall needs lanterns on all four sides.', ja: '「4」のかべは、上下左右すべてにちょうちん。' }],
    tip: ['Start with 4s, 0s and rooms that only one lantern could light.', '4と0、そして1つのちょうちんでしか照らせない部屋から始めよう。'],
  },
};

/** 🖼️ Picture Logic: what one clue means, in words and a tiny picture (shown when a child taps a clue number) */
export function explainClue(nums: number[], kind: 'row' | 'col', size: number): { en: string; ja: string; pic: string } {
  const line = kind === 'row' ? 'row' : 'column', lineJa = kind === 'row' ? '行' : '列';
  const dir = kind === 'row' ? 'from left to right' : 'from top to bottom', dirJa = kind === 'row' ? '左から順に' : '上から順に';
  if (nums.length === 1 && nums[0] === 0) return { en: `0: nothing is filled in this ${line}. Mark it all ✖.`, ja: `0：この${lineJa}は何もぬらない。全部✖にしよう。`, pic: '⬜'.repeat(Math.min(size, 5)) };
  const pic = nums.map(k => '⬛'.repeat(k)).join('⬜');
  if (nums.length === 1) {
    const k = nums[0]!;
    if (k === size) return { en: `${k}: the whole ${line} is filled.`, ja: `${k}：この${lineJa}は全部ぬる。`, pic };
    return { en: `${k}: ${k === 1 ? 'one filled square' : `${k} filled squares side by side, with no gap`} somewhere in this ${line}. The rest stays empty.`, ja: `${k}：この${lineJa}のどこかに、${k}マス${k > 1 ? 'つなげて' : ''}ぬる。ほかは空ける。`, pic };
  }
  const parts = nums.map(k => (k === 1 ? '1 filled' : `${k} filled together`));
  return {
    en: `${nums.join(', then ')} (${dir}): ${parts.join(', at least 1 empty, ')}. The blocks can slide along the ${line}, but always in this order.`,
    ja: `${dirJa}${nums.join('、')}：${nums.map(k => `${k}マスぬる`).join('→1マス以上空ける→')}。かたまりは動いてもいいけど、順番はこのまま。`,
    pic,
  };
}
