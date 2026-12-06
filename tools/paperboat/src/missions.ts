import { MissionDef } from './types';

/**
 * Easy-to-edit mission list for Paper Boat River.
 * Each entry has:
 *  - `sentence`: exact English instruction shown at the top and read aloud (en-US).
 *  - `steps`: ordered list of genuine boat actions required to complete the mission.
 *
 * A voyage plays all 8 entries in VOYAGE_MISSIONS, followed by HOME_MISSION,
 * and then the floating sky-lantern celebration.
 */
export const VOYAGE_MISSIONS: MissionDef[] = [
  {
    sentence: 'Go under the bridge.',
    steps: ['under_bridge'],
  },
  {
    sentence: 'Go through the torii gate.',
    steps: ['through_torii'],
  },
  {
    sentence: 'Stop next to the frog.',
    steps: ['stop_frog'],
  },
  {
    sentence: 'Go between the two rocks.',
    steps: ['between_rocks'],
  },
  {
    sentence: 'Go around the island.',
    steps: ['around_island'],
  },
  {
    sentence: 'Go to the lantern.',
    steps: ['to_lantern'],
  },
  {
    sentence: 'Follow the koi.',
    steps: ['follow_koi'],
  },
  {
    sentence: 'Go under the bridge. Then stop next to the frog.',
    steps: ['under_bridge', 'stop_frog'],
  },
];

/** Final mission after the 8 voyage missions are completed. */
export const HOME_MISSION: MissionDef = {
  sentence: 'Go home to the dock.',
  steps: ['home_dock'],
};

/** Combined ordered list for a complete voyage (8 missions + home finale). */
export function buildVoyageList(): MissionDef[] {
  /* Learning Hub (Dec 2026): the 7 single missions come in a new order each voyage, then one two-step mission
     joined from two different places ("Go to the lantern. Then go under the bridge."), then home. */
  const singles = VOYAGE_MISSIONS.filter((m) => m.steps.length === 1);
  for (let i = singles.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [singles[i], singles[j]] = [singles[j]!, singles[i]!];
  }
  const a = singles[0]!;
  const b = singles[1]!;
  const two: MissionDef = {
    sentence: `${a.sentence} Then ${b.sentence.charAt(0).toLowerCase()}${b.sentence.slice(1)}`,
    steps: [a.steps[0]!, b.steps[0]!],
  };
  return [...singles, two, HOME_MISSION];
}
