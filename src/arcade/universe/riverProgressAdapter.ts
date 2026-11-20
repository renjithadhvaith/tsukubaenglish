/* 🌊 Living Learning Rivers — Pure Progress, Prerequisite Bridge & Storybook Theme Adapter
   Reads ONLY from existing sources of truth:
   - LEARNING_RIVERS, SKILLS, SKILL_EDGES & buildLearningUniverse() from ./learningGraph.ts
   - Real student stars from unitStars(gid, uid) in ../lib/core.ts
   - Real classroom lock state via isUnitOpen(gid, uid)
   NEVER fabricates completion status or creates a parallel progress database. */

import { unitStars } from '../lib/core';
import {
  getSkillById,
  type LearningRiver,
  type LearningRiverStop,
  type LearningUniverseData,
  type SkillNode,
  type SkillPrereqEdge,
  type UniverseUnitNode,
} from './learningGraph';

export type StoneProgressState =
  | 'unit_progress'
  | 'available'
  | 'prereq_required'
  | 'not_explored';

export const STONE_STATE_META: Record<
  StoneProgressState,
  { label: string; ja: string; icon: string; tone: string }
> = {
  unit_progress: { label: 'Unit progress recorded', ja: 'ユニット学習記録あり', icon: '⭐', tone: 'done' },
  available: { label: 'Skill available', ja: '挑戦できるよ', icon: '✨', tone: 'open' },
  prereq_required: { label: 'Prerequisite required', ja: '先に学ぶステップあり', icon: '🌉', tone: 'prereq' },
  not_explored: { label: 'Not yet explored', ja: 'これからの旅', icon: '🧭', tone: 'locked' },
};

export interface RiverThemeConfig {
  id: string;
  seasonLabel: string;
  landscapeName: string;
  skyTop: string;
  skyBottom: string;
  mountainColor: string;
  hillColor: string;
  bankColor: string;
  waterColor: string;
  waterHighlight: string;
  accentColor: string;
  milestoneIcon: string;
  wildlife: string;
}

/** 5 cohesive Japanese countryside storybook themes tailored to the EXACT 5 existing Learning Rivers. */
export const RIVER_THEMES: Record<string, RiverThemeConfig> = {
  'river-quantities': {
    id: 'river-quantities',
    seasonLabel: 'Spring Rice Fields · 春の田園',
    landscapeName: 'Tsukuba Foothill Stream',
    skyTop: '#d7eefc',
    skyBottom: '#f7f3df',
    mountainColor: '#8aa99b',
    hillColor: '#a8ca95',
    bankColor: '#8ebc76',
    waterColor: '#4fa8c7',
    waterHighlight: '#b9ebfa',
    accentColor: '#2d8a68',
    milestoneIcon: '🌼',
    wildlife: '🦋',
  },
  'river-articles': {
    id: 'river-articles',
    seasonLabel: 'Misty Cedar Grove · 霧の杉林',
    landscapeName: 'Quiet Forest Creek',
    skyTop: '#d9ece8',
    skyBottom: '#eff4ea',
    mountainColor: '#6d8c86',
    hillColor: '#89ae97',
    bankColor: '#6f9c7c',
    waterColor: '#3f8f94',
    waterHighlight: '#b5e3e1',
    accentColor: '#2c6f73',
    milestoneIcon: '🍀',
    wildlife: '🪲',
  },
  'river-politeness': {
    id: 'river-politeness',
    seasonLabel: 'Golden Village · 夕焼けの里',
    landscapeName: 'Lantern Bridge Brook',
    skyTop: '#f9dfc2',
    skyBottom: '#fbf2dc',
    mountainColor: '#a68b86',
    hillColor: '#c3ad89',
    bankColor: '#a6b377',
    waterColor: '#5b96b8',
    waterHighlight: '#fce6bd',
    accentColor: '#c46c2b',
    milestoneIcon: '🌺',
    wildlife: '🐦',
  },
  'river-time-tense': {
    id: 'river-time-tense',
    seasonLabel: 'Four-Seasons Valley · 四季の渓谷',
    landscapeName: 'Mount Tsukuba Twin-Peak River',
    skyTop: '#dce6f8',
    skyBottom: '#f8e9dc',
    mountainColor: '#7d8ea8',
    hillColor: '#a7b08e',
    bankColor: '#91ab78',
    waterColor: '#4986b8',
    waterHighlight: '#d2e7fa',
    accentColor: '#b45309',
    milestoneIcon: '🍁',
    wildlife: '🐉',
  },
  'river-ideas-world': {
    id: 'river-ideas-world',
    seasonLabel: 'Twilight Highland · 星あかりの高原',
    landscapeName: 'Starlight Summit Stream',
    skyTop: '#cad4ee',
    skyBottom: '#efe4ef',
    mountainColor: '#77799c',
    hillColor: '#8f93ad',
    bankColor: '#7d9b85',
    waterColor: '#5678b5',
    waterHighlight: '#dbe4ff',
    accentColor: '#6d28d9',
    milestoneIcon: '⭐',
    wildlife: '✨',
  },
};

export interface RiverStopModel {
  index: number;
  stop: LearningRiverStop;
  unitKey: string;
  unit: UniverseUnitNode | null;
  skill: SkillNode | null;
  stars: number;
  isLockedByTeacher: boolean;
  state: StoneProgressState;
  prereqEdges: SkillPrereqEdge[];
  prereqSkills: SkillNode[];
  /** Percentage coordinates (0–100) along the winding desktop SVG river path */
  xPct: number;
  yPct: number;
}

export interface RiverBridgeModel {
  fromIndex: number;
  toIndex: number;
  edge: SkillPrereqEdge;
  fromSkillName: string;
  toSkillName: string;
}

/** Compute natural winding S-curve positions along the river for N stops. */
export function computeRiverStopCoords(count: number): Array<{ xPct: number; yPct: number }> {
  if (count <= 1) return [{ xPct: 50, yPct: 56 }];
  const out: Array<{ xPct: number; yPct: number }> = [];
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    const xPct = 10 + t * 80; // 10% -> 90%
    // Gentle sinusoidal meander in the lower valley (between 46% and 72% height)
    const yPct = 59 + Math.sin(t * Math.PI * 2.2) * 13;
    out.push({ xPct: Math.round(xPct * 10) / 10, yPct: Math.round(yPct * 10) / 10 });
  }
  return out;
}

/** Resolve all stops & prerequisite bridges for one existing Learning River using real student progress. */
export function buildLivingRiverModel(
  river: LearningRiver,
  universe: LearningUniverseData,
  opts?: {
    isUnitOpen?: (gid: string, uid: string) => boolean;
    getStars?: (gid: string, uid: string) => number;
  },
): {
  theme: RiverThemeConfig;
  stops: RiverStopModel[];
  bridges: RiverBridgeModel[];
  /** Number of river stops whose underlying unit has >0 recorded unit stars (unit-level progress, NOT skill mastery). */
  unitsWithProgressCount: number;
  totalStars: number;
} {
  const getStars = opts?.getStars ?? unitStars;
  const isUnitOpen = opts?.isUnitOpen;
  const coords = computeRiverStopCoords(river.stops.length);
  const theme = RIVER_THEMES[river.id] ?? RIVER_THEMES['river-quantities']!;

  let furthestActiveIdx = 0;
  const rawStars = river.stops.map((st) => getStars(st.gid, st.uid));
  rawStars.forEach((s, idx) => {
    if (s > 0) furthestActiveIdx = Math.max(furthestActiveIdx, idx + 1);
  });

  const stops: RiverStopModel[] = river.stops.map((stop, index) => {
    const unitKey = `${stop.gid}/${stop.uid}`;
    const unit = universe.unitsByKey[unitKey] ?? null;
    const skill = getSkillById(stop.skillId) ?? null;
    const stars = rawStars[index] ?? 0;
    const isLockedByTeacher = isUnitOpen ? !isUnitOpen(stop.gid, stop.uid) : false;

    const prereqEdges = universe.edges.filter((e) => e.toSkillId === stop.skillId);
    const prereqSkills = prereqEdges
      .map((e) => getSkillById(e.fromSkillId))
      .filter((sk): sk is SkillNode => Boolean(sk));

    // Check if an earlier prerequisite skill on this river has zero recorded unit progress across all earlier stops
    const hasUnmetEarlierPrereq =
      index > 0 &&
      prereqEdges.some((e) => {
        const earlierIndices: number[] = [];
        for (let j = 0; j < index; j++) {
          if (river.stops[j]?.skillId === e.fromSkillId) earlierIndices.push(j);
        }
        return earlierIndices.length > 0 && earlierIndices.every((j) => (rawStars[j] ?? 0) === 0);
      });

    let state: StoneProgressState;
    if (stars > 0) {
      // Honest unit-level progress only — never infer individual skill mastery from unit stars
      state = 'unit_progress';
    } else if (isLockedByTeacher) {
      // Classroom lock is distinct from a curriculum prerequisite
      state = 'not_explored';
    } else if (hasUnmetEarlierPrereq) {
      state = 'prereq_required';
    } else if (index <= furthestActiveIdx) {
      state = 'available';
    } else {
      state = 'not_explored';
    }

    const pt = coords[index] ?? { xPct: 50, yPct: 58 };
    return {
      index,
      stop,
      unitKey,
      unit,
      skill,
      stars,
      isLockedByTeacher,
      state,
      prereqEdges,
      prereqSkills,
      xPct: pt.xPct,
      yPct: pt.yPct,
    };
  });

  // Build visible wooden bridges between stops that share a real prerequisite edge in SKILL_EDGES
  const bridges: RiverBridgeModel[] = [];
  for (let i = 1; i < stops.length; i++) {
    const cur = stops[i]!;
    for (const edge of cur.prereqEdges) {
      const fromIdx = stops.findIndex((s, j) => j < i && s.stop.skillId === edge.fromSkillId);
      if (fromIdx >= 0) {
        bridges.push({
          fromIndex: fromIdx,
          toIndex: i,
          edge,
          fromSkillName: stops[fromIdx]!.skill?.name ?? edge.fromSkillId,
          toSkillName: cur.skill?.name ?? edge.toSkillId,
        });
      }
    }
  }

  return {
    theme,
    stops,
    bridges,
    unitsWithProgressCount: stops.filter((s) => s.state === 'unit_progress').length,
    totalStars: stops.reduce((sum, s) => sum + s.stars, 0),
  };
}
