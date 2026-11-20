import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { store } from '../lib/core';
import { buildLearningUniverse, getSkillById } from './learningGraph';
import { GamaChanRig, GAMA_ANIMS, type GamaView } from './GamaChanRig';
import { STONE_STATE_META, buildLivingRiverModel } from './riverProgressAdapter';
import { LivingLearningRivers } from './LivingLearningRivers';

vi.mock('../lib/speech', () => ({
  say: vi.fn(),
}));

vi.mock('../lib/locks', () => ({
  useLocks: () => ({
    teacher: true,
    rows: [],
    isOpen: () => true,
  }),
}));

import { say } from '../lib/speech';

afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.clearAllMocks();
});

describe('🐸 Gama-chan Character Rig & Living Learning Rivers', () => {
  it('renders GamaChanRig across all 3 views and all 10 coordinated animations', () => {
    const views: GamaView[] = ['front', 'side', 'three-quarter'];
    for (const view of views) {
      const { unmount } = render(<GamaChanRig view={view} anim="idle" facing="right" />);
      const rig = screen.getByTestId('gama-chan-rig');
      expect(rig).toHaveAttribute('data-view', view);
      expect(rig).toHaveAttribute('data-anim', 'idle');
      unmount();
    }

    expect(GAMA_ANIMS).toHaveLength(10);
    for (const anim of GAMA_ANIMS) {
      const { unmount } = render(<GamaChanRig anim={anim} view="three-quarter" facing="left" />);
      const rig = screen.getByTestId('gama-chan-rig');
      expect(rig).toHaveAttribute('data-anim', anim);
      expect(rig).toHaveAttribute('data-facing', 'left');
      unmount();
    }
  });

  it('distinguishes unit-level star progress from individual skill mastery and separates teacher locks from prerequisites', () => {
    const universe = buildLearningUniverse();
    expect(universe.rivers).toHaveLength(5);

    const riverIds = universe.rivers.map((r) => r.id);
    expect(riverIds).toEqual([
      'river-quantities',
      'river-articles',
      'river-politeness',
      'river-time-tense',
      'river-ideas-world',
    ]);

    // Verify exact stop counts & valid skill/unit/edge references across all 5 rivers
    const stopCounts = universe.rivers.map((r) => r.stops.length);
    expect(stopCounts).toEqual([5, 5, 5, 9, 7]);

    for (const river of universe.rivers) {
      const m = buildLivingRiverModel(river, universe, { isUnitOpen: () => true });
      expect(m.unitsWithProgressCount).toBe(0);
      expect(m.totalStars).toBe(0);
      for (const stopModel of m.stops) {
        expect(stopModel.state).not.toBe('unit_progress');
        expect(getSkillById(stopModel.stop.skillId)).toBeTruthy();
        expect(universe.unitsByKey[stopModel.unitKey]).toBeTruthy();
      }
      for (const bridge of m.bridges) {
        expect(universe.edges).toContainEqual(bridge.edge);
        expect(bridge.fromIndex).toBeLessThan(bridge.toIndex);
      }
    }

    // With real unit stars stored under 'unitarcade.stars', mark unit_progress (never fabricated skill mastery)
    const qRiver = universe.rivers[0]!;
    const s0 = qRiver.stops[0]!;
    const s1 = qRiver.stops[1]!;
    store.set('stars', {
      [`${s0.gid}/${s0.uid}/match`]: 3,
      [`${s1.gid}/${s1.uid}/match`]: 2,
    });
    const modelWithStars = buildLivingRiverModel(qRiver, universe, {
      isUnitOpen: (gid, uid) => !(gid === 'g7' && uid === 'u4'),
    });

    expect(modelWithStars.stops[0]?.state).toBe('unit_progress');
    expect(STONE_STATE_META.unit_progress.label).toBe('Unit progress recorded');
    expect(modelWithStars.stops[0]?.stars).toBe(3);
    expect(modelWithStars.stops[1]?.state).toBe('unit_progress');
    expect(modelWithStars.stops[1]?.stars).toBe(2);
    expect(modelWithStars.unitsWithProgressCount).toBe(2);
    expect(modelWithStars.totalStars).toBe(5);

    // Teacher-locked unit (G7 U4) must be 'not_explored' with isLockedByTeacher=true, NOT 'prereq_required'
    const lockedStop = modelWithStars.stops[3]!;
    expect(lockedStop.isLockedByTeacher).toBe(true);
    expect(lockedStop.state).toBe('not_explored');
  });

  it('switches cleanly between all 5 rivers (including 9-stop to 5-stop reset), hops stones, speaks vocabulary, and navigates', () => {
    const universe = buildLearningUniverse();
    const onNavigateUnit = vi.fn();
    const onNavigateSkill = vi.fn();

    render(
      <LivingLearningRivers
        universe={universe}
        onNavigateUnit={onNavigateUnit}
        onNavigateSkill={onNavigateSkill}
      />,
    );

    const root = screen.getByTestId('living-learning-rivers');
    expect(root).toHaveAttribute('data-river-id', 'river-quantities');

    // Enable Fast Travel for instant stone hopping
    fireEvent.click(screen.getByTestId('lr-fast-toggle'));

    // Click stone 1 (2nd stop in River 1)
    fireEvent.click(screen.getByTestId('lr-stone-1'));
    expect(screen.getByTestId('lr-interaction-panel')).toBeInTheDocument();
    expect(screen.getByTestId('lr-interaction-panel').textContent).toContain(
      'unit-level progress; not individual skill mastery',
    );

    // Open Unit & Inspect Skill invoke real parent callbacks
    fireEvent.click(screen.getByTestId('lr-open-unit-btn'));
    expect(onNavigateUnit).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByTestId('lr-open-skill-btn'));
    expect(onNavigateSkill).toHaveBeenCalledTimes(1);

    // Click a floating vocabulary chip -> triggers existing say()
    const vocabBox = screen.queryByTestId('lr-vocab-box');
    if (vocabBox) {
      const firstChip = vocabBox.querySelector('button');
      expect(firstChip).toBeTruthy();
      fireEvent.click(firstChip!);
      expect(say).toHaveBeenCalledTimes(1);
    }

    // Switch to 9-stop river (river-time-tense), select stone 8, then switch back to 5-stop river
    fireEvent.click(screen.getByTestId('lr-river-tab-river-time-tense'));
    fireEvent.click(screen.getByTestId('lr-stone-8'));
    expect(screen.getByTestId('lr-stone-8')).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(screen.getByTestId('lr-river-tab-river-quantities'));
    expect(screen.getByTestId('living-learning-rivers')).toHaveAttribute('data-river-id', 'river-quantities');
    expect(screen.getByTestId('lr-stone-0')).toHaveAttribute('aria-pressed', 'true');
  });
});
