/**
 * 🧟 ZOMBIE OUTBREAK: CLASSROOM LOCKDOWN — Arcade UI & Dual-View Classroom Host
 *
 * Security & Privacy Guarantees:
 * 1. `AuthoritativeGameState` remains strictly in the Teacher Console's React memory.
 * 2. `BroadcastChannel` and `localStorage` (`store`) receive ONLY `PublicGameState`
 *    produced via `createPublicState(auth)` — never secret roles, Patient Zero, Alpha,
 *    `zombieWord`, or completed secret answers.
 * 3. `<ProjectorDisplay>` accepts ONLY `PublicGameState` and has zero state-mutating
 *    controls on its seating tiles.
 * 4. `<TeacherPrivateConsole>` (which displays `secretWord`, `spoken`, `renderedAnswer`,
 *    Patient Zero, and Alpha) is mounted ONLY while `isPrivateConsoleOpen === true`
 *    and is completely unmounted from the DOM when closed.
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { store } from '../lib/core';
import { say } from '../lib/speech';
import { sfx } from '../lib/sfx';
import { Tsunagi, type TsuMood, type TsuPose } from '../components/tsunagi';
import type { GameCtx } from './types';
import {
  createInitialGameState,
  assignInitialZombies,
  toggleSeatOccupied,
  renameSeat,
  startEncounter,
  teacherSetJankenWinner,
  replayTieJanken,
  evaluateQuestioner,
  evaluateAnswerer,
  closeEncounter,
  buyPowerUp,
  activatePowerUp,
  undoLastAction,
  restartGame,
  checkTimerExpiry,
  createPublicState,
  isZombieRole,
  POWER_UP_COSTS,
  MIN_STUDENT_COUNT,
  DEFAULT_STUDENT_COUNT,
  MAX_STUDENT_COUNT,
  validateStudentCount,
  MIN_TIMER_MINUTES,
  DEFAULT_TIMER_MINUTES,
  MAX_TIMER_MINUTES,
  TIMER_PRESETS,
  validateTimerMinutes,
  type AuthoritativeGameState,
  type PublicGameState,
  type PowerUpType,
  type GameMode,
} from './zombie';
import {
  resolveZombieUnit,
  validateTeacherOverride,
  cleanAnswerTemplate,
  type DialogueRecord,
  type ApprovedWordEntry,
  type UnitResolutionResult,
} from './zombieAdapter';
import './zombie.css';

export const PUBLIC_STORE_KEY = 'zombie.public';
export const PUBLIC_CHANNEL_NAME = 'zombie_outbreak_public_v1';

const OUTBREAK_LABELS: Record<1 | 2 | 3 | 4, string> = {
  1: 'Level 1 · Contained (0–25%)',
  2: 'Level 2 · Spreading (26–50%)',
  3: 'Level 3 · Critical (51–75%)',
  4: 'Level 4 · Lockdown! (76–100%)',
};

const HUMAN_POWER_UPS: { id: PowerUpType; label: string; icon: string; desc: string }[] = [
  { id: 'shield', label: 'Shield', icon: '🛡️', desc: 'Blocks 1 zombie infection (3 ⚡)' },
  { id: 'cloak', label: 'Cloak', icon: '🧥', desc: 'Avoids next zombie encounter (4 ⚡)' },
  { id: 'antidote', label: 'Antidote', icon: '🧪', desc: 'Cures 1 revealed zombie (5 ⚡)' },
  { id: 'freeze', label: 'Freeze', icon: '❄️', desc: 'Freezes 1 zombie for next encounter (5 ⚡)' },
];

const ZOMBIE_POWER_UPS: { id: PowerUpType; label: string; icon: string; desc: string }[] = [
  { id: 'zombie_roar', label: 'Zombie Roar', icon: '🦖', desc: 'Roars & hides answer hint for 1 turn (3 ☣️)' },
  { id: 'spore_cloud', label: 'Spore Cloud', icon: '🌫️', desc: 'Fogs question text for 1 turn (4 ☣️)' },
  { id: 'outbreak_rush', label: 'Outbreak Rush', icon: '⚡', desc: '+1 Outbreak Energy to all zombies (5 ☣️)' },
];

export const POWER_UP_DISPLAY: Record<PowerUpType, { label: string; icon: string }> = {
  shield: { label: 'Shield', icon: '🛡️' },
  cloak: { label: 'Cloak', icon: '🧥' },
  antidote: { label: 'Antidote', icon: '🧪' },
  freeze: { label: 'Freeze', icon: '❄️' },
  zombie_roar: { label: 'Zombie Roar', icon: '🦖' },
  spore_cloud: { label: 'Spore Cloud', icon: '🌫️' },
  outbreak_rush: { label: 'Outbreak Rush', icon: '⚡' },
};

export function formatPowerUpLabel(id: PowerUpType): string {
  const info = POWER_UP_DISPLAY[id];
  return info ? `${info.icon} ${info.label}` : id;
}

function formatTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${String(rem).padStart(2, '0')}`;
}

function parseRouteUnitId(gid: string): { uid: string; projectorOnly: boolean } {
  try {
    const rawHash = window.location.hash.replace(/^#\/?/, '');
    const [pathPart, queryPart] = rawHash.split('?');
    const parts = (pathPart || '').split('/').filter(Boolean).map(decodeURIComponent);
    const uid = parts[0] === gid && parts[1] ? parts[1] : 'u1';
    const params = new URLSearchParams(queryPart || window.location.search || '');
    const projectorOnly = params.get('view') === 'projector' || params.get('zombieView') === 'projector';
    return { uid, projectorOnly };
  } catch {
    return { uid: 'u1', projectorOnly: false };
  }
}

/**
 * Publishes ONLY the sanitized `PublicGameState` to `localStorage` and `BroadcastChannel`.
 * Never serializes `AuthoritativeGameState` or any secret fields.
 */
export function publishPublicState(auth: AuthoritativeGameState): PublicGameState {
  const pub = createPublicState(auth);
  store.set(PUBLIC_STORE_KEY, pub);
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      const ch = new BroadcastChannel(PUBLIC_CHANNEL_NAME);
      ch.postMessage({ type: 'PUBLIC_STATE_SYNC', payload: pub });
      ch.close();
    }
  } catch {
    /* BroadcastChannel unavailable in this environment */
  }
  return pub;
}

function cloneAuthState(s: AuthoritativeGameState): AuthoritativeGameState {
  return JSON.parse(JSON.stringify(s)) as AuthoritativeGameState;
}

// ============================================================================
// 1. PROJECTOR DISPLAY (100% PUBLIC STATE ONLY — ZERO MUTATION CONTROLS)
// ============================================================================

export function ProjectorDisplay({
  pub,
  hasSporeCloud,
  hasZombieRoar,
  statusBanner,
  tsuPose,
  tsuMood,
  tsuBubble,
}: {
  pub: PublicGameState;
  hasSporeCloud?: boolean;
  hasZombieRoar?: boolean;
  statusBanner?: string | null;
  tsuPose: TsuPose;
  tsuMood: TsuMood;
  tsuBubble: string;
}) {
  const enc = pub.activeEncounter;
  const seatById = (id: number | null | undefined) =>
    id != null ? pub.seats.find(s => s.id === id) : undefined;

  const playerA = seatById(enc?.playerASeatId);
  const playerB = seatById(enc?.playerBSeatId);
  const questioner = seatById(enc?.questionerSeatId);
  const answerer = seatById(enc?.answererSeatId);

  const occupiedSeats = pub.seats.filter(s => s.isOccupied);
  const revealedZombies = occupiedSeats.filter(s => s.displayRole === 'revealed_zombie').length;
  const visibleHumans = occupiedSeats.length - revealedZombies;

  return (
    <section
      className={`zo-projector zo-level-${pub.outbreakLevel}`}
      aria-label="Projector Classroom Display"
      data-testid="zo-projector-display"
    >
      {/* Top Status Bar */}
      <div className="zo-topbar">
        <div className="zo-brand">
          <div className="zo-logo">
            <span aria-hidden="true">🧟</span>
            <span>ZOMBIE OUTBREAK</span>
          </div>
          <span className={`zo-badge zo-badge-level-${pub.outbreakLevel}`}>
            {OUTBREAK_LABELS[pub.outbreakLevel]}
          </span>
          <span className="zo-badge">
            🧑 {visibleHumans} · 🧟 {revealedZombies}
          </span>
        </div>

        <div className="zo-brand">
          <div
            className={`zo-timer${pub.isPaused ? ' paused' : ''}`}
            aria-label="Countdown timer"
          >
            ⏱️ {formatTime(pub.timeLeft)} {pub.isPaused ? '(PAUSED)' : ''}
          </div>
        </div>
      </div>

      {/* Outbreak Progress Meter */}
      <div className="zo-meter-wrap">
        <div className="zo-meter-labels">
          <span>Classroom Outbreak Meter</span>
          <span>{pub.infectionPercentage}% Infected</span>
        </div>
        <div className="zo-meter-track" role="progressbar" aria-valuenow={pub.infectionPercentage} aria-valuemin={0} aria-valuemax={100}>
          <div className="zo-meter-fill" style={{ width: `${pub.infectionPercentage}%` }} />
        </div>
      </div>

      {/* Target English Dialogue Banner (Public template only — never shows zombieWord) */}
      <div className="zo-dialogue-card">
        <div className="zo-dialogue-lines">
          <div className="zo-q-line">
            <span className="zo-role-pill zo-role-ask">Janken Loser Asks</span>
            <span className={hasSporeCloud ? 'zo-spore-fog' : ''} data-testid="zo-public-question">
              {pub.dialogueQuestion}
            </span>
            <button
              type="button"
              className="u-btn"
              onClick={() => say(pub.dialogueQuestion)}
              aria-label="Listen to question"
            >
              🔊
            </button>
            {hasSporeCloud && <span className="zo-badge">🌫️ Spore Cloud Active!</span>}
          </div>

          <div className="zo-a-line">
            <span className="zo-role-pill zo-role-ans">Janken Winner Answers</span>
            <span data-testid="zo-public-answer-pattern">
              {hasZombieRoar ? '___ (🦖 Zombie Roar hid the hint!)' : pub.dialogueAnswerPattern}
            </span>
            {!hasZombieRoar && (
              <button
                type="button"
                className="u-btn"
                onClick={() => say(pub.dialogueAnswerPattern.replace(/___/g, ''))}
                aria-label="Listen to answer pattern"
              >
                🔊
              </button>
            )}
          </div>
        </div>

        <div className="zo-dialogue-mascot">
          <Tsunagi
            pose={tsuPose}
            size={84}
            mood={tsuMood}
            bubble={tsuBubble}
            always={false}
          />
        </div>
      </div>

      {statusBanner && (
        <div className="zo-alert" role="status" data-testid="zo-status-banner">
          <b>{statusBanner}</b>
        </div>
      )}

      {/* Victory Banner */}
      {(pub.gamePhase === 'victory_human' || pub.gamePhase === 'victory_zombie') && (
        <div className="zo-victory" data-testid="zo-victory-banner">
          <h2>
            {pub.gamePhase === 'victory_human'
              ? '🎉 HUMANITY SURVIVED CLASSROOM LOCKDOWN!'
              : '🧟 TOTAL ZOMBIE OUTBREAK — LOCKDOWN BREACHED!'}
          </h2>
          <p>
            Final Outbreak Level: {pub.outbreakLevel} ({pub.infectionPercentage}% infected) ·
            Total Language Stars Earned: ⭐{' '}
            {pub.seats.reduce((sum, s) => sum + s.languageStars, 0)}
          </p>
        </div>
      )}

      {/* Active Encounter Arena */}
      {enc && playerA && playerB && (
        <div className="zo-arena" data-testid="zo-active-arena">
          <div className="zo-arena-header">
            <span className="zo-badge">⚔️ Active Speaking Encounter</span>
            <span className="zo-badge">Phase: {enc.phase.toUpperCase()}</span>
          </div>

          <div className="zo-matchup">
            <span>
              #{playerA.id} {playerA.name}
            </span>
            <span className="zo-vs">VS</span>
            <span>
              #{playerB.id} {playerB.name}
            </span>
          </div>

          {enc.jankenWinnerSeatId === 'tie' && (
            <p className="u-center" data-testid="zo-tie-banner">
              🤝 <b>Janken Tie!</b> Play Janken again! (あいこでしょ！)
            </p>
          )}

          {questioner && answerer && (
            <div className="zo-section-row" style={{ justifyContent: 'center' }}>
              <span className="zo-badge" data-testid="zo-arena-questioner">
                🗣️ Questioner (Asks): <b>{questioner.name}</b> [{enc.questionStatus}]
              </span>
              <span className="zo-badge" data-testid="zo-arena-answerer">
                💬 Answerer (Answers): <b>{answerer.name}</b> [{enc.answerStatus}]
              </span>
            </div>
          )}

          {enc.phase === 'resolved' && (
            <div className="u-center" data-testid="zo-encounter-outcome">
              {enc.wasInfectionApplied ? (
                <p>
                  🧟 <b>OUTBREAK!</b> The Zombie Word was spoken — infection spread!
                </p>
              ) : enc.wasShieldTriggered ? (
                <p>
                  🛡️ <b>SHIELD DEFLECTED!</b> The infection attack was blocked!
                </p>
              ) : enc.wasFrozenTriggered ? (
                <p>
                  ❄️ <b>FROZEN ZOMBIE!</b> Ice blocked the infection attempt!
                </p>
              ) : (
                <p>
                  ✨ <b>SAFE EXCHANGE!</b> Great English speaking!
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {/* Read-Only Classroom Seating Grid (Non-interactive divs so students cannot mutate state) */}
      <div
        className="zo-grid"
        data-seat-count={pub.seats.length}
        data-testid="zo-seating-grid"
      >
        {pub.seats.map(seat => {
          const isInEncounter =
            enc && (enc.playerASeatId === seat.id || enc.playerBSeatId === seat.id);
          const roleClass = !seat.isOccupied
            ? 'zo-seat-empty'
            : seat.displayRole === 'revealed_zombie'
            ? 'zo-seat-zombie'
            : 'zo-seat-human';

          return (
            <div
              key={seat.id}
              className={`zo-seat ${roleClass}${isInEncounter ? ' zo-seat-active' : ''}`}
              data-testid={`zo-projector-seat-${seat.id}`}
              data-display-role={seat.displayRole}
            >
              <span className="zo-seat-icon" aria-hidden="true">
                {!seat.isOccupied
                  ? '🪑'
                  : seat.displayRole === 'revealed_zombie'
                  ? '🧟'
                  : '🧑'}
              </span>
              <span className="zo-seat-name">{seat.isOccupied ? seat.name : 'Empty'}</span>
              {seat.isOccupied && (
                <div className="zo-seat-badges">
                  <span className="zo-mini-pill" title="Language Stars">
                    ⭐ {seat.languageStars}
                  </span>
                  {seat.visibleEffects.includes('shield') && (
                    <span className="zo-mini-pill" title="Shield Active">
                      🛡️
                    </span>
                  )}
                  {seat.visibleEffects.includes('frozen') && (
                    <span className="zo-mini-pill" title="Frozen">
                      ❄️
                    </span>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

// ============================================================================
// 1B. BILINGUAL STUDENT INSTRUCTIONS SCREEN (100% PUBLIC & STUDENT-SAFE)
// ============================================================================

export function ZombieInstructionsScreen({
  onStart,
  isResume,
}: {
  onStart: () => void;
  isResume?: boolean;
}) {
  return (
    <section
      className="zo-intro"
      aria-label="Zombie Outbreak How to Play"
      data-testid="zo-instructions-screen"
    >
      <div className="zo-intro-hero">
        <div className="zo-intro-head">
          <span className="zo-intro-kicker">🧟 CLASSROOM GAME · クラスゲーム</span>
          <h2 className="zo-intro-title">
            Zombie Outbreak
            <span className="zo-intro-title-ja" lang="ja">
              ゾンビ・アウトブレイク
            </span>
          </h2>
          <p className="zo-intro-lead">
            Speak English, play Janken, and survive the lockdown!
            <span lang="ja">英語を話して、じゃんけんをして、クラスを守ろう！</span>
          </p>
        </div>
        <div className="zo-intro-mascot">
          <Tsunagi
            pose="hero"
            size={92}
            mood="cheer"
            bubble="Let’s speak English and stay safe! いっしょにがんばろう！"
            always={true}
          />
        </div>
      </div>

      {/* ====================================================================
          COMPLETE 5-SECTION BILINGUAL STUDENT GAME GUIDE (HOW TO PLAY)
         ==================================================================== */}
      <div className="zo-htp">
        {/* SECTION 1 — What is Zombie Outbreak? */}
        <section className="zo-htp-sec zo-htp-s1" data-testid="zo-guide-sec-1">
          <h3 className="zo-htp-h">
            <span aria-hidden="true">🎯</span> 1. What is Zombie Outbreak?
            <span className="zo-ja" lang="ja">ゾンビ・アウトブレイクってなに？</span>
          </h3>
          <div className="zo-htp-two">
            <div>
              <p>
                A zombie outbreak has started in your classroom! Most students are{' '}
                <b>🧑 Humans</b> trying to stay safe, while one or more classmates are secretly{' '}
                <b>🧟 Zombies</b>.
              </p>
              <p>
                When your teacher calls two seats, stand up and play <b>✊✌️✋ Janken</b>! The{' '}
                <b>Janken loser asks</b> the English question, and the <b>Janken winner answers</b>{' '}
                in English (if it’s a tie, play Janken again). If a zombie wins Janken and answers
                correctly with the secret <b>Zombie Word</b>, they are revealed and infect their
                partner—unless protected! A wrong or unfinished answer never infects anyone.
              </p>
              <p>
                Watch the <b>⏱️ countdown timer</b>! Every turn is a race against time before it
                reaches <b>0:00</b>.
              </p>
            </div>
            <div className="zo-ja-col" lang="ja">
              <p>
                教室でゾンビ・アウトブレイクが発生！ほとんどの人は生き残りをめざす<b>🧑 人間</b>、そしてだれかが秘密の<b>🧟 ゾンビ</b>だよ。
              </p>
              <p>
                先生に2人のせき番号を呼ばれたら立ち上がって<b>✊✌️✋ じゃんけん</b>！<b>負けた人が英語で質問</b>し、<b>勝った人が英語で答える</b>よ（あいこなら、もう一回）。ゾンビがじゃんけんに勝って秘密の<b>ゾンビワード</b>で正しく答えると、正体がばれて相手も感染してしまうよ（守られていなければ）！答えをまちがえたり言えなかったりしても、感染しないよ。
              </p>
              <p>
                <b>⏱️ タイマー</b>が<b>0:00</b>になるまでのドキドキの勝負だよ！
              </p>
            </div>
          </div>
        </section>

        {/* SECTION 2 — Meet the Special Zombies */}
        <section className="zo-htp-sec zo-htp-s2" data-testid="zo-guide-sec-2">
          <h3 className="zo-htp-h">
            <span aria-hidden="true">🧟</span> 2. Meet the Special Zombies
            <span className="zo-ja" lang="ja">とくべつなゾンビを知ろう</span>
          </h3>
          <div className="zo-role-cards">
            <article className="zo-role-card zo-role-pz" data-testid="zo-card-patient-zero">
              <div className="zo-role-head">
                <span className="zo-role-badge-icon" aria-hidden="true">🧟</span>
                <div>
                  <h4>
                    Patient Zero <span lang="ja">最初のゾンビ（ペイシェント・ゼロ）</span>
                  </h4>
                  <span className="zo-role-tag">Secret Starter · 秘密のスタート役</span>
                </div>
              </div>
              <ul className="zo-role-list">
                <li>
                  <b>Infected from the start:</b> Before the round starts, the teacher secretly
                  picks one (or more) seats to be Patient Zero. Nobody else knows who it is!
                  <span lang="ja">
                    ゲーム開始前、先生がこっそり1人（または複数）をえらびます。最初からゾンビだけど、他の人には秘密だよ！
                  </span>
                </li>
                <li>
                  <b>Spreads the outbreak:</b> When Patient Zero wins Janken and answers correctly
                  with the secret Zombie Word, their identity is revealed and their partner turns
                  into a zombie (unless protected).
                  <span lang="ja">
                    じゃんけんに勝って秘密のゾンビワードで正しく答えると正体がばれ、相手を感染させるよ（守られていなければ）。
                  </span>
                </li>
                <li>
                  <b>Special cure rule:</b> In <b>Classic Outbreak</b>, Patient Zero cannot be
                  cured by an Antidote. In <b>Antidote Challenge</b>, curing Patient Zero last wins
                  the game for Humans!
                  <span lang="ja">
                    <b>クラシック</b>では解毒薬で直せません。<b>解毒薬チャレンジ</b>では、最後にペイシェント・ゼロを直すと人間の勝ち！
                  </span>
                </li>
              </ul>
              <p className="zo-role-ex">
                💡 <b>Example:</b> Seat 5 is secretly Patient Zero. Everyone thinks Seat 5 is human
                until Seat 5 wins Janken and says the Zombie Word!
                <span lang="ja">
                  例：5番のせきが秘密のペイシェント・ゼロ。じゃんけんに勝ってゾンビワードを言うまで、だれにも分からないよ！
                </span>
              </p>
            </article>

            <article className="zo-role-card zo-role-alpha" data-testid="zo-card-alpha-zombie">
              <div className="zo-role-head">
                <span className="zo-role-badge-icon" aria-hidden="true">👑🧟</span>
                <div>
                  <h4>
                    Alpha Zombie <span lang="ja">アルファ・ゾンビ</span>
                  </h4>
                  <span className="zo-role-tag zo-role-tag-alpha">
                    Double Energy Leader · 2倍エネルギーリーダー
                  </span>
                </div>
              </div>
              <ul className="zo-role-list">
                <li>
                  <b>Chosen from Patient Zero:</b> The teacher picks <b>one</b> Patient Zero seat
                  to also be the Alpha Zombie—so <b>one student is both Patient Zero and Alpha!</b>
                  <span lang="ja">
                    先生がペイシェント・ゼロの中から<b>1人</b>をアルファにえらびます。つまり<b>1人がペイシェント・ゼロとアルファの両方</b>になるよ！
                  </span>
                </li>
                <li>
                  <b>Double Outbreak Energy (+2 ☣️):</b> Normal zombies earn <b>+1 ☣️</b> when they
                  win Janken and answer with the Zombie Word, but Alpha earns <b>+2 ☣️</b> every
                  time!
                  <span lang="ja">
                    ふつうのゾンビは正解で<b>+1☣️</b>だけど、アルファはなんと毎回<b>+2☣️</b>もらえるよ！
                  </span>
                </li>
                <li>
                  <b>Faster Zombie Powers:</b> Because Alpha earns energy twice as fast, Alpha can
                  unlock Roar, Spore Cloud, and Outbreak Rush much earlier!
                  <span lang="ja">
                    エネルギーが2倍の速さでたまるから、ロアーやスポアクラウドなどの力を早く使えるよ！
                  </span>
                </li>
              </ul>
              <p className="zo-role-ex">
                💡 <b>Example:</b> After winning Janken and answering correctly twice, a normal
                zombie has <b>2 ☣️</b>, but Alpha already has <b>4 ☣️</b>—enough for Roar or Spore
                Cloud!
                <span lang="ja">
                  例：2回正解すると、ふつうのゾンビは<b>2☣️</b>だけど、アルファはもう<b>4☣️</b>！すぐパワーアップできるよ！
                </span>
              </p>
            </article>
          </div>
        </section>

        {/* SECTION 3 — Choose Your Game Mode */}
        <section className="zo-htp-sec zo-htp-s3" data-testid="zo-guide-sec-3">
          <h3 className="zo-htp-h">
            <span aria-hidden="true">🎮</span> 3. Choose Your Game Mode
            <span className="zo-ja" lang="ja">ゲームモードをえらぼう</span>
          </h3>
          <p className="zo-htp-sub">
            Three ways to play the same Zombie Outbreak game! Your teacher picks the mode before
            starting.
            <span lang="ja">
              同じゾンビ・アウトブレイクを3つのルールで遊べるよ！スタート前に先生がモードをえらぶよ。
            </span>
          </p>
          <div className="zo-mode-cards">
            <article className="zo-mode-card zo-mode-classic">
              <h4>
                🧟 Classic Outbreak <span lang="ja">クラシック</span>
              </h4>
              <p>
                <b>Goal:</b> Humans try to survive until <b>0:00</b>. Zombies try to infect
                everyone.
              </p>
              <p>
                <b>What’s special:</b> Humans can cure infected classmates with Antidote, but{' '}
                <b>Patient Zero cannot be cured</b>!
              </p>
              <p className="zo-ja-p" lang="ja">
                <b>目標：</b>人間は<b>0:00</b>まで生き残ること、ゾンビは全員を感染させること。
                <b>ちがい：</b>感染した友だちは解毒薬で直せるけど、<b>ペイシェント・ゼロは直せない</b>よ！
              </p>
            </article>

            <article className="zo-mode-card zo-mode-antidote">
              <h4>
                🧪 Antidote Challenge <span lang="ja">解毒薬チャレンジ</span>
              </h4>
              <p>
                <b>Goal:</b> Humans can win early by curing <b>every</b> zombie! Zombies try to
                infect everyone before being cured.
              </p>
              <p>
                <b>What’s special:</b> Cure all other zombies first, then use Antidote on{' '}
                <b>Patient Zero</b> for an instant Human victory!
              </p>
              <p className="zo-ja-p" lang="ja">
                <b>目標：</b>人間はゾンビ全員を直して早期クリアをめざすよ！
                <b>ちがい：</b>他のゾンビを全員直したあと、<b>ペイシェント・ゼロを解毒薬で直すとすぐ人間の勝ち</b>！
              </p>
            </article>

            <article className="zo-mode-card zo-mode-score">
              <h4>
                ⭐ Score Attack <span lang="ja">スコアアタック</span>
              </h4>
              <p>
                <b>Goal:</b> Speak as much English as possible to earn the highest total{' '}
                <b>⭐ Language Stars</b> while surviving until <b>0:00</b>!
              </p>
              <p>
                <b>What’s special:</b> Uses the same survival timer, and curing Patient Zero turns
                them human without ending the round early—so the class can keep earning stars!
              </p>
              <p className="zo-ja-p" lang="ja">
                <b>目標：</b>タイムアップまで生き残りながら、クラスみんなでたくさんの<b>⭐ スター</b>を集めよう！
                <b>ちがい：</b>ペイシェント・ゼロを直してもゲームがすぐ終わらず、時間いっぱいスターをかせげるよ！
              </p>
            </article>
          </div>
        </section>

        {/* SECTION 4 — Earn Energy & Use the Power-Up Shop */}
        <section className="zo-htp-sec zo-htp-s4" data-testid="zo-guide-sec-4">
          <h3 className="zo-htp-h">
            <span aria-hidden="true">⚡</span> 4. Earn Energy &amp; Use the Power-Up Shop
            <span className="zo-ja" lang="ja">エネルギーをためてショップを使おう</span>
          </h3>
          <div className="zo-reward-pills">
            <div className="zo-reward-pill">
              <b>⭐ Language Stars</b>
              <span>
                +1 ⭐ for every correct English question or answer!
                <em lang="ja"> 英語で正しく質問・返答すると+1⭐！</em>
              </span>
            </div>
            <div className="zo-reward-pill">
              <b>⚡ Survival Energy (Humans)</b>
              <span>
                +1 ⚡ for completing English dialogue as a human, or blocking an infection with
                Shield/Freeze.
                <em lang="ja"> 人間として英語対話を成功させたり感染をふせぐと+1⚡！</em>
              </span>
            </div>
            <div className="zo-reward-pill">
              <b>☣️ Outbreak Energy (Zombies)</b>
              <span>
                +1 ☣️ when a zombie wins Janken and answers with the Zombie Word (<b>+2 ☣️</b> for
                Alpha!).
                <em lang="ja"> ゾンビワードで正解すると+1☣️（アルファは+2☣️！）</em>
              </span>
            </div>
          </div>
          <p className="zo-htp-shop-note">
            <b>How the shop works:</b> Every desk has its own seat number, so the teacher picks{' '}
            <b>your seat</b> in the shop to spend your energy. Each seat can store up to{' '}
            <b>2 items</b> in its bag. Buying an item only puts it in your bag—ask your teacher to
            press <b>Activate</b> when you want to use it! (See all 7 powers in the guide below.)
          </p>
          <p className="zo-ja-p" lang="ja">
            <b>ショップの使い方：</b>つくえごとにせき番号とエネルギーがあるので、先生に<b>自分のせき</b>をえらんで買ってもらうよ（バッグには<b>2つまで</b>保存できるよ）。買うだけでは発動しないので、使いたいときに先生に<b>Activate（はつどう）</b>をおしてもらおう！（7つの力は下のガイドを見てね。）
          </p>
        </section>

        {/* SECTION 5 — How to Win */}
        <section className="zo-htp-sec zo-htp-s5" data-testid="zo-guide-sec-5">
          <h3 className="zo-htp-h">
            <span aria-hidden="true">🏆</span> 5. How to Win
            <span className="zo-ja" lang="ja">勝ち方（モード別）</span>
          </h3>
          <div className="zo-win-table" role="table" aria-label="How to win by game mode">
            <div className="zo-win-row zo-win-cols" role="row">
              <div role="columnheader">Game Mode · モード</div>
              <div role="columnheader">🧑 Humans Win · 人間の勝ち</div>
              <div role="columnheader">🧟 Zombies Win · ゾンビの勝ち</div>
            </div>

            <div className="zo-win-row" role="row">
              <div className="zo-win-mode" role="cell">
                <b>🧟 Classic Outbreak</b>
                <span lang="ja">クラシック</span>
              </div>
              <div className="zo-win-cell" role="cell">
                <span className="zo-guide-mlabel">🧑 Humans Win · 人間の勝ち</span>
                At least 1 human is still alive when the timer hits <b>0:00</b>.
                <span className="zo-ja-sub" lang="ja">
                  タイマーが0:00になったとき、人間が1人でも生き残っていれば勝ち！
                </span>
              </div>
              <div className="zo-win-cell" role="cell">
                <span className="zo-guide-mlabel">🧟 Zombies Win · ゾンビの勝ち</span>
                Every student in class is infected before time runs out.
                <span className="zo-ja-sub" lang="ja">
                  時間内にクラス全員を感染させたら勝ち！
                </span>
              </div>
            </div>

            <div className="zo-win-row" role="row">
              <div className="zo-win-mode" role="cell">
                <b>🧪 Antidote Challenge</b>
                <span lang="ja">解毒薬チャレンジ</span>
              </div>
              <div className="zo-win-cell" role="cell">
                <span className="zo-guide-mlabel">🧑 Humans Win · 人間の勝ち</span>
                Cure all other zombies first and then cure <b>Patient Zero</b> (instant win!), OR
                have at least 1 human survive until <b>0:00</b>.
                <span className="zo-ja-sub" lang="ja">
                  他のゾンビ全員を直したあとにペイシェント・ゼロを直す（すぐ勝ち！）、または0:00まで1人でも生き残れば勝ち！
                </span>
              </div>
              <div className="zo-win-cell" role="cell">
                <span className="zo-guide-mlabel">🧟 Zombies Win · ゾンビの勝ち</span>
                Every student in class is infected before time runs out.
                <span className="zo-ja-sub" lang="ja">
                  時間内にクラス全員を感染させたら勝ち！
                </span>
              </div>
            </div>

            <div className="zo-win-row" role="row">
              <div className="zo-win-mode" role="cell">
                <b>⭐ Score Attack</b>
                <span lang="ja">スコアアタック</span>
              </div>
              <div className="zo-win-cell" role="cell">
                <span className="zo-guide-mlabel">🧑 Humans Win · 人間の勝ち</span>
                At least 1 human survives until <b>0:00</b>—plus aim for the highest total{' '}
                <b>⭐ Language Stars</b>!
                <span className="zo-ja-sub" lang="ja">
                  0:00まで1人でも生き残れば勝ち！さらにクラス全員で⭐スターの最高スコアをめざそう！
                </span>
              </div>
              <div className="zo-win-cell" role="cell">
                <span className="zo-guide-mlabel">🧟 Zombies Win · ゾンビの勝ち</span>
                Every student in class is infected before time runs out.
                <span className="zo-ja-sub" lang="ja">
                  時間内にクラス全員を感染させたら勝ち！
                </span>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Full-Width Bilingual Power-Up Guide */}
      <section
        className="zo-guide"
        aria-label="Power-Up Guide"
        data-testid="zo-powerup-guide"
      >
        <div className="zo-guide-head">
          <h3 className="zo-guide-title">
            <span aria-hidden="true">⚡</span> POWER-UP GUIDE
            <span className="zo-guide-title-ja" lang="ja">
              パワーアップガイド
            </span>
          </h3>
          <p className="zo-guide-sub">
            What does each power do? When should you use it?
            <span lang="ja">それぞれの力は何をする？いつ使うといい？</span>
          </p>
        </div>

        {/* Human Powers */}
        <div className="zo-guide-group zo-guide-human">
          <h4 className="zo-guide-group-title">
            🧑 HUMAN POWERS <span lang="ja">人間の力</span>
            <span className="zo-guide-currency">⚡ Survival Energy</span>
          </h4>
          <div className="zo-guide-table" role="table" aria-label="Human Powers">
            <div className="zo-guide-row zo-guide-cols" role="row">
              <div role="columnheader">Power-up &amp; Cost</div>
              <div role="columnheader">What does it do? · どんな力？</div>
              <div role="columnheader">When should I use it? · いつ使う？</div>
            </div>

            <div className="zo-guide-row" role="row">
              <div className="zo-guide-cell zo-guide-name" role="cell">
                <span className="zo-guide-icon" aria-hidden="true">🛡️</span>
                <div>
                  <b>Shield</b> <span className="zo-ja-inline" lang="ja">シールド</span>
                  <span className="zo-guide-cost zo-cost-human">3 ⚡ Survival Energy</span>
                </div>
              </div>
              <div className="zo-guide-cell" role="cell">
                <span className="zo-guide-mlabel">What does it do? · どんな力？</span>
                <p>
                  Blocks 1 zombie infection and gives you +1 ⚡. Stays active until a zombie tries
                  to infect you (max 1 shield active).
                </p>
                <p className="zo-ja-p" lang="ja">
                  ゾンビの感染を1回ふせいで、さらに+1⚡もらえるよ。感染をふせぐまでずっと有効（同時に1つまで）。
                </p>
              </div>
              <div className="zo-guide-cell" role="cell">
                <span className="zo-guide-mlabel">When should I use it? · いつ使う？</span>
                <p>
                  Activate before facing a zombie, or anytime you want safe protection on your
                  seat!
                </p>
                <p className="zo-ja-p" lang="ja">
                  ゾンビと対決する前や、いつでも安心したいときに使おう！
                </p>
              </div>
            </div>

            <div className="zo-guide-row" role="row">
              <div className="zo-guide-cell zo-guide-name" role="cell">
                <span className="zo-guide-icon" aria-hidden="true">🧥</span>
                <div>
                  <b>Cloak</b> <span className="zo-ja-inline" lang="ja">クローク</span>
                  <span className="zo-guide-cost zo-cost-human">4 ⚡ Survival Energy</span>
                </div>
              </div>
              <div className="zo-guide-cell" role="cell">
                <span className="zo-guide-mlabel">What does it do? · どんな力？</span>
                <p>
                  Automatically cancels your next encounter against any zombie (even a hidden one)
                  so you stay safe! Used once when triggered.
                </p>
                <p className="zo-ja-p" lang="ja">
                  次にゾンビ（正体がばれていないゾンビも！）と当たったとき、対決を1回自動でさけて生き残れるよ！
                </p>
              </div>
              <div className="zo-guide-cell" role="cell">
                <span className="zo-guide-mlabel">When should I use it? · いつ使う？</span>
                <p>
                  Activate before your turn when many zombies are around and you want to skip a
                  risky match.
                </p>
                <p className="zo-ja-p" lang="ja">
                  ゾンビが増えてきて、あぶない対決をさけたいときに先に発動しよう！
                </p>
              </div>
            </div>

            <div className="zo-guide-row" role="row">
              <div className="zo-guide-cell zo-guide-name" role="cell">
                <span className="zo-guide-icon" aria-hidden="true">🧪</span>
                <div>
                  <b>Antidote</b> <span className="zo-ja-inline" lang="ja">解毒薬</span>
                  <span className="zo-guide-cost zo-cost-human">5 ⚡ Survival Energy</span>
                </div>
              </div>
              <div className="zo-guide-cell" role="cell">
                <span className="zo-guide-mlabel">What does it do? · どんな力？</span>
                <p>
                  Immediately cures 1 revealed zombie back into a human! (In Classic mode, the
                  first zombie cannot be cured; in Antidote Challenge, cure other zombies first.)
                </p>
                <p className="zo-ja-p" lang="ja">
                  正体がばれたゾンビを1人すぐに人間に戻せるよ！（クラシックでは最初のゾンビは直せないよ。解毒薬チャレンジでは他のゾンビを先に直そう。）
                </p>
              </div>
              <div className="zo-guide-cell" role="cell">
                <span className="zo-guide-mlabel">When should I use it? · いつ使う？</span>
                <p>
                  Use right away when a classmate gets infected to bring them back to the Human
                  team!
                </p>
                <p className="zo-ja-p" lang="ja">
                  友だちが感染したときに使って、人間チームに呼び戻そう！
                </p>
              </div>
            </div>

            <div className="zo-guide-row" role="row">
              <div className="zo-guide-cell zo-guide-name" role="cell">
                <span className="zo-guide-icon" aria-hidden="true">❄️</span>
                <div>
                  <b>Freeze</b> <span className="zo-ja-inline" lang="ja">フリーズ</span>
                  <span className="zo-guide-cost zo-cost-human">5 ⚡ Survival Energy</span>
                </div>
              </div>
              <div className="zo-guide-cell" role="cell">
                <span className="zo-guide-mlabel">What does it do? · どんな力？</span>
                <p>
                  Freezes 1 revealed zombie for their next encounter. Ice stops them from
                  infecting their partner (+1 ⚡ to the human), then melts after that encounter.
                </p>
                <p className="zo-ja-p" lang="ja">
                  正体がばれたゾンビ1人を次の対決だけこおらせるよ！その対決では感染させられなくなり（人間に+1⚡）、対決が終わるととけるよ。
                </p>
              </div>
              <div className="zo-guide-cell" role="cell">
                <span className="zo-guide-mlabel">When should I use it? · いつ使う？</span>
                <p>
                  Use right before a dangerous zombie’s turn to protect whichever classmate faces
                  them!
                </p>
                <p className="zo-ja-p" lang="ja">
                  強いゾンビの番が来る直前に使って、クラスメイトを守ろう！
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Zombie Powers */}
        <div className="zo-guide-group zo-guide-zombie">
          <h4 className="zo-guide-group-title">
            🧟 ZOMBIE POWERS <span lang="ja">ゾンビの力</span>
            <span className="zo-guide-currency">☣️ Outbreak Energy</span>
          </h4>
          <div className="zo-guide-table" role="table" aria-label="Zombie Powers">
            <div className="zo-guide-row zo-guide-cols" role="row">
              <div role="columnheader">Power-up &amp; Cost</div>
              <div role="columnheader">What does it do? · どんな力？</div>
              <div role="columnheader">When should I use it? · いつ使う？</div>
            </div>

            <div className="zo-guide-row" role="row">
              <div className="zo-guide-cell zo-guide-name" role="cell">
                <span className="zo-guide-icon" aria-hidden="true">🦖</span>
                <div>
                  <b>Roar</b> <span className="zo-ja-inline" lang="ja">ゾンビロアー</span>
                  <span className="zo-guide-cost zo-cost-zombie">3 ☣️ Outbreak Energy</span>
                </div>
              </div>
              <div className="zo-guide-cell" role="cell">
                <span className="zo-guide-mlabel">What does it do? · どんな力？</span>
                <p>
                  Hides the English answer hint and audio button on the screen during your
                  encounter. Lasts for 1 encounter.
                </p>
                <p className="zo-ja-p" lang="ja">
                  自分の対決中、画面の答えヒントと音声ボタンをかくすよ！1回の対決が終わると元に戻るよ。
                </p>
              </div>
              <div className="zo-guide-cell" role="cell">
                <span className="zo-guide-mlabel">When should I use it? · いつ使う？</span>
                <p>
                  Activate before or during your encounter to challenge your partner to answer
                  from memory!
                </p>
                <p className="zo-ja-p" lang="ja">
                  自分の対決の前や途中に使って、ヒントなしで答えるチャレンジにしよう！
                </p>
              </div>
            </div>

            <div className="zo-guide-row" role="row">
              <div className="zo-guide-cell zo-guide-name" role="cell">
                <span className="zo-guide-icon" aria-hidden="true">🌫️</span>
                <div>
                  <b>Spore Cloud</b> <span className="zo-ja-inline" lang="ja">スポアクラウド</span>
                  <span className="zo-guide-cost zo-cost-zombie">4 ☣️ Outbreak Energy</span>
                </div>
              </div>
              <div className="zo-guide-cell" role="cell">
                <span className="zo-guide-mlabel">What does it do? · どんな力？</span>
                <p>
                  Covers the English question on the screen with blurry fog during your encounter.
                  Lasts for 1 encounter.
                </p>
                <p className="zo-ja-p" lang="ja">
                  自分の対決中、画面の質問文に霧（きり）をかけて見えにくくするよ！1回の対決が終わると消えるよ。
                </p>
              </div>
              <div className="zo-guide-cell" role="cell">
                <span className="zo-guide-mlabel">When should I use it? · いつ使う？</span>
                <p>
                  Activate right before your encounter to test if your partner remembers the
                  question!
                </p>
                <p className="zo-ja-p" lang="ja">
                  対決の直前に使って、相手が質問をおぼえているか試そう！
                </p>
              </div>
            </div>

            <div className="zo-guide-row" role="row">
              <div className="zo-guide-cell zo-guide-name" role="cell">
                <span className="zo-guide-icon" aria-hidden="true">⚡</span>
                <div>
                  <b>Outbreak Rush</b> <span className="zo-ja-inline" lang="ja">アウトブレイクラッシュ</span>
                  <span className="zo-guide-cost zo-cost-zombie">5 ☣️ Outbreak Energy</span>
                </div>
              </div>
              <div className="zo-guide-cell" role="cell">
                <span className="zo-guide-mlabel">What does it do? · どんな力？</span>
                <p>
                  Immediately gives +1 ☣️ Outbreak Energy to every zombie in the class at once!
                </p>
                <p className="zo-ja-p" lang="ja">
                  今いるゾンビ全員に、すぐ +1☣️ アウトブレイクエネルギーをプレゼントするよ！
                </p>
              </div>
              <div className="zo-guide-cell" role="cell">
                <span className="zo-guide-mlabel">When should I use it? · いつ使う？</span>
                <p>
                  Best when several zombies are already in the game so your whole team powers up
                  together!
                </p>
                <p className="zo-ja-p" lang="ja">
                  ゾンビの仲間が増えてきたときに使うと、チーム全員がいっきにパワーアップできるよ！
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="zo-intro-actions">
        <button
          type="button"
          className="u-btn u-main zo-intro-start"
          onClick={onStart}
          data-testid="zo-intro-start-btn"
        >
          {isResume ? '↩️ Back to Game · ゲームにもどる' : '🚀 START GAME · ゲームをはじめる'}
        </button>
      </div>
    </section>
  );
}

// ============================================================================
// 2. MAIN ZOMBIE OUTBREAK COMPONENT (TEACHER HOST + PROJECTOR SYNC)
// ============================================================================

export function ZombieOutbreak({
  ctx,
  initialUnitId,
  projectorOnly: projectorOnlyProp,
  initialShowInstructions,
}: {
  ctx: GameCtx;
  initialUnitId?: string;
  projectorOnly?: boolean;
  initialShowInstructions?: boolean;
}) {
  const routeInfo = useMemo(() => parseRouteUnitId(ctx.gid), [ctx.gid]);
  const isProjectorOnly = projectorOnlyProp ?? routeInfo.projectorOnly;
  const [showInstructions, setShowInstructions] = useState<boolean>(
    initialShowInstructions ?? !isProjectorOnly
  );
  const [hasEnteredGame, setHasEnteredGame] = useState<boolean>(
    !(initialShowInstructions ?? !isProjectorOnly)
  );

  // Unit & Adapter Resolution State
  const [activeUnitId, setActiveUnitId] = useState<string>(
    initialUnitId ?? routeInfo.uid ?? 'u1'
  );
  const resolution: UnitResolutionResult = useMemo(
    () => resolveZombieUnit(ctx.gid, activeUnitId),
    [ctx.gid, activeUnitId]
  );

  // Teacher Override State
  const [overrideQ, setOverrideQ] = useState('');
  const [overrideA, setOverrideA] = useState('');
  const [overrideSecret, setOverrideSecret] = useState('');
  const [overrideSpoken, setOverrideSpoken] = useState('');
  const [overrideConfirmed, setOverrideConfirmed] = useState(false);

  const overrideResult = useMemo(() => {
    if (!overrideQ && !overrideA && !overrideSecret) return null;
    return validateTeacherOverride({
      gradeId: ctx.gid,
      unitId: activeUnitId,
      questionText: overrideQ,
      answerTemplate: overrideA,
      secretWord: overrideSecret,
      spoken: overrideSpoken || overrideSecret,
      teacherConfirmedNaturalEnglish: overrideConfirmed,
    });
  }, [ctx.gid, activeUnitId, overrideQ, overrideA, overrideSecret, overrideSpoken, overrideConfirmed]);

  // Available Eligible Dialogues (from Adapter + Confirmed Teacher Override if present)
  const eligibleDialogues: DialogueRecord[] = useMemo(() => {
    const list = [...resolution.eligibleDialogues];
    if (overrideResult?.isZombieEligible && overrideResult.dialogue) {
      list.unshift(overrideResult.dialogue);
    }
    return list;
  }, [resolution, overrideResult]);

  const [selectedDialogueId, setSelectedDialogueId] = useState<string>('');
  const activeDialogue: DialogueRecord | null = useMemo(() => {
    if (eligibleDialogues.length === 0) return null;
    return (
      eligibleDialogues.find(d => d.id === selectedDialogueId) || eligibleDialogues[0] || null
    );
  }, [eligibleDialogues, selectedDialogueId]);

  const [selectedSecretWordStr, setSelectedSecretWordStr] = useState<string>('');
  const activeWordEntry: ApprovedWordEntry | null = useMemo(() => {
    if (!activeDialogue || activeDialogue.approvedWords.length === 0) return null;
    return (
      activeDialogue.approvedWords.find(
        w => w.secretWord.toLowerCase() === selectedSecretWordStr.toLowerCase()
      ) ||
      activeDialogue.approvedWords[0] ||
      null
    );
  }, [activeDialogue, selectedSecretWordStr]);

  // Classroom Student Count & Patient Zero Selection
  const [studentCount, setStudentCount] = useState<number>(DEFAULT_STUDENT_COUNT);
  const [studentCountInput, setStudentCountInput] = useState<string>(String(DEFAULT_STUDENT_COUNT));
  const [studentCountError, setStudentCountError] = useState<string | null>(null);
  const [mode, setMode] = useState<GameMode>('classic');
  const [minutes, setMinutes] = useState<number>(DEFAULT_TIMER_MINUTES);
  const [timerInput, setTimerInput] = useState<string>(String(DEFAULT_TIMER_MINUTES));
  const [timerError, setTimerError] = useState<string | null>(null);
  const [patientZeroIds, setPatientZeroIds] = useState<number[]>([1]);
  const [alphaSeatId, setAlphaSeatId] = useState<number | undefined>(1);

  // Authoritative Game State (lives ONLY in Teacher host memory)
  const [authState, setAuthState] = useState<AuthoritativeGameState>(() =>
    createInitialGameState({
      gradeId: ctx.gid,
      unitId: activeUnitId,
      studentCount: DEFAULT_STUDENT_COUNT,
      zombieWord: activeWordEntry?.secretWord ?? 'singer',
      question: activeDialogue?.questionText ?? 'What do you want to be?',
      answerPattern:
        activeDialogue?.cleanedAnswerTemplate ?? 'I want to be a ___.',
      mode: 'classic',
      minutes: 5,
    })
  );

  // Private Console Mount State (Strictly unmounted when false!)
  const [isPrivateConsoleOpen, setIsPrivateConsoleOpen] = useState<boolean>(false);
  const [controlsLocked, setControlsLocked] = useState<boolean>(false);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  // Encounter & Power-Up Selection State in Teacher Dock
  const [seatASelect, setSeatASelect] = useState<number>(1);
  const [seatBSelect, setSeatBSelect] = useState<number>(2);
  const [shopSeatId, setShopSeatId] = useState<number>(1);
  const [targetZombieSeatId, setTargetZombieSeatId] = useState<number>(1);
  const [renameSeatId, setRenameSeatId] = useState<number>(1);
  const [renameText, setRenameText] = useState<string>('');

  // Sync adapter dialogue / secretWord changes into setup authState
  useEffect(() => {
    if (isProjectorOnly) return;
    if (authState.gamePhase !== 'setup') return;
    if (!activeDialogue || !activeWordEntry) return;

    setAuthState(prev => {
      const next = cloneAuthState(prev);
      next.gradeId = ctx.gid;
      next.unitId = activeUnitId;
      next.zombieWord = activeWordEntry.secretWord; // Strictly lexical secretWord!
      next.dialogue = {
        question: activeDialogue.questionText,
        answerPattern: activeDialogue.cleanedAnswerTemplate,
      };
      next.mode = mode;
      next.durationSeconds = minutes * 60;
      next.timeLeft = minutes * 60;
      assignInitialZombies(next, patientZeroIds, alphaSeatId);
      return next;
    });
  }, [
    isProjectorOnly,
    authState.gamePhase,
    ctx.gid,
    activeUnitId,
    activeDialogue,
    activeWordEntry,
    mode,
    minutes,
    patientZeroIds,
    alphaSeatId,
  ]);

  // Publish sanitized PublicGameState whenever authState updates
  const authStateRef = useRef<AuthoritativeGameState>(authState);
  authStateRef.current = authState;

  const pubState: PublicGameState = useMemo(() => {
    if (isProjectorOnly) {
      return (
        store.get<PublicGameState | null>(PUBLIC_STORE_KEY, null) ||
        createPublicState(authState)
      );
    }
    return publishPublicState(authState);
  }, [authState, isProjectorOnly]);

  // Teacher Host listener: respond to REQUEST_PUBLIC_STATE from newly opened/refreshed Projector windows
  // Projector-only listener: load immediately from PUBLIC_STORE_KEY, listen on BroadcastChannel & storage, and request fresh sync
  const [hasLiveProjectorState, setHasLiveProjectorState] = useState<boolean>(() =>
    !isProjectorOnly || !!store.get<PublicGameState | null>(PUBLIC_STORE_KEY, null)
  );
  const [syncedPubState, setSyncedPubState] = useState<PublicGameState>(() =>
    isProjectorOnly
      ? store.get<PublicGameState | null>(PUBLIC_STORE_KEY, null) || pubState
      : pubState
  );
  useEffect(() => {
    if (!isProjectorOnly) {
      setSyncedPubState(pubState);
      setHasLiveProjectorState(true);
      let hostCh: BroadcastChannel | null = null;
      try {
        if (typeof BroadcastChannel !== 'undefined') {
          hostCh = new BroadcastChannel(PUBLIC_CHANNEL_NAME);
          hostCh.onmessage = ev => {
            if (ev?.data?.type === 'REQUEST_PUBLIC_STATE') {
              publishPublicState(authStateRef.current);
            }
          };
        }
      } catch {
        /* ignore */
      }
      return () => {
        if (hostCh) hostCh.close();
      };
    }

    const loadFromStore = () => {
      const stored = store.get<PublicGameState | null>(PUBLIC_STORE_KEY, null);
      if (stored) {
        setSyncedPubState(stored);
        setHasLiveProjectorState(true);
      }
    };
    loadFromStore();

    let ch: BroadcastChannel | null = null;
    const requestSync = () => {
      try {
        ch?.postMessage({ type: 'REQUEST_PUBLIC_STATE' });
      } catch {
        /* ignore */
      }
    };
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        ch = new BroadcastChannel(PUBLIC_CHANNEL_NAME);
        ch.onmessage = ev => {
          if (ev?.data?.type === 'PUBLIC_STATE_SYNC' && ev.data.payload) {
            setSyncedPubState(ev.data.payload as PublicGameState);
            setHasLiveProjectorState(true);
          }
        };
        requestSync();
      }
    } catch {
      /* ignore */
    }
    const retryId = window.setInterval(() => {
      loadFromStore();
      requestSync();
    }, 1500);
    window.addEventListener('storage', loadFromStore);
    return () => {
      window.clearInterval(retryId);
      window.removeEventListener('storage', loadFromStore);
      if (ch) ch.close();
    };
  }, [isProjectorOnly, pubState]);

  // Drift-free single-interval Countdown Timer
  useEffect(() => {
    if (isProjectorOnly) return undefined;
    if (authState.gamePhase !== 'active' || authState.isPaused) return undefined;
    let lastTick = Date.now();
    const id = window.setInterval(() => {
      const now = Date.now();
      const elapsedSec = Math.floor((now - lastTick) / 1000);
      if (elapsedSec <= 0) return;
      lastTick += elapsedSec * 1000;
      setAuthState(prev => {
        if (prev.gamePhase !== 'active' || prev.isPaused) return prev;
        const next = cloneAuthState(prev);
        next.timeLeft = Math.max(0, next.timeLeft - elapsedSec);
        if (next.timeLeft === 0) {
          checkTimerExpiry(next);
          sfx.win();
        }
        return next;
      });
    }, 250);
    return () => window.clearInterval(id);
  }, [isProjectorOnly, authState.gamePhase, authState.isPaused]);

  // Compute active encounter temporary effects for display
  const encounterEffects = useMemo(() => {
    const enc = authState.activeEncounter;
    if (!enc) return { hasSporeCloud: false, hasZombieRoar: false };
    const sA = authState.seats.find(s => s.id === enc.playerASeatId);
    const sB = authState.seats.find(s => s.id === enc.playerBSeatId);
    const effects = [...(sA?.activeEffects || []), ...(sB?.activeEffects || [])];
    return {
      hasSporeCloud: effects.includes('spore_cloud'),
      hasZombieRoar: effects.includes('roaring'),
    };
  }, [authState]);

  // Tsunagi mascot state
  const tsuState = useMemo((): { pose: TsuPose; mood: TsuMood; bubble: string } => {
    const p = isProjectorOnly ? syncedPubState : pubState;
    if (p.gamePhase === 'victory_human') {
      return {
        pose: 'hero',
        mood: 'cheer',
        bubble: 'Amazing English! Humanity survived the lockdown!',
      };
    }
    if (p.gamePhase === 'victory_zombie') {
      return {
        pose: 'plan',
        mood: 'oops',
        bubble: 'Total Zombie Outbreak! Great speaking everyone!',
      };
    }
    if (p.activeEncounter?.phase === 'resolved') {
      if (p.activeEncounter.wasInfectionApplied) {
        return {
          pose: 'plan',
          mood: 'oops',
          bubble: 'Oh no! That was the Zombie Word! Outbreak spreading!',
        };
      }
      if (p.activeEncounter.wasShieldTriggered) {
        return {
          pose: 'hero',
          mood: 'cheer',
          bubble: 'Shield blocked the zombie infection!',
        };
      }
      return {
        pose: 'teacher',
        mood: 'cheer',
        bubble: 'Great question and answer! +1 Star!',
      };
    }
    if (p.activeEncounter?.phase === 'dialogue') {
      return {
        pose: 'teacher',
        mood: 'talk',
        bubble: 'Janken loser asks the question! Winner answers in English!',
      };
    }
    return {
      pose: 'teacher',
      mood: 'idle',
      bubble: 'Play Janken, ask and answer in English, and survive!',
    };
  }, [isProjectorOnly, syncedPubState, pubState]);

  // If this window is Projector-Only, render ONLY the read-only ProjectorDisplay (or a waiting banner until Teacher Console connects)
  if (isProjectorOnly) {
    return (
      <div className="zo-shell" data-testid="zo-projector-only-root">
        {!hasLiveProjectorState ? (
          <section className="zo-projector zo-level-1 zo-waiting" data-testid="zo-projector-waiting">
            <h2>📺 Waiting for Teacher Console…</h2>
            <p>
              Open <b>Zombie Outbreak</b> on the teacher window in this browser to connect the
              classroom projector automatically.
            </p>
            <p lang="ja">
              先生の画面で<b>ゾンビ・アウトブレイク</b>を開くと、自動的にプロジェクターに接続されます。
            </p>
          </section>
        ) : (
          <ProjectorDisplay
            pub={syncedPubState}
            tsuPose={tsuState.pose}
            tsuMood={tsuState.mood}
            tsuBubble={tsuState.bubble}
          />
        )}
      </div>
    );
  }

  // ---- Teacher Mutation Handlers ----
  const mutateAuth = (fn: (draft: AuthoritativeGameState) => void) => {
    setAuthState(prev => {
      const next = cloneAuthState(prev);
      fn(next);
      return next;
    });
  };

  const isRoundActive = authState.gamePhase !== 'setup';

  const handleStudentCountChange = (raw: string) => {
    if (authState.gamePhase !== 'setup') return;
    setStudentCountInput(raw);
    const check = validateStudentCount(raw);
    if (!check.valid) {
      setStudentCountError(check.error);
      return;
    }
    const nextCount = check.value;
    setStudentCountError(null);
    if (nextCount === authState.seats.length && nextCount === studentCount) return;

    setStudentCount(nextCount);
    const fresh = createInitialGameState({
      gradeId: ctx.gid,
      unitId: activeUnitId,
      studentCount: nextCount,
      zombieWord: activeWordEntry?.secretWord ?? authState.zombieWord,
      question: activeDialogue?.questionText ?? authState.dialogue.question,
      answerPattern:
        activeDialogue?.cleanedAnswerTemplate ?? authState.dialogue.answerPattern,
      mode,
      minutes,
    });
    // Preserve any existing custom names for overlapping seat numbers
    const oldNames = new Map(authState.seats.map(s => [s.id, s.name]));
    fresh.seats.forEach(s => {
      const prevName = oldNames.get(s.id);
      if (prevName) s.name = prevName;
    });

    const validZeros = patientZeroIds.filter(id => id <= nextCount);
    const finalZeros = validZeros.length ? validZeros : [1];
    const nextAlpha =
      alphaSeatId && finalZeros.includes(alphaSeatId) ? alphaSeatId : finalZeros[0];
    setPatientZeroIds(finalZeros);
    setAlphaSeatId(nextAlpha);
    assignInitialZombies(fresh, finalZeros, nextAlpha);
    setAuthState(fresh);

    // Clamp teacher dropdown selections into the new roster range
    if (seatASelect > nextCount) setSeatASelect(1);
    if (seatBSelect > nextCount || seatBSelect === (seatASelect > nextCount ? 1 : seatASelect)) {
      setSeatBSelect(nextCount >= 2 ? 2 : 1);
    }
    if (shopSeatId > nextCount) setShopSeatId(1);
    if (renameSeatId > nextCount) setRenameSeatId(1);
    if (targetZombieSeatId > nextCount) setTargetZombieSeatId(1);
  };

  const handleSelectTimerPreset = (m: number) => {
    if (authState.gamePhase !== 'setup') return;
    setMinutes(m);
    setTimerInput(String(m));
    setTimerError(null);
    mutateAuth(draft => {
      draft.durationSeconds = m * 60;
      draft.timeLeft = m * 60;
    });
  };

  const handleTimerInputChange = (raw: string) => {
    if (authState.gamePhase !== 'setup') return;
    setTimerInput(raw);
    const check = validateTimerMinutes(raw);
    if (!check.valid) {
      setTimerError(check.error);
      return;
    }
    setTimerError(null);
    setMinutes(check.value);
    mutateAuth(draft => {
      draft.durationSeconds = check.value * 60;
      draft.timeLeft = check.value * 60;
    });
  };

  const handleResetForClassSize = () => {
    mutateAuth(d => restartGame(d, true, minutes * 60));
    setStudentCountInput(String(authState.seats.length));
    setStudentCountError(null);
    setTimerInput(String(minutes));
    setTimerError(null);
    setStatusBanner('🔄 Round reset to setup. You can now change class size or timer duration.');
  };

  const handleRandomizeSecretSetup = () => {
    if (!activeDialogue || activeDialogue.approvedWords.length === 0) return;
    const words = activeDialogue.approvedWords;
    const randWord = words[Math.floor(Math.random() * words.length)]!;
    setSelectedSecretWordStr(randWord.secretWord);

    const occupied = authState.seats.filter(s => s.isOccupied);
    if (occupied.length > 0) {
      const pick = occupied[Math.floor(Math.random() * occupied.length)]!;
      setPatientZeroIds([pick.id]);
      setAlphaSeatId(pick.id);
    }
    sfx.coin();
  };

  const handleStartGame = () => {
    if (!activeDialogue || !activeWordEntry || !activeDialogue.isZombieEligible) {
      setStatusBanner(
        'Please select an eligible dialogue (or switch to Grade Mix / confirm a Teacher Override) first.'
      );
      return;
    }
    // Unmount private console before starting so no secrets remain in the DOM!
    setIsPrivateConsoleOpen(false);
    setStudentCountInput(String(authState.seats.length));
    setStudentCountError(null);
    setTimerInput(String(minutes));
    setTimerError(null);
    mutateAuth(draft => {
      draft.zombieWord = activeWordEntry.secretWord;
      draft.dialogue = {
        question: activeDialogue.questionText,
        answerPattern: activeDialogue.cleanedAnswerTemplate,
      };
      draft.mode = mode;
      draft.durationSeconds = minutes * 60;
      draft.timeLeft = minutes * 60;
      assignInitialZombies(draft, patientZeroIds, alphaSeatId);
      draft.gamePhase = 'active';
    });
    setStatusBanner('🔒 Secret setup locked! Classroom Lockdown is now ACTIVE!');
    sfx.coin();
  };

  const handleStartEncounter = (idA: number, idB: number) => {
    if (idA === idB) {
      setStatusBanner('Select two different seats for an encounter.');
      return;
    }
    const next = cloneAuthState(authState);
    const started = startEncounter(next, idA, idB);
    setAuthState(next);
    if (!started) {
      setStatusBanner('🧥 Cloak Activated! Encounter against a zombie was avoided!');
      sfx.pop();
    } else {
      setStatusBanner(null);
      sfx.flip();
    }
  };

  const handleRandomPairEncounter = () => {
    const occupied = authState.seats.filter(s => s.isOccupied);
    if (occupied.length < 2) return;
    const idxA = Math.floor(Math.random() * occupied.length);
    let idxB = Math.floor(Math.random() * (occupied.length - 1));
    if (idxB >= idxA) idxB++;
    const a = occupied[idxA]!.id;
    const b = occupied[idxB]!.id;
    setSeatASelect(a);
    setSeatBSelect(b);
    handleStartEncounter(a, b);
  };

  const handleOpenProjectorWindow = () => {
    try {
      // Publish freshest sanitized PublicGameState BEFORE opening the projector window
      publishPublicState(authState);
      const base = window.location.href.split('#')[0];
      const url = `${base}#/${ctx.gid}/${activeUnitId}/zombie?view=projector`;
      window.open(url, 'zombie_projector_window', 'width=1100,height=780');
    } catch {
      /* ignore */
    }
  };

  const occupiedSeats = authState.seats.filter(s => s.isOccupied);
  const selectedShopSeat =
    authState.seats.find(s => s.id === shopSeatId) || occupiedSeats[0] || authState.seats[0];
  const revealedZombiesList = authState.seats.filter(
    s => s.isOccupied && s.role === 'revealed_zombie'
  );

  if (showInstructions) {
    return (
      <div className="zo-shell" data-testid="zo-host-root">
        <ZombieInstructionsScreen
          isResume={hasEnteredGame}
          onStart={() => {
            setHasEnteredGame(true);
            setShowInstructions(false);
            sfx.pop();
          }}
        />
      </div>
    );
  }

  return (
    <div className="zo-shell" data-testid="zo-host-root">
      {/* 1. PUBLIC PROJECTOR DISPLAY (Always safe — uses pubState only) */}
      <ProjectorDisplay
        pub={pubState}
        hasSporeCloud={encounterEffects.hasSporeCloud}
        hasZombieRoar={encounterEffects.hasZombieRoar}
        statusBanner={statusBanner}
        tsuPose={tsuState.pose}
        tsuMood={tsuState.mood}
        tsuBubble={tsuState.bubble}
      />

      {/* 2. TEACHER CONTROL DOCK */}
      <section className="zo-teacher-dock" aria-label="Teacher Control Console">
        <div className="zo-topbar">
          <div className="zo-brand">
            <strong>👩‍🏫 Teacher Controls</strong>
            <span className="zo-badge">
              Unit: {ctx.gid}/{activeUnitId} ({resolution.kind.toUpperCase()})
            </span>
          </div>

          <div className="zo-section-row" style={{ marginBottom: 0 }}>
            <button
              type="button"
              className="u-btn"
              onClick={() => setShowInstructions(true)}
              data-testid="zo-open-instructions-btn"
            >
              📖 How to Play · あそび方
            </button>

            <button
              type="button"
              className="u-btn"
              onClick={() => setControlsLocked(v => !v)}
              data-testid="zo-toggle-lock-controls"
            >
              {controlsLocked ? '🔓 Unlock Teacher Controls' : '🔒 Lock Controls'}
            </button>

            <button
              type="button"
              className="u-btn"
              onClick={() => setIsPrivateConsoleOpen(v => !v)}
              data-testid="zo-toggle-private-console"
            >
              {isPrivateConsoleOpen
                ? '🙈 Close Secret Console (Unmount Secrets)'
                : '🕵️ Open Secret Setup Console (Heads Down)'}
            </button>

            <button
              type="button"
              className="u-btn"
              onClick={handleOpenProjectorWindow}
              data-testid="zo-open-projector-window"
            >
              📺 Open Projector Window
            </button>
          </div>
        </div>

        {/* Unit Eligibility Warning & One-Click Grade Mix Fallback */}
        {resolution.kind !== 'eligible' && !overrideResult?.isZombieEligible && (
          <div className="zo-alert" data-testid="zo-ineligible-unit-warning">
            <p style={{ margin: '0 0 8px' }}>
              ⚠️ <b>This unit ({ctx.gid}/{activeUnitId}) is {resolution.kind.replace('_', ' ')}</b>{' '}
              (Reason: <code>{resolution.reason}</code>). A Zombie Outbreak round requires an
              evaluated answer slot with at least 3 compatible vocabulary words so zombies can
              naturally speak the Zombie Word.
            </p>
            <div className="zo-section-row" style={{ marginBottom: 0 }}>
              <button
                type="button"
                className="u-btn u-main"
                onClick={() => {
                  setActiveUnitId('mix');
                  setStatusBanner('🌈 Switched to Grade Mix! Eligible dialogues loaded.');
                }}
                data-testid="zo-switch-grade-mix-btn"
              >
                🌈 Switch to Grade Mix (All {ctx.gid.toUpperCase()} Units)
              </button>
              <button
                type="button"
                className="u-btn"
                onClick={() => setIsPrivateConsoleOpen(true)}
                data-testid="zo-open-override-btn"
              >
                ✏️ Open Teacher Override in Secret Console
              </button>
            </div>
          </div>
        )}

        {activeUnitId === 'mix' && initialUnitId !== 'mix' && (
          <div className="zo-section-row">
            <span className="zo-badge">🌈 Grade Mix Active ({ctx.gid.toUpperCase()})</span>
            <button
              type="button"
              className="u-btn"
              onClick={() => setActiveUnitId(initialUnitId ?? routeInfo.uid ?? 'u1')}
            >
              ↩️ Back to Unit {initialUnitId ?? routeInfo.uid}
            </button>
          </div>
        )}

        {/* UNMOUNTABLE PRIVATE TEACHER CONSOLE (Only in DOM when isPrivateConsoleOpen === true) */}
        {isPrivateConsoleOpen ? (
          <div className="zo-secret-console" data-testid="zo-private-secret-console">
            <div className="zo-topbar">
              <h3>🕵️ Private Teacher Console (Students: Heads Down!)</h3>
              <button
                type="button"
                className="u-btn u-main"
                onClick={handleStartGame}
                disabled={!activeDialogue || !activeWordEntry}
                data-testid="zo-lock-and-start-btn"
              >
                🔒 Lock Secrets & Start Game
              </button>
            </div>

            {/* Dialogue & Provenance Selector */}
            {eligibleDialogues.length > 0 && activeDialogue && (
              <div className="zo-secret-word-box">
                <div className="zo-section-row">
                  <label>
                    <b>1. Dialogue Pattern: </b>
                    <select
                      value={activeDialogue.id}
                      onChange={e => setSelectedDialogueId(e.target.value)}
                      data-testid="zo-dialogue-select"
                    >
                      {eligibleDialogues.map(d => (
                        <option key={d.id} value={d.id}>
                          [{d.isTextbook ? 'Textbook' : d.source}] {d.questionText} →{' '}
                          {d.cleanedAnswerTemplate} ({d.approvedWords.length} words)
                        </option>
                      ))}
                    </select>
                  </label>
                  <span
                    className={`zo-provenance ${
                      activeDialogue.isTextbook
                        ? 'zo-prov-textbook'
                        : activeDialogue.source === 'TEACHER_OVERRIDE'
                        ? 'zo-prov-override'
                        : 'zo-prov-curated'
                    }`}
                    data-testid="zo-dialogue-provenance"
                  >
                    {activeDialogue.provenanceLabel}
                  </span>
                </div>

                {/* Secret Zombie Word Selector */}
                {activeWordEntry && (
                  <div className="zo-section-row">
                    <label>
                      <b>2. Secret Zombie Word (lexical secretWord): </b>
                      <select
                        value={activeWordEntry.secretWord}
                        onChange={e => setSelectedSecretWordStr(e.target.value)}
                        data-testid="zo-secret-word-select"
                      >
                        {activeDialogue.approvedWords.map(w => (
                          <option key={w.vocabKey} value={w.secretWord}>
                            {w.secretWord} ({w.japanese || w.originUnit}) → “{w.renderedAnswer}”
                          </option>
                        ))}
                      </select>
                    </label>
                    <button
                      type="button"
                      className="u-btn"
                      onClick={handleRandomizeSecretSetup}
                      data-testid="zo-randomize-secret-btn"
                    >
                      🎲 Randomize Secret Word & Patient Zero
                    </button>
                  </div>
                )}

                {activeWordEntry && (
                  <p style={{ margin: '6px 0 0', fontSize: '0.92rem' }} data-testid="zo-secret-preview">
                    🔑 <b>Secret Word (`secretWord`):</b> <code>{activeWordEntry.secretWord}</code> ·{' '}
                    <b>Spoken Insertion (`spoken`):</b> <code>{activeWordEntry.spoken}</code> ·{' '}
                    <b>Completed Zombie Answer:</b> <em>“{activeWordEntry.renderedAnswer}”</em>{' '}
                    <button
                      type="button"
                      className="u-btn"
                      onClick={() => say(activeWordEntry.renderedAnswer)}
                    >
                      🔊 Hear Secret Answer
                    </button>
                  </p>
                )}
              </div>
            )}

            {/* Patient Zero & Alpha Assignment */}
            <div className="zo-secret-word-box">
              <h4>3. Secret Patient Zero & Alpha Zombie Assignment</h4>
              <div className="zo-pz-grid">
                {authState.seats
                  .filter(s => s.isOccupied)
                  .map(s => {
                    const isPZ = patientZeroIds.includes(s.id);
                    const isAlpha = alphaSeatId === s.id;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        className={`u-btn${isPZ ? ' u-main' : ''}`}
                        onClick={() => {
                          setPatientZeroIds(prev => {
                            const exists = prev.includes(s.id);
                            const next = exists
                              ? prev.filter(x => x !== s.id)
                              : [...prev, s.id];
                            const safe = next.length > 0 ? next : [s.id];
                            if (!safe.includes(alphaSeatId ?? -1)) {
                              setAlphaSeatId(safe[0]);
                            }
                            return safe;
                          });
                        }}
                        data-testid={`zo-pz-seat-${s.id}`}
                      >
                        #{s.id} {s.name} {isPZ ? (isAlpha ? '👑🧟 Alpha' : '🧟 Patient Zero') : '🧑'}
                      </button>
                    );
                  })}
              </div>

              <div className="zo-section-row">
                <label>
                  <b>Alpha Zombie (+2 ☣️ per answer): </b>
                  <select
                    value={alphaSeatId ?? ''}
                    onChange={e =>
                      setAlphaSeatId(e.target.value ? Number(e.target.value) : undefined)
                    }
                    data-testid="zo-alpha-select"
                  >
                    {patientZeroIds.map(id => (
                      <option key={id} value={id}>
                        Seat #{id}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  <b>Game Mode: </b>
                  <select
                    value={mode}
                    onChange={e => setMode(e.target.value as GameMode)}
                    data-testid="zo-mode-select"
                  >
                    <option value="classic">Classic Outbreak</option>
                    <option value="antidote_challenge">Antidote Challenge</option>
                    <option value="score_attack">Score Attack</option>
                  </select>
                </label>
              </div>
            </div>

            {/* Classroom Class Size & Seat Naming */}
            <div className="zo-secret-word-box">
              <h4>4. Class Size, Timer & Student Names</h4>
              <div className="zo-section-row">
                <label className="zo-inline-field">
                  <span>Students ({MIN_STUDENT_COUNT}–{MAX_STUDENT_COUNT}):</span>
                  <input
                    type="number"
                    inputMode="numeric"
                    min={MIN_STUDENT_COUNT}
                    max={MAX_STUDENT_COUNT}
                    step={1}
                    value={studentCountInput}
                    disabled={isRoundActive}
                    onChange={e => handleStudentCountChange(e.target.value)}
                    className="zo-count-input"
                    data-testid="zo-secret-student-count-input"
                  />
                </label>
                <label className="zo-inline-field">
                  <span>Minutes ({MIN_TIMER_MINUTES}–{MAX_TIMER_MINUTES}):</span>
                  <input
                    type="number"
                    inputMode="numeric"
                    min={MIN_TIMER_MINUTES}
                    max={MAX_TIMER_MINUTES}
                    step={1}
                    value={timerInput}
                    disabled={isRoundActive}
                    onChange={e => handleTimerInputChange(e.target.value)}
                    className="zo-count-input"
                  />
                </label>
                {isRoundActive && (
                  <button
                    type="button"
                    className="u-btn"
                    onClick={handleResetForClassSize}
                  >
                    🔄 Reset Round to Change Class Size
                  </button>
                )}
              </div>
              {studentCountError && (
                <p className="zo-field-error zo-field-error-dark" role="alert">
                  ⚠️ {studentCountError}
                </p>
              )}

              <div className="zo-section-row">
                <select
                  value={renameSeatId}
                  onChange={e => setRenameSeatId(Number(e.target.value))}
                  style={{ color: '#0f172a' }}
                  data-testid="zo-rename-seat-select"
                >
                  {authState.seats.map(s => (
                    <option key={s.id} value={s.id}>
                      Seat #{s.id} ({s.name}) {s.isOccupied ? '' : '[Absent]'}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  placeholder="Student name"
                  value={renameText}
                  onChange={e => setRenameText(e.target.value)}
                  style={{ color: '#0f172a', padding: '4px 8px', borderRadius: 8 }}
                  data-testid="zo-rename-input"
                />
                <button
                  type="button"
                  className="u-btn"
                  onClick={() => {
                    mutateAuth(draft => renameSeat(draft, renameSeatId, renameText));
                    setRenameText('');
                  }}
                  data-testid="zo-rename-submit"
                >
                  ✏️ Rename Seat
                </button>
                <button
                  type="button"
                  className="u-btn"
                  onClick={() => mutateAuth(draft => toggleSeatOccupied(draft, renameSeatId))}
                  data-testid="zo-toggle-occupied-btn"
                >
                  🪑 Toggle Present / Absent
                </button>
              </div>
            </div>

            {/* Teacher Custom Override Form */}
            <div className="zo-secret-word-box" data-testid="zo-teacher-override-panel">
              <h4>5. Optional Teacher Custom Dialogue Override</h4>
              <div className="zo-section-row">
                <input
                  type="text"
                  placeholder="Question (e.g. What do you want?)"
                  value={overrideQ}
                  onChange={e => {
                    setOverrideQ(e.target.value);
                    setOverrideConfirmed(false);
                  }}
                  style={{ color: '#0f172a', padding: '4px 8px', borderRadius: 8 }}
                  data-testid="zo-override-q-input"
                />
                <input
                  type="text"
                  placeholder="Answer with ___ (e.g. I want ___.)"
                  value={overrideA}
                  onChange={e => {
                    setOverrideA(e.target.value);
                    setOverrideConfirmed(false);
                  }}
                  style={{ color: '#0f172a', padding: '4px 8px', borderRadius: 8 }}
                  data-testid="zo-override-a-input"
                />
                <input
                  type="text"
                  placeholder="Secret word (e.g. pizza)"
                  value={overrideSecret}
                  onChange={e => {
                    setOverrideSecret(e.target.value);
                    setOverrideConfirmed(false);
                  }}
                  style={{ color: '#0f172a', padding: '4px 8px', borderRadius: 8 }}
                  data-testid="zo-override-secret-input"
                />
                <input
                  type="text"
                  placeholder="Spoken phrase (optional, e.g. a pizza)"
                  value={overrideSpoken}
                  onChange={e => {
                    setOverrideSpoken(e.target.value);
                    setOverrideConfirmed(false);
                  }}
                  style={{ color: '#0f172a', padding: '4px 8px', borderRadius: 8 }}
                  data-testid="zo-override-spoken-input"
                />
              </div>

              {overrideResult && (
                <div>
                  {overrideResult.preview && (
                    <p style={{ margin: '4px 0' }} data-testid="zo-override-preview">
                      📋 <b>Preview Question:</b> “{overrideResult.preview.question}” ·{' '}
                      <b>Preview Completed Answer:</b> “{overrideResult.preview.completedAnswer}”
                    </p>
                  )}
                  {overrideResult.valid ? (
                    <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                      <input
                        type="checkbox"
                        checked={overrideConfirmed}
                        onChange={e => {
                          setOverrideConfirmed(e.target.checked);
                          if (e.target.checked && overrideResult.dialogue) {
                            setSelectedDialogueId(overrideResult.dialogue.id);
                            setSelectedSecretWordStr(overrideSecret);
                          }
                        }}
                        data-testid="zo-override-confirm-checkbox"
                      />
                      <span>
                        ✅ I confirm this completed English Q&A is natural and accurate
                      </span>
                    </label>
                  ) : (
                    <p style={{ color: '#fca5a5', margin: '4px 0' }} data-testid="zo-override-error">
                      ❌ {overrideResult.reason}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        ) : null}

        {/* 3. PUBLIC-SAFE TEACHER ENCOUNTER & POWER-UP DOCK (Disabled when controlsLocked) */}
        {!controlsLocked && (
          <div style={{ marginTop: 12 }} data-testid="zo-public-safe-teacher-controls">
            {/* Step A: Class Size, Start Game & Pair Encounter */}
            <div className="zo-card-box">
              <div className="zo-section-row zo-round-setup-row">
                <label className="zo-count-control">
                  <span>👥 Students:</span>
                  <input
                    type="number"
                    inputMode="numeric"
                    min={MIN_STUDENT_COUNT}
                    max={MAX_STUDENT_COUNT}
                    step={1}
                    value={studentCountInput}
                    disabled={isRoundActive}
                    onChange={e => handleStudentCountChange(e.target.value)}
                    className="zo-count-input"
                    aria-label="Number of students"
                    data-testid="zo-student-count-input"
                  />
                </label>

                {isRoundActive ? (
                  <span className="zo-count-locked" data-testid="zo-student-count-locked">
                    🔒 Class size &amp; timer locked during round
                    <button
                      type="button"
                      className="u-btn zo-btn-compact"
                      onClick={handleResetForClassSize}
                      data-testid="zo-reset-for-count-btn"
                    >
                      🔄 Reset to Change
                    </button>
                  </span>
                ) : (
                  <button
                    type="button"
                    className="u-btn u-main"
                    onClick={handleStartGame}
                    disabled={
                      !activeDialogue || !activeWordEntry || !!studentCountError || !!timerError
                    }
                    data-testid="zo-quick-start-btn"
                  >
                    🚀 Start Zombie Outbreak Round
                  </button>
                )}
              </div>

              {/* Adjustable Game Timer Presets & Custom Duration */}
              <div className="zo-section-row zo-timer-setup-row" data-testid="zo-timer-controls">
                <span className="zo-timer-setup-label">⏱️ Timer ({minutes} min):</span>
                <div className="zo-timer-presets" role="group" aria-label="Timer duration presets">
                  {TIMER_PRESETS.map(preset => (
                    <button
                      key={preset}
                      type="button"
                      className={`u-btn zo-btn-compact${minutes === preset && !timerError ? ' u-main' : ''}`}
                      disabled={isRoundActive}
                      onClick={() => handleSelectTimerPreset(preset)}
                      aria-pressed={minutes === preset && !timerError}
                      data-testid={`zo-timer-preset-${preset}`}
                    >
                      {preset} min
                    </button>
                  ))}
                </div>
                <label className="zo-count-control">
                  <span>Custom (min):</span>
                  <input
                    type="number"
                    inputMode="numeric"
                    min={MIN_TIMER_MINUTES}
                    max={MAX_TIMER_MINUTES}
                    step={1}
                    value={timerInput}
                    disabled={isRoundActive}
                    onChange={e => handleTimerInputChange(e.target.value)}
                    className="zo-count-input"
                    aria-label="Custom timer duration in minutes"
                    data-testid="zo-timer-custom-input"
                  />
                </label>
              </div>

              {studentCountError && (
                <p className="zo-field-error" role="alert" data-testid="zo-student-count-error">
                  ⚠️ {studentCountError}
                </p>
              )}

              {timerError && (
                <p className="zo-field-error" role="alert" data-testid="zo-timer-error">
                  ⚠️ {timerError}
                </p>
              )}

              <div className="zo-section-row">
                <label className="zo-inline-field">
                  <span>Player A:</span>
                  <select
                    value={seatASelect}
                    onChange={e => setSeatASelect(Number(e.target.value))}
                    data-testid="zo-select-seat-a"
                  >
                    {occupiedSeats.map(s => (
                      <option key={s.id} value={s.id}>
                        #{s.id} {s.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="zo-inline-field">
                  <span>Player B:</span>
                  <select
                    value={seatBSelect}
                    onChange={e => setSeatBSelect(Number(e.target.value))}
                    data-testid="zo-select-seat-b"
                  >
                    {occupiedSeats.map(s => (
                      <option key={s.id} value={s.id}>
                        #{s.id} {s.name}
                      </option>
                    ))}
                  </select>
                </label>

                <button
                  type="button"
                  className="u-btn u-main"
                  onClick={() => handleStartEncounter(seatASelect, seatBSelect)}
                  data-testid="zo-start-encounter-btn"
                >
                  ⚔️ Start Encounter
                </button>

                <button
                  type="button"
                  className="u-btn"
                  onClick={handleRandomPairEncounter}
                  data-testid="zo-random-pair-btn"
                >
                  🎲 Random Pair
                </button>
              </div>

              {/* Step B: Physical Janken & Speaking Evaluation Controls */}
              {authState.activeEncounter && (
                <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: 10 }}>
                  <div className="zo-section-row">
                    <b>✊✌️✋ Physical Janken Result:</b>
                    <button
                      type="button"
                      className="u-btn"
                      onClick={() => {
                        mutateAuth(d => teacherSetJankenWinner(d, 'playerA'));
                        sfx.press();
                      }}
                      data-testid="zo-janken-win-a"
                    >
                      🅰️ Seat #{authState.activeEncounter.playerASeatId} Won Janken
                    </button>
                    <button
                      type="button"
                      className="u-btn"
                      onClick={() => {
                        mutateAuth(d => teacherSetJankenWinner(d, 'playerB'));
                        sfx.press();
                      }}
                      data-testid="zo-janken-win-b"
                    >
                      🅱️ Seat #{authState.activeEncounter.playerBSeatId} Won Janken
                    </button>
                    <button
                      type="button"
                      className="u-btn"
                      onClick={() => {
                        mutateAuth(d => teacherSetJankenWinner(d, 'tie'));
                        sfx.boing();
                      }}
                      data-testid="zo-janken-tie"
                    >
                      🤝 Janken Tie
                    </button>
                    {authState.activeEncounter.jankenWinnerSeatId === 'tie' && (
                      <button
                        type="button"
                        className="u-btn"
                        onClick={() => mutateAuth(d => replayTieJanken(d))}
                        data-testid="zo-janken-replay"
                      >
                        🔄 Replay Tie
                      </button>
                    )}
                  </div>

                  {authState.activeEncounter.phase === 'dialogue' && (
                    <>
                      <div className="zo-section-row">
                        <b>
                          🗣️ Questioner (#{authState.activeEncounter.questionerSeatId}) Speaking
                          Evaluation:
                        </b>
                        <button
                          type="button"
                          className="u-btn u-main"
                          onClick={() => {
                            mutateAuth(d => evaluateQuestioner(d, 'correct'));
                            sfx.good();
                          }}
                          data-testid="zo-eval-q-correct"
                        >
                          ✅ Question Correct (+1 ⭐)
                        </button>
                        <button
                          type="button"
                          className="u-btn"
                          onClick={() => mutateAuth(d => evaluateQuestioner(d, 'retry'))}
                          data-testid="zo-eval-q-retry"
                        >
                          🔄 Retry Question
                        </button>
                        <button
                          type="button"
                          className="u-btn"
                          onClick={() => mutateAuth(d => evaluateQuestioner(d, 'not_completed'))}
                          data-testid="zo-eval-q-incomplete"
                        >
                          ⏭️ Not Completed
                        </button>
                      </div>

                      <div className="zo-section-row">
                        <b>
                          💬 Answerer (#{authState.activeEncounter.answererSeatId}) Speaking
                          Evaluation:
                        </b>
                        <button
                          type="button"
                          className="u-btn u-main"
                          onClick={() => {
                            mutateAuth(d => evaluateAnswerer(d, 'correct'));
                            sfx.good();
                          }}
                          data-testid="zo-eval-a-correct"
                        >
                          ✅ Answer Correct (+1 ⭐ / Resolve)
                        </button>
                        <button
                          type="button"
                          className="u-btn"
                          onClick={() => mutateAuth(d => evaluateAnswerer(d, 'retry'))}
                          data-testid="zo-eval-a-retry"
                        >
                          🔄 Retry Answer
                        </button>
                        <button
                          type="button"
                          className="u-btn"
                          onClick={() => {
                            mutateAuth(d => evaluateAnswerer(d, 'not_completed'));
                            sfx.bad();
                          }}
                          data-testid="zo-eval-a-incomplete"
                        >
                          ⏭️ Not Completed
                        </button>
                      </div>
                    </>
                  )}

                  <div className="zo-section-row" style={{ marginBottom: 0 }}>
                    <button
                      type="button"
                      className="u-btn"
                      onClick={() => mutateAuth(d => closeEncounter(d))}
                      data-testid="zo-close-encounter-btn"
                    >
                      ✅ Finish / Close Encounter
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Step C: Power-Up Shop & Activation */}
            {selectedShopSeat && (
              <div className="zo-card-box" data-testid="zo-powerup-shop">
                <details className="zo-shop-help" data-testid="zo-shop-help">
                  <summary>❓ How does the Power-Up Shop work? · ショップのつかいかた</summary>
                  <ul>
                    <li>
                      <b>All game modes / 全モード共通:</b> Works in Classic, Antidote Challenge,
                      and Score Attack. Each desk has a seat number.
                      <span lang="ja"> どのモードでも、せき番号ごとにエネルギーとアイテムを管理します。</span>
                    </li>
                    <li>
                      <b>Teacher-operated / 先生が操作:</b> Students earn ⚡ Survival Energy (humans)
                      or ☣️ Outbreak Energy (revealed zombies) by speaking English, then ask the
                      teacher to pick their seat and buy/activate items.
                      <span lang="ja"> 生徒は英語を話してエネルギーをため、先生にせきをえらんで購入・発動してもらいます。</span>
                    </li>
                    <li>
                      <b>Max 2 items / 最大2つ:</b> Bought items go into the seat’s backpack
                      (up to 2). Press <b>Activate</b> to use a stored item.
                      <span lang="ja"> 買ったアイテムはバッグに入ります（2つまで）。つかうときに「Activate」をおします。</span>
                    </li>
                    <li>
                      <b>Role rules / 役割ルール:</b> Humans buy human items (⚡); revealed zombies
                      buy zombie items (☣️). If a human gets infected, their human energy and items
                      are cleared.
                      <span lang="ja"> 人間は⚡アイテム、正体がばれたゾンビは☣️アイテムを買えます。感染すると人間のエネルギーとアイテムは消えます。</span>
                    </li>
                  </ul>
                </details>
                <div className="zo-section-row">
                  <label>
                    <b>⚡ Power-Up Shop for Seat: </b>
                    <select
                      value={selectedShopSeat.id}
                      onChange={e => setShopSeatId(Number(e.target.value))}
                      data-testid="zo-shop-seat-select"
                    >
                      {occupiedSeats.map(s => (
                        <option key={s.id} value={s.id}>
                          #{s.id} {s.name} (⭐ {s.languageStars} · ⚡ {s.survivalEnergy}
                          {s.role === 'revealed_zombie' ? ` · ☣️ ${s.outbreakEnergy}` : ''})
                        </option>
                      ))}
                    </select>
                  </label>

                  <span className="zo-badge" data-testid="zo-shop-seat-energy">
                    ⚡ Survival Energy: {selectedShopSeat.survivalEnergy}
                    {selectedShopSeat.role === 'revealed_zombie'
                      ? ` · ☣️ Outbreak Energy: ${selectedShopSeat.outbreakEnergy}`
                      : ''}
                  </span>

                  <span className="zo-badge" data-testid="zo-shop-seat-inventory">
                    🎒 Inventory ({selectedShopSeat.inventory.length}/2):{' '}
                    {selectedShopSeat.inventory.length
                      ? selectedShopSeat.inventory.map(formatPowerUpLabel).join(', ')
                      : 'Empty'}
                  </span>

                  {revealedZombiesList.length > 0 && (
                    <label>
                      Target Zombie (for Antidote/Freeze):{' '}
                      <select
                        value={targetZombieSeatId}
                        onChange={e => setTargetZombieSeatId(Number(e.target.value))}
                        data-testid="zo-target-zombie-select"
                      >
                        {revealedZombiesList.map(z => (
                          <option key={z.id} value={z.id}>
                            #{z.id} {z.name}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                </div>

                {/* Buy Power-Up Buttons */}
                <div className="zo-section-row">
                  {(selectedShopSeat.role === 'revealed_zombie'
                    ? ZOMBIE_POWER_UPS
                    : HUMAN_POWER_UPS
                  ).map(p => (
                    <button
                      key={p.id}
                      type="button"
                      className="u-btn"
                      onClick={() => {
                        const next = cloneAuthState(authState);
                        const res = buyPowerUp(next, selectedShopSeat.id, p.id);
                        if (res.success) {
                          setAuthState(next);
                          setStatusBanner(
                            `${selectedShopSeat.name} bought ${p.icon} ${p.label}!`
                          );
                          sfx.coin();
                        } else {
                          setStatusBanner(`Cannot buy ${p.label}: ${res.error}`);
                          sfx.bad();
                        }
                      }}
                      title={p.desc}
                      data-testid={`zo-buy-${p.id}`}
                    >
                      Buy {p.icon} {p.label} ({POWER_UP_COSTS[p.id].cost}{' '}
                      {POWER_UP_COSTS[p.id].currency === 'survival' ? '⚡' : '☣️'})
                    </button>
                  ))}
                </div>

                {/* Activate Inventory Items */}
                {selectedShopSeat.inventory.length > 0 && (
                  <div className="zo-section-row" style={{ marginBottom: 0 }}>
                    <b>Activate Stored Item:</b>
                    {selectedShopSeat.inventory.map((item, idx) => (
                      <button
                        key={`${item}-${idx}`}
                        type="button"
                        className="u-btn u-main"
                        onClick={() => {
                          const next = cloneAuthState(authState);
                          const targetId =
                            item === 'antidote' || item === 'freeze'
                              ? targetZombieSeatId
                              : undefined;
                          const res = activatePowerUp(
                            next,
                            selectedShopSeat.id,
                            item,
                            targetId
                          );
                          if (res.success) {
                            setAuthState(next);
                            setStatusBanner(
                              `${selectedShopSeat.name} activated ${formatPowerUpLabel(item)}!`
                            );
                            sfx.good();
                          } else {
                            setStatusBanner(
                              `Cannot activate ${formatPowerUpLabel(item)}: ${res.error}`
                            );
                            sfx.bad();
                          }
                        }}
                        data-testid={`zo-activate-${item}`}
                      >
                        ✨ Activate {formatPowerUpLabel(item)}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Step D: Global Session Controls (Pause, Undo, Restart, Finish) */}
            <div className="zo-section-row" style={{ marginBottom: 0 }}>
              <button
                type="button"
                className="u-btn"
                onClick={() => mutateAuth(d => (d.isPaused = !d.isPaused))}
                data-testid="zo-pause-btn"
              >
                {authState.isPaused ? '▶️ Resume Timer' : '⏸️ Pause Timer'}
              </button>

              <button
                type="button"
                className="u-btn"
                onClick={() => {
                  const next = cloneAuthState(authState);
                  const ok = undoLastAction(next);
                  if (ok) {
                    setAuthState(next);
                    setStatusBanner('↩️ Undid last action.');
                  }
                }}
                disabled={authState.history.length === 0}
                data-testid="zo-undo-btn"
              >
                ↩️ Undo ({authState.history.length})
              </button>

              <button
                type="button"
                className="u-btn"
                onClick={() => {
                  mutateAuth(d => restartGame(d, true, minutes * 60));
                  setStudentCountInput(String(authState.seats.length));
                  setStudentCountError(null);
                  setTimerInput(String(minutes));
                  setTimerError(null);
                  setStatusBanner('🔄 Game reset (seating, names and timer duration preserved).');
                }}
                data-testid="zo-restart-btn"
              >
                🔄 Restart Game
              </button>

              <button
                type="button"
                className="u-btn"
                onClick={() => {
                  const totalStars = authState.seats.reduce(
                    (sum, s) => sum + s.languageStars,
                    0
                  );
                  ctx.finish(Math.max(1, totalStars), Math.max(1, totalStars), {
                    title: `Zombie Outbreak · ${totalStars} Language Stars!`,
                  });
                }}
                data-testid="zo-finish-game-btn"
              >
                🏁 Finish & Save Stars
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
