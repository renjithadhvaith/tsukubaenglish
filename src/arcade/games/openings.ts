// @ts-nocheck -- content file; every move is checked for legality by radar.test.ts
/* 📖 Opening Learning Trainer content (Nov 2026). 12 openings for JHS chess players, written in simple English.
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
