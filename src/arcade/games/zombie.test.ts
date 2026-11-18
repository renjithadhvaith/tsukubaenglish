// @ts-nocheck -- test file
import { describe, expect, it } from 'vitest';
import {
  resolveJanken,
  createInitialGameState,
  assignInitialZombies,
  toggleSeatOccupied,
  renameSeat,
  calculateInfectionPercentage,
  isZombieRole,
  updateOutbreakLevel,
  checkTimerExpiry,
  startEncounter,
  submitJankenMove,
  replayTieJanken,
  teacherSetJankenWinner,
  evaluateQuestioner,
  evaluateAnswerer,
  closeEncounter,
  buyPowerUp,
  activatePowerUp,
  pushHistory,
  undoLastAction,
  restartGame,
  generateSecureToken,
  claimStudentSeat,
  validateStudentToken,
  createPublicState,
  createStudentDeviceState,
} from './zombie';

describe('ZOMBIE OUTBREAK — Stage 1.1 Core Engine', () => {
  describe('1. Janken Rules & Showdown', () => {
    it('correctly resolves rock, paper, and scissors matchups', () => {
      expect(resolveJanken('rock', 'scissors')).toBe('playerA_win');
      expect(resolveJanken('scissors', 'rock')).toBe('playerB_win');
      expect(resolveJanken('scissors', 'paper')).toBe('playerA_win');
      expect(resolveJanken('paper', 'scissors')).toBe('playerB_win');
      expect(resolveJanken('paper', 'rock')).toBe('playerA_win');
      expect(resolveJanken('rock', 'paper')).toBe('playerB_win');
      expect(resolveJanken('rock', 'rock')).toBe('tie');
      expect(resolveJanken('paper', 'paper')).toBe('tie');
      expect(resolveJanken('scissors', 'scissors')).toBe('tie');
    });

    it('handles Janken tie by enabling replay without state mutation', () => {
      const state = createInitialGameState({ rows: 3, cols: 3 });
      startEncounter(state, 1, 2);
      submitJankenMove(state, 1, 'rock');
      submitJankenMove(state, 2, 'rock');

      expect(state.activeEncounter?.jankenWinnerSeatId).toBe('tie');
      expect(state.activeEncounter?.phase).toBe('revealed');

      const ok = replayTieJanken(state);
      expect(ok).toBe(true);
      expect(state.activeEncounter?.phase).toBe('collecting_moves');
      expect(state.activeEncounter?.moveA).toBeNull();
      expect(state.activeEncounter?.moveB).toBeNull();
    });

    it('allows teacher to manually declare Janken winner (Physical Janken mode)', () => {
      const state = createInitialGameState({ rows: 3, cols: 3 });
      startEncounter(state, 1, 2);
      teacherSetJankenWinner(state, 'playerA');

      expect(state.activeEncounter?.jankenWinnerSeatId).toBe(1);
      expect(state.activeEncounter?.answererSeatId).toBe(1); // Winner answers
      expect(state.activeEncounter?.questionerSeatId).toBe(2); // Loser asks
      expect(state.activeEncounter?.phase).toBe('dialogue');
    });
  });

  describe('2. Secret Patient Zero & Security Leak Tests', () => {
    it('assigns Patient Zero and Alpha zombie correctly', () => {
      const state = createInitialGameState({ rows: 3, cols: 3, zombieWord: 'TOP_SECRET_ZOMBIE_WORD' });
      assignInitialZombies(state, [1, 5], 1);

      expect(state.seats.find(s => s.id === 1)?.role).toBe('secret_zombie');
      expect(state.seats.find(s => s.id === 1)?.isPatientZero).toBe(true);
      expect(state.seats.find(s => s.id === 1)?.isAlpha).toBe(true);

      expect(state.seats.find(s => s.id === 5)?.role).toBe('secret_zombie');
      expect(state.seats.find(s => s.id === 5)?.isAlpha).toBe(false);

      expect(state.seats.find(s => s.id === 2)?.role).toBe('human');
    });

    it('SECURITY WHITELIST: Public projector state must NEVER leak secret zombie identities, zombieWord, or isAlpha', () => {
      const secret = 'TOP_SECRET_SINGER_WORD';
      const state = createInitialGameState({ rows: 3, cols: 3, zombieWord: secret });
      assignInitialZombies(state, [2, 4], 2);

      const pub = createPublicState(state);
      const json = JSON.stringify(pub);

      // 1. Secret Zombie Word must not exist in public payload
      expect(json).not.toContain(secret);

      // 2. Secret zombie tokens and flags must not exist
      expect(json).not.toContain('secret_zombie');
      expect(json).not.toContain('isAlpha');
      expect(json).not.toContain('isPatientZero');

      // 3. Seats 2 and 4 must be displayed as human on the public screen
      const pubSeat2 = pub.seats.find(s => s.id === 2);
      const pubSeat4 = pub.seats.find(s => s.id === 4);
      expect(pubSeat2?.displayRole).toBe('human');
      expect(pubSeat4?.displayRole).toBe('human');
    });

    it('SECURITY: Digital Janken moves must remain hidden until revealed phase', () => {
      const state = createInitialGameState({ rows: 3, cols: 3 });
      startEncounter(state, 1, 2);
      submitJankenMove(state, 1, 'rock');

      const pubPending = createPublicState(state);
      expect(pubPending.activeEncounter?.playerAHasSubmitted).toBe(true);
      expect(pubPending.activeEncounter?.moveA).toBeNull(); // Locked!
      expect(JSON.stringify(pubPending)).not.toContain('"rock"');

      // Submit second move
      submitJankenMove(state, 2, 'scissors');
      const pubRevealed = createPublicState(state);
      expect(pubRevealed.activeEncounter?.moveA).toBe('rock');
      expect(pubRevealed.activeEncounter?.moveB).toBe('scissors');
    });

    it('SECURITY: Student device state delivers Zombie Word only to confirmed zombies', () => {
      const secret = 'CONFIDENTIAL_ZOMBIE_PIZZA';
      const state = createInitialGameState({ rows: 3, cols: 3, zombieWord: secret });
      assignInitialZombies(state, [3]);

      const claimHuman = claimStudentSeat(state, 1, 'dev_human');
      const claimZombie = claimStudentSeat(state, 3, 'dev_zombie');

      const humanState = createStudentDeviceState(state, 1, claimHuman.token!);
      const zombieState = createStudentDeviceState(state, 3, claimZombie.token!);

      expect(humanState?.myRole).toBe('human');
      expect(humanState?.myZombieWord).toBeNull(); // Human never receives secret word!

      expect(zombieState?.myRole).toBe('zombie');
      expect(zombieState?.myZombieWord).toBe(secret); // Zombie receives it!
    });
  });

  describe('3. Spoken English Dialogue, Evaluation & Infection Rules', () => {
    it('Infection occurs ONLY when zombie answers correctly with Zombie Word', () => {
      const state = createInitialGameState({ rows: 3, cols: 3 });
      assignInitialZombies(state, [1]); // Seat 1 is secret zombie

      startEncounter(state, 1, 2); // Seat 1 vs Seat 2 (human)
      submitJankenMove(state, 1, 'rock');
      submitJankenMove(state, 2, 'scissors'); // Seat 1 (Zombie) wins Janken!

      expect(state.activeEncounter?.answererSeatId).toBe(1); // Zombie answers
      expect(state.activeEncounter?.questionerSeatId).toBe(2); // Human asks

      // Step 1: Human asks English question
      evaluateQuestioner(state, 'correct');
      const human = state.seats.find(s => s.id === 2)!;
      expect(human.languageStars).toBe(1);

      // Step 2: Zombie answers with Zombie Word
      evaluateAnswerer(state, 'correct');
      const zombie = state.seats.find(s => s.id === 1)!;
      expect(zombie.languageStars).toBe(1);
      expect(zombie.outbreakEnergy).toBe(1);
      expect(zombie.role).toBe('revealed_zombie'); // Revealed!

      // Step 3: Human becomes infected!
      expect(human.role).toBe('revealed_zombie');
      expect(human.survivalEnergy).toBe(0); // Rule 4: Survival energy cleared immediately
      expect(human.inventory).toEqual([]);  // Rule 4: Human inventory cleared
      expect(human.activeEffects).toEqual([]);
      expect(human.stats.timesInfected).toBe(1);
      expect(human.languageStars).toBe(1); // Preserved!
      expect(state.activeEncounter?.wasInfectionApplied).toBe(true);
    });

    it('Infection does NOT occur if Zombie answer is not completed', () => {
      const state = createInitialGameState({ rows: 3, cols: 3 });
      assignInitialZombies(state, [1]);

      startEncounter(state, 1, 2);
      submitJankenMove(state, 1, 'rock');
      submitJankenMove(state, 2, 'scissors'); // Zombie won Janken

      evaluateQuestioner(state, 'correct');
      evaluateAnswerer(state, 'not_completed'); // Zombie spoke poorly or wrong word!

      const human = state.seats.find(s => s.id === 2)!;
      const zombie = state.seats.find(s => s.id === 1)!;

      expect(human.role).toBe('human'); // Human survives!
      expect(human.stats.timesSurvived).toBe(1);
      expect(zombie.outbreakEnergy).toBe(0); // No bonus for zombie
      expect(state.activeEncounter?.wasInfectionApplied).toBe(false);
    });

    it('Human winning Janken answers and survives against a zombie', () => {
      const state = createInitialGameState({ rows: 3, cols: 3 });
      assignInitialZombies(state, [1]); // Seat 1 is Zombie

      startEncounter(state, 1, 2);
      submitJankenMove(state, 1, 'scissors');
      submitJankenMove(state, 2, 'rock'); // Seat 2 (Human) wins Janken!

      expect(state.activeEncounter?.answererSeatId).toBe(2); // Human answers
      expect(state.activeEncounter?.questionerSeatId).toBe(1); // Zombie asks

      evaluateQuestioner(state, 'correct');
      evaluateAnswerer(state, 'correct');

      const human = state.seats.find(s => s.id === 2)!;
      expect(human.role).toBe('human'); // Still human
      expect(human.survivalEnergy).toBe(1); // Earned +1 Survival Energy
      expect(human.stats.timesSurvived).toBe(1);
      expect(human.languageStars).toBe(1);
    });

    it('Rule 5: Human vs Human completed dialogue awards +1 Survival Energy to both participants', () => {
      const state = createInitialGameState({ rows: 3, cols: 3 });
      startEncounter(state, 1, 2);
      submitJankenMove(state, 1, 'paper');
      submitJankenMove(state, 2, 'rock'); // Seat 1 wins Janken

      evaluateQuestioner(state, 'correct');
      evaluateAnswerer(state, 'correct');

      const seat1 = state.seats.find(s => s.id === 1)!;
      const seat2 = state.seats.find(s => s.id === 2)!;

      expect(seat1.role).toBe('human');
      expect(seat2.role).toBe('human');
      expect(seat1.languageStars).toBe(1);
      expect(seat2.languageStars).toBe(1);
      expect(seat1.survivalEnergy).toBe(1);
      expect(seat2.survivalEnergy).toBe(1);
    });

    it('Rule 5: Incomplete Human vs Human dialogue awards NO Survival Energy', () => {
      const state = createInitialGameState({ rows: 3, cols: 3 });
      startEncounter(state, 1, 2);
      submitJankenMove(state, 1, 'paper');
      submitJankenMove(state, 2, 'rock');

      evaluateQuestioner(state, 'not_completed');
      evaluateAnswerer(state, 'not_completed');

      const seat1 = state.seats.find(s => s.id === 1)!;
      const seat2 = state.seats.find(s => s.id === 2)!;

      expect(seat1.survivalEnergy).toBe(0);
      expect(seat2.survivalEnergy).toBe(0);
      expect(seat1.languageStars).toBe(0);
      expect(seat2.languageStars).toBe(0);
    });

    it('Rule 6: Dialogue rewards cannot be duplicated by calling evaluation twice', () => {
      const state = createInitialGameState({ rows: 3, cols: 3 });
      startEncounter(state, 1, 2);
      submitJankenMove(state, 1, 'paper');
      submitJankenMove(state, 2, 'rock');

      evaluateQuestioner(state, 'correct');
      const first = evaluateAnswerer(state, 'correct');
      expect(first).toBe(true);

      const second = evaluateAnswerer(state, 'correct'); // Repeat call!
      expect(second).toBe(false);

      const seat1 = state.seats.find(s => s.id === 1)!;
      expect(seat1.languageStars).toBe(1); // Not 2!
      expect(seat1.survivalEnergy).toBe(1); // Not 2!
    });

    it('Zombie vs Zombie encounter: awards Language Stars and Outbreak Energy without cross-infection', () => {
      const state = createInitialGameState({ rows: 3, cols: 3 });
      assignInitialZombies(state, [1, 2]); // Seats 1 & 2 are zombies

      const z1 = state.seats.find(s => s.id === 1)!;
      const z2 = state.seats.find(s => s.id === 2)!;

      startEncounter(state, 1, 2);
      submitJankenMove(state, 1, 'rock');
      submitJankenMove(state, 2, 'scissors'); // Z1 wins Janken and answers

      evaluateQuestioner(state, 'correct'); // Z2 asks English question
      evaluateAnswerer(state, 'correct');   // Z1 answers with Zombie Word

      // Language Stars: both get +1
      expect(z1.languageStars).toBe(1);
      expect(z2.languageStars).toBe(1);

      // Energy: Answerer gets +1 Outbreak Energy; neither gets Survival Energy
      expect(z1.outbreakEnergy).toBe(1);
      expect(z1.survivalEnergy).toBe(0);
      expect(z2.outbreakEnergy).toBe(0);
      expect(z2.survivalEnergy).toBe(0);

      // Infection: neither infects the other
      expect(state.activeEncounter?.wasInfectionApplied).toBe(false);
      expect(z1.stats.timesInfected).toBe(0);
      expect(z2.stats.timesInfected).toBe(0);
      expect(isZombieRole(z1.role)).toBe(true);
      expect(isZombieRole(z2.role)).toBe(true);
    });
  });

  describe('4. Power-Up Inventory, Economics & All Power-Up Effects', () => {
    it('enforces maximum 2 stored inventory items', () => {
      const state = createInitialGameState({ rows: 3, cols: 3 });
      const human = state.seats[0];
      human.survivalEnergy = 10;

      const buy1 = buyPowerUp(state, 1, 'shield');
      const buy2 = buyPowerUp(state, 1, 'cloak');
      const buy3 = buyPowerUp(state, 1, 'antidote');

      expect(buy1.success).toBe(true);
      expect(buy2.success).toBe(true);
      expect(buy3.success).toBe(false);
      expect(buy3.error).toContain('Inventory full');
      expect(human.inventory).toEqual(['shield', 'cloak']);
    });

    it('prevents overdraft if student has insufficient energy', () => {
      const state = createInitialGameState({ rows: 3, cols: 3 });
      const human = state.seats[0];
      human.survivalEnergy = 2; // Needs 3 for shield

      const buy = buyPowerUp(state, 1, 'shield');
      expect(buy.success).toBe(false);
      expect(buy.error).toContain('Need 3');
      expect(human.survivalEnergy).toBe(2);
    });

    it('Shield: blocks 1 infection attack and is consumed; second attack infects', () => {
      const state = createInitialGameState({ rows: 3, cols: 3 });
      assignInitialZombies(state, [1]);
      const human = state.seats.find(s => s.id === 2)!;
      human.survivalEnergy = 3;

      buyPowerUp(state, 2, 'shield');
      activatePowerUp(state, 2, 'shield');
      expect(human.activeEffects).toContain('shield');

      // Attack 1: Shield protects!
      startEncounter(state, 1, 2);
      submitJankenMove(state, 1, 'rock');
      submitJankenMove(state, 2, 'scissors'); // Zombie won Janken
      evaluateQuestioner(state, 'correct');
      evaluateAnswerer(state, 'correct');

      expect(human.role).toBe('human');
      expect(human.activeEffects).not.toContain('shield'); // Consumed!
      expect(state.activeEncounter?.wasShieldTriggered).toBe(true);
      closeEncounter(state);

      // Attack 2: No shield remaining -> Human gets infected!
      startEncounter(state, 1, 2);
      submitJankenMove(state, 1, 'rock');
      submitJankenMove(state, 2, 'scissors');
      evaluateQuestioner(state, 'correct');
      evaluateAnswerer(state, 'correct');

      expect(human.role).toBe('revealed_zombie');
    });

    it('Cloak: cancels encounter against a zombie and is consumed; next encounter proceeds', () => {
      const state = createInitialGameState({ rows: 3, cols: 3 });
      assignInitialZombies(state, [1]);
      const human = state.seats.find(s => s.id === 2)!;
      human.survivalEnergy = 4;

      buyPowerUp(state, 2, 'cloak');
      activatePowerUp(state, 2, 'cloak');
      expect(human.activeEffects).toContain('cloaked');

      // Attempt 1: Encounter against zombie avoided!
      const enc1 = startEncounter(state, 2, 1);
      expect(enc1).toBe(false); // Avoided
      expect(human.activeEffects).not.toContain('cloaked'); // Consumed!
      expect(human.stats.timesSurvived).toBe(1);

      // Attempt 2: Cloak is gone, encounter starts normally!
      const enc2 = startEncounter(state, 2, 1);
      expect(enc2).toBe(true);
    });

    it('Cloak reward prevention: cancelled encounter awards no stars or energy and consumes cloak exactly once', () => {
      const state = createInitialGameState({ rows: 3, cols: 3 });
      assignInitialZombies(state, [2]); // Seat 2 is zombie
      const human = state.seats.find(s => s.id === 1)!;
      const zombie = state.seats.find(s => s.id === 2)!;

      human.survivalEnergy = 4;
      buyPowerUp(state, 1, 'cloak');
      activatePowerUp(state, 1, 'cloak');
      expect(human.activeEffects).toContain('cloaked');
      expect(human.survivalEnergy).toBe(0); // Spent 4

      // Attempt encounter against zombie:
      const avoided = startEncounter(state, 1, 2);
      expect(avoided).toBe(false);
      expect(state.activeEncounter).toBeNull();

      // Zero rewards awarded:
      expect(human.languageStars).toBe(0);
      expect(human.survivalEnergy).toBe(0);
      expect(zombie.languageStars).toBe(0);
      expect(zombie.outbreakEnergy).toBe(0);

      // Cloak is consumed exactly once:
      expect(human.activeEffects).not.toContain('cloaked');
      expect(human.inventory).toEqual([]);

      // Next encounter against zombie cannot be avoided:
      const secondEncounter = startEncounter(state, 1, 2);
      expect(secondEncounter).toBe(true);
      expect(state.activeEncounter).not.toBeNull();
    });

    it('Freeze: prevents zombie infection and is consumed', () => {
      const state = createInitialGameState({ rows: 3, cols: 3 });
      assignInitialZombies(state, [1]);
      const human = state.seats.find(s => s.id === 2)!;
      const zombie = state.seats.find(s => s.id === 1)!;
      human.survivalEnergy = 5;

      buyPowerUp(state, 2, 'freeze');
      const act = activatePowerUp(state, 2, 'freeze', 1); // Freeze zombie 1
      expect(act.success).toBe(true);
      expect(zombie.activeEffects).toContain('frozen');

      // Attempt duplicate freeze: rejected
      human.survivalEnergy = 5;
      buyPowerUp(state, 2, 'freeze');
      const dup = activatePowerUp(state, 2, 'freeze', 1);
      expect(dup.success).toBe(false);
      expect(dup.error).toContain('already frozen');

      // Encounter: Zombie wins Janken and answers, but Freeze blocks infection!
      startEncounter(state, 1, 2);
      submitJankenMove(state, 1, 'rock');
      submitJankenMove(state, 2, 'scissors');
      evaluateQuestioner(state, 'correct');
      evaluateAnswerer(state, 'correct');

      expect(human.role).toBe('human'); // Protected by freeze!
      expect(zombie.activeEffects).not.toContain('frozen'); // Consumed!
      expect(state.activeEncounter?.wasFrozenTriggered).toBe(true);
    });

    it('Freeze lifecycle: expires when encounter closes even if zombie loses Janken and cannot linger', () => {
      const state = createInitialGameState({ rows: 3, cols: 3 });
      assignInitialZombies(state, [1]);
      const human = state.seats.find(s => s.id === 2)!;
      const zombie = state.seats.find(s => s.id === 1)!;
      human.survivalEnergy = 5;

      buyPowerUp(state, 2, 'freeze');
      activatePowerUp(state, 2, 'freeze', 1);
      expect(zombie.activeEffects).toContain('frozen');

      // Encounter 1: Zombie loses Janken to Human
      startEncounter(state, 1, 2);
      submitJankenMove(state, 1, 'scissors');
      submitJankenMove(state, 2, 'rock'); // Human wins Janken

      evaluateQuestioner(state, 'correct');
      evaluateAnswerer(state, 'correct');

      // Close the encounter:
      closeEncounter(state);

      // Freeze MUST expire upon closeEncounter even without infection attempt:
      expect(zombie.activeEffects).not.toContain('frozen');

      // Encounter 2: In a subsequent encounter, zombie can now infect human
      const human3 = state.seats.find(s => s.id === 3)!;
      startEncounter(state, 1, 3);
      submitJankenMove(state, 1, 'rock');
      submitJankenMove(state, 3, 'scissors'); // Zombie wins Janken
      evaluateQuestioner(state, 'correct');
      evaluateAnswerer(state, 'correct');

      expect(human3.role).toBe('revealed_zombie'); // Infection succeeds because freeze did not linger!
    });

    it('Zombie Roar: adds roaring effect and auto-expires upon closeEncounter', () => {
      const state = createInitialGameState({ rows: 3, cols: 3 });
      assignInitialZombies(state, [1]);
      const zombie = state.seats.find(s => s.id === 1)!;
      zombie.outbreakEnergy = 3;

      buyPowerUp(state, 1, 'zombie_roar');
      activatePowerUp(state, 1, 'zombie_roar');
      expect(zombie.activeEffects).toContain('roaring');

      startEncounter(state, 1, 2);
      submitJankenMove(state, 1, 'scissors');
      submitJankenMove(state, 2, 'rock');
      evaluateQuestioner(state, 'correct');
      evaluateAnswerer(state, 'correct');

      closeEncounter(state);
      expect(zombie.activeEffects).not.toContain('roaring'); // Auto-expired!
    });

    it('Spore Cloud: costs 4 Outbreak Energy and auto-expires upon closeEncounter', () => {
      const state = createInitialGameState({ rows: 3, cols: 3 });
      assignInitialZombies(state, [1]);
      const zombie = state.seats.find(s => s.id === 1)!;
      zombie.outbreakEnergy = 4;

      const buy = buyPowerUp(state, 1, 'spore_cloud');
      expect(buy.success).toBe(true);
      expect(zombie.outbreakEnergy).toBe(0);

      activatePowerUp(state, 1, 'spore_cloud');
      expect(zombie.activeEffects).toContain('spore_cloud');

      startEncounter(state, 1, 2);
      closeEncounter(state);
      expect(zombie.activeEffects).not.toContain('spore_cloud'); // Auto-expired!
    });

    it('Outbreak Rush: costs 5 Outbreak Energy and grants +1 to all current zombies', () => {
      const state = createInitialGameState({ rows: 3, cols: 3 });
      assignInitialZombies(state, [1, 2]); // Two zombies
      const z1 = state.seats.find(s => s.id === 1)!;
      const z2 = state.seats.find(s => s.id === 2)!;
      const human = state.seats.find(s => s.id === 3)!;

      z1.outbreakEnergy = 5;
      z2.outbreakEnergy = 1;
      human.outbreakEnergy = 0;

      buyPowerUp(state, 1, 'outbreak_rush');
      expect(z1.outbreakEnergy).toBe(0); // Spent 5

      activatePowerUp(state, 1, 'outbreak_rush');
      expect(z1.outbreakEnergy).toBe(1); // Gained +1 from rush
      expect(z2.outbreakEnergy).toBe(2); // Gained +1 from rush
      expect(human.outbreakEnergy).toBe(0); // Humans unchanged!
    });

    it('Antidote in Classic Mode: cures secondary zombie; rejects Patient Zero', () => {
      const state = createInitialGameState({ rows: 3, cols: 3, mode: 'classic' });
      assignInitialZombies(state, [1]); // Seat 1 is Patient Zero
      const secondary = state.seats.find(s => s.id === 2)!;
      secondary.role = 'revealed_zombie';

      const healer = state.seats.find(s => s.id === 3)!;
      healer.survivalEnergy = 10;
      buyPowerUp(state, 3, 'antidote');

      // Secondary zombie cured:
      const actSec = activatePowerUp(state, 3, 'antidote', 2);
      expect(actSec.success).toBe(true);
      expect(secondary.role).toBe('human');

      // Patient Zero cure rejected:
      buyPowerUp(state, 3, 'antidote');
      const actZero = activatePowerUp(state, 3, 'antidote', 1);
      expect(actZero.success).toBe(false);
      expect(actZero.error).toContain('Patient Zero cannot be cured');
    });

    it('Antidote in Antidote Challenge Mode: Patient Zero cured only after all secondaries cured', () => {
      const state = createInitialGameState({ rows: 3, cols: 3, mode: 'antidote_challenge' });
      assignInitialZombies(state, [1]); // Patient Zero
      const secondary = state.seats.find(s => s.id === 2)!;
      secondary.role = 'revealed_zombie'; // Secondary zombie exists

      const healer = state.seats.find(s => s.id === 3)!;
      healer.survivalEnergy = 10;

      // Attempt curing Patient Zero while secondary exists: rejected!
      buyPowerUp(state, 3, 'antidote');
      const fail = activatePowerUp(state, 3, 'antidote', 1);
      expect(fail.success).toBe(false);
      expect(fail.error).toContain('All secondary zombies must be cured');

      // Cure secondary first:
      const cureSec = activatePowerUp(state, 3, 'antidote', 2);
      expect(cureSec.success).toBe(true);

      // Now Patient Zero can be cured -> triggers Humanity Victory!
      buyPowerUp(state, 3, 'antidote');
      const cureZero = activatePowerUp(state, 3, 'antidote', 1);
      expect(cureZero.success).toBe(true);
      expect(state.seats.find(s => s.id === 1)?.role).toBe('human');
      expect(state.gamePhase).toBe('victory_human');
    });

    it('Rule 4: Infected students cannot activate human power-ups', () => {
      const state = createInitialGameState({ rows: 3, cols: 3 });
      assignInitialZombies(state, [1]);
      const zombie = state.seats.find(s => s.id === 1)!;
      zombie.inventory.push('shield'); // Artificially has a human item

      const act = activatePowerUp(state, 1, 'shield');
      expect(act.success).toBe(false);
      expect(act.error).toContain('Infected students cannot use survival power-ups');
    });
  });

  describe('5. Outbreak Percentage, Levels & Victory Transitions', () => {
    it('calculates infection percentage accurately excluding unoccupied seats', () => {
      const state = createInitialGameState({ rows: 2, cols: 2 }); // 4 seats
      toggleSeatOccupied(state, 4); // Seat 4 is absent/empty: 3 occupied seats
      assignInitialZombies(state, [1]); // 1 of 3 infected

      expect(calculateInfectionPercentage(state)).toBe(33); // 1/3 = 33%
      expect(state.outbreakLevel).toBe(2);
    });

    it('transitions to victory_zombie when all occupied humans are infected', () => {
      const state = createInitialGameState({ rows: 2, cols: 2 });
      state.gamePhase = 'active';
      state.seats.forEach(s => (s.role = 'revealed_zombie'));

      updateOutbreakLevel(state);
      expect(state.gamePhase).toBe('victory_zombie');
    });

    it('transitions to victory_human when timer expires and >= 1 human remains', () => {
      const state = createInitialGameState({ rows: 2, cols: 2 });
      state.gamePhase = 'active';
      assignInitialZombies(state, [1]); // 1 zombie, 3 humans
      state.timeLeft = 0;

      checkTimerExpiry(state);
      expect(state.gamePhase).toBe('victory_human');
    });
  });

  describe('6. Undo and Restart Mechanics', () => {
    it('undo restores previous seat status, energy and encounter', () => {
      const state = createInitialGameState({ rows: 2, cols: 2 });
      state.seats[0].survivalEnergy = 2;

      pushHistory(state);
      state.seats[0].survivalEnergy = 5;
      expect(state.seats[0].survivalEnergy).toBe(5);

      const ok = undoLastAction(state);
      expect(ok).toBe(true);
      expect(state.seats[0].survivalEnergy).toBe(2);
    });

    it('restart preserves seating layout and names when keepSeating is true', () => {
      const state = createInitialGameState({ rows: 2, cols: 2 });
      renameSeat(state, 1, 'Sakura');
      toggleSeatOccupied(state, 2); // Seat 2 is absent
      state.seats[0].survivalEnergy = 5;

      restartGame(state, true);
      expect(state.seats[0].name).toBe('Sakura');
      expect(state.seats[1].isOccupied).toBe(false);
      expect(state.seats[0].survivalEnergy).toBe(0);
      expect(state.gamePhase).toBe('setup');
    });
  });

  describe('7. Cryptographic Student Device Validation', () => {
    it('generates a secure 32-hex-character token using crypto.getRandomValues', () => {
      const token = generateSecureToken(1);
      expect(token).toMatch(/^tok_1_[0-9a-f]{32}$/);
    });

    it('rejects duplicate claims for the same seat', () => {
      const state = createInitialGameState({ rows: 2, cols: 2 });
      const first = claimStudentSeat(state, 1, 'device_A');
      expect(first.success).toBe(true);

      const second = claimStudentSeat(state, 1, 'device_B');
      expect(second.success).toBe(false);
      expect(second.error).toContain('already claimed');
    });

    it('validates session token for returning students', () => {
      const state = createInitialGameState({ rows: 2, cols: 2 });
      const res = claimStudentSeat(state, 1, 'device_A');
      expect(validateStudentToken(state, 1, res.token!)).toBe(true);
      expect(validateStudentToken(state, 1, 'fake_token')).toBe(false);
    });
  });
});
