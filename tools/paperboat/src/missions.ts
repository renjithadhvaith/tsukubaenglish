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

/** Learning Hub (Dec 2026): direction words. Left / right are the BOAT's left and right (as if you sat in it); the
    boat shows small L / R signs on its sides while one of these is the job. */
export const DIRECTION_MISSIONS: MissionDef[] = [
  { sentence: 'Go straight.', steps: ['go_straight'] },
  { sentence: 'Turn left.', steps: ['turn_left'] },
  { sentence: 'Turn right.', steps: ['turn_right'] },
];

/** The word (or words) that glows in the instruction for each step. */
export const KEY_WORDS: Record<string, string> = {
  under_bridge: 'bridge', through_torii: 'torii gate', stop_frog: 'frog', between_rocks: 'two rocks',
  around_island: 'island', to_lantern: 'lantern', follow_koi: 'koi', home_dock: 'dock',
  go_straight: 'straight', turn_left: 'left', turn_right: 'right',
};

/** Final mission after the 8 voyage missions are completed. */
export const HOME_MISSION: MissionDef = {
  sentence: 'Go home to the dock.',
  steps: ['home_dock'],
};

function shuffle<T>(a: T[]): T[] {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}
const join = (a: MissionDef, b: MissionDef): MissionDef => ({
  sentence: `${a.sentence} Then ${b.sentence.charAt(0).toLowerCase()}${b.sentence.slice(1)}`,
  steps: [a.steps[0]!, b.steps[0]!],
});

/** A voyage (Learning Hub, Dec 2026): 10 missions + home. Direction words come early and often:
    Go straight / Turn left / Turn right, 5 places, then "Go straight. Then turn left."-style and
    "Turn right. Then go under the bridge."-style missions, then "Go home to the dock." */
export function buildVoyageList(): MissionDef[] {
  const places = shuffle(VOYAGE_MISSIONS.filter((m) => m.steps.length === 1));
  const dirs = shuffle([...DIRECTION_MISSIONS]);
  const dirs2 = shuffle([...DIRECTION_MISSIONS]);
  const list: MissionDef[] = [
    dirs[0]!, places[0]!, dirs[1]!, places[1]!, dirs[2]!, places[2]!, places[3]!,
    join(dirs2[0]!, dirs2[1]!.steps[0] === dirs2[0]!.steps[0] ? dirs2[2]! : dirs2[1]!),
    places[4]!,
    join(dirs2[2]!, places[5]!),
  ];
  return [...list, HOME_MISSION];
}
