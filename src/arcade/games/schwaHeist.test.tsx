import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import {
  buildFinalHeistCase,
  buildImpostorRound,
  buildSchwaCurriculumBank,
  buildSpellingDisguiseRound,
  filterSchwaBank,
  getDetectiveRank,
} from './schwaBank';
import { SchwaHeist } from './SchwaHeist';
import { GAME_META } from './meta';
import type { GameCtx } from './types';

const MOCK_LOCKS = {
  teacher: true,
  rows: [] as unknown[],
  isOpen: () => true,
};

vi.mock('../lib/locks', () => ({
  useLocks: () => MOCK_LOCKS,
}));

vi.mock('../lib/speech', () => ({
  say: vi.fn(),
  stopSpeech: vi.fn(),
}));

vi.mock('../lib/sfx', () => ({
  sfx: { good: vi.fn(), bad: vi.fn(), coin: vi.fn(), tick: vi.fn() },
}));

afterEach(() => {
  cleanup();
  localStorage.clear();
});

function makeCtx(overrides: Partial<GameCtx> = {}): GameCtx {
  return {
    gid: 'g6',
    grade: 6,
    pool: [],
    all: [],
    sents: [],
    choice: 'pic',
    tv: false,
    relax: false,
    speech: false,
    color: '#8b5cf6',
    finish: vi.fn(),
    record: vi.fn(),
    ...overrides,
  };
}

describe('👻 THE SCHWA HEIST — Full-Curriculum Word Bank & Pronunciation Accuracy', () => {
  it('indexes all 7 curriculum grades (G3–G9), deduplicates with full provenance, and never silently classifies missing words as NO_SCHWA', () => {
    const bank = buildSchwaCurriculumBank({ useTeacherEdits: false });

    // All 7 grades represented
    const gids = new Set(bank.entries.flatMap((e) => e.gids));
    expect(['g3', 'g4', 'g5', 'g6', 'g7', 'g8', 'g9'].every((g) => gids.has(g as never))).toBe(true);

    // Exact coverage accounting (after auditing supplementary entries & downgrading ambiguous loanwords/compounds)
    expect(bank.stats.totalRawEntries).toBe(2823);
    expect(bank.stats.uniqueEntries).toBe(1601);
    expect(bank.stats.confirmedSchwa).toBe(477);
    expect(bank.stats.noSchwa).toBe(735);
    expect(bank.stats.needsReview).toBe(6);
    expect(bank.stats.phrases).toBe(383);
    expect(
      bank.stats.confirmedSchwa + bank.stats.noSchwa + bank.stats.needsReview + bank.stats.phrases,
    ).toBe(bank.stats.uniqueEntries);

    // Duplicate words preserve multi-grade/unit provenance
    const apple = bank.byKey['apple']!;
    expect(apple.locations.length).toBeGreaterThan(1);
    expect(apple.gids.length).toBeGreaterThan(1);

    // Missing/ambiguous Japanese loanwords & non-headword compounds are honestly NEEDS_REVIEW (never NO_SCHWA)
    for (const w of ['hirosaki', 'kendo', 'soba', 'ramen', 'tempura', 'overhunting']) {
      expect(bank.byKey[w]?.status).toBe('NEEDS_REVIEW');
    }
  });

  it('passes all mandatory pronunciation verifications: BANANA, BREAKFAST, COMPUTER (plain vs rhotic /ɚ/), JAPAN, AMERICA (medial /ɪ/ NOT schwa), HAPPY', () => {
    const bank = buildSchwaCurriculumBank({ useTeacherEdits: false });

    // BREAKFAST: 1 plain schwa — A in FAST (index 1), strong index 0
    const breakfast = bank.byKey['breakfast']!;
    expect(breakfast.status).toBe('CONFIRMED_SCHWA');
    expect(breakfast.syllableCount).toBe(2);
    expect(breakfast.strongIndex).toBe(0);
    expect(breakfast.plainSchwaIndices).toEqual([1]);
    expect(breakfast.rhoticSchwaIndices).toEqual([]);
    expect(breakfast.schwaIndices).toEqual([1]);
    expect(breakfast.schwaLetters).toEqual([{ index: 1, letter: 'A', chunk: 'fast', isRhotic: false }]);

    // BANANA: 2 plain schwas (indices 0 & 2), strong index 1
    const banana = bank.byKey['banana']!;
    expect(banana.status).toBe('CONFIRMED_SCHWA');
    expect(banana.syllableCount).toBe(3);
    expect(banana.strongIndex).toBe(1);
    expect(banana.plainSchwaIndices).toEqual([0, 2]);
    expect(banana.rhoticSchwaIndices).toEqual([]);
    expect(banana.schwaIndices).toEqual([0, 2]);

    // COMPUTER: index 0 = plain schwa /ə/ (O in com); index 2 = American r-colored /ɚ/ (E in ter)
    const computer = bank.byKey['computer']!;
    expect(computer.status).toBe('CONFIRMED_SCHWA');
    expect(computer.plainSchwaIndices).toEqual([0]);
    expect(computer.rhoticSchwaIndices).toEqual([2]);
    expect(computer.schwaIndices).toEqual([0, 2]);
    expect(computer.schwaLetters).toEqual([
      { index: 0, letter: 'O', chunk: 'com', isRhotic: false },
      { index: 2, letter: 'E', chunk: 'ter', isRhotic: true },
    ]);

    // JAPAN: 1 plain schwa (index 0)
    const japan = bank.byKey['japan']!;
    expect(japan.status).toBe('CONFIRMED_SCHWA');
    expect(japan.plainSchwaIndices).toEqual([0]);
    expect(japan.schwaIndices).toEqual([0]);

    // AMERICA: /əˈmɛrɪkə/ -> indices 0 & 3 are plain schwas; index 1 is primary stress; index 2 ("i") is weak /ɪ/, NOT schwa!
    const america = bank.byKey['america']!;
    expect(america.status).toBe('CONFIRMED_SCHWA');
    expect(america.syllableCount).toBe(4);
    expect(america.strongIndex).toBe(1);
    expect(america.plainSchwaIndices).toEqual([0, 3]);
    expect(america.schwaIndices).toEqual([0, 3]);
    expect(america.weakNonSchwaIndices).toEqual([2]);

    // HAPPY: weak final /i/, NOT schwa!
    const happy = bank.byKey['happy']!;
    expect(happy.status).toBe('NO_SCHWA');
    expect(happy.schwaIndices).toEqual([]);
    expect(happy.weakNonSchwaIndices).toEqual([1]);

    // Orthographic grapheme alignment: "-tion" maps schwa to O (not I)
    const infoWord = bank.byKey['information']!;
    expect(infoWord.schwaLetters.some((x) => x.chunk === 'tion' && x.letter === 'O')).toBe(true);
  });

  it('respects grade/unit locks, ES/JHS filters, all 4 mode generators, detective ranks, and GAME_META ghost ID', () => {
    // Lock filter only allows g3/u1 -> bank should not leak g9 words
    const lockedBank = buildSchwaCurriculumBank({
      useTeacherEdits: false,
      isUnitOpen: (gid, uid) => gid === 'g3' && uid === 'u1',
    });
    expect(lockedBank.entries.every((e) => e.gids.every((g) => g === 'g3'))).toBe(true);
    expect(lockedBank.byKey['international']).toBeUndefined();

    // ES & JHS filtering
    const full = buildSchwaCurriculumBank({ useTeacherEdits: false });
    const esOnly = filterSchwaBank(full, { scope: 'ALL_ES', currentGid: 'g3' });
    const jhsOnly = filterSchwaBank(full, { scope: 'ALL_JHS', currentGid: 'g7' });
    expect(esOnly.every((e) => e.isES)).toBe(true);
    expect(jhsOnly.every((e) => e.isJHS)).toBe(true);

    // Mode 2, 3, 4 generators return valid rounds
    expect(buildSpellingDisguiseRound(full.entries)?.words.length).toBeGreaterThanOrEqual(3);
    expect(buildImpostorRound(full.entries)?.options.length).toBe(4);
    expect(buildFinalHeistCase(full.entries, 0)?.candidates.length).toBe(4);

    // Detective ranks progress cleanly
    expect(getDetectiveRank(0).title).toBe('Junior Detective');
    expect(getDetectiveRank(500).title).toBe('Schwa Expert');

    // Existing internal ID 'ghost' preserved with new visible name 'The Schwa Heist'
    const ghostMeta = GAME_META.find((m) => m.id === 'ghost');
    expect(ghostMeta?.name).toBe('The Schwa Heist');
  });
});

describe('👻 THE SCHWA HEIST — Playable UI & All Modes', () => {
  it('plays opening Vowel Laboratory scene, Sound Crime Scene, Spelling Disguise, Catch the Impostor, Final Heist & Word Library', () => {
    const ctx = makeCtx();
    render(<SchwaHeist ctx={ctx} />);

    // Opening scene renders with A-E-I-O-U lineup and core formula
    expect(screen.getByTestId('sh-intro')).toBeInTheDocument();
    expect(screen.getByTestId('sh-secret-formula')).toBeInTheDocument();

    // Claim badge & enter main detective hub
    fireEvent.click(screen.getByTestId('sh-start-mission'));
    expect(screen.getByTestId('sh-root')).toBeInTheDocument();
    expect(screen.getByTestId('sh-view-crime')).toBeInTheDocument();

    // Listen-before-you-see prediction box shown first, then reveal spelling blocks
    expect(screen.getByTestId('sh-predict-box')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('sh-reveal-spelling'));
    expect(screen.getByTestId('sh-blocks-area')).toBeInTheDocument();

    // Switch curriculum scopes & ES/JHS modes
    fireEvent.click(screen.getByTestId('sh-scope-ALL_GRADES'));
    fireEvent.click(screen.getByTestId('sh-level-jhs'));
    expect(screen.getByTestId('sh-root')).toHaveAttribute('data-level', 'jhs');

    // Mode 2: Spelling Disguise
    fireEvent.click(screen.getByTestId('sh-mode-disguise'));
    expect(screen.getByTestId('sh-view-disguise')).toBeInTheDocument();

    // Mode 3: Catch the Impostor
    fireEvent.click(screen.getByTestId('sh-mode-impostor'));
    expect(screen.getByTestId('sh-view-impostor')).toBeInTheDocument();

    // Mode 4: The Final Heist
    fireEvent.click(screen.getByTestId('sh-mode-heist'));
    expect(screen.getByTestId('sh-view-heist')).toBeInTheDocument();

    // Mode 5: Searchable Full-Curriculum Word Library
    fireEvent.click(screen.getByTestId('sh-mode-library'));
    expect(screen.getByTestId('sh-view-library')).toBeInTheDocument();
    fireEvent.change(screen.getByTestId('sh-lib-search'), { target: { value: 'breakfast' } });
    expect(screen.getByTestId('sh-lib-item-breakfast')).toBeInTheDocument();
    fireEvent.change(screen.getByTestId('sh-lib-search'), { target: { value: 'happy' } });
    expect(screen.getByTestId('sh-lib-item-happy')).toBeInTheDocument();
  });
});
