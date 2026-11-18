/**
 * ZOMBIE OUTBREAK: CLASSROOM LOCKDOWN — Core Game Engine
 * 
 * Stage 1.1: Pure TypeScript game logic: seating chart, Janken resolution, dialogue state transitions,
 * infection rules, dual energy systems (Survival & Outbreak), power-up inventory,
 * undo/restart mechanics, cryptographic student tokens, and strict security whitelist state sanitizers.
 * 
 * Free of DOM and external UI dependencies for 100% reliable unit testing.
 */

export type JankenMove = 'rock' | 'paper' | 'scissors';
export type JankenResult = 'playerA_win' | 'playerB_win' | 'tie';

export type StudentRole = 'human' | 'secret_zombie' | 'revealed_zombie';
export type PublicDisplayRole = 'human' | 'revealed_zombie';

export type PowerUpType =
  | 'shield'        // Cost: 3 Survival Energy (Human: blocks 1 infection)
  | 'cloak'         // Cost: 4 Survival Energy (Human: avoids 1 zombie encounter)
  | 'antidote'      // Cost: 5 Survival Energy (Human: cures 1 revealed zombie)
  | 'freeze'        // Cost: 5 Survival Energy (Human: freezes 1 zombie for 1 round)
  | 'zombie_roar'   // Cost: 3 Outbreak Energy (Zombie: dramatic roar, hides answer hints for 1 encounter)
  | 'spore_cloud'   // Cost: 4 Outbreak Energy (Zombie: fog obscures question prompts for 1 encounter)
  | 'outbreak_rush';// Cost: 5 Outbreak Energy (Zombie: +1 Outbreak Energy to all current zombies)

export type ActiveEffect = 'shield' | 'frozen' | 'roaring' | 'cloaked' | 'spore_cloud';

export type EvaluationOutcome = 'correct' | 'retry' | 'not_completed';

export const POWER_UP_COSTS: Record<PowerUpType, { cost: number; currency: 'survival' | 'outbreak' }> = {
  shield: { cost: 3, currency: 'survival' },
  cloak: { cost: 4, currency: 'survival' },
  antidote: { cost: 5, currency: 'survival' },
  freeze: { cost: 5, currency: 'survival' },
  zombie_roar: { cost: 3, currency: 'outbreak' },
  spore_cloud: { cost: 4, currency: 'outbreak' },
  outbreak_rush: { cost: 5, currency: 'outbreak' },
};

export interface SeatStats {
  questionsAsked: number;
  answersGiven: number;
  jankenWins: number;
  jankenLosses: number;
  infectionsCaused: number;
  timesInfected: number;
  timesSurvived: number;
}

export interface Seat {
  id: number;
  row: number;
  col: number;
  name: string;
  isOccupied: boolean;
  role: StudentRole;
  isPatientZero: boolean;
  isAlpha: boolean;
  survivalEnergy: number;
  outbreakEnergy: number;
  languageStars: number;
  inventory: PowerUpType[];
  activeEffects: ActiveEffect[];
  stats: SeatStats;
  connectedDeviceId: string | null;
  sessionToken: string | null;
}

export type EncounterPhase = 'pairing' | 'collecting_moves' | 'revealed' | 'dialogue' | 'resolved';

export interface ActiveEncounter {
  encounterId: string;
  playerASeatId: number;
  playerBSeatId: number;
  moveA: JankenMove | null;
  moveB: JankenMove | null;
  phase: EncounterPhase;
  jankenWinnerSeatId: number | 'tie' | null;
  questionerSeatId: number | null; // Janken loser asks
  answererSeatId: number | null;   // Janken winner answers
  questionStatus: 'pending' | 'correct' | 'retry' | 'not_completed';
  answerStatus: 'pending' | 'correct' | 'retry' | 'not_completed';
  wasInfectionApplied: boolean;
  wasShieldTriggered: boolean;
  wasFrozenTriggered: boolean;
}

export type GameMode = 'classic' | 'score_attack' | 'antidote_challenge';
export type GamePhase = 'setup' | 'heads_down' | 'active' | 'victory_human' | 'victory_zombie';

export interface DialogueConfig {
  question: string;
  answerPattern: string; // e.g. "I want to be a ___."
}

export interface AuthoritativeGameState {
  roomPin: string;
  gradeId: string;
  unitId: string;
  rows: number;
  cols: number;
  zombieWord: string; // SECRET
  dialogue: DialogueConfig;
  seats: Seat[];
  activeEncounter: ActiveEncounter | null;
  outbreakLevel: 1 | 2 | 3 | 4;
  durationSeconds: number;
  timeLeft: number;
  isPaused: boolean;
  mode: GameMode;
  gamePhase: GamePhase;
  history: string[]; // Serialized state snapshots for undo
}

export interface PublicSeatView {
  id: number;
  row: number;
  col: number;
  name: string;
  isOccupied: boolean;
  displayRole: PublicDisplayRole;
  languageStars: number;
  visibleEffects: ('shield' | 'frozen')[];
}

export interface PublicEncounterView {
  encounterId: string;
  playerASeatId: number;
  playerBSeatId: number;
  phase: EncounterPhase;
  playerAHasSubmitted: boolean;
  playerBHasSubmitted: boolean;
  moveA: JankenMove | null; // null until phase === 'revealed'
  moveB: JankenMove | null; // null until phase === 'revealed'
  jankenWinnerSeatId: number | 'tie' | null;
  questionerSeatId: number | null;
  answererSeatId: number | null;
  questionStatus: 'pending' | 'correct' | 'retry' | 'not_completed';
  answerStatus: 'pending' | 'correct' | 'retry' | 'not_completed';
  wasInfectionApplied: boolean;
  wasShieldTriggered: boolean;
  wasFrozenTriggered: boolean;
}

export interface PublicGameState {
  roomPin: string;
  gradeId: string;
  unitId: string;
  dialogueQuestion: string;
  dialogueAnswerPattern: string;
  seats: PublicSeatView[];
  activeEncounter: PublicEncounterView | null;
  outbreakLevel: 1 | 2 | 3 | 4;
  infectionPercentage: number;
  timeLeft: number;
  isPaused: boolean;
  mode: GameMode;
  gamePhase: GamePhase;
}

export interface StudentDeviceState {
  roomPin: string;
  mySeatId: number;
  myRole: 'human' | 'zombie';
  myZombieWord: string | null; // Non-null only if student is a zombie
  mySurvivalEnergy: number;
  myOutbreakEnergy: number;
  myLanguageStars: number;
  myInventory: PowerUpType[];
  myActiveEffects: ActiveEffect[];
  isMyTurnToMove: boolean;
  activeEncounterPhase: EncounterPhase | null;
  activeEncounterPlayerASeatId: number | null;
  activeEncounterPlayerBSeatId: number | null;
  activeEncounterWinnerSeatId: number | 'tie' | null;
  amIQuestioner: boolean;
  amIAnswerer: boolean;
  dialogueQuestion: string;
  dialogueAnswerPattern: string;
  gamePhase: GamePhase;
}

// ============================================================================
// 1. JANKEN CORE
// ============================================================================

export function resolveJanken(a: JankenMove, b: JankenMove): JankenResult {
  if (a === b) return 'tie';
  if (
    (a === 'rock' && b === 'scissors') ||
    (a === 'scissors' && b === 'paper') ||
    (a === 'paper' && b === 'rock')
  ) {
    return 'playerA_win';
  }
  return 'playerB_win';
}

// ============================================================================
// 2. STATE FACTORY & INITIALIZATION
// ============================================================================

export const MIN_STUDENT_COUNT = 2;
export const DEFAULT_STUDENT_COUNT = 20;
export const MAX_STUDENT_COUNT = 200;

export const MIN_TIMER_MINUTES = 1;
export const DEFAULT_TIMER_MINUTES = 5;
export const MAX_TIMER_MINUTES = 30;
export const TIMER_PRESETS = [3, 5, 7, 10] as const;

export function validateTimerMinutes(
  raw: string | number
): { valid: true; value: number } | { valid: false; error: string } {
  const str = typeof raw === 'number' ? String(raw) : raw.trim();
  if (!str) {
    return {
      valid: false,
      error: `Enter a whole number between ${MIN_TIMER_MINUTES} and ${MAX_TIMER_MINUTES} minutes.`,
    };
  }
  if (!/^\d+$/.test(str)) {
    return {
      valid: false,
      error: `Enter a positive whole number between ${MIN_TIMER_MINUTES} and ${MAX_TIMER_MINUTES} minutes (no decimals or negatives).`,
    };
  }
  const n = Number(str);
  if (!Number.isSafeInteger(n) || n < MIN_TIMER_MINUTES || n > MAX_TIMER_MINUTES) {
    return {
      valid: false,
      error: `Timer must be between ${MIN_TIMER_MINUTES} and ${MAX_TIMER_MINUTES} minutes.`,
    };
  }
  return { valid: true, value: n };
}

export function validateStudentCount(
  raw: string | number
): { valid: true; value: number } | { valid: false; error: string } {
  const str = typeof raw === 'number' ? String(raw) : raw.trim();
  if (!str) {
    return {
      valid: false,
      error: `Enter a whole number between ${MIN_STUDENT_COUNT} and ${MAX_STUDENT_COUNT}.`,
    };
  }
  if (!/^\d+$/.test(str)) {
    return {
      valid: false,
      error: `Enter a positive whole number between ${MIN_STUDENT_COUNT} and ${MAX_STUDENT_COUNT} (no decimals or negatives).`,
    };
  }
  const n = Number(str);
  if (!Number.isSafeInteger(n) || n < MIN_STUDENT_COUNT || n > MAX_STUDENT_COUNT) {
    return {
      valid: false,
      error: `Class size must be between ${MIN_STUDENT_COUNT} and ${MAX_STUDENT_COUNT} students.`,
    };
  }
  return { valid: true, value: n };
}

export function computeGridDimensions(studentCount: number): { rows: number; cols: number } {
  const count = Math.max(MIN_STUDENT_COUNT, Math.min(MAX_STUDENT_COUNT, Math.floor(studentCount)));
  const cols =
    count <= 4 ? 2 : count <= 9 ? 3 : count <= 16 ? 4 : count <= 25 ? 5 : count <= 36 ? 6 : 8;
  const rows = Math.ceil(count / cols);
  return { rows, cols };
}

function makeSeat(id: number, row: number, col: number): Seat {
  return {
    id,
    row,
    col,
    name: `Seat ${id}`,
    isOccupied: true,
    role: 'human',
    isPatientZero: false,
    isAlpha: false,
    survivalEnergy: 0,
    outbreakEnergy: 0,
    languageStars: 0,
    inventory: [],
    activeEffects: [],
    stats: {
      questionsAsked: 0,
      answersGiven: 0,
      jankenWins: 0,
      jankenLosses: 0,
      infectionsCaused: 0,
      timesInfected: 0,
      timesSurvived: 0,
    },
    connectedDeviceId: null,
    sessionToken: null,
  };
}

export function createSeatsForCount(studentCount: number, colsOverride?: number): Seat[] {
  const count = Math.max(MIN_STUDENT_COUNT, Math.min(MAX_STUDENT_COUNT, Math.floor(studentCount)));
  const cols = colsOverride ? Math.max(1, Math.floor(colsOverride)) : computeGridDimensions(count).cols;
  const seats: Seat[] = [];
  for (let i = 0; i < count; i++) {
    seats.push(makeSeat(i + 1, Math.floor(i / cols), i % cols));
  }
  return seats;
}

export function createInitialSeats(rows: number, cols: number): Seat[] {
  const seats: Seat[] = [];
  let id = 1;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      seats.push(makeSeat(id, r, c));
      id++;
    }
  }
  return seats;
}

export function createInitialGameState(config: {
  gradeId?: string;
  unitId?: string;
  studentCount?: number;
  rows?: number;
  cols?: number;
  zombieWord?: string;
  question?: string;
  answerPattern?: string;
  mode?: GameMode;
  minutes?: number;
  roomPin?: string;
}): AuthoritativeGameState {
  let rows: number;
  let cols: number;
  let seats: Seat[];

  if (config.studentCount !== undefined) {
    const clamped = Math.max(
      MIN_STUDENT_COUNT,
      Math.min(MAX_STUDENT_COUNT, Math.floor(config.studentCount))
    );
    const dims = computeGridDimensions(clamped);
    rows = dims.rows;
    cols = dims.cols;
    seats = createSeatsForCount(clamped, cols);
  } else {
    rows = Math.max(2, Math.min(8, config.rows ?? 5));
    cols = Math.max(2, Math.min(8, config.cols ?? 6));
    seats = createInitialSeats(rows, cols);
  }

  const pin = config.roomPin ?? String(Math.floor(100000 + Math.random() * 900000));
  const durationSeconds = Math.max(
    1,
    Math.round((config.minutes ?? DEFAULT_TIMER_MINUTES) * 60)
  );

  return {
    roomPin: pin,
    gradeId: config.gradeId ?? 'g5',
    unitId: config.unitId ?? 'u1',
    rows,
    cols,
    zombieWord: config.zombieWord ?? 'singer',
    dialogue: {
      question: config.question ?? 'What do you want to be?',
      answerPattern: config.answerPattern ?? 'I want to be a ___.',
    },
    seats,
    activeEncounter: null,
    outbreakLevel: 1,
    durationSeconds,
    timeLeft: durationSeconds,
    isPaused: false,
    mode: config.mode ?? 'classic',
    gamePhase: 'setup',
    history: [],
  };
}

// ============================================================================
// 3. SEATING, ASSIGNMENT & PATIENT ZERO
// ============================================================================

export function toggleSeatOccupied(state: AuthoritativeGameState, seatId: number): void {
  const seat = state.seats.find(s => s.id === seatId);
  if (!seat) return;
  pushHistory(state);
  seat.isOccupied = !seat.isOccupied;
  updateOutbreakLevel(state);
}

export function renameSeat(state: AuthoritativeGameState, seatId: number, name: string): void {
  const seat = state.seats.find(s => s.id === seatId);
  if (!seat) return;
  pushHistory(state);
  seat.name = name.trim() || `Seat ${seatId}`;
}

export function assignInitialZombies(
  state: AuthoritativeGameState,
  zombieSeatIds: number[],
  alphaSeatId?: number
): void {
  pushHistory(state);
  state.seats.forEach(s => {
    s.role = 'human';
    s.isPatientZero = false;
    s.isAlpha = false;
  });

  const validIds = zombieSeatIds.filter(id => {
    const s = state.seats.find(seat => seat.id === id);
    return s && s.isOccupied;
  });

  validIds.forEach(id => {
    const s = state.seats.find(seat => seat.id === id);
    if (s) {
      s.role = 'secret_zombie';
      s.isPatientZero = true;
    }
  });

  if (alphaSeatId && validIds.includes(alphaSeatId)) {
    const alpha = state.seats.find(seat => seat.id === alphaSeatId);
    if (alpha) alpha.isAlpha = true;
  }

  updateOutbreakLevel(state);
}

// ============================================================================
// 4. OUTBREAK PROGRESSION & VICTORY CONDITIONS
// ============================================================================

export function isZombieRole(role: StudentRole): boolean {
  return role === 'secret_zombie' || role === 'revealed_zombie';
}

export function calculateInfectionPercentage(state: AuthoritativeGameState): number {
  const occupied = state.seats.filter(s => s.isOccupied);
  if (!occupied.length) return 0;
  const infected = occupied.filter(s => isZombieRole(s.role)).length;
  return Math.round((infected / occupied.length) * 100);
}

export function updateOutbreakLevel(state: AuthoritativeGameState): void {
  const pct = calculateInfectionPercentage(state);
  if (pct >= 76) state.outbreakLevel = 4;
  else if (pct >= 51) state.outbreakLevel = 3;
  else if (pct >= 26) state.outbreakLevel = 2;
  else state.outbreakLevel = 1;

  // Check victory conditions if game is active
  if (state.gamePhase === 'active') {
    const occupied = state.seats.filter(s => s.isOccupied);
    const humans = occupied.filter(s => s.role === 'human');
    if (humans.length === 0) {
      state.gamePhase = 'victory_zombie';
    }
  }
}

export function checkTimerExpiry(state: AuthoritativeGameState): void {
  if (state.timeLeft <= 0 && state.gamePhase === 'active') {
    const occupied = state.seats.filter(s => s.isOccupied);
    const humans = occupied.filter(s => s.role === 'human');
    state.gamePhase = humans.length > 0 ? 'victory_human' : 'victory_zombie';
  }
}

// ============================================================================
// 5. ENCOUNTERS, JANKEN & DIALOGUE ROLES
// ============================================================================

let encounterCounter = 1;

export function startEncounter(
  state: AuthoritativeGameState,
  playerASeatId: number,
  playerBSeatId: number
): boolean {
  const seatA = state.seats.find(s => s.id === playerASeatId);
  const seatB = state.seats.find(s => s.id === playerBSeatId);
  if (!seatA || !seatB || !seatA.isOccupied || !seatB.isOccupied || playerASeatId === playerBSeatId) {
    return false;
  }

  // Cloak check: if either player is cloaked and the other is a zombie, encounter is avoided
  const aIsZombie = isZombieRole(seatA.role);
  const bIsZombie = isZombieRole(seatB.role);

  if (seatA.activeEffects.includes('cloaked') && bIsZombie) {
    seatA.activeEffects = seatA.activeEffects.filter(e => e !== 'cloaked');
    seatA.stats.timesSurvived++;
    return false;
  }
  if (seatB.activeEffects.includes('cloaked') && aIsZombie) {
    seatB.activeEffects = seatB.activeEffects.filter(e => e !== 'cloaked');
    seatB.stats.timesSurvived++;
    return false;
  }

  pushHistory(state);

  state.activeEncounter = {
    encounterId: `enc_${Date.now()}_${encounterCounter++}`,
    playerASeatId,
    playerBSeatId,
    moveA: null,
    moveB: null,
    phase: 'collecting_moves',
    jankenWinnerSeatId: null,
    questionerSeatId: null,
    answererSeatId: null,
    questionStatus: 'pending',
    answerStatus: 'pending',
    wasInfectionApplied: false,
    wasShieldTriggered: false,
    wasFrozenTriggered: false,
  };

  return true;
}

export function submitJankenMove(
  state: AuthoritativeGameState,
  seatId: number,
  move: JankenMove
): boolean {
  const enc = state.activeEncounter;
  if (!enc || enc.phase !== 'collecting_moves') return false;

  if (seatId === enc.playerASeatId) {
    if (enc.moveA !== null) return false; // Idempotent
    enc.moveA = move;
  } else if (seatId === enc.playerBSeatId) {
    if (enc.moveB !== null) return false; // Idempotent
    enc.moveB = move;
  } else {
    return false;
  }

  // If both have chosen, resolve showdown
  if (enc.moveA !== null && enc.moveB !== null) {
    const res = resolveJanken(enc.moveA, enc.moveB);
    enc.phase = 'revealed';

    const seatA = state.seats.find(s => s.id === enc.playerASeatId)!;
    const seatB = state.seats.find(s => s.id === enc.playerBSeatId)!;

    if (res === 'tie') {
      enc.jankenWinnerSeatId = 'tie';
      // Janken tie: students replay Janken, staying in encounter
    } else if (res === 'playerA_win') {
      enc.jankenWinnerSeatId = enc.playerASeatId;
      enc.answererSeatId = enc.playerASeatId; // Winner answers
      enc.questionerSeatId = enc.playerBSeatId; // Loser asks
      seatA.stats.jankenWins++;
      seatB.stats.jankenLosses++;
      enc.phase = 'dialogue';
    } else {
      enc.jankenWinnerSeatId = enc.playerBSeatId;
      enc.answererSeatId = enc.playerBSeatId; // Winner answers
      enc.questionerSeatId = enc.playerASeatId; // Loser asks
      seatB.stats.jankenWins++;
      seatA.stats.jankenLosses++;
      enc.phase = 'dialogue';
    }
  }

  return true;
}

export function replayTieJanken(state: AuthoritativeGameState): boolean {
  const enc = state.activeEncounter;
  if (!enc || enc.jankenWinnerSeatId !== 'tie') return false;
  enc.moveA = null;
  enc.moveB = null;
  enc.jankenWinnerSeatId = null;
  enc.phase = 'collecting_moves';
  return true;
}

export function teacherSetJankenWinner(
  state: AuthoritativeGameState,
  winner: 'playerA' | 'playerB' | 'tie'
): boolean {
  const enc = state.activeEncounter;
  if (!enc) return false;

  pushHistory(state);

  const seatA = state.seats.find(s => s.id === enc.playerASeatId)!;
  const seatB = state.seats.find(s => s.id === enc.playerBSeatId)!;

  if (winner === 'tie') {
    enc.moveA = null;
    enc.moveB = null;
    enc.jankenWinnerSeatId = 'tie';
    enc.phase = 'revealed';
    return true;
  }

  enc.moveA = winner === 'playerA' ? 'rock' : 'scissors';
  enc.moveB = winner === 'playerA' ? 'scissors' : 'rock';
  enc.phase = 'dialogue';

  if (winner === 'playerA') {
    enc.jankenWinnerSeatId = enc.playerASeatId;
    enc.answererSeatId = enc.playerASeatId;
    enc.questionerSeatId = enc.playerBSeatId;
    seatA.stats.jankenWins++;
    seatB.stats.jankenLosses++;
  } else {
    enc.jankenWinnerSeatId = enc.playerBSeatId;
    enc.answererSeatId = enc.playerBSeatId;
    enc.questionerSeatId = enc.playerASeatId;
    seatB.stats.jankenWins++;
    seatA.stats.jankenLosses++;
  }

  return true;
}

// ============================================================================
// 6. SPOKEN ENGLISH EVALUATION & INFECTION APPLICATION
// ============================================================================

export function evaluateQuestioner(
  state: AuthoritativeGameState,
  outcome: EvaluationOutcome
): boolean {
  const enc = state.activeEncounter;
  if (!enc || enc.phase !== 'dialogue' || !enc.questionerSeatId) return false;

  const questioner = state.seats.find(s => s.id === enc.questionerSeatId);
  if (!questioner) return false;

  if (outcome === 'correct') {
    questioner.languageStars += 1;
    questioner.stats.questionsAsked += 1;
    enc.questionStatus = 'correct';
  } else if (outcome === 'retry') {
    enc.questionStatus = 'retry';
  } else {
    enc.questionStatus = 'not_completed';
  }

  return true;
}

export function evaluateAnswerer(
  state: AuthoritativeGameState,
  outcome: EvaluationOutcome
): boolean {
  const enc = state.activeEncounter;
  if (!enc || enc.phase !== 'dialogue' || !enc.answererSeatId || !enc.questionerSeatId) {
    return false; // Idempotent: cannot evaluate after already resolved
  }

  const answerer = state.seats.find(s => s.id === enc.answererSeatId);
  const questioner = state.seats.find(s => s.id === enc.questionerSeatId);
  if (!answerer || !questioner) return false;

  if (outcome === 'retry') {
    enc.answerStatus = 'retry';
    return true;
  }

  pushHistory(state);

  if (outcome === 'correct') {
    answerer.languageStars += 1;
    answerer.stats.answersGiven += 1;
    enc.answerStatus = 'correct';

    const answererIsZombie = isZombieRole(answerer.role);
    const questionerIsZombie = isZombieRole(questioner.role);

    if (answererIsZombie) {
      // Zombie spoke the Zombie Word correctly!
      answerer.role = 'revealed_zombie'; // Infection is now public!
      const energyBonus = answerer.isAlpha ? 2 : 1;
      answerer.outbreakEnergy += energyBonus;

      if (!questionerIsZombie) {
        // Human questioner hears infected Zombie Word!
        if (questioner.activeEffects.includes('shield')) {
          // Shield deflects the infection!
          questioner.activeEffects = questioner.activeEffects.filter(e => e !== 'shield');
          enc.wasShieldTriggered = true;
          questioner.survivalEnergy += 1;
          questioner.stats.timesSurvived += 1;
        } else if (answerer.activeEffects.includes('frozen')) {
          // Zombie was frozen!
          answerer.activeEffects = answerer.activeEffects.filter(e => e !== 'frozen');
          enc.wasFrozenTriggered = true;
          questioner.survivalEnergy += 1;
          questioner.stats.timesSurvived += 1;
        } else {
          // Human is infected!
          questioner.role = 'revealed_zombie';
          questioner.survivalEnergy = 0; // Rule: Clear survival energy immediately
          questioner.inventory = [];      // Discard human-only inventory
          questioner.activeEffects = [];  // Clear human effects (shield, cloak)
          questioner.stats.timesInfected += 1;
          answerer.stats.infectionsCaused += 1;
          enc.wasInfectionApplied = true;
        }
      } else {
        // Both zombies: neither infects the other, both remain zombies
      }
    } else {
      // Answerer is human!
      if (questionerIsZombie) {
        // Human successfully answered against a zombie!
        answerer.survivalEnergy += 1;
        answerer.stats.timesSurvived += 1;
      } else {
        // Human vs Human: completed practice dialogue!
        // Rule 5: Both participants receive +1 Survival Energy for completing English dialogue
        answerer.survivalEnergy += 1;
        answerer.stats.timesSurvived += 1;
        if (enc.questionStatus === 'correct') {
          questioner.survivalEnergy += 1;
          questioner.stats.timesSurvived += 1;
        }
      }
    }
  } else {
    // not_completed: dialogue was not completed correctly
    enc.answerStatus = 'not_completed';
    // Rule: An incorrect answer does NOT infect the human!
    if (isZombieRole(answerer.role) && !isZombieRole(questioner.role)) {
      questioner.stats.timesSurvived += 1;
    }
  }

  enc.phase = 'resolved';
  updateOutbreakLevel(state);
  return true;
}

export function closeEncounter(state: AuthoritativeGameState): void {
  const enc = state.activeEncounter;
  if (enc) {
    const seatA = state.seats.find(s => s.id === enc.playerASeatId);
    const seatB = state.seats.find(s => s.id === enc.playerBSeatId);
    // Auto-expire single-encounter status effects:
    // roaring, spore_cloud, and frozen expire upon encounter closure!
    [seatA, seatB].forEach(seat => {
      if (seat) {
        seat.activeEffects = seat.activeEffects.filter(e => e !== 'roaring' && e !== 'spore_cloud' && e !== 'frozen');
      }
    });
  }
  state.activeEncounter = null;
}

// ============================================================================
// 7. POWER-UP PURCHASES & ACTIVATION
// ============================================================================

export function buyPowerUp(
  state: AuthoritativeGameState,
  seatId: number,
  powerUp: PowerUpType
): { success: boolean; error?: string } {
  const seat = state.seats.find(s => s.id === seatId);
  if (!seat || !seat.isOccupied) return { success: false, error: 'Seat not occupied' };

  if (seat.inventory.length >= 2) {
    return { success: false, error: 'Inventory full (max 2 items)' };
  }

  const { cost, currency } = POWER_UP_COSTS[powerUp];

  if (currency === 'survival') {
    if (isZombieRole(seat.role)) {
      return { success: false, error: 'Zombies cannot buy survival items' };
    }
    if (seat.survivalEnergy < cost) {
      return { success: false, error: `Need ${cost} Survival Energy (have ${seat.survivalEnergy})` };
    }
    pushHistory(state);
    seat.survivalEnergy -= cost;
    seat.inventory.push(powerUp);
    return { success: true };
  } else {
    if (!isZombieRole(seat.role)) {
      return { success: false, error: 'Humans cannot buy outbreak items' };
    }
    if (seat.outbreakEnergy < cost) {
      return { success: false, error: `Need ${cost} Outbreak Energy (have ${seat.outbreakEnergy})` };
    }
    pushHistory(state);
    seat.outbreakEnergy -= cost;
    seat.inventory.push(powerUp);
    return { success: true };
  }
}

export function activatePowerUp(
  state: AuthoritativeGameState,
  seatId: number,
  powerUp: PowerUpType,
  targetSeatId?: number
): { success: boolean; error?: string } {
  const seat = state.seats.find(s => s.id === seatId);
  if (!seat) return { success: false, error: 'Seat not found' };

  const itemIdx = seat.inventory.indexOf(powerUp);
  if (itemIdx === -1) {
    return { success: false, error: 'Item not in inventory' };
  }

  // Role validation: humans cannot activate zombie items; zombies cannot activate human items
  if (isZombieRole(seat.role)) {
    if (['shield', 'cloak', 'antidote', 'freeze'].includes(powerUp)) {
      return { success: false, error: 'Infected students cannot use survival power-ups' };
    }
  } else {
    if (['zombie_roar', 'spore_cloud', 'outbreak_rush'].includes(powerUp)) {
      return { success: false, error: 'Humans cannot use outbreak abilities' };
    }
  }

  // Handle specific power-ups
  if (powerUp === 'shield') {
    if (seat.activeEffects.includes('shield')) {
      return { success: false, error: 'Shield already active' };
    }
    pushHistory(state);
    seat.inventory.splice(itemIdx, 1);
    seat.activeEffects.push('shield');
    return { success: true };
  }

  if (powerUp === 'cloak') {
    if (seat.activeEffects.includes('cloaked')) {
      return { success: false, error: 'Already cloaked' };
    }
    pushHistory(state);
    seat.inventory.splice(itemIdx, 1);
    seat.activeEffects.push('cloaked');
    return { success: true };
  }

  if (powerUp === 'freeze') {
    if (!targetSeatId) return { success: false, error: 'Target seat required for Freeze' };
    const target = state.seats.find(s => s.id === targetSeatId);
    if (!target || !isZombieRole(target.role)) {
      return { success: false, error: 'Freeze can only target a Zombie' };
    }
    if (target.activeEffects.includes('frozen')) {
      return { success: false, error: 'Zombie is already frozen' };
    }
    pushHistory(state);
    seat.inventory.splice(itemIdx, 1);
    target.activeEffects.push('frozen');
    return { success: true };
  }

  if (powerUp === 'antidote') {
    if (!targetSeatId) return { success: false, error: 'Target seat required for Antidote' };
    const target = state.seats.find(s => s.id === targetSeatId);
    if (!target || !isZombieRole(target.role)) {
      return { success: false, error: 'Antidote can only target a Zombie' };
    }

    if (target.isPatientZero) {
      if (state.mode === 'classic') {
        return { success: false, error: 'Patient Zero cannot be cured in Classic Mode' };
      }
      if (state.mode === 'antidote_challenge') {
        // Antidote Challenge: Must cure all secondary zombies first!
        const otherZombies = state.seats.filter(s => s.id !== target.id && s.isOccupied && isZombieRole(s.role));
        if (otherZombies.length > 0) {
          return { success: false, error: 'All secondary zombies must be cured before Patient Zero can be cured' };
        }
      }
    }

    pushHistory(state);
    seat.inventory.splice(itemIdx, 1);
    target.role = 'human';
    target.survivalEnergy = 0; // Fresh human
    target.activeEffects = [];

    // If in Antidote Challenge mode and Patient Zero is cured, Humanity Wins!
    if (state.mode === 'antidote_challenge' && target.isPatientZero) {
      state.gamePhase = 'victory_human';
    } else {
      updateOutbreakLevel(state);
    }
    return { success: true };
  }

  if (powerUp === 'zombie_roar') {
    if (seat.activeEffects.includes('roaring')) {
      return { success: false, error: 'Zombie Roar already active' };
    }
    pushHistory(state);
    seat.inventory.splice(itemIdx, 1);
    seat.activeEffects.push('roaring');
    return { success: true };
  }

  if (powerUp === 'spore_cloud') {
    if (seat.activeEffects.includes('spore_cloud')) {
      return { success: false, error: 'Spore Cloud already active' };
    }
    pushHistory(state);
    seat.inventory.splice(itemIdx, 1);
    seat.activeEffects.push('spore_cloud');
    return { success: true };
  }

  if (powerUp === 'outbreak_rush') {
    pushHistory(state);
    seat.inventory.splice(itemIdx, 1);
    state.seats.forEach(s => {
      if (isZombieRole(s.role)) s.outbreakEnergy += 1;
    });
    return { success: true };
  }

  return { success: false, error: 'Unknown power-up' };
}

// ============================================================================
// 8. UNDO & RESTART ENGINE
// ============================================================================

export function pushHistory(state: AuthoritativeGameState): void {
  const snapshot = JSON.stringify({
    seats: state.seats,
    activeEncounter: state.activeEncounter,
    outbreakLevel: state.outbreakLevel,
    timeLeft: state.timeLeft,
    gamePhase: state.gamePhase,
  });
  state.history.push(snapshot);
  if (state.history.length > 20) {
    state.history.shift(); // Keep max 20 snapshots
  }
}

export function undoLastAction(state: AuthoritativeGameState): boolean {
  if (!state.history.length) return false;
  const snapshotStr = state.history.pop()!;
  try {
    const snap = JSON.parse(snapshotStr);
    state.seats = snap.seats;
    state.activeEncounter = snap.activeEncounter;
    state.outbreakLevel = snap.outbreakLevel;
    state.timeLeft = snap.timeLeft;
    state.gamePhase = snap.gamePhase;
    return true;
  } catch {
    return false;
  }
}

export function restartGame(
  state: AuthoritativeGameState,
  keepSeating = true,
  durationSeconds?: number
): void {
  const nextDuration = Math.max(
    1,
    Math.round(durationSeconds ?? state.durationSeconds ?? DEFAULT_TIMER_MINUTES * 60)
  );
  state.activeEncounter = null;
  state.outbreakLevel = 1;
  state.durationSeconds = nextDuration;
  state.timeLeft = nextDuration;
  state.isPaused = false;
  state.gamePhase = 'setup';
  state.history = [];

  state.seats.forEach(s => {
    s.role = 'human';
    s.isPatientZero = false;
    s.isAlpha = false;
    s.survivalEnergy = 0;
    s.outbreakEnergy = 0;
    s.languageStars = 0;
    s.inventory = [];
    s.activeEffects = [];
    s.stats = {
      questionsAsked: 0,
      answersGiven: 0,
      jankenWins: 0,
      jankenLosses: 0,
      infectionsCaused: 0,
      timesInfected: 0,
      timesSurvived: 0,
    };
    if (!keepSeating) {
      s.isOccupied = true;
      s.name = `Seat ${s.id}`;
    }
  });
}

// ============================================================================
// 9. CRYPTOGRAPHIC STUDENT-DEVICE VALIDATION
// ============================================================================

/**
 * Generates a high-entropy session token using crypto.getRandomValues().
 * Fails safely if secure random generation is unavailable (does not fall back to Math.random).
 */
export function generateSecureToken(seatId: number): string {
  const g = typeof globalThis !== 'undefined' ? (globalThis as any) : null;
  const cryptoObj = g?.crypto;
  if (!cryptoObj || typeof cryptoObj.getRandomValues !== 'function') {
    throw new Error('Secure random generator (crypto.getRandomValues) is unavailable.');
  }
  const bytes = new Uint8Array(16);
  cryptoObj.getRandomValues(bytes);
  let hex = '';
  for (let i = 0; i < bytes.length; i++) {
    hex += (bytes[i] ?? 0).toString(16).padStart(2, '0');
  }
  return `tok_${seatId}_${hex}`;
}

export function claimStudentSeat(
  state: AuthoritativeGameState,
  seatId: number,
  deviceId: string
): { success: boolean; token?: string; error?: string } {
  const seat = state.seats.find(s => s.id === seatId);
  if (!seat || !seat.isOccupied) return { success: false, error: 'Invalid seat' };

  if (seat.connectedDeviceId && seat.connectedDeviceId !== deviceId) {
    return { success: false, error: 'Seat already claimed by another device' };
  }

  try {
    const token = generateSecureToken(seatId);
    seat.connectedDeviceId = deviceId;
    seat.sessionToken = token;
    return { success: true, token };
  } catch (err: any) {
    return { success: false, error: err.message || 'Cryptographic generator unavailable' };
  }
}

export function validateStudentToken(
  state: AuthoritativeGameState,
  seatId: number,
  token: string
): boolean {
  const seat = state.seats.find(s => s.id === seatId);
  return !!seat && seat.sessionToken === token;
}

export function releaseStudentSeat(
  state: AuthoritativeGameState,
  seatId: number
): void {
  const seat = state.seats.find(s => s.id === seatId);
  if (seat) {
    seat.connectedDeviceId = null;
    seat.sessionToken = null;
  }
}

// ============================================================================
// 10. STRICT WHITELIST SANITIZERS (SECURITY ISOLATION)
// ============================================================================

/**
 * Creates the sanitized public projector state.
 * STRICT WHITELIST: Absolutely NO object spreading from AuthoritativeGameState.
 * Guarantees zero leakage of secret zombie status, zombieWord, or private moves.
 */
export function createPublicState(auth: AuthoritativeGameState): PublicGameState {
  return {
    roomPin: auth.roomPin,
    gradeId: auth.gradeId,
    unitId: auth.unitId,
    dialogueQuestion: auth.dialogue.question,
    dialogueAnswerPattern: auth.dialogue.answerPattern,
    seats: auth.seats.map(s => ({
      id: s.id,
      row: s.row,
      col: s.col,
      name: s.name,
      isOccupied: s.isOccupied,
      // CRITICAL: Mask secret_zombie as human!
      displayRole: s.role === 'revealed_zombie' ? 'revealed_zombie' : 'human',
      languageStars: s.languageStars,
      visibleEffects: s.activeEffects.filter(e => e === 'shield' || e === 'frozen'),
    })),
    activeEncounter: auth.activeEncounter ? {
      encounterId: auth.activeEncounter.encounterId,
      playerASeatId: auth.activeEncounter.playerASeatId,
      playerBSeatId: auth.activeEncounter.playerBSeatId,
      phase: auth.activeEncounter.phase,
      playerAHasSubmitted: auth.activeEncounter.moveA !== null,
      playerBHasSubmitted: auth.activeEncounter.moveB !== null,
      // CRITICAL: Moves are null until phase === 'revealed' or later
      moveA: (auth.activeEncounter.phase === 'revealed' || auth.activeEncounter.phase === 'dialogue' || auth.activeEncounter.phase === 'resolved')
        ? auth.activeEncounter.moveA
        : null,
      moveB: (auth.activeEncounter.phase === 'revealed' || auth.activeEncounter.phase === 'dialogue' || auth.activeEncounter.phase === 'resolved')
        ? auth.activeEncounter.moveB
        : null,
      jankenWinnerSeatId: auth.activeEncounter.jankenWinnerSeatId,
      questionerSeatId: auth.activeEncounter.questionerSeatId,
      answererSeatId: auth.activeEncounter.answererSeatId,
      questionStatus: auth.activeEncounter.questionStatus,
      answerStatus: auth.activeEncounter.answerStatus,
      wasInfectionApplied: auth.activeEncounter.wasInfectionApplied,
      wasShieldTriggered: auth.activeEncounter.wasShieldTriggered,
      wasFrozenTriggered: auth.activeEncounter.wasFrozenTriggered,
    } : null,
    outbreakLevel: auth.outbreakLevel,
    infectionPercentage: calculateInfectionPercentage(auth),
    timeLeft: auth.timeLeft,
    isPaused: auth.isPaused,
    mode: auth.mode,
    gamePhase: auth.gamePhase,
  };
}

/**
 * Creates the per-student private device state.
 * Whitelist only: each student receives ONLY their own private information.
 */
export function createStudentDeviceState(
  auth: AuthoritativeGameState,
  seatId: number,
  token: string
): StudentDeviceState | null {
  if (!validateStudentToken(auth, seatId, token)) {
    return null;
  }

  const seat = auth.seats.find(s => s.id === seatId)!;
  const enc = auth.activeEncounter;
  const isZombie = isZombieRole(seat.role);

  return {
    roomPin: auth.roomPin,
    mySeatId: seat.id,
    myRole: isZombie ? 'zombie' : 'human',
    myZombieWord: isZombie ? auth.zombieWord : null, // Humans NEVER receive the zombie word!
    mySurvivalEnergy: seat.survivalEnergy,
    myOutbreakEnergy: seat.outbreakEnergy,
    myLanguageStars: seat.languageStars,
    myInventory: [...seat.inventory],
    myActiveEffects: [...seat.activeEffects],
    isMyTurnToMove: enc?.phase === 'collecting_moves' && (enc.playerASeatId === seat.id ? enc.moveA === null : enc.playerBSeatId === seat.id ? enc.moveB === null : false),
    activeEncounterPhase: enc ? enc.phase : null,
    activeEncounterPlayerASeatId: enc ? enc.playerASeatId : null,
    activeEncounterPlayerBSeatId: enc ? enc.playerBSeatId : null,
    activeEncounterWinnerSeatId: enc ? enc.jankenWinnerSeatId : null,
    amIQuestioner: enc ? enc.questionerSeatId === seat.id : false,
    amIAnswerer: enc ? enc.answererSeatId === seat.id : false,
    dialogueQuestion: auth.dialogue.question,
    dialogueAnswerPattern: auth.dialogue.answerPattern,
    gamePhase: auth.gamePhase,
  };
}
