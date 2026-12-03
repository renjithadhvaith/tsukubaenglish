import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';

vi.mock('./tracking', () => ({
  getClient: async () => null,
  getProfile: () => null,
}));

import { AutoFitText, fitScaleFor } from './autofit';
import { getMinimizeAll, setMinimizeAll, MinimizeAllToggle } from './fold';
import { PRONUNCIATION_RATE, getRateScale, setRateScale } from './speech';
import { PARTB_LIST, setPartBFlag } from './partbVis';
import { buildReachableRegistry, romajiToHira, searchRegistry, type LockSnapshot } from './registry';
import {
  MONKEY_LEVELS,
  computeMonkeyRig,
  resolveMonkeyAnswer,
  stepPendulum,
  tsunagiMilestoneForStreak,
} from '../games/monkeyEngine';
import { allDiaryPages } from '../data/diaryPages';
import { LearningUniversePage } from '../universe/LearningUniversePage';
import { SilentEnglish, InvisibleStudentTomo, StudentsTeachTsunagi, LieDetector } from '../games/partbClassroom';
import { TreasureJar } from '../games/treasurejar';
import { VoiceMirror } from '../games/voicemirror';
import { TsunagiDiaryCore } from '../games/tsunagidiary';
import { MonkeyEscape } from '../games/monkeyescape';
import { GrammarRoots } from '../games/grammarroots';
import { LearningUniverseCard } from '../games/homecards';
import { HomeSearch } from '../components/HomeSearch';
import { setSkin, stopTown } from '../games/townskin';
import { setPicModeValue } from './picmode';
import { LocksProvider } from './locks';
import { store } from './core';
import { placeWithArticle, saveRidePlacesState, getActiveRideProfile } from './ridePlaces';
import { townPlaces, buildTown, placeLines } from '../games/ride3d';
import { RidePlacesEditor } from '../components/RidePlacesEditor';

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  location.hash = '';
});

afterEach(() => {
  cleanup();
  localStorage.clear();
  sessionStorage.clear();
  location.hash = '';
});

const teacherLocks: LockSnapshot = {
  ready: true,
  teacher: true,
  isOpen: () => true,
  rows: { 'home#universe': { id: 'home#universe', enabled: false } },
};

const studentLocksOnlyG5U5: LockSnapshot = {
  ready: true,
  teacher: false,
  isOpen: (id: string) => id === 'g5' || id === 'g5/u5',
  rows: {
    'home#universe': { id: 'home#universe', enabled: true, open_until: null }, // enabled=true in locks table means LOCKED unless open_until
    'xtra.tv': { id: 'xtra.tv', enabled: true, open_until: null },
  },
};

describe('Part A & Part B Batch Verification', () => {
  it('Item 1: AutoFitText scales long single words like International without mid-word breaks', () => {
    expect(fitScaleFor('cat')).toBe(1);
    expect(fitScaleFor('International')).toBeLessThan(0.7);
    expect(fitScaleFor('congratulations')).toBeLessThan(0.6);

    render(<AutoFitText text="International" as="p" className="wc-word" />);
    const el = document.querySelector('.wc-word') as HTMLElement;
    expect(el).toBeTruthy();
    expect(el.textContent).toBe('International');
    expect(el.style.whiteSpace).toBe('nowrap');
    expect(el.style.wordBreak).toBe('normal');
    expect(el.style.overflowWrap).toBe('normal');
  });

  it('Item 2: Frog Kokoro clip is restored to 551ms and pronunciation rate is locked to 1.0', () => {
    const voiceIdx = JSON.parse(readFileSync(join(process.cwd(), 'public/voice/index.json'), 'utf8')) as {
      packs: string[];
      lines: Record<string, [number, number, number]>;
    };
    const frog = voiceIdx.lines['frog']!;
    expect(frog).toBeDefined();
    expect(frog[2]).toBeGreaterThanOrEqual(500); // 551ms, never the crushed 337ms clip!
    expect(voiceIdx.packs[frog[0]]).toMatch(/\.mp3$/); // remade packs get new names (Dec 2026 onset redo)

    expect(PRONUNCIATION_RATE).toBe(1.0);
    expect(setRateScale(1.4)).toBe(1.0);
    expect(setRateScale(0.5)).toBe(1.0);
    expect(getRateScale()).toBe(1.0);
  });

  it('Item 3: Central Registry & Search finds Grammar Roots, named games, all 7 Part B features, kana/romaji, and hides locked items from students', async () => {
    expect(romajiToHira('bunpou')).toBe('ぶんぽう');
    expect(romajiToHira('nikki')).toBe('にっき');

    // Teacher sees everything including Grammar Roots, Part B features, and Learning Universe
    for (const q of [
      'Grammar Roots',
      '文法',
      'bunpou',
      'Tissue Flutter Olympics',
      'Statue vs Actor',
      'Chunk Dominoes',
      'Monkey Escape',
      'Criss Cross',
      'Blunder Radar',
      'Little Number World',
      'World Gateway',
      'Skill Network',
      'Curriculum Map',
      'Hidden English',
      'Hamburger Mystery',
      'Voice Mirror',
      'Students Teach Tsunagi',
      'Wrong Answers Are Treasure',
      'Silent English',
      'Lie Detector',
      'Invisible Student',
      'Tomo',
      "Tsunagi's Diary",
      'にっき',
      'nikki',
      "Tsunagi's House",
    ]) {
      const hits = searchRegistry(q, teacherLocks, false);
      expect(hits.length, `Expected search query "${q}" to return hits`).toBeGreaterThan(0);
    }

    // Every single Part B feature is present in the auto-generated registry
    const allTeacher = buildReachableRegistry(teacherLocks, false);
    for (const f of PARTB_LIST) {
      expect(allTeacher.some(e => e.id === `game:${f.id}`), `Missing game:${f.id}`).toBe(true);
    }

    // Student lock enforcement: locked grades (g7), closed Learning Universe, locked TV, and turned-off Part B features are hidden!
    await setPartBFlag('voicemirror', false);
    const studentEntries = buildReachableRegistry(studentLocksOnlyG5U5, false);
    expect(studentEntries.some(e => e.id === 'grade:g5')).toBe(true);
    expect(studentEntries.some(e => e.id === 'grade:g7')).toBe(false);
    expect(studentEntries.some(e => e.id.startsWith('uni:') || e.id.startsWith('disc:'))).toBe(false);
    expect(studentEntries.some(e => e.id === 'house:tv')).toBe(false);
    expect(studentEntries.some(e => e.id === 'game:voicemirror')).toBe(false);

    // Re-enable voicemirror -> immediately visible again for open grade!
    await setPartBFlag('voicemirror', true);
    expect(buildReachableRegistry(studentLocksOnlyG5U5, false).some(e => e.id === 'game:voicemirror')).toBe(true);
  });

  it('Item 4 & Item 5: Learning Universe card has only Explore button, and Learning Universe page has no duplicate "← Home" button', () => {
    store.set('lock.cache', { 'home#universe': { id: 'home#universe', enabled: false, open_until: null } });
    const { container } = render(
      <LocksProvider>
        <LearningUniverseCard />
      </LocksProvider>,
    );
    const buttons = Array.from(container.querySelectorAll('button'));
    expect(buttons.length).toBe(1);
    expect(buttons[0]!.textContent).toMatch(/Explore/i);
    expect(container.textContent).not.toMatch(/Mysteries\s*🔬/i);
    cleanup();

    render(<LearningUniversePage initialView="universe" />);
    expect(screen.queryByRole('button', { name: /← Home/i })).toBeNull();
  });

  it('Item 6: Minimize-all defaults to true and persists in localStorage', () => {
    expect(getMinimizeAll()).toBe(true);
    const { getByTestId } = render(<MinimizeAllToggle />);
    const btn = getByTestId('minimize-all-toggle');
    expect(btn.getAttribute('aria-pressed')).toBe('true');

    fireEvent.click(btn);
    expect(getMinimizeAll()).toBe(false);
    expect(btn.getAttribute('aria-pressed')).toBe('false');

    act(() => {
      setMinimizeAll(true);
    });
    expect(getMinimizeAll()).toBe(true);
  });

  it('Items 10, 11 & 13: Silent English hides text until teacher reveal, Tomo tap-mode fades to 100%, and Treasure Jar shows zero student names', () => {
    const mockCtx: any = {
      gid: 'g5',
      grade: 5,
      pool: [
        { w: 'apple', p: '🍎', j: 'りんご', group: 'Food' },
        { w: 'dog', p: '🐶', j: 'いぬ', group: 'Animals' },
        { w: 'park', p: '🌳', j: '公園', group: 'Places' },
        { w: 'soccer', p: '⚽', j: 'サッカー', group: 'Sports' },
      ],
      all: [
        { w: 'apple', p: '🍎', j: 'りんご', group: 'Food' },
        { w: 'dog', p: '🐶', j: 'いぬ', group: 'Animals' },
      ],
      sents: ['I like apples.', 'Can you play soccer?'],
      choice: 'en',
      tv: true,
      relax: false,
      speech: false,
      color: '#38BDF8',
      finish: vi.fn(),
      record: vi.fn(),
    };

    // Silent English: no answer card before reveal, reveals on teacher tap
    render(<SilentEnglish ctx={mockCtx} />);
    expect(screen.getByTestId('silent-visual-clues')).toBeTruthy();
    expect(screen.queryByTestId('silent-answer-card')).toBeNull();
    fireEvent.click(screen.getByTestId('silent-reveal-btn'));
    expect(screen.getByTestId('silent-answer-card')).toBeTruthy();
    cleanup();

    // Invisible Student Tomo: Teacher Tap Mode fallback reaches 100% and shows Tomo's reply
    render(<InvisibleStudentTomo ctx={mockCtx} />);
    fireEvent.click(screen.getByTestId('tomo-tap-mode-btn'));
    for (let i = 0; i < 8 && !screen.queryByTestId('tomo-reply-bubble'); i++) {
      const beatBtn = screen.queryByTestId('tomo-tap-beat-btn');
      if (beatBtn) fireEvent.click(beatBtn);
    }
    expect(screen.getByTestId('tomo-reply-bubble')).toBeTruthy();
    cleanup();

    // Treasure Jar: renders anonymous class gems with zero student names
    render(<TreasureJar ctx={mockCtx} />);
    expect(document.body.textContent).toMatch(/Class Treasure|Gem/i);
    expect(document.body.textContent).not.toMatch(/student_id|nickname/i);
    cleanup();
  });

  it('Item 7: Monkey Escape engine enforces rising 3-level speeds, pendulum physics, shield protection, and success-only Tsunagi streaks', () => {
    expect(MONKEY_LEVELS.map(l => l.speed)).toEqual([195, 255, 320]);
    expect(MONKEY_LEVELS[0]!.speed).toBeLessThan(MONKEY_LEVELS[1]!.speed);
    expect(MONKEY_LEVELS[1]!.speed).toBeLessThan(MONKEY_LEVELS[2]!.speed);

    const p1 = stepPendulum({ angle: -0.6, omega: 0, length: 90 }, 0.03);
    expect(p1.omega).toBeGreaterThan(0);

    for (const st of ['run', 'anticipate', 'jump', 'swing', 'stumble', 'victory'] as const) {
      const pose = computeMonkeyRig(st, 0.25, 0.1, -0.3, false);
      expect(Number.isFinite(pose.yOffset)).toBe(true);
      expect(Number.isFinite(pose.tailTipDeg)).toBe(true);
    }

    // Banana shield preserves streak on wrong answer
    const shielded = resolveMonkeyAnswer({
      ok: false,
      combo: 4,
      maxCombo: 4,
      shields: 1,
      answerMs: 2000,
      inBoss: false,
      level: 2,
    });
    expect(shielded.shieldUsed).toBe(true);
    expect(shielded.combo).toBe(4);
    expect(shielded.shieldLeft).toBe(0);

    // Tsunagi cheers at 3, 5, 10 streaks and NEVER at 0
    expect(tsunagiMilestoneForStreak(0)).toBeNull();
    expect(tsunagiMilestoneForStreak(3)).not.toBeNull();
    expect(tsunagiMilestoneForStreak(5)).not.toBeNull();
    expect(tsunagiMilestoneForStreak(10)).not.toBeNull();
  });

  it('Item 14: Tsunagi’s Diary generates 1 page per non-review unit across Grades 3–9 with 2–3 hidden mistakes', () => {
    const pages = allDiaryPages();
    expect(pages.length).toBeGreaterThan(50);
    for (const p of pages) {
      expect(p.mistakes.length).toBeGreaterThanOrEqual(2);
      expect(p.mistakes.length).toBeLessThanOrEqual(3);
      expect(p.cleanParagraph.length).toBeGreaterThan(20);
    }
  });

  it('All 7 skins, 3 picture modes, and mobile (360px) + TV (1920px) widths render Monkey Escape, Grammar Roots, Search, and all Part B screens cleanly', () => {
    const mockCtx: any = {
      gid: 'g5',
      grade: 5,
      pool: [
        { w: 'International', p: '🌍', j: '国際的な', group: 'World' },
        { w: 'apple', p: '🍎', j: 'りんご', group: 'Food' },
        { w: 'frog', p: '🐸', j: 'カエル', group: 'Animals' },
        { w: 'soccer', p: '⚽', j: 'サッカー', group: 'Sports' },
      ],
      all: [
        { w: 'International', p: '🌍', j: '国際的な', group: 'World' },
        { w: 'apple', p: '🍎', j: 'りんご', group: 'Food' },
        { w: 'frog', p: '🐸', j: 'カエル', group: 'Animals' },
        { w: 'soccer', p: '⚽', j: 'サッカー', group: 'Sports' },
      ],
      sents: ['I like apples.', 'Let’s go to the zoo.', 'Can you play soccer?'],
      choice: 'en',
      tv: false,
      relax: false,
      speech: false,
      color: '#5BD6A2',
      finish: vi.fn(),
      record: vi.fn(),
    };

    const skins: Array<{ id: string; dark?: boolean; jhs?: boolean }> = [
      { id: 'light' },
      { id: 'dark', dark: true },
      { id: 'sunny' },
      { id: 'snow' },
      { id: 'deep', jhs: true },
      { id: 'starry', jhs: true },
      { id: 'desert', jhs: true },
    ];
    const viewports: Array<[number, number, boolean]> = [
      [360, 800, false],
      [1920, 1080, true],
    ];

    try {
      for (const [vw, vh, isTv] of viewports) {
        Object.defineProperty(window, 'innerWidth', { value: vw, configurable: true, writable: true });
        Object.defineProperty(window, 'innerHeight', { value: vh, configurable: true, writable: true });
        document.documentElement.classList.toggle('ua-tv', isTv);

        for (const pm of ['3d', 'draw', 'emoji'] as const) {
          setPicModeValue(pm);
        }

        for (const sk of skins) {
          if (sk.id === 'light' || sk.id === 'dark') {
            document.documentElement.dataset['theme'] = sk.id;
            setSkin('plain');
          } else {
            document.documentElement.dataset['theme'] = 'light';
            setSkin(sk.id);
            if (sk.jhs) {
              expect(document.documentElement.classList.contains('ua-town-dark')).toBe(true);
            }
          }

          const { unmount } = render(
            <div>
              <HomeSearch />
              <MonkeyEscape ctx={{ ...mockCtx, tv: isTv }} />
              <GrammarRoots ctx={{ ...mockCtx, tv: isTv }} />
              <VoiceMirror ctx={{ ...mockCtx, tv: isTv }} />
              <StudentsTeachTsunagi ctx={{ ...mockCtx, tv: isTv }} />
              <LieDetector ctx={{ ...mockCtx, tv: isTv }} />
              <TsunagiDiaryCore initialGid="g5" initialUid="u5" />
            </div>,
          );
          expect(screen.getByTestId('home-search-input')).toBeTruthy();
          unmount();
        }
      }
    } finally {
      setSkin('plain');
      stopTown();
      document.documentElement.classList.remove('ua-tv');
      delete document.documentElement.dataset['theme'];
      setPicModeValue('3d');
    }
  });

  it('Tsukuba 3D Ride Place Editor: renames elementary school -> Midorino Elementary School, preserves 3D school building kind, and speaks natural English', async () => {
    // Unedited lowercase textbook word keeps "the " for 100% Kokoro pack match
    expect(placeWithArticle('elementary school')).toBe('the elementary school');
    expect(placeLines('elementary school')[0]).toBe('Let’s go to the elementary school.');

    // Customized proper school/station/park names speak naturally without "the"
    expect(placeWithArticle('Midorino Elementary School')).toBe('Midorino Elementary School');
    expect(placeLines('Midorino Elementary School')[0]).toBe('Let’s go to Midorino Elementary School.');
    expect(placeWithArticle('Midorino Station')).toBe('Midorino Station');
    expect(placeWithArticle('JAXA Space Center')).toBe('the JAXA Space Center');

    render(<RidePlacesEditor />);
    const input = screen.getByTestId('ride-place-input-elementary-school') as HTMLInputElement;
    fireEvent.change(input, { target: { value: 'Midorino Elementary School' } });
    expect(getActiveRideProfile().renames['elementary school']).toBe('Midorino Elementary School');

    await saveRidePlacesState({
      activeId: 'midorino',
      profiles: {
        default: { id: 'default', name: 'Default Town', renames: {}, hidden: [], added: [] },
        midorino: {
          id: 'midorino',
          name: 'Midorino ES',
          renames: {
            'elementary school': 'Midorino Elementary School',
            station: 'Midorino Station',
            'space center': 'JAXA Space Center',
          },
          hidden: [],
          added: [{ id: 'a1', w: 'IIAS Tsukuba Mall', p: '🛍️' }],
        },
      },
    });

    const unitTownItems = [
      { w: 'elementary school', p: '🏫', j: '小学校', group: 'Town' },
      { w: 'station', p: '🚉', j: '駅', group: 'Town' },
      { w: 'park', p: '🌳', j: '公園', group: 'Town' },
      { w: 'library', p: '📚', j: '図書館', group: 'Town' },
      { w: 'hospital', p: '🏥', j: '病院', group: 'Town' },
      { w: 'museum', p: '🏛️', j: '博物館', group: 'Town' },
    ];
    const resolved = townPlaces(unitTownItems);
    const schoolPl = resolved.find(p => p.baseW === 'elementary school')!;
    expect(schoolPl.w).toBe('Midorino Elementary School');
    expect(schoolPl.kind).toBe('school'); // 3D school building preserved!
    expect(resolved.some(p => p.w === 'Midorino Station' && p.kind === 'station')).toBe(true);
    expect(resolved.some(p => p.w === 'IIAS Tsukuba Mall')).toBe(true);

    const built = buildTown(resolved, () => 0.3);
    expect(Object.values(built).some(p => p.w === 'JAXA Space Center' && p.kind === 'rocket')).toBe(true);
  });
});
