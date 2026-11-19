// @ts-nocheck -- test file
import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent, cleanup, act } from '@testing-library/react';
import { ZombieOutbreak, PUBLIC_STORE_KEY, formatPowerUpLabel } from './zombiegame';
import { store } from '../lib/core';
import { GAME_META } from './meta';
import { SENTENCE_GAMES } from './sentences';
import { HELP } from './help';

vi.mock('../lib/speech', () => ({
  say: () => {},
  speakLine: () => {},
  stopSpeech: () => {},
}));
vi.mock('../lib/sfx', () => ({
  sfx: new Proxy({}, { get: () => () => {} }),
}));

afterEach(() => {
  cleanup();
  store.del(PUBLIC_STORE_KEY);
});

const makeCtx = (over = {}) => ({
  gid: 'g5',
  grade: 5,
  pool: [],
  all: [],
  sents: [],
  choice: 'pic' as const,
  tv: true,
  relax: false,
  speech: false,
  color: '#22c55e',
  finish: vi.fn(),
  record: vi.fn(),
  ...over,
});

describe('🧟 Zombie Outbreak — Arcade UI, Security Isolation & Classroom Flow', () => {
  it('registers Zombie Outbreak in GAME_META, SENTENCE_GAMES, and HELP without breaking existing games', () => {
    const meta = GAME_META.find(g => g.id === 'zombie');
    expect(meta).toBeDefined();
    expect(meta?.name).toBe('Zombie Outbreak');
    expect(meta?.tab).toBe('Team');
    expect(SENTENCE_GAMES.zombie).toBeDefined();
    expect(HELP.zombie).toBeDefined();
    expect(HELP.zombie.ja).toContain('じゃんけん');
  });

  it('SECURITY: unmounts private console when closed and never leaks secretWord, secret_zombie, Patient Zero, or Alpha to Projector DOM or localStorage', () => {
    const { container } = render(
      <ZombieOutbreak
        ctx={makeCtx({ gid: 'g5' })}
        initialUnitId="u8"
        initialShowInstructions={false}
      />
    );

    // 1. By default, Private Secret Console is NOT mounted in the DOM
    expect(screen.queryByTestId('zo-private-secret-console')).toBeNull();

    // 2. Projector DOM and serialized localStorage public state must NOT contain secret word ("artist") or secret role markers
    const projectorEl = screen.getByTestId('zo-projector-display');
    expect(projectorEl.innerHTML).not.toContain('secret_zombie');
    expect(projectorEl.innerHTML).not.toContain('isPatientZero');
    expect(projectorEl.innerHTML).not.toContain('isAlpha');
    expect(projectorEl.innerHTML).not.toContain('artist');

    // Seat #1 (Patient Zero) is displayed publicly as a normal human
    const seat1Tile = screen.getByTestId('zo-projector-seat-1');
    expect(seat1Tile.getAttribute('data-display-role')).toBe('human');

    const storedPubJson = JSON.stringify(store.get(PUBLIC_STORE_KEY, null));
    expect(storedPubJson).not.toContain('artist');
    expect(storedPubJson).not.toContain('secret_zombie');
    expect(storedPubJson).not.toContain('isPatientZero');
    expect(storedPubJson).not.toContain('isAlpha');

    // 3. Open Private Secret Console -> mounts in DOM -> select "astronaut"
    fireEvent.click(screen.getByTestId('zo-toggle-private-console'));
    expect(screen.getByTestId('zo-private-secret-console')).toBeInTheDocument();

    fireEvent.change(screen.getByTestId('zo-secret-word-select'), {
      target: { value: 'astronaut' },
    });
    expect(screen.getByTestId('zo-secret-preview').textContent).toContain(
      'My hero is an astronaut.'
    );

    // 4. Click "Lock Secrets & Start Game" -> immediately unmounts Private Console from DOM!
    fireEvent.click(screen.getByTestId('zo-lock-and-start-btn'));
    expect(screen.queryByTestId('zo-private-secret-console')).toBeNull();
    expect(container.innerHTML).not.toContain('astronaut');
    expect(JSON.stringify(store.get(PUBLIC_STORE_KEY, null))).not.toContain('astronaut');
  });

  it('SECURITY: dual-window Projector-Only mode renders read-only public display with zero teacher controls, and projector seats do not mutate state', () => {
    // First populate public state via host
    const { unmount } = render(
      <ZombieOutbreak
        ctx={makeCtx({ gid: 'g5' })}
        initialUnitId="u8"
        initialShowInstructions={false}
      />
    );
    unmount();

    // Now render Projector-Only window
    render(
      <ZombieOutbreak
        ctx={makeCtx({ gid: 'g5' })}
        initialUnitId="u8"
        projectorOnly={true}
      />
    );

    expect(screen.getByTestId('zo-projector-only-root')).toBeInTheDocument();
    expect(screen.getByTestId('zo-projector-display')).toBeInTheDocument();
    expect(screen.queryByTestId('zo-public-safe-teacher-controls')).toBeNull();
    expect(screen.queryByTestId('zo-private-secret-console')).toBeNull();

    // Clicking a projector seat tile does not start an encounter or mutate state
    fireEvent.click(screen.getByTestId('zo-projector-seat-1'));
    fireEvent.click(screen.getByTestId('zo-projector-seat-2'));
    expect(screen.queryByTestId('zo-active-arena')).toBeNull();
  });

  it('handles ineligible unit (g8/u1) with clear warning and unlocks game via one-click Grade Mix or confirmed Teacher Override', () => {
    render(
      <ZombieOutbreak
        ctx={makeCtx({ gid: 'g8', grade: 8 })}
        initialUnitId="u1"
        initialShowInstructions={false}
      />
    );

    // g8/u1 is practice_only in unit-only mode
    expect(screen.getByTestId('zo-ineligible-unit-warning')).toBeInTheDocument();
    expect(screen.getByTestId('zo-quick-start-btn')).toBeDisabled();

    // Switch to Grade Mix -> unlocks G8-B (Singapore, India, Italy)
    fireEvent.click(screen.getByTestId('zo-switch-grade-mix-btn'));
    expect(screen.queryByTestId('zo-ineligible-unit-warning')).toBeNull();
    expect(screen.getByTestId('zo-quick-start-btn')).not.toBeDisabled();
  });

  it('enforces Teacher Override preview and confirmation checkbox before unlocking an unsupported unit (g3/u1)', () => {
    render(
      <ZombieOutbreak
        ctx={makeCtx({ gid: 'g3', grade: 3 })}
        initialUnitId="u1"
        initialShowInstructions={false}
      />
    );

    expect(screen.getByTestId('zo-ineligible-unit-warning')).toBeInTheDocument();
    expect(screen.getByTestId('zo-quick-start-btn')).toBeDisabled();

    // Open Teacher Override in Secret Console
    fireEvent.click(screen.getByTestId('zo-open-override-btn'));
    expect(screen.getByTestId('zo-private-secret-console')).toBeInTheDocument();

    fireEvent.change(screen.getByTestId('zo-override-q-input'), {
      target: { value: 'Where are you from?' },
    });
    fireEvent.change(screen.getByTestId('zo-override-a-input'), {
      target: { value: 'I am from ___.' },
    });
    fireEvent.change(screen.getByTestId('zo-override-secret-input'), {
      target: { value: 'Japan' },
    });

    // Preview is shown, but start remains disabled until confirmed!
    expect(screen.getByTestId('zo-override-preview').textContent).toContain(
      'I am from Japan.'
    );
    expect(screen.getByTestId('zo-lock-and-start-btn')).toBeDisabled();

    // Confirm natural English -> unlocks start!
    fireEvent.click(screen.getByTestId('zo-override-confirm-checkbox'));
    expect(screen.getByTestId('zo-lock-and-start-btn')).not.toBeDisabled();

    fireEvent.click(screen.getByTestId('zo-lock-and-start-btn'));
    expect(screen.queryByTestId('zo-private-secret-console')).toBeNull();
    expect(screen.getByTestId('zo-public-question').textContent).toBe(
      'Where are you from?'
    );
  });

  it('runs complete classroom flow: Physical Janken, Tie replay, 3-outcome evaluation, Energy, Shield block, Infection, Undo, and Victory', () => {
    const finishSpy = vi.fn();
    render(
      <ZombieOutbreak
        ctx={makeCtx({ gid: 'g5', finish: finishSpy })}
        initialUnitId="u8"
        initialShowInstructions={false}
      />
    );

    // Start game (Seat #1 is secret Patient Zero zombie, Seats #2..#20 are human)
    fireEvent.click(screen.getByTestId('zo-quick-start-btn'));

    // 1. Start encounter between Seat #1 (secret zombie) and Seat #2 (human)
    fireEvent.change(screen.getByTestId('zo-select-seat-a'), { target: { value: '1' } });
    fireEvent.change(screen.getByTestId('zo-select-seat-b'), { target: { value: '2' } });
    fireEvent.click(screen.getByTestId('zo-start-encounter-btn'));
    expect(screen.getByTestId('zo-active-arena')).toBeInTheDocument();

    // 2. Test Janken Tie and Replay
    fireEvent.click(screen.getByTestId('zo-janken-tie'));
    expect(screen.getByTestId('zo-tie-banner')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('zo-janken-replay'));
    expect(screen.queryByTestId('zo-tie-banner')).toBeNull();

    // 3. Human (Seat #2) wins Physical Janken 3 times to earn 3 Survival Energy for a Shield
    for (let round = 0; round < 3; round++) {
      if (round > 0) {
        fireEvent.click(screen.getByTestId('zo-start-encounter-btn'));
      }
      fireEvent.click(screen.getByTestId('zo-janken-win-b')); // Seat #2 wins Janken and answers
      fireEvent.click(screen.getByTestId('zo-eval-q-correct'));
      fireEvent.click(screen.getByTestId('zo-eval-a-correct'));
      fireEvent.click(screen.getByTestId('zo-close-encounter-btn'));
    }

    // Select Seat #2 in Power-Up Shop -> verify 3 Survival Energy -> Buy & Activate Shield
    fireEvent.change(screen.getByTestId('zo-shop-seat-select'), { target: { value: '2' } });
    expect(screen.getByTestId('zo-shop-seat-energy').textContent).toContain(
      'Survival Energy: 3'
    );
    fireEvent.click(screen.getByTestId('zo-buy-shield'));
    fireEvent.click(screen.getByTestId('zo-activate-shield'));

    // Projector Seat #2 now displays the visible 🛡️ Shield badge
    expect(screen.getByTestId('zo-projector-seat-2').textContent).toContain('🛡️');

    // 4. Encounter where Zombie (Seat #1) wins Janken and speaks Zombie Word -> Shield blocks infection!
    fireEvent.click(screen.getByTestId('zo-start-encounter-btn'));
    fireEvent.click(screen.getByTestId('zo-janken-win-a')); // Seat #1 (Zombie) wins Janken
    fireEvent.click(screen.getByTestId('zo-eval-q-correct'));
    fireEvent.click(screen.getByTestId('zo-eval-a-correct'));

    expect(screen.getByTestId('zo-encounter-outcome').textContent).toContain(
      'SHIELD DEFLECTED'
    );
    expect(
      screen.getByTestId('zo-projector-seat-2').getAttribute('data-display-role')
    ).toBe('human');
    // Seat #1 is now revealed_zombie because they spoke the Zombie Word
    expect(
      screen.getByTestId('zo-projector-seat-1').getAttribute('data-display-role')
    ).toBe('revealed_zombie');
    fireEvent.click(screen.getByTestId('zo-close-encounter-btn'));

    // 5. Next encounter: Seat #2 (shield now consumed) faces Seat #1 (Zombie) -> Seat #1 wins Janken -> Seat #2 is infected!
    fireEvent.click(screen.getByTestId('zo-start-encounter-btn'));
    fireEvent.click(screen.getByTestId('zo-janken-win-a'));
    fireEvent.click(screen.getByTestId('zo-eval-q-correct'));
    fireEvent.click(screen.getByTestId('zo-eval-a-correct'));

    expect(screen.getByTestId('zo-encounter-outcome').textContent).toContain('OUTBREAK!');
    expect(
      screen.getByTestId('zo-projector-seat-2').getAttribute('data-display-role')
    ).toBe('revealed_zombie');

    // 6. Test Undo -> restores Seat #2 back to human!
    fireEvent.click(screen.getByTestId('zo-undo-btn'));
    expect(
      screen.getByTestId('zo-projector-seat-2').getAttribute('data-display-role')
    ).toBe('human');

    // 7. Test Finish & Save Stars
    fireEvent.click(screen.getByTestId('zo-finish-game-btn'));
    expect(finishSpy).toHaveBeenCalledTimes(1);
  });

  it('tests Cloak avoidance, Freeze, Antidote cure, Zombie Outbreak power-ups, Teacher Control Lock, and Victory banner in UI', () => {
    render(
      <ZombieOutbreak
        ctx={makeCtx({ gid: 'g5' })}
        initialUnitId="u8"
        initialShowInstructions={false}
      />
    );

    // Set class size to 4 students, open private console, lock & start
    fireEvent.change(screen.getByTestId('zo-student-count-input'), {
      target: { value: '4' },
    });
    fireEvent.click(screen.getByTestId('zo-toggle-private-console'));
    fireEvent.click(screen.getByTestId('zo-lock-and-start-btn'));

    // Test Teacher Control Lock toggle
    fireEvent.click(screen.getByTestId('zo-toggle-lock-controls'));
    expect(screen.queryByTestId('zo-public-safe-teacher-controls')).toBeNull();
    fireEvent.click(screen.getByTestId('zo-toggle-lock-controls'));
    expect(screen.getByTestId('zo-public-safe-teacher-controls')).toBeInTheDocument();

    // Earn Survival Energy for Seat #2 & #3 via Human-vs-Human dialogues (5 rounds -> 5 ⚡ each)
    fireEvent.change(screen.getByTestId('zo-select-seat-a'), { target: { value: '2' } });
    fireEvent.change(screen.getByTestId('zo-select-seat-b'), { target: { value: '3' } });
    for (let i = 0; i < 5; i++) {
      fireEvent.click(screen.getByTestId('zo-start-encounter-btn'));
      fireEvent.click(screen.getByTestId('zo-janken-win-a'));
      fireEvent.click(screen.getByTestId('zo-eval-q-correct'));
      fireEvent.click(screen.getByTestId('zo-eval-a-correct'));
      fireEvent.click(screen.getByTestId('zo-close-encounter-btn'));
    }

    // Seat #2 buys & activates Cloak (4 ⚡)
    fireEvent.change(screen.getByTestId('zo-shop-seat-select'), { target: { value: '2' } });
    fireEvent.click(screen.getByTestId('zo-buy-cloak'));
    fireEvent.click(screen.getByTestId('zo-activate-cloak'));

    // Attempt encounter Seat #2 (cloaked human) vs Seat #1 (zombie) -> avoided!
    fireEvent.change(screen.getByTestId('zo-select-seat-a'), { target: { value: '2' } });
    fireEvent.change(screen.getByTestId('zo-select-seat-b'), { target: { value: '1' } });
    fireEvent.click(screen.getByTestId('zo-start-encounter-btn'));
    expect(screen.queryByTestId('zo-active-arena')).toBeNull();
    expect(screen.getByTestId('zo-status-banner').textContent).toContain('Cloak Activated');

    // Next attempt starts normally; Seat #1 (Alpha Zombie) wins Janken & infects Seat #2 (+2 ☣️ Outbreak Energy)
    fireEvent.click(screen.getByTestId('zo-start-encounter-btn'));
    fireEvent.click(screen.getByTestId('zo-janken-win-b')); // Seat #1 is Player B
    fireEvent.click(screen.getByTestId('zo-eval-q-correct'));
    fireEvent.click(screen.getByTestId('zo-eval-a-correct'));
    fireEvent.click(screen.getByTestId('zo-close-encounter-btn'));
    expect(
      screen.getByTestId('zo-projector-seat-2').getAttribute('data-display-role')
    ).toBe('revealed_zombie');

    // Seat #3 (Human with 5 ⚡) buys & activates Antidote on Seat #2 (secondary zombie) -> cured back to human!
    fireEvent.change(screen.getByTestId('zo-shop-seat-select'), { target: { value: '3' } });
    fireEvent.change(screen.getByTestId('zo-target-zombie-select'), { target: { value: '2' } });
    fireEvent.click(screen.getByTestId('zo-buy-antidote'));
    fireEvent.click(screen.getByTestId('zo-activate-antidote'));
    expect(
      screen.getByTestId('zo-projector-seat-2').getAttribute('data-display-role')
    ).toBe('human');

    // Now infect all 3 humans (#2, #3, #4) to trigger Total Zombie Outbreak Victory banner!
    for (const humanId of ['2', '3', '4']) {
      fireEvent.change(screen.getByTestId('zo-select-seat-a'), { target: { value: '1' } });
      fireEvent.change(screen.getByTestId('zo-select-seat-b'), { target: { value: humanId } });
      fireEvent.click(screen.getByTestId('zo-start-encounter-btn'));
      fireEvent.click(screen.getByTestId('zo-janken-win-a'));
      fireEvent.click(screen.getByTestId('zo-eval-q-correct'));
      fireEvent.click(screen.getByTestId('zo-eval-a-correct'));
      fireEvent.click(screen.getByTestId('zo-close-encounter-btn'));
    }

    expect(screen.getByTestId('zo-victory-banner').textContent).toContain(
      'TOTAL ZOMBIE OUTBREAK'
    );
  });

  it('displays friendly power-up labels (never raw snake_case IDs) and immediately syncs newly opened/refreshed Projector windows', () => {
    expect(formatPowerUpLabel('zombie_roar')).toBe('🦖 Zombie Roar');
    expect(formatPowerUpLabel('spore_cloud')).toBe('🌫️ Spore Cloud');
    expect(formatPowerUpLabel('outbreak_rush')).toBe('⚡ Outbreak Rush');
    expect(formatPowerUpLabel('shield')).toBe('🛡️ Shield');

    const { unmount } = render(
      <ZombieOutbreak
        ctx={makeCtx({ gid: 'g5' })}
        initialUnitId="u8"
        initialShowInstructions={false}
      />
    );

    // Rename Seat #1 to "Haruka" and start game
    fireEvent.click(screen.getByTestId('zo-toggle-private-console'));
    fireEvent.change(screen.getByTestId('zo-rename-input'), {
      target: { value: 'Haruka' },
    });
    fireEvent.click(screen.getByTestId('zo-rename-submit'));
    fireEvent.click(screen.getByTestId('zo-lock-and-start-btn'));

    // Seat #1 (Alpha Zombie) wins 2 encounters to earn 4 Outbreak Energy and become revealed_zombie
    for (const targetId of ['2', '3']) {
      fireEvent.change(screen.getByTestId('zo-select-seat-a'), { target: { value: '1' } });
      fireEvent.change(screen.getByTestId('zo-select-seat-b'), { target: { value: targetId } });
      fireEvent.click(screen.getByTestId('zo-start-encounter-btn'));
      fireEvent.click(screen.getByTestId('zo-janken-win-a'));
      fireEvent.click(screen.getByTestId('zo-eval-q-correct'));
      fireEvent.click(screen.getByTestId('zo-eval-a-correct'));
      fireEvent.click(screen.getByTestId('zo-close-encounter-btn'));
    }

    // Buy Zombie Roar (3 ☣️) for Seat #1 and verify friendly label in inventory badge & activate button
    fireEvent.change(screen.getByTestId('zo-shop-seat-select'), { target: { value: '1' } });
    fireEvent.click(screen.getByTestId('zo-buy-zombie_roar'));
    expect(screen.getByTestId('zo-shop-seat-inventory').textContent).toContain(
      '🦖 Zombie Roar'
    );
    expect(screen.getByTestId('zo-shop-seat-inventory').textContent).not.toContain(
      'zombie_roar'
    );
    expect(screen.getByTestId('zo-activate-zombie_roar').textContent).toContain(
      '✨ Activate 🦖 Zombie Roar'
    );

    unmount();

    // Open a newly refreshed Projector-Only window -> immediately displays latest public state ("Haruka", 2 stars, revealed_zombie) with zero secrets
    const { container } = render(
      <ZombieOutbreak
        ctx={makeCtx({ gid: 'g5' })}
        initialUnitId="u8"
        projectorOnly={true}
      />
    );
    const projSeat1 = screen.getByTestId('zo-projector-seat-1');
    expect(projSeat1.textContent).toContain('Haruka');
    expect(projSeat1.textContent).toContain('⭐ 2');
    expect(projSeat1.getAttribute('data-display-role')).toBe('revealed_zombie');
    expect(container.innerHTML).not.toContain('artist');
    expect(container.innerHTML).not.toContain('isPatientZero');
  });

  it('supports editable student counts (20, 32, 40, 60, 100), validates invalid input, updates infection %, and locks during active round with safe reset', () => {
    render(
      <ZombieOutbreak
        ctx={makeCtx({ gid: 'g5' })}
        initialUnitId="u8"
        initialShowInstructions={false}
      />
    );

    const countInput = screen.getByTestId('zo-student-count-input') as HTMLInputElement;
    const grid = () => screen.getByTestId('zo-seating-grid');

    // Default 20 seats, 1 Patient Zero -> round(1/20 * 100) = 5%
    expect(countInput.value).toBe('20');
    expect(grid().getAttribute('data-seat-count')).toBe('20');
    expect(grid().querySelectorAll('.zo-seat').length).toBe(20);
    expect(screen.getByTestId('zo-projector-display').textContent).toContain('5% Infected');

    // Test 32, 40, 60, and 100 students
    const cases: [number, number][] = [
      [32, Math.round((1 / 32) * 100)],
      [40, Math.round((1 / 40) * 100)],
      [60, Math.round((1 / 60) * 100)],
      [100, Math.round((1 / 100) * 100)],
    ];
    for (const [count, expectedPct] of cases) {
      fireEvent.change(countInput, { target: { value: String(count) } });
      expect(screen.queryByTestId('zo-student-count-error')).toBeNull();
      expect(grid().getAttribute('data-seat-count')).toBe(String(count));
      expect(grid().querySelectorAll('.zo-seat').length).toBe(count);
      expect(screen.getByTestId('zo-select-seat-a').querySelectorAll('option').length).toBe(count);
      expect(screen.getByTestId('zo-select-seat-b').querySelectorAll('option').length).toBe(count);
      expect(screen.getByTestId('zo-projector-display').textContent).toContain(
        `${expectedPct}% Infected`
      );
    }

    // Invalid inputs (0, negative, decimal, <2) show error and preserve last valid roster (100)
    for (const bad of ['0', '-5', '12.5', '1', '']) {
      fireEvent.change(countInput, { target: { value: bad } });
      expect(screen.getByTestId('zo-student-count-error')).toBeInTheDocument();
      expect(screen.getByTestId('zo-quick-start-btn')).toBeDisabled();
      expect(grid().querySelectorAll('.zo-seat').length).toBe(100);
    }

    // Set valid 32 and start round -> locks student count input
    fireEvent.change(countInput, { target: { value: '32' } });
    expect(screen.queryByTestId('zo-student-count-error')).toBeNull();
    fireEvent.click(screen.getByTestId('zo-quick-start-btn'));
    expect(countInput).toBeDisabled();
    expect(screen.getByTestId('zo-student-count-locked')).toBeInTheDocument();

    // Safe reset unlocks class size editing again
    fireEvent.click(screen.getByTestId('zo-reset-for-count-btn'));
    expect(countInput).not.toBeDisabled();
    fireEvent.change(countInput, { target: { value: '40' } });
    expect(grid().querySelectorAll('.zo-seat').length).toBe(40);
  });

  it('displays bilingual EN+JA student instructions before entering the game, leaks zero secrets, and lets users revisit instructions', () => {
    const { container } = render(
      <ZombieOutbreak ctx={makeCtx({ gid: 'g5' })} initialUnitId="u8" />
    );

    // Shown by default before entering the game
    const intro = screen.getByTestId('zo-instructions-screen');
    expect(intro).toBeInTheDocument();
    expect(screen.queryByTestId('zo-projector-display')).toBeNull();

    // All 5 bilingual Student Game Guide sections present
    const sec1 = screen.getByTestId('zo-guide-sec-1');
    const sec2 = screen.getByTestId('zo-guide-sec-2');
    const sec3 = screen.getByTestId('zo-guide-sec-3');
    const sec4 = screen.getByTestId('zo-guide-sec-4');
    const sec5 = screen.getByTestId('zo-guide-sec-5');

    expect(sec1.textContent).toContain('What is Zombie Outbreak?');
    expect(sec1.textContent).toContain('ゾンビ・アウトブレイクってなに？');

    // Section 2 — separate Patient Zero and Alpha Zombie cards
    expect(sec2.textContent).toContain('Meet the Special Zombies');
    expect(sec2.textContent).toContain('とくべつなゾンビを知ろう');
    const pzCard = screen.getByTestId('zo-card-patient-zero');
    const alphaCard = screen.getByTestId('zo-card-alpha-zombie');
    expect(pzCard.textContent).toContain('Patient Zero');
    expect(pzCard.textContent).toContain('ペイシェント・ゼロ');
    expect(alphaCard.textContent).toContain('Alpha Zombie');
    expect(alphaCard.textContent).toContain('アルファ・ゾンビ');
    expect(alphaCard.textContent).toContain('+2 ☣️');

    // Section 3 — all 3 game modes
    expect(sec3.textContent).toContain('Choose Your Game Mode');
    expect(sec3.textContent).toContain('ゲームモードをえらぼう');
    expect(sec3.textContent).toContain('Classic Outbreak');
    expect(sec3.textContent).toContain('Antidote Challenge');
    expect(sec3.textContent).toContain('Score Attack');

    // Section 4 — energy & Power-Up Shop workflow
    expect(sec4.textContent).toContain('Earn Energy & Use the Power-Up Shop');
    expect(sec4.textContent).toContain('エネルギーをためてショップを使おう');
    expect(sec4.textContent).toContain('Language Stars');
    expect(sec4.textContent).toContain('Survival Energy');
    expect(sec4.textContent).toContain('Outbreak Energy');

    // Section 5 — mode-by-mode How to Win table
    expect(sec5.textContent).toContain('How to Win');
    expect(sec5.textContent).toContain('勝ち方（モード別）');
    expect(sec5.textContent).toContain('Classic Outbreak');
    expect(sec5.textContent).toContain('Antidote Challenge');
    expect(sec5.textContent).toContain('Score Attack');

    // Full-width bilingual Power-Up Guide with all 7 code-verified powers & costs
    const guide = screen.getByTestId('zo-powerup-guide');
    expect(guide).toBeInTheDocument();
    expect(guide.textContent).toContain('POWER-UP GUIDE');
    expect(guide.textContent).toContain('パワーアップガイド');
    expect(guide.textContent).toContain('Shield');
    expect(guide.textContent).toContain('3 ⚡ Survival Energy');
    expect(guide.textContent).toContain('Cloak');
    expect(guide.textContent).toContain('4 ⚡ Survival Energy');
    expect(guide.textContent).toContain('Antidote');
    expect(guide.textContent).toContain('Freeze');
    expect(guide.textContent).toContain('5 ⚡ Survival Energy');
    expect(guide.textContent).toContain('Roar');
    expect(guide.textContent).toContain('3 ☣️ Outbreak Energy');
    expect(guide.textContent).toContain('Spore Cloud');
    expect(guide.textContent).toContain('4 ☣️ Outbreak Energy');
    expect(guide.textContent).toContain('Outbreak Rush');
    expect(guide.textContent).toContain('5 ☣️ Outbreak Energy');

    // SECURITY: zero secret info leaked on instructions screen
    expect(container.innerHTML).not.toContain('secret_zombie');
    expect(container.innerHTML).not.toContain('isPatientZero');
    expect(container.innerHTML).not.toContain('isAlpha');
    expect(container.innerHTML).not.toContain('artist');

    // Click START GAME -> enters the game
    fireEvent.click(screen.getByTestId('zo-intro-start-btn'));
    expect(screen.queryByTestId('zo-instructions-screen')).toBeNull();
    expect(screen.getByTestId('zo-projector-display')).toBeInTheDocument();

    // Revisit instructions anytime without losing state
    fireEvent.click(screen.getByTestId('zo-open-instructions-btn'));
    expect(screen.getByTestId('zo-instructions-screen')).toBeInTheDocument();
    expect(screen.getByTestId('zo-intro-start-btn').textContent).toContain('Back to Game');
    fireEvent.click(screen.getByTestId('zo-intro-start-btn'));
    expect(screen.getByTestId('zo-projector-display')).toBeInTheDocument();
  });

  it('supports adjustable timer presets (3, 5, 7, 10 min) and custom duration, locks during round, pauses/resumes accurately, ends game at 0:00, and resets cleanly', () => {
    vi.useFakeTimers();
    try {
      render(
        <ZombieOutbreak
          ctx={makeCtx({ gid: 'g5' })}
          initialUnitId="u8"
          initialShowInstructions={false}
        />
      );

      const timerDisplay = () => screen.getByLabelText('Countdown timer').textContent;
      const customInput = screen.getByTestId('zo-timer-custom-input') as HTMLInputElement;

      // Default 5:00
      expect(timerDisplay()).toContain('5:00');
      expect(customInput.value).toBe('5');

      // Test presets 3, 7, 10 min
      fireEvent.click(screen.getByTestId('zo-timer-preset-3'));
      expect(timerDisplay()).toContain('3:00');
      fireEvent.click(screen.getByTestId('zo-timer-preset-7'));
      expect(timerDisplay()).toContain('7:00');
      fireEvent.click(screen.getByTestId('zo-timer-preset-10'));
      expect(timerDisplay()).toContain('10:00');

      // Invalid custom durations rejected
      for (const bad of ['0', '-2', '2.5']) {
        fireEvent.change(customInput, { target: { value: bad } });
        expect(screen.getByTestId('zo-timer-error')).toBeInTheDocument();
        expect(screen.getByTestId('zo-quick-start-btn')).toBeDisabled();
      }

      // Set short custom duration: 1 min (1:00)
      fireEvent.change(customInput, { target: { value: '1' } });
      expect(screen.queryByTestId('zo-timer-error')).toBeNull();
      expect(timerDisplay()).toContain('1:00');

      // Start round -> timer controls locked
      fireEvent.click(screen.getByTestId('zo-quick-start-btn'));
      expect(customInput).toBeDisabled();
      expect(screen.getByTestId('zo-timer-preset-3')).toBeDisabled();

      // Advance 10s -> 0:50
      act(() => {
        vi.advanceTimersByTime(10000);
      });
      expect(timerDisplay()).toContain('0:50');

      // Pause -> advance 10s -> still 0:50
      fireEvent.click(screen.getByTestId('zo-pause-btn'));
      act(() => {
        vi.advanceTimersByTime(10000);
      });
      expect(timerDisplay()).toContain('0:50');

      // Resume -> advance remaining 50s -> reaches 0:00 & triggers Humanity Victory!
      fireEvent.click(screen.getByTestId('zo-pause-btn'));
      act(() => {
        vi.advanceTimersByTime(50000);
      });
      expect(timerDisplay()).toContain('0:00');
      expect(screen.getByTestId('zo-victory-banner').textContent).toContain(
        'HUMANITY SURVIVED CLASSROOM LOCKDOWN!'
      );

      // Reset -> restores selected 1:00 and unlocks timer controls
      fireEvent.click(screen.getByTestId('zo-restart-btn'));
      expect(timerDisplay()).toContain('1:00');
      expect(customInput).not.toBeDisabled();

      // Can switch back to 5 min
      fireEvent.click(screen.getByTestId('zo-timer-preset-5'));
      expect(timerDisplay()).toContain('5:00');
    } finally {
      vi.useRealTimers();
    }
  });

  it('shows a friendly waiting banner in Projector-Only mode when no teacher game is active, and includes bilingual Power-Up Shop help in Teacher Controls', () => {
    store.del(PUBLIC_STORE_KEY);
    const { unmount } = render(
      <ZombieOutbreak
        ctx={makeCtx({ gid: 'g5' })}
        initialUnitId="u8"
        projectorOnly={true}
      />
    );
    expect(screen.getByTestId('zo-projector-waiting')).toBeInTheDocument();
    expect(screen.getByTestId('zo-projector-waiting').textContent).toContain(
      'Waiting for Teacher Console'
    );
    unmount();

    render(
      <ZombieOutbreak
        ctx={makeCtx({ gid: 'g5' })}
        initialUnitId="u8"
        initialShowInstructions={false}
      />
    );
    const shopHelp = screen.getByTestId('zo-shop-help');
    expect(shopHelp).toBeInTheDocument();
    expect(shopHelp.textContent).toContain('ショップのつかいかた');
    expect(shopHelp.textContent).toContain('Max 2 items');
  });
});
