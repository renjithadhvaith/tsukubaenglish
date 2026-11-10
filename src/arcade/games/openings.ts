// @ts-nocheck -- content file; every move is checked for legality by radar.test.ts
/* 📖 Opening Learning Trainer content (Nov 2026). 22 openings for JHS chess players, written in simple English.
   Each line: [SAN, why it is played, plan?, watch out?]. `side` = whose opening it is (the student usually plays that color).
   Lines are standard theory kept short for beginners; the app's engine judges any other move the student tries. */

export type Step = [string, string, string?, string?];
export type Line = { name: string; ja: string; moves: Step[] };
export type Trap = { name: string; moves: string; lesson: string };
export type Opening = {
  id: string; name: string; ja: string; side: 'w' | 'b'; eco: string; level: 'beginner' | 'intermediate' | 'advanced';
  idea: string; wants: { w: string; b: string }; why: string; develop: string; center: string; king: string; structure: string;
  plans: string[]; tactics: string[]; mistakes: string[]; unusual: string; lines: Line[]; traps: Trap[];
};

export const OPENINGS: Opening[] = [
  { id: 'italian', name: 'Italian Game', ja: 'イタリアン', side: 'w', eco: 'C50', level: 'beginner',
    idea: 'White develops fast, controls the center, prepares c3 and d4 (or a slow d3), castles, and builds pressure against e5 and f7.',
    wants: { w: 'Quick development, castle early, then a well-prepared d4.', b: 'Develop naturally, castle, and challenge the center with …d5 or …d6.' },
    why: 'Every move develops a piece or controls the center. Perfect for learning the basic rules of the opening.',
    develop: 'Knights before bishops: Nf3, Bc4, then c3, d3, O-O, Re1, Nbd2.', center: 'The e4 pawn and the knight on f3 fight for d4 and e5.', king: 'Castle kingside early (move 5–6).',
    structure: 'Pawns on e4, d3, c3: a small but solid center.', plans: ['Prepare d4 with c3.', 'Re1, Nbd2–f1–g3: bring the knight to the kingside.', 'a4 to gain space on the queenside.'],
    tactics: ['Pressure on f7 (the weakest square next to the black king).', 'Bishop pins: …Bg4 or Bg5.'], mistakes: ['Moving the queen early (Qh5 ideas) instead of developing.', 'Forgetting to castle.', 'Grabbing pawns and falling behind in development.'],
    unusual: 'If Black plays 3…Nd4?!, 4.Nxe5 is actually strong and wins a pawn. But after 4…Qg5 do NOT grab f7 with the knight (5.Nxf7?? loses): play 5.Bxf7+ or 5.Ng4.',
    lines: [
      { name: 'Main line (Giuoco Pianissimo)', ja: 'メインライン', moves: [
        ['e4', 'Takes the center and opens lines for the queen and bishop.', 'Control the center and develop.'],
        ['e5', 'Black also claims the center.'],
        ['Nf3', 'Develops a knight and attacks the e5 pawn.', 'Knights before bishops.'],
        ['Nc6', 'Develops and defends e5.'],
        ['Bc4', 'The bishop aims at f7, the weakest point near the black king.', 'Castle next.', 'Black can play …Nf6 and attack e4.'],
        ['Bc5', 'Black copies: the bishop aims at f2.'],
        ['c3', 'Prepares d4 to build a big center. Also gives the queen a path to b3.', 'Play d3 or d4 next.', 'The b1 knight cannot go to c3 now: it will go to d2.'],
        ['Nf6', 'Develops and attacks the e4 pawn.'],
        ['d3', 'Defends e4 calmly. Slow but very solid.', 'Castle, then Re1 and Nbd2.'],
        ['d6', 'Black defends e5 and opens the c8 bishop.'],
        ['O-O', 'King safety first. The rook comes toward the center.'],
        ['O-O', 'Black castles too.'],
        ['Re1', 'The rook supports e4 and a later d4.', 'Nbd2–f1–g3.'],
        ['a6', 'Makes a home on a7 for the bishop, away from d4 and b4 attacks.'],
        ['Bb3', 'Steps back so …b5 or …d5 cannot hit it.'],
        ['Ba7', 'Black’s bishop is safe on a7 too. Both sides are ready for the middlegame.'],
      ] },
      { name: 'Two Knights (3…Nf6)', ja: 'ツーナイツ', moves: [
        ['e4', 'Center.'], ['e5', 'Center.'], ['Nf3', 'Develops, hits e5.'], ['Nc6', 'Defends e5.'], ['Bc4', 'Aims at f7.'],
        ['Nf6', 'Black attacks e4 at once instead of …Bc5.', '', 'Ng5 now is sharp (Fried Liver ideas).'],
        ['d3', 'Calm: defends e4. Safe for beginners.', 'Castle and develop.'],
        ['Be7', 'Black develops and prepares to castle.'],
        ['O-O', 'King safe.'], ['O-O', 'King safe.'],
        ['Re1', 'Rook to the center.'], ['d6', 'Solid center for Black.'],
      ] },
    ],
    traps: [{ name: 'Blackburne Shilling trap', moves: '1. e4 e5 2. Nf3 Nc6 3. Bc4 Nd4 4. Nxe5 Qg5! 5. Nxf7?? Qxg2 6. Rf1 Qxe4+ 7. Be2 Nf3#', lesson: '4.Nxe5 is fine, but after 4…Qg5 the greedy 5.Nxf7?? loses. Look at Black’s threats (g2!) first: 5.Bxf7+ or 5.Ng4 keeps White better.' }] },

  { id: 'london', name: 'London System', ja: 'ロンドンシステム', side: 'w', eco: 'D02', level: 'beginner',
    idea: 'White builds the same strong setup almost every game: d4, Bf4, e3, c3, Nf3, Bd3, Nbd2 and castles.',
    wants: { w: 'A rock-solid pawn triangle (c3–d4–e3) and a quiet kingside attack later.', b: 'Hit the center with …c5 and pressure b2 with …Qb6.' },
    why: 'Easy to learn: one setup against almost everything. Great for players who want safe games.', develop: 'Bf4 FIRST (before e3), then e3, Nf3, c3, Bd3, Nbd2, O-O.',
    center: 'Pawns on d4 and e3 hold e5 and c5.', king: 'Castle kingside after Bd3.', structure: 'The pawn triangle c3–d4–e3 with the bishop outside on f4.',
    plans: ['Ne5 with f4: a kingside attack.', 'Bg3 to keep the bishop when …Nh5 comes.', 'e4 break when ready.'],
    tactics: ['…Qb6 hits b2: know how to defend it (Qb3 or Qc1).', '…Nh5 to trade your f4 bishop.'], mistakes: ['Playing e3 before Bf4 (the bishop gets locked in).', 'Forgetting about …Qb6.', 'Playing too passively and never breaking with e4 or c4.'],
    unusual: 'If Black plays an early …Qb6, defend b2 with Qb3 or Qc1 or Nc3. Do not let the pawn go.',
    lines: [
      { name: 'Main line', ja: 'メインライン', moves: [
        ['d4', 'Takes the center. The queen protects it.'], ['d5', 'Black takes the center too.'],
        ['Bf4', 'The key London move: the bishop goes out BEFORE e3 locks it in.', 'Next e3 and Nf3.'],
        ['Nf6', 'Develops and controls e4.'], ['e3', 'Supports d4 and opens the f1 bishop.'],
        ['c5', 'Black hits the center from the side.', '', '…Qb6 can come next.'],
        ['c3', 'Holds d4 strongly: the pawn triangle is complete.'], ['Nc6', 'More pressure on d4.'],
        ['Nd2', 'Develops and keeps c3 for the pawn. The other knight goes to f3 next.', 'Ngf3 next.'],
        ['e6', 'Black opens the f8 bishop.'], ['Ngf3', 'Develops and protects d4 and e5.'],
        ['Bd6', 'Black offers to trade bishops.'], ['Bg3', 'Keeps the bishop (if Bxd6 Qxd6, Black is happy).', 'Bd3 and O-O.'],
        ['O-O', 'Black castles.'], ['Bd3', 'Aims at h7, Black’s king side.', 'Castle, then Ne5 or Qe2 and e4.'],
      ] },
      { name: 'Early …Qb6', ja: '早いQb6', moves: [
        ['d4', 'Center.'], ['d5', 'Center.'], ['Bf4', 'London bishop.'], ['c5', 'Hits d4 early.'], ['e3', 'Supports d4.'],
        ['Qb6', 'Attacks b2: the bishop left c1, so b2 is weak.', '', 'b2 is hanging!'],
        ['Nc3', 'Develops and sets a trap: if the queen takes b2, Nb5 threatens Nc7+. (Qc1 or Qb3 are also fine.)', 'Keep developing.'],
        ['Qxb2', 'Greedy: Black grabs the pawn.', '', 'The queen is far from home now.'],
        ['Nb5', 'Threatens Nc7+, forking the king and the a8 rook.'], ['Na6', 'The only good defence of c7.'],
        ['Rb1', 'Hits the queen. White is fast; Black’s queen must run.', 'Develop fast while the queen is busy.'],
      ] },
    ],
    traps: [{ name: 'The b2 pawn', moves: '1. d4 d5 2. Bf4 c5 3. e3 Qb6 4. Nf3? Qxb2', lesson: 'After Bf4, b2 has no defender. When the queen comes to b6, protect b2 right away.' }] },

  { id: 'qgd', name: 'Queen’s Gambit', ja: 'クイーンズ・ギャンビット', side: 'w', eco: 'D37', level: 'intermediate',
    idea: 'White offers the c4 pawn to pull Black’s d5 pawn away from the center. If Black keeps d5, White builds pressure on it.',
    wants: { w: 'A strong center (e4 later) and pressure on d5 and the c-file.', b: 'Hold d5 solidly (…e6, …Nf6, …Be7) and free the position with …c5 or …dxc4 and …c5.' },
    why: 'A classic, respected opening. It teaches pawn structures and long-term pressure.', develop: 'Nc3, Bg5, e3, Nf3, Rc1, Bd3.', center: 'c4 attacks d5; d4 holds e5 and c5.',
    king: 'Castle kingside after Bd3/Be2.', structure: 'If Black takes on c4, White gets a free center. If not, a pawn fight on d5.',
    plans: ['Rc1 and pressure on the c-file.', 'The "minority attack": b4–b5 against Black’s queenside pawns.', 'e4 break when ready.'],
    tactics: ['Pins with Bg5 against the f6 knight.', 'The Elephant trap: Nxd5?? loses a piece.'], mistakes: ['Trying to keep the c4 pawn with b4 after …dxc4 (it is not a real gambit).', 'Taking on d5 too early.', 'Grabbing d5 with the knight when it is pinned to the queen.'],
    unusual: 'If Black takes 2…dxc4 (Queen’s Gambit Accepted), play e3 or e4 and take the pawn back with the bishop.',
    lines: [
      { name: 'Declined (main line)', ja: 'ディクラインド', moves: [
        ['d4', 'Center.'], ['d5', 'Center.'],
        ['c4', 'The "gambit": attacks d5 from the side.', 'Pull d5 away, then build a center.', 'If …dxc4, take it back later with the bishop.'],
        ['e6', 'Black holds d5 with a pawn (Declined).'], ['Nc3', 'More pressure on d5.'], ['Nf6', 'Defends d5 again.'],
        ['Bg5', 'Pins the f6 knight to the queen.', '', 'Do not take on d5 yet (Elephant trap!).'],
        ['Be7', 'Breaks the pin.'], ['e3', 'Opens the f1 bishop, supports d4.'], ['O-O', 'Black castles.'],
        ['Nf3', 'Develops.'], ['Nbd7', 'Black develops and supports c5/e5 breaks.'],
        ['Rc1', 'The rook goes to the c-file, where it will open.', 'Bd3 next.'], ['c6', 'Black makes d5 even stronger.'],
        ['Bd3', 'Develops toward Black’s king.'], ['dxc4', 'Black finally takes: White recaptures with a tempo-free bishop.'],
        ['Bxc4', 'The bishop is active again. Castle next.'],
      ] },
      { name: 'Accepted (2…dxc4)', ja: 'アクセプテッド', moves: [
        ['d4', 'Center.'], ['d5', 'Center.'], ['c4', 'Gambit.'], ['dxc4', 'Black takes the pawn.', '', 'Black usually cannot keep it.'],
        ['e3', 'Opens the bishop so it can take on c4.'], ['Nf6', 'Develops.'], ['Bxc4', 'Pawn back, bishop active.'], ['e6', 'Opens Black’s bishop.'],
        ['Nf3', 'Develops.'], ['c5', 'Black attacks White’s center.'], ['O-O', 'King safe first.'], ['a6', 'Prepares …b5.'],
      ] },
    ],
    traps: [{ name: 'Elephant trap', moves: '1. d4 d5 2. c4 e6 3. Nc3 Nf6 4. Bg5 Nbd7 5. cxd5 exd5 6. Nxd5?? Nxd5! 7. Bxd8 Bb4+ 8. Qd2 Bxd2+ 9. Kxd2 Kxd8', lesson: 'The f6 knight looked pinned, but Black can give up the queen and win back more. Do not grab d5 when the line can open.' }] },

  { id: 'kid', name: 'King’s Indian Defense', ja: 'キングズインディアン', side: 'b', eco: 'E92', level: 'advanced',
    idea: 'Black lets White take the center, castles fast with the bishop on g7, then strikes back with …e5 (or …c5) and often attacks on the kingside.',
    wants: { w: 'A big center and a queenside attack (c5, b4).', b: 'A kingside pawn storm with …f5, …f4, …g5.' },
    why: 'Fighting and dynamic. You learn how to attack a big center instead of copying it.', develop: '…Nf6, …g6, …Bg7, …O-O, …d6, then …e5 and …Nc6.',
    center: 'Black hits d4 with …e5 later instead of holding the center early.', king: 'Castled kingside very early behind the g7 bishop.', structure: 'Closed center (d5 vs e5) after d5: each side attacks on its own wing.',
    plans: ['…Ne7–…Ne8/…Nd7, then …f5 and …f4.', '…g5–g4 storm.'], tactics: ['…Nxe4 tricks when White’s e4 is loose.', 'The g7 bishop on the long diagonal.'],
    mistakes: ['Playing …e5 too early and losing the pawn.', 'Attacking on the queenside like White.', 'Forgetting to play …f5.'], unusual: 'Against a London setup (Bf4), play …g6, …Bg7, …d6 and …c5 or …e5 the same way.',
    lines: [
      { name: 'Classical main line', ja: 'クラシカル', moves: [
        ['d4', 'White takes the center.'], ['Nf6', 'Controls e4 and develops.'], ['c4', 'More space.'],
        ['g6', 'Prepares …Bg7: the bishop will watch the long diagonal.'], ['Nc3', 'White develops and supports e4.'],
        ['Bg7', 'Fianchetto: the bishop on the long diagonal.'], ['e4', 'White builds a big center.'],
        ['d6', 'Stops e5 and prepares …e5.'], ['Nf3', 'Develops.'], ['O-O', 'Castles before the fight.'],
        ['Be2', 'Develops, prepares to castle.'], ['e5', 'The KID strike: hits d4.', '…Nc6, …Ne7, …f5.', 'Do not let White win e5.'],
        ['O-O', 'White castles.'], ['Nc6', 'More pressure on d4.'],
        ['d5', 'White closes the center and kicks the knight.'], ['Ne7', 'The knight goes toward the kingside to support …f5.', '…Ne8 or …Nd7, then …f5.'],
      ] },
      { name: 'Against the London (Bf4)', ja: '対ロンドン', moves: [
        ['d4', 'Center.'], ['Nf6', 'Develops.'], ['Bf4', 'London setup.'], ['g6', 'Fianchetto plan.'],
        ['e3', 'Solid.'], ['Bg7', 'Long diagonal.'], ['Nf3', 'Develops.'], ['O-O', 'King safe.'],
        ['Be2', 'Develops.'], ['d6', 'Prepares …e5 or …c5.'], ['O-O', 'White castles.'], ['c5', 'Hits d4 from the side.'],
      ] },
    ],
    traps: [{ name: 'The loose e4 pawn', moves: '1. d4 Nf6 2. c4 g6 3. Nc3 Bg7 4. e4 d6 5. f3 O-O 6. Be3 e5', lesson: 'Black strikes at the center only when the pieces are ready. Count attackers and defenders on d4 and e5.' }] },

  { id: 'caro', name: 'Caro-Kann Defense', ja: 'カロカン', side: 'b', eco: 'B18', level: 'beginner',
    idea: 'Black prepares …d5 with …c6, so after exchanges Black keeps a solid pawn on c6 and develops the c8 bishop OUTSIDE the pawn chain.',
    wants: { w: 'Space and a quick attack before Black is ready.', b: 'A rock-solid position, active light-squared bishop, and a good endgame.' },
    why: 'Safe and solid: few early traps for Black. Good for players who like calm positions.', develop: '…c6, …d5, …Bf5 (before …e6!), …e6, …Nd7, …Ngf6.',
    center: 'The d5 pawn, supported by c6, fights e4.', king: 'Often castles queenside or kingside later; Black is safe in the center for a while.', structure: 'Pawns c6–e6 vs White’s d4: very solid for Black.',
    plans: ['…c5 break later.', 'Trade pieces into a good endgame.'], tactics: ['The smothered mate trap: …Nd7 and …Ngf6?? allows Nd6#.', 'White’s Qb3 hitting b7 after …Bf5.'],
    mistakes: ['Playing …e6 before …Bf5 (the bishop gets stuck).', 'Forgetting the smothered mate trap.', 'Leaving b7 undefended when …Bf5 has left.'], unusual: 'Against 3.e5 (Advance), play 3…Bf5 and later …e6, …c5.',
    lines: [
      { name: 'Classical main line', ja: 'クラシカル', moves: [
        ['e4', 'White takes the center.'], ['c6', 'Prepares …d5 with support.', '…d5 next.'],
        ['d4', 'White builds a big center.'], ['d5', 'Black challenges e4.'], ['Nc3', 'White defends e4.'],
        ['dxe4', 'Black trades the center pawn.'], ['Nxe4', 'White takes back.'],
        ['Bf5', 'The famous Caro-Kann move: the bishop gets out BEFORE …e6.', '…e6, …Nd7, …Ngf6.', 'Watch b7 after the bishop leaves.'],
        ['Ng3', 'White attacks the bishop.'], ['Bg6', 'The bishop steps back and stays active.'],
        ['h4', 'White threatens h5 to trap the bishop.'], ['h6', 'Gives the bishop the h7 square.'],
        ['Nf3', 'White develops.'], ['Nd7', 'Black develops and stops Ne5.'], ['h5', 'More space.'], ['Bh7', 'The bishop is safe on h7.'],
      ] },
      { name: 'Advance (3.e5)', ja: 'アドバンス', moves: [
        ['e4', 'Center.'], ['c6', 'Prepares …d5.'], ['d4', 'Center.'], ['d5', 'Challenge.'],
        ['e5', 'White gains space and closes the center.'], ['Bf5', 'The bishop gets out before …e6.'],
        ['Nf3', 'Develops.'], ['e6', 'Now …e6 is fine: the bishop is already out.'], ['Be2', 'Develops.'], ['c5', 'Black attacks d4, the base of the chain.'],
      ] },
    ],
    traps: [{ name: 'Smothered mate trap', moves: '1. e4 c6 2. d4 d5 3. Nc3 dxe4 4. Nxe4 Nd7 5. Qe2 Ngf6?? 6. Nd6#', lesson: 'With the queen on e2 against the e7 pawn, Nd6 is mate. Play 5…Ndf6 or 5…e6 instead.' }] },

  { id: 'scandi', name: 'Scandinavian Defense', ja: 'スカンジナビアン', side: 'b', eco: 'B01', level: 'beginner',
    idea: 'Black hits e4 at once with …d5. After the trade, the queen recaptures and goes to a5, then Black develops quickly.',
    wants: { w: 'Chase the black queen with gain of time and lead in development.', b: 'A simple, solid setup: …Qa5, …Nf6, …c6, …Bf5, …e6.' },
    why: 'Very easy to learn: the same plan every game, and White cannot avoid it after 1.e4.', develop: '…Qxd5–a5, …Nf6, …c6, …Bf5, …e6, …Bb4 or …Be7.',
    center: 'Black gives up the center early and fights it with pieces.', king: 'Castle kingside (sometimes queenside).', structure: 'Black’s c6–e6 pawns, like a Caro-Kann.',
    plans: ['…Bf5 before …e6.', '…c6 gives the queen a safe way back to c7.'], tactics: ['Watch for Nb5 / Nd5 hitting c7.', 'Bd2 with a hidden attack on the a5 queen (Nd5).'],
    mistakes: ['Moving the queen again and again.', 'Leaving the queen where a knight can hit it with check.', 'Playing …e6 before …Bf5.'], unusual: 'If White does not play Nc3, the queen can stay on d5 or d8.',
    lines: [
      { name: 'Main line (…Qa5)', ja: 'メインライン', moves: [
        ['e4', 'Center.'], ['d5', 'Black attacks e4 right away.'], ['exd5', 'White takes.'],
        ['Qxd5', 'Black takes back with the queen.', '', 'Nc3 will hit the queen.'], ['Nc3', 'Develops with tempo: hits the queen.'],
        ['Qa5', 'The safest square: it pins the c3 knight a little and watches the e1–a5 diagonal.'],
        ['d4', 'White takes the center.'], ['Nf6', 'Develops.'], ['Nf3', 'Develops.'],
        ['c6', 'Gives the queen a retreat to c7 and stops Nb5/Nd5 ideas.'], ['Bc4', 'Active bishop.'],
        ['Bf5', 'Bishop out before …e6.'], ['Bd2', 'Unpins the knight; watch for Nd5 discovered attacks!', '', 'Nd5 would hit the a5 queen.'],
        ['e6', 'Black is solid. Next …Bb4 or …Qc7.'],
      ] },
      { name: '…Qd6 setup', ja: 'Qd6', moves: [
        ['e4', 'Center.'], ['d5', 'Hits e4.'], ['exd5', 'Takes.'], ['Qxd5', 'Takes back.'], ['Nc3', 'Hits the queen.'],
        ['Qd6', 'Modern setup: the queen controls e5 and b4.'], ['d4', 'Center.'], ['Nf6', 'Develops.'], ['Nf3', 'Develops.'], ['a6', 'Stops Nb5 hitting the queen.'],
      ] },
    ],
    traps: [{ name: 'Queen chased', moves: '1. e4 d5 2. exd5 Qxd5 3. Nc3 Qe5+? 4. Be2 Bg4 5. d4 Bxe2 6. Ngxe2 Qe6', lesson: 'Every queen move is a lost tempo. Put the queen on a5 or d6 and develop.' }] },

  { id: 'french', name: 'French Defense', ja: 'フレンチ', side: 'b', eco: 'C13', level: 'intermediate',
    idea: 'Black supports …d5 with …e6. The center often locks (e5 vs e6–d5), then Black attacks White’s pawn chain with …c5 and …f6.',
    wants: { w: 'Space with e5 and a kingside attack.', b: 'Break the chain with …c5 and …f6; use the queenside.' },
    why: 'Strategic and solid. It teaches pawn chains: attack the base!', develop: '…e6, …d5, …Nf6, …Be7, …c5, …Nc6.',
    center: 'Black’s d5 pawn is held by e6.', king: 'Kingside castling usually.', structure: 'Locked chain: d4–e5 vs d5–e6.',
    plans: ['…c5 hits d4, the base of White’s chain.', '…Qb6 more pressure on d4.', '…f6 hits e5.'], tactics: ['Greek gift sacrifice Bxh7+ against a castled king.', 'The c8 bishop is often bad: trade it or bring it out via d7–e8–h5.'],
    mistakes: ['Forgetting …c5.', 'Castling into a big attack without defenders.', 'Leaving the c8 bishop locked forever.'], unusual: 'Against 3.e5 (Advance), play …c5 at once, then …Nc6 and …Qb6.',
    lines: [
      { name: 'Classical (3.Nc3 Nf6)', ja: 'クラシカル', moves: [
        ['e4', 'Center.'], ['e6', 'Prepares …d5.'], ['d4', 'Big center.'], ['d5', 'Black hits e4.'], ['Nc3', 'Defends e4.'],
        ['Nf6', 'More pressure on e4.'], ['Bg5', 'Pins the knight.'], ['Be7', 'Breaks the pin.'],
        ['e5', 'Kicks the knight and gains space.'], ['Nfd7', 'The knight steps back, ready for …c5.'],
        ['Bxe7', 'Trades bishops.'], ['Qxe7', 'Black takes back.'], ['f4', 'Supports e5 strongly.'], ['O-O', 'Black castles.'],
        ['Nf3', 'Develops.'], ['c5', 'The French break: attack d4!', '…Nc6, …Qb6.'],
      ] },
      { name: 'Advance (3.e5)', ja: 'アドバンス', moves: [
        ['e4', 'Center.'], ['e6', 'Prepares …d5.'], ['d4', 'Center.'], ['d5', 'Challenge.'], ['e5', 'Space.'],
        ['c5', 'Hit the base of the chain at once.'], ['c3', 'White supports d4.'], ['Nc6', 'More pressure on d4.'], ['Nf3', 'Defends d4.'], ['Qb6', 'Third attacker on d4, and b2 is attacked too.'],
      ] },
    ],
    traps: [{ name: 'Greek gift', moves: '1. e4 e6 2. d4 d5 3. Nc3 Nf6 4. e5 Nfd7 5. Nf3 c5 6. Bd3 Be7 7. O-O O-O?! 8. Bxh7+ Kxh7 9. Ng5+', lesson: 'Black castled with no knight on f6 to guard h7. Watch for Bxh7+, Ng5+ and Qh5: keep a defender near the king (…Nf6 or …h6).' }] },

  { id: 'sicilian', name: 'Sicilian Defense', ja: 'シシリアン', side: 'b', eco: 'B90', level: 'advanced',
    idea: 'Black fights for d4 from the side with …c5. The position becomes unbalanced: Black uses the half-open c-file, White often attacks the king.',
    wants: { w: 'Fast development and a kingside attack.', b: 'Counterplay on the c-file and in the center (…d5 or …e5 breaks).' },
    why: 'The most popular answer to 1.e4. You learn to play for a win with Black.', develop: '…c5, …d6, …Nf6, …a6, …e5, …Be7, …O-O, …Be6.',
    center: 'After …cxd4 Black has two center pawns against one.', king: 'Kingside castling after …Be7.', structure: 'Black’s d6 pawn can be weak: watch d5.',
    plans: ['…b5 and …Bb7 on the queenside.', '…Rc8 on the open c-file.', '…d5 break when possible.'], tactics: ['Nd5 jumps into the d5 hole.', 'Sacrifices on e6 or b5.'],
    mistakes: ['Letting White control d5 forever.', 'Forgetting king safety while attacking.', 'Playing …e5 without a plan for d5.'], unusual: 'Against 3.Bb5+ (Moscow), block with …Bd7 and trade.',
    lines: [
      { name: 'Najdorf-style (…a6, …e5)', ja: 'ナイドルフ型', moves: [
        ['e4', 'Center.'], ['c5', 'Fights for d4 from the side.'], ['Nf3', 'Prepares d4.'], ['d6', 'Controls e5, opens the c8 bishop.'],
        ['d4', 'White opens the center.'], ['cxd4', 'Black trades a side pawn for a center pawn.'], ['Nxd4', 'White takes back.'],
        ['Nf6', 'Hits e4.'], ['Nc3', 'Defends e4.'], ['a6', 'The Najdorf move: controls b5 (no Nb5 or Bb5) and prepares …b5.'],
        ['Be2', 'Calm development.'], ['e5', 'Kicks the knight and grabs space.', '', 'The d5 square becomes a hole.'],
        ['Nb3', 'The knight steps back.'], ['Be7', 'Develops, prepares castling.'], ['O-O', 'White castles.'], ['O-O', 'Black castles.'],
      ] },
      { name: 'Moscow (3.Bb5+)', ja: 'モスクワ', moves: [
        ['e4', 'Center.'], ['c5', 'Sicilian.'], ['Nf3', 'Develops.'], ['d6', 'Solid.'], ['Bb5+', 'Check, avoiding the main lines.'],
        ['Bd7', 'Block the check with a piece that is happy to be traded.'], ['Bxd7+', 'White trades.'], ['Qxd7', 'Take back with the queen.'], ['O-O', 'White castles.'], ['Nc6', 'Develops.'],
      ] },
    ],
    traps: [{ name: 'The d5 hole', moves: '1. e4 c5 2. Nf3 d6 3. d4 cxd4 4. Nxd4 Nf6 5. Nc3 a6 6. Be2 e5 7. Nb3 Be7 8. O-O O-O 9. Be3 Be6', lesson: 'After …e5 Black must control d5 (…Be6, …Nbd7). Otherwise a white knight on d5 is a monster.' }] },

  { id: 'ruy', name: 'Ruy López', ja: 'ルイ・ロペス', side: 'w', eco: 'C84', level: 'intermediate',
    idea: 'White attacks the knight that defends e5. The pressure is slow but long-lasting.',
    wants: { w: 'Long pressure on e5, then c3 and d4 for a big center.', b: 'Kick the bishop with …a6 and …b5, defend e5, and castle.' },
    why: 'The "Spanish Game": one of the oldest and best openings. You learn slow, strong pressure.', develop: 'Nf3, Bb5, O-O, Re1, c3, h3, d4.',
    center: 'White prepares d4 with c3. Black holds e5.', king: 'White castles early (move 5).', structure: 'Often e4–d4 vs e5–d6.',
    plans: ['c3, h3, d4.', 'Nbd2–f1–g3.', 'a4 against Black’s b5.'], tactics: ['Noah’s Ark trap: the b3 bishop can be trapped by …c5–c4.', 'e5 is not really hanging early (Nxe5 Qd4 ideas).'],
    mistakes: ['Taking e5 too early (3.Bb5 a6 4.Bxc6 dxc6 5.Nxe5? Qd4!).', 'Forgetting h3 (…Bg4 pins).', 'Letting the bishop be trapped.'], unusual: 'Against 3…Nf6 (Berlin), castle and play d3 or Re1 calmly.',
    lines: [
      { name: 'Closed main line', ja: 'クローズド', moves: [
        ['e4', 'Center.'], ['e5', 'Center.'], ['Nf3', 'Hits e5.'], ['Nc6', 'Defends e5.'],
        ['Bb5', 'Attacks the defender of e5.', 'Castle, Re1, c3, d4.'], ['a6', 'Asks the bishop: where are you going?'],
        ['Ba4', 'Keeps the pin pressure.'], ['Nf6', 'Hits e4.'], ['O-O', 'Castles: e4 is safe because of Re1 ideas.'],
        ['Be7', 'Prepares castling.'], ['Re1', 'Defends e4.'], ['b5', 'Kicks the bishop.'], ['Bb3', 'Bishop to the a2–g8 diagonal.'],
        ['d6', 'Defends e5.'], ['c3', 'Prepares d4 and gives the bishop a home on c2.'], ['O-O', 'Black castles.'],
        ['h3', 'Stops …Bg4 pins. Now d4 is ready.'],
      ] },
      { name: 'Berlin (3…Nf6)', ja: 'ベルリン', moves: [
        ['e4', 'Center.'], ['e5', 'Center.'], ['Nf3', 'Hits e5.'], ['Nc6', 'Defends.'], ['Bb5', 'Spanish.'], ['Nf6', 'Hits e4 instead of …a6.'],
        ['O-O', 'Castle; e4 can be won back.'], ['Nxe4', 'Black takes.'], ['Re1', 'Hits the knight and pins along the e-file.'], ['Nd6', 'Steps back and hits the b5 bishop.'],
      ] },
    ],
    traps: [{ name: 'Noah’s Ark trap', moves: '1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 4. Ba4 d6 5. d4 b5 6. Bb3 Nxd4 7. Nxd4 exd4 8. Qxd4?? c5 9. Qd5 Be6 10. Qc6+ Bd7 11. Qd5 c4', lesson: 'The b3 bishop can be trapped by …c5–c4. Give it an escape square (c2) with c3.' }] },

  { id: 'vienna', name: 'Vienna Game', ja: 'ウィーン', side: 'w', eco: 'C25', level: 'intermediate',
    idea: 'White plays Nc3 before Nf3 to keep the f-pawn free (f4 ideas) and to control d5.',
    wants: { w: 'f4 or a quiet g3 setup, with a bishop on the long diagonal.', b: 'Hit the center with …d5 at the right moment.' },
    why: 'Less theory than other e4 openings, with both calm (g3) and sharp (f4) plans.', develop: 'Nc3, g3, Bg2, Ne2, O-O, d3.',
    center: 'Nc3 watches d5 and e4.', king: 'Kingside castle after Bg2.', structure: 'After …d5 exchanges: open center, long diagonal for Bg2.',
    plans: ['g3–Bg2: pressure on the long diagonal.', 'f4 break later.'], tactics: ['Pressure on b7 from the g2 bishop.', 'Early …Nxe4 tricks with Qh5.'],
    mistakes: ['Playing f4 when Black is ready to punish with …d5.', 'Forgetting the a1 rook is on the long diagonal.'], unusual: 'If Black plays 2…Nc6, Bc4 or g3 are both good.',
    lines: [
      { name: 'Mieses (3.g3)', ja: 'g3型', moves: [
        ['e4', 'Center.'], ['e5', 'Center.'], ['Nc3', 'The Vienna: knight first, f-pawn free.'], ['Nf6', 'Develops.'],
        ['g3', 'Prepares Bg2 on the long diagonal.'], ['d5', 'Black strikes the center.'], ['exd5', 'White trades.'], ['Nxd5', 'Black takes back.'],
        ['Bg2', 'The bishop hits d5 and b7.'], ['Nxc3', 'Black trades knights.'], ['bxc3', 'White takes toward the center.'], ['Bd6', 'Protects e5.'],
        ['Ne2', 'Develops; keeps the long diagonal open.'], ['O-O', 'Black castles.'], ['O-O', 'White castles.'],
      ] },
      { name: '2…Nc6 3.Bc4', ja: 'Nc6', moves: [
        ['e4', 'Center.'], ['e5', 'Center.'], ['Nc3', 'Vienna.'], ['Nc6', 'Develops.'], ['Bc4', 'Aims at f7.'], ['Nf6', 'Develops.'], ['d3', 'Solid.'], ['Bc5', 'Active.'], ['f4', 'The Vienna idea: hit e5.'], ['d6', 'Defends e5.'],
      ] },
    ],
    traps: [{ name: 'Frankenstein-Dracula idea', moves: '1. e4 e5 2. Nc3 Nf6 3. Bc4 Nxe4 4. Qh5 Nd6 5. Bb3 Nc6 6. Nb5', lesson: 'When Black grabs e4, check f7 and the c7 square. Black must find …g6 and …Nf5 ideas.' }] },

  { id: 'pirc', name: 'Pirc Defense', ja: 'ピルツ', side: 'b', eco: 'B08', level: 'intermediate',
    idea: 'Like the King’s Indian against 1.e4: Black lets White have the center, fianchettoes the bishop and attacks the center later.',
    wants: { w: 'A big center and space.', b: 'Hit the center with …e5 or …c5 after castling.' },
    why: 'Flexible and fighting. Good for players who like counter-attacks.', develop: '…d6, …Nf6, …g6, …Bg7, …O-O, then …e5 or …c6/…b5.',
    center: 'Black waits, then strikes with …e5.', king: 'Kingside castling early.', structure: 'Often d6–e5 vs d4–e4.',
    plans: ['…e5 break.', '…Bg4 and …Nc6 pressure on d4.'], tactics: ['e5 push by White hitting the f6 knight.', 'The g7 bishop on the long diagonal.'],
    mistakes: ['Waiting too long: White’s center rolls forward.', 'Allowing e5 that kicks the f6 knight with no good square.'], unusual: 'Against an early f4 (Austrian attack), play …c5 or …O-O and …c5.',
    lines: [
      { name: 'Classical', ja: 'クラシカル', moves: [
        ['e4', 'Center.'], ['d6', 'Controls e5 and prepares …Nf6.'], ['d4', 'Center.'], ['Nf6', 'Hits e4.'], ['Nc3', 'Defends e4.'],
        ['g6', 'Fianchetto plan.'], ['Nf3', 'Develops.'], ['Bg7', 'Long diagonal.'], ['Be2', 'Develops.'], ['O-O', 'King safe.'],
        ['O-O', 'White castles.'], ['Bg4', 'Pins the f3 knight and pressures d4.'], ['Be3', 'Defends d4.'], ['Nc6', 'More pressure on d4.'],
        ['Qd2', 'Connects the rooks.'], ['e5', 'The central strike.'],
      ] },
      { name: 'Austrian (4.f4)', ja: 'オーストリアン', moves: [
        ['e4', 'Center.'], ['d6', 'Pirc.'], ['d4', 'Center.'], ['Nf6', 'Hits e4.'], ['Nc3', 'Defends.'], ['g6', 'Fianchetto.'],
        ['f4', 'White builds a huge center.', '', 'e5 can come fast.'], ['Bg7', 'Long diagonal.'], ['Nf3', 'Develops.'], ['c5', 'Hit the center from the side.'],
      ] },
    ],
    traps: [{ name: 'The e5 push', moves: '1. e4 d6 2. d4 Nf6 3. Nc3 g6 4. f4 Bg7 5. Nf3 O-O 6. e5', lesson: 'Know where your f6 knight goes when e5 comes (d7, e8 or g4). Keep …c5 ideas ready.' }] },

  { id: 'slav', name: 'Slav Defense', ja: 'スラブ', side: 'b', eco: 'D17', level: 'intermediate',
    idea: 'Black defends d5 with …c6 (not …e6), so the c8 bishop can still come out to f5 or g4.',
    wants: { w: 'Win back c4 and build a center with e4.', b: 'A solid position with an active light-squared bishop.' },
    why: 'Solid like the Caro-Kann, but against 1.d4. The bishop is never stuck.', develop: '…d5, …c6, …Nf6, …dxc4, …Bf5, …e6, …Bb4, …O-O.',
    center: 'd5 held by c6.', king: 'Kingside castling.', structure: 'c6–e6 pawns after …e6.',
    plans: ['…Bf5 before …e6.', '…Nbd7 and …e5 or …c5 breaks.'], tactics: ['Qb3 hitting b7 when the bishop leaves.', 'Ne5 jumps into the center.'],
    mistakes: ['…e6 before the bishop comes out.', 'Trying to keep the c4 pawn with …b5 at the wrong moment.'], unusual: 'If White plays an early Qb3, defend b7 with …Qb6 or …Qc7.',
    lines: [
      { name: 'Main line', ja: 'メインライン', moves: [
        ['d4', 'Center.'], ['d5', 'Center.'], ['c4', 'Queen’s Gambit.'], ['c6', 'The Slav: supports d5 and keeps the bishop free.'],
        ['Nf3', 'Develops.'], ['Nf6', 'Develops.'], ['Nc3', 'Pressure on d5.'], ['dxc4', 'Black takes c4 now.'],
        ['a4', 'Stops …b5 so Black cannot keep the pawn.'], ['Bf5', 'Bishop out before …e6.'],
        ['e3', 'Prepares to take back on c4.'], ['e6', 'Now the solid …e6.'], ['Bxc4', 'Pawn back.'], ['Bb4', 'Pins the c3 knight.'],
        ['O-O', 'White castles.'], ['O-O', 'Black castles.'],
      ] },
      { name: 'Exchange (3.cxd5)', ja: 'エクスチェンジ', moves: [
        ['d4', 'Center.'], ['d5', 'Center.'], ['c4', 'Gambit.'], ['c6', 'Slav.'], ['cxd5', 'White trades.'], ['cxd5', 'Symmetry.'],
        ['Nc3', 'Develops.'], ['Nf6', 'Develops.'], ['Bf4', 'Active bishop.'], ['Nc6', 'Develops.'],
      ] },
    ],
    traps: [{ name: 'Qb3 and b7', moves: '1. d4 d5 2. c4 c6 3. Nf3 Nf6 4. Qb3 Bf5? 5. cxd5 cxd5 6. Qxb7', lesson: 'When the c8 bishop leaves, b7 can be loose. Check Qb3 first.' }] },

  { id: 'scotch', name: 'Scotch Game', ja: 'スコッチ', side: 'w', eco: 'C45', level: 'beginner',
    idea: 'White opens the center at once with 3.d4. After …exd4 Nxd4, White has a free, active game and an easy plan.',
    wants: { w: 'Fast development, a strong e4 pawn, castle and use the open d-file.', b: 'Hit the knight on d4 and the e4 pawn quickly.' },
    why: 'Open lines, clear plans, and less theory than the Italian or the Ruy López.', develop: 'Nf3, d4, Nxd4, then Nc3 or Bd3, O-O, Re1.',
    center: 'White trades the d-pawn for Black’s e-pawn: White keeps e4, Black has no central pawn.', king: 'Castle kingside early.', structure: 'An open center: piece play, not pawn walls.',
    plans: ['Pressure on e-file and the f7 square.', 'Bg5 pinning the f6 knight.', 'e5 push to kick the f6 knight.'], tactics: ['e5 hitting the f6 knight.', 'Nxc6 then e5 tricks.', 'Discovered attacks on the open d-file.'],
    mistakes: ['Moving the d4 knight twice for nothing.', 'Leaving e4 loose after …Nf6.', 'Forgetting to castle before opening more lines.'], unusual: 'If Black plays 4…Qh4, defend e4 with 5.Nc3 and develop. Do not panic and do not chase the queen with the king.',
    lines: [
      { name: 'Main line 4…Nf6', ja: 'メインライン', moves: [
        ['e4', 'Center.'], ['e5', 'Center.'], ['Nf3', 'Attacks e5.'], ['Nc6', 'Defends e5.'],
        ['d4', 'The Scotch: open the center right now.', 'Take back on d4 with the knight.'], ['exd4', 'Black takes.'],
        ['Nxd4', 'The knight takes back and stands in the center.', 'Develop fast: the knight can be chased.'], ['Nf6', 'Develops and attacks e4.'],
        ['Nxc6', 'Trades so Black gets doubled pawns.'], ['bxc6', 'Black takes toward the center.'],
        ['Bd3', 'Defends e4 and gets ready to castle.'], ['d5', 'Black strikes the center.'],
        ['exd5', 'White trades.'], ['cxd5', 'Black takes back: a big center for Black, but the c-pawn is gone.'],
        ['O-O', 'King safety first.'], ['Be7', 'Black prepares to castle.'],
        ['Nc3', 'Develops and hits d5.', 'Bg5 and Re1 next.'], ['O-O', 'Black castles.'],
      ] },
      { name: 'Classical 4…Bc5', ja: 'クラシカル', moves: [
        ['e4', 'Center.'], ['e5', 'Center.'], ['Nf3', 'Attacks e5.'], ['Nc6', 'Defends.'], ['d4', 'Scotch.'], ['exd4', 'Takes.'], ['Nxd4', 'Takes back.'],
        ['Bc5', 'Attacks the d4 knight.'], ['Be3', 'Defends the knight and offers a trade.', 'c3 next to support d4.'], ['Qf6', 'Pressure on d4 and f2.'],
        ['c3', 'Supports the d4 knight.'], ['Nge7', 'Develops (keeps the f-pawn and the queen free).'], ['Bc4', 'Active bishop aiming at f7.'], ['O-O', 'Black castles.'],
        ['O-O', 'White castles.'],
      ] },
    ],
    traps: [{ name: 'The scary Bxf2+', moves: '1. e4 e5 2. Nf3 Nc6 3. d4 exd4 4. Nxd4 Bc5 5. Nxc6 Bxf2+ 6. Kxf2 Qf6+ 7. Kg1 Qxc6', lesson: 'A check on your king looks scary, but COUNT: Black gave a bishop for a pawn. Answer the checks calmly and keep the extra piece.' }] },

  { id: 'english', name: 'English Opening', ja: 'イングリッシュ', side: 'w', eco: 'A20', level: 'intermediate',
    idea: 'White starts with 1.c4: control d5 from the side, put the bishop on g2, and play on the queenside. It is like a Sicilian with an extra move.',
    wants: { w: 'Control of d5, a strong g2 bishop, queenside play with Rb1 and b4.', b: 'A big center with …e5 and …d5, or a solid copy.' },
    why: 'Flexible and positional. Good for players who like plans more than early fights.', develop: 'c4, Nc3, g3, Bg2, Nf3, O-O, d3, then Rb1 and b4.',
    center: 'White fights for d5 with c4, Nc3 and Bg2.', king: 'Kingside castle behind g3.', structure: 'Often c4–d3–e2 against e5–d6: a reversed Sicilian.',
    plans: ['Rb1, a3 and b4 to attack on the queenside.', 'The g2 bishop pressures b7 and the long diagonal.', 'Nd5 when the square is strong.'], tactics: ['The long diagonal g2–a8.', 'Nd5 forks and jumps.'],
    mistakes: ['Grabbing pawns with the queen early.', 'Forgetting the a1 rook on the long diagonal of a black bishop.', 'Playing e4 too early and leaving d4 weak.'], unusual: 'If Black copies with 1…c5, keep the same setup: Nc3, g3, Bg2, Nf3, O-O.',
    lines: [
      { name: 'Reversed Sicilian (1…e5)', ja: '1…e5', moves: [
        ['c4', 'Controls d5 from the side.'], ['e5', 'Black takes the center.'], ['Nc3', 'More control of d5.'], ['Nf6', 'Develops.'],
        ['g3', 'Prepares Bg2.'], ['d5', 'Black strikes in the center.'], ['cxd5', 'White trades a side pawn for a center pawn.'], ['Nxd5', 'Black takes back.'],
        ['Bg2', 'The bishop hits the d5 knight and the long diagonal.'], ['Nb6', 'The knight steps back from the g2 bishop.'],
        ['Nf3', 'Develops and attacks e5.'], ['Nc6', 'Defends e5.'], ['O-O', 'King safe.'], ['Be7', 'Black prepares to castle.'],
        ['d3', 'Solid; opens the c1 bishop.', 'a3, b4 and Rb1 next.'], ['O-O', 'Black castles.'],
      ] },
      { name: 'Symmetrical (1…c5)', ja: '対称型', moves: [
        ['c4', 'English.'], ['c5', 'Black copies.'], ['Nc3', 'Controls d5.'], ['Nc6', 'Black copies.'], ['g3', 'Fianchetto.'], ['g6', 'Black copies.'],
        ['Bg2', 'Long diagonal.'], ['Bg7', 'Long diagonal.'], ['Nf3', 'Develops.'], ['Nf6', 'Develops.'], ['O-O', 'Castle.'], ['O-O', 'Castle.'],
        ['d3', 'Solid center; prepares Bd2 or a3 and Rb1.'], ['d6', 'Black copies.'],
      ] },
    ],
    traps: [{ name: 'Qa4+ fork', moves: '1. c4 e5 2. Nc3 Nf6 3. g3 d5 4. cxd5 Nxd5 5. Bg2 Nb6 6. Nf3 Nc4 7. Qa4+ c6 8. Qxc4', lesson: 'Qa4+ is check AND an attack on the c4 knight. Before moving a piece forward, ask: can they check me and hit it at the same time?' }] },

  { id: 'kingsgambit', name: 'King’s Gambit', ja: 'キングズ・ギャンビット', side: 'w', eco: 'C33', level: 'advanced',
    idea: 'White gives the f-pawn to open the f-file, build a big center with d4 and attack f7 quickly.',
    wants: { w: 'Fast development, the open f-file, a big center and an attack.', b: 'Keep the extra pawn safely, or give it back to develop fast.' },
    why: 'Romantic and sharp: you learn about initiative, open lines and king safety (yours too!).', develop: 'f4, Nf3, Bc4 or d4, Nc3, O-O.',
    center: 'After …exf4 White can play d4 and have two center pawns.', king: 'Careful: your own king is open too (the e1–h4 diagonal).', structure: 'Open f-file; often White has e4+d4.',
    plans: ['Castle and use the f-file against f7.', 'd4 and Bxf4 to win the pawn back.', 'Ne5 jumps in the Kieseritzky.'], tactics: ['…Qh4+ checks on the e1–h4 diagonal (danger for White!).', 'Bxf7+ and Ng5 ideas.'],
    mistakes: ['Taking on e5 when Black can check on h4.', 'Forgetting your king is weak after f4.', 'Playing slowly: a gambit needs fast development.'], unusual: 'If Black declines with 2…Bc5, do NOT take on e5 (…Qh4+ wins a rook). Play 3.Nf3.',
    lines: [
      { name: 'Kieseritzky', ja: 'キーゼリツキー', moves: [
        ['e4', 'Center.'], ['e5', 'Center.'], ['f4', 'The gambit: give a pawn to open the f-file.', 'Develop fast after …exf4.', '…Qh4+ ideas against your king.'],
        ['exf4', 'Black takes the pawn.'], ['Nf3', 'Develops AND stops …Qh4+.'], ['g5', 'Black protects the f4 pawn.'],
        ['h4', 'Attacks the g5 pawn chain.'], ['g4', 'Black pushes and attacks the f3 knight.'], ['Ne5', 'The knight jumps to the center.'],
        ['Nf6', 'Develops and hits e4.'], ['Bc4', 'Aims at f7.'], ['d5', 'Black gives a pawn back to block the bishop.'],
        ['exd5', 'White takes.'], ['Bd6', 'Black challenges the strong e5 knight.'], ['d4', 'Defends the knight and builds a center.'],
      ] },
      { name: 'Declined 2…Bc5', ja: '辞退', moves: [
        ['e4', 'Center.'], ['e5', 'Center.'], ['f4', 'Gambit.'], ['Bc5', 'Declines: the bishop stops White from castling.', '', 'Do not play fxe5? because of …Qh4+.'],
        ['Nf3', 'Develops and guards h4.'], ['d6', 'Supports e5.'], ['Nc3', 'Develops.'], ['Nf6', 'Develops.'],
        ['Bc4', 'Active bishop.'], ['Nc6', 'Develops.'], ['d3', 'Solid; now Na4 or f5 ideas.'],
      ] },
    ],
    traps: [{ name: 'The Qh4+ trap', moves: '1. e4 e5 2. f4 Bc5 3. fxe5 Qh4+ 4. g3 Qxe4+ 5. Qe2 Qxh1', lesson: 'Before you take, check THEIR checks! …Qh4+ and …Qxe4+ fork the king and the h1 rook.' }] },

  { id: 'catalan', name: 'Catalan Opening', ja: 'カタラン', side: 'w', eco: 'E04', level: 'advanced',
    idea: 'A Queen’s Gambit with g3 and Bg2: the bishop on the long diagonal presses b7 and the queenside for a long time.',
    wants: { w: 'Win back c4 and use the g2 bishop against b7 and c6.', b: 'Keep the c4 pawn for a while, or free the c8 bishop with …b6 or …Bd7–c6.' },
    why: 'Solid and strategic: White gets lasting pressure with little risk.', develop: 'd4, c4, g3, Bg2, Nf3, O-O, Qc2, Rd1.',
    center: 'd4 and c4; the g2 bishop works through the center.', king: 'Kingside castle behind g3.', structure: 'Black often has e6–c6; White has the long diagonal.',
    plans: ['Qc2 or Qa4+ to win back c4.', 'Pressure on b7 and c6.', 'e4 later to take the whole center.'], tactics: ['The long diagonal to a8.', 'Ne5 jumps and discovered attacks on b7.'],
    mistakes: ['Hurrying to win back c4 and losing time.', 'Moving the g2 bishop off the diagonal.', 'Ignoring …b5 pawn grabs on the queenside.'], unusual: 'If Black plays …dxc4 and …b5 to keep the pawn, use the long diagonal: Ne5 or a4 to break the chain.',
    lines: [
      { name: 'Open Catalan', ja: 'オープン', moves: [
        ['d4', 'Center.'], ['Nf6', 'Develops.'], ['c4', 'More center.'], ['e6', 'Opens the f8 bishop.'],
        ['g3', 'The Catalan: prepare Bg2.'], ['d5', 'Black takes the center.'], ['Bg2', 'The bishop on the long diagonal.'], ['Be7', 'Black prepares to castle.'],
        ['Nf3', 'Develops.'], ['O-O', 'Black castles.'], ['O-O', 'White castles.'], ['dxc4', 'Black takes the c4 pawn.'],
        ['Qc2', 'Will win the pawn back.'], ['a6', 'Black prepares …b5.'], ['Qxc4', 'Pawn back.'], ['b5', 'Gains space and attacks the queen.'],
        ['Qc2', 'The queen steps back.'], ['Bb7', 'The bishop fights the g2 bishop on the long diagonal.'],
      ] },
      { name: '4…dxc4 5.Qa4+', ja: 'Qa4+', moves: [
        ['d4', 'Center.'], ['Nf6', 'Develops.'], ['c4', 'Center.'], ['e6', 'Opens f8.'], ['g3', 'Catalan.'], ['d5', 'Center.'], ['Bg2', 'Long diagonal.'],
        ['dxc4', 'Takes right away.'], ['Qa4+', 'A check that will win back c4.'], ['Nbd7', 'Blocks the check.'], ['Qxc4', 'Pawn back.'], ['a6', 'Prepares …c5 or …b5.'],
        ['Nf3', 'Develops.'], ['c5', 'Black hits the center.'], ['O-O', 'King safe.'],
      ] },
    ],
    traps: [{ name: 'The long diagonal', moves: '1. d4 Nf6 2. c4 e6 3. g3 d5 4. Bg2 dxc4 5. Nf3 b5 6. Ne5 c6 7. Nxc6 Nxc6 8. Bxc6+ Bd7 9. Bxa8 Qxa8', lesson: 'When Black’s b-pawn leaves b7, the g2 bishop can hit c6 and a8. Look down your long diagonals!' }] },

  { id: 'fourknights', name: 'Four Knights Game', ja: 'フォーナイツ', side: 'w', eco: 'C47', level: 'beginner',
    idea: 'Both sides develop the knights first. Calm, logical, perfect for learning “knights before bishops”.',
    wants: { w: 'Develop, castle, then open the center with d4.', b: 'Develop the same way and keep the e5 pawn.' },
    why: 'Very easy to learn: every move develops a piece. Few early traps for White.', develop: 'Nf3, Nc3, then d4 (Scotch Four Knights) or Bb5 (Spanish).',
    center: 'The knights fight for d4/d5 and e4/e5.', king: 'Kingside castle by move 6–8.', structure: 'Often symmetrical, with an open d-file after d4.',
    plans: ['d4 to open the center.', 'Bg5 pins the f6 knight.', 'Re1 and Nd5 later.'], tactics: ['Pins on the f6 and c3 knights.', 'The fork trick …Nxe4 then …d5.'],
    mistakes: ['Grabbing the e5 pawn when the e-file opens against your king.', 'Playing h3/a3 instead of developing.', 'Copying Black too long.'], unusual: 'If Black plays 4…Nd4 against Bb5, do not grab e5 (the Rubinstein trap). Play Ba4 or Nxd4 calmly.',
    lines: [
      { name: 'Scotch Four Knights', ja: 'スコッチ型', moves: [
        ['e4', 'Center.'], ['e5', 'Center.'], ['Nf3', 'Develops and attacks e5.'], ['Nc6', 'Defends.'], ['Nc3', 'Develops.'], ['Nf6', 'Develops: four knights out!'],
        ['d4', 'Opens the center.'], ['exd4', 'Black takes.'], ['Nxd4', 'Takes back.'], ['Bb4', 'Pins the c3 knight.'],
        ['Nxc6', 'Trades.'], ['bxc6', 'Takes toward the center.'], ['Bd3', 'Defends e4.'], ['d5', 'Black strikes.'],
        ['exd5', 'Trades.'], ['cxd5', 'Takes back.'], ['O-O', 'King safe.'], ['O-O', 'Black castles.'], ['Bg5', 'Pins the f6 knight.'], ['c6', 'Supports d5.'],
      ] },
      { name: 'Spanish Four Knights', ja: 'スパニッシュ型', moves: [
        ['e4', 'Center.'], ['e5', 'Center.'], ['Nf3', 'Develops.'], ['Nc6', 'Defends.'], ['Nc3', 'Develops.'], ['Nf6', 'Develops.'],
        ['Bb5', 'Pins the c6 knight (like the Ruy López).'], ['Bb4', 'Black copies.'], ['O-O', 'King safe.'], ['O-O', 'Black castles.'],
        ['d3', 'Solid.'], ['d6', 'Solid.'], ['Bg5', 'Pins the f6 knight.'], ['Bxc3', 'Black trades the bishop.'], ['bxc3', 'Takes back toward the center.'], ['Qe7', 'Unpins and protects.'],
      ] },
    ],
    traps: [{ name: 'Take back first!', moves: '1. e4 e5 2. Nf3 Nc6 3. Nc3 Nf6 4. d4 exd4 5. Nxd4 Bb4 6. Nxc6 Nxe4 7. Nxd8', lesson: 'Nxc6 also attacked the queen on d8. Black grabbed e4 and lost the queen. After every capture, check what the capturing piece attacks NOW.' }] },

  { id: 'nimzo', name: 'Nimzo-Indian Defense', ja: 'ニムゾインディアン', side: 'b', eco: 'E32', level: 'advanced',
    idea: 'Black pins the c3 knight with …Bb4 to fight for e4. Black often gives the bishop for the knight to double White’s pawns.',
    wants: { w: 'The two bishops and a big center with e4.', b: 'Control e4, damage White’s pawns, and play against them.' },
    why: 'One of the most respected defenses: logical, flexible, and full of plans.', develop: '…Nf6, …e6, …Bb4, …O-O, …d5 or …b6–Bb7, …c5.',
    center: 'Black controls e4 with pieces (Nf6, Bb4, Bb7).', king: 'Black castles early.', structure: 'Doubled c-pawns for White after …Bxc3+ bxc3.',
    plans: ['…Bxc3 and attack the doubled pawns.', '…b6 and …Bb7 to control e4.', '…c5 and …d5 breaks.'], tactics: ['The pin on c3.', '…Ne4 jumping into the hole.'],
    mistakes: ['Giving the bishop for nothing.', 'Letting White play e4 for free.', 'Leaving the b4 bishop without support (a3 hits it).'], unusual: 'If White avoids Nc3 (3.Nf3), play 3…d5 or 3…b6 (Queen’s Indian).',
    lines: [
      { name: 'Classical 4.Qc2', ja: 'Qc2', moves: [
        ['d4', 'Center.'], ['Nf6', 'Develops.'], ['c4', 'Center.'], ['e6', 'Opens the f8 bishop.'], ['Nc3', 'Prepares e4.'],
        ['Bb4', 'The Nimzo pin: now e4 is hard for White.'], ['Qc2', 'Avoids doubled pawns.'], ['O-O', 'King safety.'],
        ['a3', 'Asks the bishop.'], ['Bxc3+', 'Trades the bishop for the knight.'], ['Qxc3', 'Takes back with the queen.'], ['b6', 'Prepares …Bb7 for e4.'],
        ['Bg5', 'Pins the f6 knight.'], ['Bb7', 'Controls e4.'], ['f3', 'Takes e4 away from the black pieces.'], ['h6', 'Asks the bishop.'],
        ['Bh4', 'Keeps the pin.'], ['d5', 'Black strikes the center.'],
      ] },
      { name: 'Rubinstein 4.e3', ja: 'e3型', moves: [
        ['d4', 'Center.'], ['Nf6', 'Develops.'], ['c4', 'Center.'], ['e6', 'Opens f8.'], ['Nc3', 'Develops.'], ['Bb4', 'The pin.'],
        ['e3', 'Calm development.'], ['O-O', 'Castle.'], ['Bd3', 'Develops.'], ['d5', 'Center.'], ['Nf3', 'Develops.'], ['c5', 'Hits d4.'],
        ['O-O', 'Castle.'], ['Nc6', 'More pressure on d4.'], ['a3', 'Asks the bishop.'], ['Bxc3', 'Black trades.'], ['bxc3', 'Doubled pawns, but a strong center.'], ['dxc4', 'Black takes.'],
        ['Bxc4', 'Takes back.'], ['Qc7', 'Prepares …e5.'],
      ] },
    ],
    traps: [{ name: 'The pin on c3: …Ne4', moves: '1. d4 Nf6 2. c4 e6 3. Nc3 Bb4 4. Bg5 h6 5. Bh4 c5 6. d5 Qa5 7. Qd2 Ne4', lesson: 'The c3 knight is pinned twice (Bb4 and Qa5). …Ne4 attacks the queen AND the pinned knight: White loses material.' }] },

  { id: 'grunfeld', name: 'Grünfeld Defense', ja: 'グリュンフェルド', side: 'b', eco: 'D85', level: 'advanced',
    idea: 'Black lets White build a big center (e4, d4) and then attacks it with …Bg7, …c5 and …Nc6.',
    wants: { w: 'A huge center: keep it strong and push d5.', b: 'Pressure d4 from all sides and break the center.' },
    why: 'Dynamic and modern: you learn that a big center can be a target.', develop: '…Nf6, …g6, …d5, …Bg7, …O-O, …c5, …Nc6.',
    center: 'Black trades on d5 and then hits d4 with pieces.', king: 'Castle kingside early.', structure: 'White c3–d4–e4 against Black’s c5 pressure.',
    plans: ['…c5 and …cxd4.', '…Nc6, …Bg4 and …Qa5 pressure.', 'Use the long diagonal of the g7 bishop.'], tactics: ['The g7 bishop on a1 and d4.', '…Qa5+ hitting a2 and c3.'],
    mistakes: ['Waiting too long to hit the center.', 'Moving the g7 bishop away from the long diagonal.', 'Forgetting to castle before opening lines.'], unusual: 'If White plays 4.Bf4, play …Bg7 and …c5 the same way.',
    lines: [
      { name: 'Exchange 7.Bc4', ja: 'エクスチェンジ', moves: [
        ['d4', 'Center.'], ['Nf6', 'Develops.'], ['c4', 'Center.'], ['g6', 'Fianchetto plan.'], ['Nc3', 'Develops.'],
        ['d5', 'The Grünfeld: hit the center at once.'], ['cxd5', 'White trades.'], ['Nxd5', 'Takes back.'], ['e4', 'White builds a big center.'],
        ['Nxc3', 'Trades knights.'], ['bxc3', 'Takes toward the center.'], ['Bg7', 'The bishop hits c3 and d4.'],
        ['Bc4', 'Active bishop.'], ['c5', 'The first attack on d4.'], ['Ne2', 'Supports d4 (and c3).'], ['Nc6', 'More pressure on d4.'],
        ['Be3', 'Defends d4.'], ['O-O', 'King safe.'], ['O-O', 'White castles.'],
      ] },
      { name: 'Modern 7.Nf3', ja: 'Nf3型', moves: [
        ['d4', 'Center.'], ['Nf6', 'Develops.'], ['c4', 'Center.'], ['g6', 'Fianchetto.'], ['Nc3', 'Develops.'], ['d5', 'Grünfeld.'],
        ['cxd5', 'Trades.'], ['Nxd5', 'Takes back.'], ['e4', 'Big center.'], ['Nxc3', 'Trades.'], ['bxc3', 'Takes back.'], ['Bg7', 'Long diagonal.'],
        ['Nf3', 'Develops.'], ['c5', 'Hits d4.'], ['Be3', 'Defends d4.'], ['Qa5', 'Pins c3 and hits a2.'], ['Qd2', 'Defends.'], ['O-O', 'Castle.'],
      ] },
    ],
    traps: [{ name: 'd5?? and the long diagonal', moves: '1. d4 Nf6 2. c4 g6 3. Nc3 d5 4. cxd5 Nxd5 5. e4 Nxc3 6. bxc3 Bg7 7. d5 Bxc3+ 8. Bd2 Bxa1 9. Qxa1', lesson: 'When White pushes d5, the long diagonal opens: …Bxc3+ is check and then the a1 rook falls. Watch long diagonals!' }] },

  { id: 'petrov', name: 'Petrov Defense', ja: 'ペトロフ', side: 'b', eco: 'C42', level: 'beginner',
    idea: 'Black answers 2.Nf3 with 2…Nf6: counter-attack e4 instead of defending e5. Very solid.',
    wants: { w: 'Use the extra tempo for a small edge.', b: 'Equal, safe positions and quick development.' },
    why: 'Solid and simple. But you MUST know one rule: after 3.Nxe5 play 3…d6 first, not 3…Nxe4.', develop: '…Nf6, …d6, …Nxe4, …Be7, …O-O, …d5.',
    center: 'Symmetrical: both sides have pawns on d-files.', king: 'Kingside castling.', structure: 'Symmetrical d-pawns.',
    plans: ['Develop and castle.', '…d5 to support the e4 knight.', '…Re8 on the open e-file.'], tactics: ['Pins on the e-file (Qe2!).', 'The discovered attack Nc6+ against the queen.'],
    mistakes: ['3…Nxe4?: after 4.Qe2 Black is in trouble.', 'Copying White when it does not work.', 'Leaving the e4 knight without support.'], unusual: 'If White plays 3.d4, play 3…Nxe4 4.Bd3 d5.',
    lines: [
      { name: 'Classical 3.Nxe5', ja: 'クラシカル', moves: [
        ['e4', 'Center.'], ['e5', 'Center.'], ['Nf3', 'Attacks e5.'], ['Nf6', 'The Petrov: counter-attack e4.', 'After Nxe5, play …d6 FIRST.'],
        ['Nxe5', 'White takes.'], ['d6', 'Kicks the knight first! (Not 3…Nxe4? 4.Qe2.)'], ['Nf3', 'The knight goes back.'], ['Nxe4', 'Now Black takes the pawn back.'],
        ['d4', 'Center.'], ['d5', 'Supports the e4 knight.'], ['Bd3', 'Develops and hits e4.'], ['Be7', 'Develops.'],
        ['O-O', 'Castle.'], ['Nc6', 'Develops.'], ['c4', 'Attacks d5.'], ['Nb4', 'Hits the d3 bishop.'],
      ] },
      { name: '3.d4', ja: '3.d4', moves: [
        ['e4', 'Center.'], ['e5', 'Center.'], ['Nf3', 'Attacks.'], ['Nf6', 'Petrov.'], ['d4', 'Opens the center.'], ['Nxe4', 'Black takes.'],
        ['Bd3', 'Develops and hits e4.'], ['d5', 'Supports the knight.'], ['Nxe5', 'White takes e5.'], ['Nd7', 'Challenges the e5 knight.'],
        ['Nxd7', 'Trades.'], ['Bxd7', 'Takes back.'], ['O-O', 'Castle.'], ['Bd6', 'Develops; castle next.'],
      ] },
    ],
    traps: [{ name: 'The copycat trap', moves: '1. e4 e5 2. Nf3 Nf6 3. Nxe5 Nxe4 4. Qe2 Nf6 5. Nc6+', lesson: 'Nc6+ is a discovered attack: check from the queen on e2 AND the knight attacks your queen. Do not copy White!' }] },

  { id: 'dutch', name: 'Dutch Defense', ja: 'ダッチ', side: 'b', eco: 'A90', level: 'intermediate',
    idea: 'Black plays 1…f5 to control e4 and attack on the kingside later. The king side is a bit weaker, so care is needed.',
    wants: { w: 'Use the weak e6 square and the open h5–e8 diagonal.', b: 'Control e4 and attack the white king.' },
    why: 'Fighting and unbalanced. Many club players are not ready for it.', develop: '…f5, …Nf6, …e6 or …g6, …Be7/…Bg7, …O-O, …d5 or …d6.',
    center: 'The f5 pawn controls e4.', king: 'Castle kingside early; watch the h5–e8 diagonal.', structure: 'Stonewall (d5–e6–f5) or Leningrad (g6–d6).',
    plans: ['…Ne4 outpost.', '…Qe8–h5 kingside attack.', '…e5 break in the Leningrad.'], tactics: ['Qh5+ and Bg6 ideas against your king!', 'The e1–h4 diagonal after …g5.'],
    mistakes: ['Playing …g5 and …h5 without castling.', 'Leaving e5 and e6 weak.', 'Forgetting Qh5+ checks.'], unusual: 'If White plays 2.Bg5, play 2…Nf6 or 2…h6 3.Bh4 g5 only if you know the lines.',
    lines: [
      { name: 'Classical / Stonewall', ja: 'ストーンウォール', moves: [
        ['d4', 'Center.'], ['f5', 'The Dutch: control e4.'], ['c4', 'More center.'], ['Nf6', 'Develops and controls e4.'],
        ['g3', 'The bishop goes to g2.'], ['e6', 'Opens the f8 bishop.'], ['Bg2', 'Long diagonal.'], ['d5', 'The Stonewall: pawns on d5, e6 and f5.'],
        ['Nf3', 'Develops.'], ['c6', 'Supports d5.'], ['O-O', 'Castle.'], ['Bd6', 'The bishop aims at the kingside.'],
        ['b3', 'Prepares Ba3 to trade Black’s good bishop.'], ['Qe7', 'Stops Ba3.'], ['Bb2', 'Develops.'], ['O-O', 'Black castles.'],
      ] },
      { name: 'Leningrad', ja: 'レニングラード', moves: [
        ['d4', 'Center.'], ['f5', 'Dutch.'], ['c4', 'Center.'], ['Nf6', 'Develops.'], ['g3', 'Fianchetto.'], ['g6', 'Black fianchettoes too.'],
        ['Bg2', 'Long diagonal.'], ['Bg7', 'Long diagonal.'], ['Nf3', 'Develops.'], ['O-O', 'Castle.'], ['O-O', 'Castle.'],
        ['d6', 'Prepares …e5.'], ['Nc3', 'Develops.'], ['Qe8', 'Prepares …e5 and …Qh5.'],
      ] },
    ],
    traps: [{ name: 'Bg6 mate', moves: '1. d4 f5 2. Bg5 h6 3. Bh4 g5 4. Bg3 f4 5. e3 h5 6. Bd3 Rh6 7. Qxh5+ Rxh5 8. Bg6#', lesson: 'With …f5, …g5 and …h5 the black king is wide open. Watch the h5–e8 diagonal and checks like Bg6#.' }] },

  { id: 'alekhine', name: 'Alekhine’s Defense', ja: 'アレヒン', side: 'b', eco: 'B04', level: 'intermediate',
    idea: 'Black invites the white pawns forward with 1…Nf6, then attacks the over-extended center.',
    wants: { w: 'A huge pawn center and space.', b: 'Make the white pawns weak targets.' },
    why: 'Provocative and fun: White must know what to do with all those pawns.', develop: '…Nf6, …Nd5, …d6, …Bg4, …e6, …Be7, …O-O.',
    center: 'Black lets White push e5 and then hits it with …d6.', king: 'Castle kingside.', structure: 'White e5–d4 (and c4) against Black’s e6–d6.',
    plans: ['…d6 to break the e5 pawn.', '…Bg4 to trade the f3 knight that supports e5.', '…Nc6 and …dxe5.'], tactics: ['Bxf7+ and Qxd8 when the d-file opens!', 'c4–c5 trapping the knight on b6.'],
    mistakes: ['Opening the d-file while the f7 square is weak (Bxf7+!).', 'Moving the knight too many times.', 'Letting the knight get trapped.'], unusual: 'If White plays 2.Nc3, play 2…d5 or 2…e5.',
    lines: [
      { name: 'Modern 4.Nf3', ja: 'モダン', moves: [
        ['e4', 'Center.'], ['Nf6', 'Alekhine: attack e4 with the knight.'], ['e5', 'White chases the knight.'], ['Nd5', 'The knight goes to the center.'],
        ['d4', 'More center.'], ['d6', 'Black hits e5.'], ['Nf3', 'Supports e5.'], ['Bg4', 'Pins the knight that supports e5.'],
        ['Be2', 'Unpins.'], ['e6', 'Opens the f8 bishop.'], ['O-O', 'Castle.'], ['Be7', 'Develops.'],
        ['c4', 'Kicks the knight.'], ['Nb6', 'The knight steps back.'], ['Nc3', 'Develops.'], ['O-O', 'Black castles.'],
      ] },
      { name: 'Exchange 4.exd6', ja: 'エクスチェンジ', moves: [
        ['e4', 'Center.'], ['Nf6', 'Alekhine.'], ['e5', 'Chases.'], ['Nd5', 'Center.'], ['d4', 'Center.'], ['d6', 'Hits e5.'],
        ['c4', 'Kicks the knight.'], ['Nb6', 'Steps back.'], ['exd6', 'White trades.'], ['exd6', 'Black takes back with the e-pawn.'],
        ['Nc3', 'Develops.'], ['Be7', 'Develops.'], ['Bd3', 'Develops.'], ['Nc6', 'Develops.'], ['Nge2', 'Develops.'], ['O-O', 'Castle.'],
      ] },
    ],
    traps: [{ name: 'Bxf7+ and Qxd8', moves: '1. e4 Nf6 2. e5 Nd5 3. c4 Nb6 4. c5 Nd5 5. Nc3 Nxc3 6. dxc3 d6 7. Bc4 dxe5 8. Bxf7+ Kxf7 9. Qxd8', lesson: 'When the d-file opens, check Bxf7+! The king is pulled away and the queen on d8 falls.' }] },
];

/** opening positions → book moves (for 📖 badges and "where did I leave the opening?") */
import { Board, uci } from './chess';
let BOOK: Map<string, { id: string; line: number; ply: number; san: string; why: string }[]> | null = null;
const keyOf = (fen: string) => fen.split(' ').slice(0, 4).join(' ');
export function book(): typeof BOOK {
  if (BOOK) return BOOK; BOOK = new Map();
  for (const o of OPENINGS) o.lines.forEach((L, li) => { const B = new Board(); L.moves.forEach(([san, why], ply) => { const m = B.parse(san); if (!m) return; const k = keyOf(B.fen()); const arr = BOOK!.get(k) || []; arr.push({ id: o.id, line: li, ply, san: B.san(m), why }); BOOK!.set(k, arr); B.make(m); }); });
  return BOOK;
}
/** is this move a known opening move here? returns the opening info */
export function bookMove(fen: string, moveUci: string) {
  const list = book()!.get(keyOf(fen)) || []; const B = new Board(fen);
  return list.find(x => { const m = B.parse(x.san); return m && uci(m) === moveUci; }) || null;
}
/** where did a game leave the book? → { ply, opening, bookMoves (what theory plays there) } */
export function leftBook(fens: string[], ucis: string[]) {
  let last: any = null;
  for (let i = 0; i < ucis.length; i++) {
    const here = book()!.get(keyOf(fens[i])) || [];
    if (!here.length) return { ply: i, opening: last ? OPENINGS.find(o => o.id === last.id) : null, book: [], lastBook: last };
    const hit = here.find(x => { const m = new Board(fens[i]).parse(x.san); return m && uci(m) === ucis[i]; });
    if (!hit) return { ply: i, opening: OPENINGS.find(o => o.id === here[0].id) || null, book: here, lastBook: last };
    last = hit;
  }
  return { ply: ucis.length, opening: last ? OPENINGS.find(o => o.id === last.id) : null, book: [], lastBook: last };
}
