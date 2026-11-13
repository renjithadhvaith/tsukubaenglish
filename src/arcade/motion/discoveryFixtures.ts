/* 🔍 Guided Discovery test games (shared by guidedDiscovery.test.ts and discovery.test.tsx). */
/* a club game (student = White). 10…b3? left the a4–e8 diagonal open: 11.Bxc6+ forks king and rook; 11.Nb4 missed it.
   Built for this test from legal moves and analysed by the real pipeline (radarBatch.analyseGame), like an import. */
export const FORKGAME = '[Event "Club game"]\n[Date "2026.11.10"]\n[White "Renji"]\n[Black "Haruto"]\n[Result "*"]\n\n1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 4. Ba4 Nf6 5. O-O Be7 6. Re1 b5 7. Bb3 d6 8. Nc3 b4 9. Nd5 Bg4 10. Ba4 b3 11. Nb4 O-O 12. Nxc6 Qe8 13. Nxe7+ Qxe7 14. Bxb3 Bxf3 15. Qxf3 a5 16. d3 a4 17. Bc4 *';
export const TRAP = '[Event "Club game"]\n[Date "2026.11.02"]\n[White "Renji"]\n[Black "Trap Master"]\n[Result "0-1"]\n\n1. e4 e5 2. Nf3 Nc6 3. Bc4 Nd4 4. Nxe5 Qg5 5. Nxf7 Qxg2 6. Rf1 Qxe4+ 7. Be2 Nf3# 0-1';
