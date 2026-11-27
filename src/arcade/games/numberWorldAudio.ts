/* 🎙️ Little Number World — Kokoro af_heart Voice Sequencer
   Reuses the existing Kokoro-82M voice pack (public/voice/index.json via lib/voicepack.ts)
   and shared Web Audio chimes (lib/sfx.ts).
   - Never silently falls back to browser SpeechSynthesis.
   - Prevents overlapping audio via strict queue cancellation.
   - Chains verified Kokoro clips when a composite phrase is not yet recorded as one clip. */

import { loadVoiceIndex, vpHas, vpPlay, vpStop, vpWarm, vkey } from '../lib/voicepack';
import { sfx } from '../lib/sfx';
import { NW_OBJECT_MAP, numberToWord, type NwObjectKind } from './numberWorldEngine';

/** Dedicated Little Number Train lines (using "coaches" consistently for Kokoro af_heart). */
export const NW_TRAIN_KOKORO_LINES: readonly string[] = [
  'train',
  'Choo choo!',
  'coach',
  'coaches',
  'All aboard!',
  'All aboard! Tap each coach to count!',
  'Put the train coaches in order!',
  'Tap each coach to count!',
  'Three coaches! Well done!',
  'Five coaches! Well done!',
  'Ten coaches! Well done!',
  'All the coaches are in order! Well done!',
];

/** All ideal single-clip Kokoro lines for Little Number World (used for auditing missing lines). */
export const NW_DESIRED_KOKORO_LINES: readonly string[] = [
  // Numbers 1-20 (already in Kokoro af_heart!)
  'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
  'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty',
  // Little Number Train ("coaches" — never "stars"!)
  ...NW_TRAIN_KOKORO_LINES,
  // Core phrases & "How many <plural>?" questions across all Grade 3 units
  'How many?',
  'How many apples?',
  'How many bananas?',
  'How many strawberries?',
  'How many carrots?',
  'How many pencils?',
  'How many erasers?',
  'How many rulers?',
  'How many crayons?',
  'How many books?',
  'How many balls?',
  'How many stars?',
  'How many flowers?',
  'How many balloons?',
  'How many dogs?',
  'How many rabbits?',
  'How many elephants?',
  'How many lions?',
  'How many triangles?',
  'How many circles?',
  'How many squares?',
  'Hello!',
  'Here you are!',
  'Thank you!',
  'Well done!',
  'Good job!',
  'Try again!',
  "Let's count together!",
  'Can you find it?',
  // Object names (genuinely separate singular + plural clips)
  'apple', 'apples',
  'banana', 'bananas',
  'strawberry', 'strawberries',
  'carrot', 'carrots',
  'pencil', 'pencils',
  'eraser', 'erasers',
  'ruler', 'rulers',
  'crayon', 'crayons',
  'book', 'books',
  'ball', 'balls',
  'star', 'stars',
  'flower', 'flowers',
  'balloon', 'balloons',
  'dog', 'dogs',
  'rabbit', 'rabbits',
  'elephant', 'elephants',
  'lion', 'lions',
  'circle', 'circles',
  'triangle', 'triangles',
  'square', 'squares',
];

/** Return desired lines missing from the currently loaded Kokoro voice index. */
export function auditMissingKokoroLines(hasFn: (line: string) => boolean = vpHas): string[] {
  return NW_DESIRED_KOKORO_LINES.filter((line) => !hasFn(line));
}

let queueToken = 0;
let queueTimer = 0;
let audioEnabled = true;

export function setNwAudioEnabled(on: boolean): void {
  audioEnabled = on;
  if (!on) nwStopAudio();
}

export function isNwAudioEnabled(): boolean {
  return audioEnabled;
}

export function nwStopAudio(): void {
  queueToken += 1;
  if (queueTimer) {
    window.clearTimeout(queueTimer);
    queueTimer = 0;
  }
  vpStop();
}

/** Pre-warm Kokoro packs for numbers 1–20 and core Little Number World phrases. */
export function nwWarmVoicePack(): void {
  void loadVoiceIndex('natural').then(() => {
    vpWarm([
      'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
      'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty',
      'How many?', 'How many apples?', 'How many pencils?', 'How many dogs?',
      'Hello!', 'Here you are!', 'Thank you!', 'Well done!', 'Good job!', 'Try again!',
      'Choo choo!', 'train', "Let's count", 'Count with me', 'All aboard!',
      'Put the train coaches in order!', 'Tap each coach to count!',
      'Three coaches! Well done!', 'Five coaches! Well done!', 'Ten coaches! Well done!',
      'apple', 'banana', 'bananas', 'strawberry', 'carrot', 'carrots', 'pencil', 'pencils',
      'eraser', 'ruler', 'crayon', 'crayons', 'ball', 'book', 'star', 'flower', 'circle', 'triangle', 'square',
    ]);
  });
}

/** Play an ordered sequence of Kokoro af_heart clips without overlapping.
    Skips any clip not in the Kokoro pack (never falls back to SpeechSynthesis). */
export function nwSpeakSequence(
  clips: readonly string[],
  opts?: { rate?: number; gapMs?: number; onDone?: () => void },
): void {
  if (!audioEnabled || typeof window === 'undefined') {
    opts?.onDone?.();
    return;
  }
  const token = ++queueToken;
  if (queueTimer) {
    clearTimeout(queueTimer);
    queueTimer = 0;
  }
  const rate = 1.0;
  const gapMs = opts?.gapMs ?? 120;

  void loadVoiceIndex('natural').then(() => {
    if (token !== queueToken) return;
    const playable = clips.filter((c) => c && vpHas(c));
    if (playable.length === 0) {
      opts?.onDone?.();
      return;
    }

    const playAt = (idx: number) => {
      if (token !== queueToken) return;
      if (idx >= playable.length) {
        opts?.onDone?.();
        return;
      }
      const line = playable[idx]!;
      let advanced = false;
      const next = () => {
        if (advanced || token !== queueToken) return;
        advanced = true;
        if (idx + 1 < playable.length) {
          queueTimer = window.setTimeout(() => playAt(idx + 1), gapMs);
        } else {
          opts?.onDone?.();
        }
      };
      const ok = vpPlay(line, rate, { onEnd: next, onFail: next });
      if (!ok) next();
    };

    playAt(0);
  });
}

/** Speak a single number 1–20 in Kokoro af_heart. */
export function nwSpeakNumber(n: number, slow = false): void {
  const word = numberToWord(n);
  nwSpeakSequence([word], { rate: slow ? 0.84 : 0.95 });
}

/** Resolve the exact singular or plural noun clip WITHOUT ever silently substituting singular for plural. */
export function resolveExactNounClip(
  kind: NwObjectKind,
  count: number,
  hasFn: (line: string) => boolean = vpHas,
): string | null {
  const def = NW_OBJECT_MAP[kind];
  const target = count === 1 ? def.singular : def.plural;
  return hasFn(target) ? target : null;
}

/** Speak a quantity phrase like "Four apples!" using exact Kokoro clip if present,
    otherwise chaining Kokoro [number] + exact [singular/plural].
    NEVER silently substitutes a singular clip for a plural quantity! */
export function nwSpeakQuantity(
  kind: NwObjectKind,
  count: number,
  opts?: { slow?: boolean; praise?: boolean },
): void {
  const def = NW_OBJECT_MAP[kind];
  const numWord = numberToWord(count);
  const full = `${numWord} ${count === 1 ? def.singular : def.plural}`;
  const clips: string[] = [];

  if (vpHas(full)) {
    clips.push(full);
  } else {
    clips.push(numWord);
    const exactNoun = resolveExactNounClip(kind, count, vpHas);
    if (exactNoun) clips.push(exactNoun);
  }
  if (opts?.praise) {
    clips.push(vpHas('Well done!') ? 'Well done!' : 'Good job!');
  }
  nwSpeakSequence(clips, { rate: opts?.slow ? 0.84 : 0.95, gapMs: 90 });
}

/** Speak "How many <objects>?" using exact Kokoro clip when available, or "How many?" + exact plural.
    NEVER silently substitutes a singular noun clip for a plural question! */
export function nwSpeakHowMany(kind?: NwObjectKind, slow = false): void {
  if (!kind) {
    nwSpeakSequence(['How many?'], { rate: slow ? 0.85 : 0.96 });
    return;
  }
  const def = NW_OBJECT_MAP[kind];
  const full = `How many ${def.plural}?`;
  if (vpHas(full)) {
    nwSpeakSequence([full], { rate: slow ? 0.85 : 0.96 });
    return;
  }
  const clips: string[] = ['How many?'];
  if (vpHas(def.plural)) clips.push(def.plural);
  nwSpeakSequence(clips, { rate: slow ? 0.85 : 0.96, gapMs: 95 });
}

/** Speak Little Number Train start prompt in Kokoro af_heart (NEVER speaks "stars"!).
    Uses the exact "coaches" Kokoro clip when present in public/voice/index.json,
    otherwise chains verified Kokoro train clips ("Choo choo!", "Let's count"). */
export function nwSpeakTrainStart(
  variant: 'order' | 'missing' | 'mixed' | 'listen',
  slow = false,
): void {
  const exact =
    variant === 'listen' ? 'Tap each coach to count!' : 'Put the train coaches in order!';
  if (vpHas(exact)) {
    nwSpeakSequence([exact], { rate: slow ? 0.85 : 0.94 });
    return;
  }
  nwSpeakSequence(['Choo choo!', "Let's count"], { rate: slow ? 0.85 : 0.94, gapMs: 110 });
}

/** Speak Little Number Train completion praise in Kokoro af_heart (NEVER speaks "stars"!). */
export function nwSpeakTrainComplete(length: number, slow = false): void {
  const byLen =
    length === 3
      ? 'Three coaches! Well done!'
      : length === 5
        ? 'Five coaches! Well done!'
        : length === 10
          ? 'Ten coaches! Well done!'
          : 'All the coaches are in order! Well done!';
  if (vpHas(byLen)) {
    nwSpeakSequence([byLen], { rate: slow ? 0.85 : 0.94 });
    return;
  }
  if (vpHas('coaches')) {
    nwSpeakSequence([numberToWord(length), 'coaches', 'Well done!'], { rate: slow ? 0.85 : 0.94, gapMs: 90 });
    return;
  }
  nwSpeakSequence(['Choo choo!', 'Well done!'], { rate: slow ? 0.85 : 0.94, gapMs: 110 });
}

/** Speak gentle encouragement or classroom feedback in Kokoro af_heart. */
export function nwSpeakFeedback(kind: 'great' | 'gentle_try' | 'hello' | 'here_you_are' | 'thank_you', slow = false): void {
  const map: Record<typeof kind, string> = {
    great: 'Well done!',
    gentle_try: 'Try again!',
    hello: 'Hello!',
    here_you_are: 'Here you are!',
    thank_you: 'Thank you!',
  };
  const line = map[kind];
  if (kind === 'great') sfx.win();
  else if (kind === 'gentle_try') sfx.press();
  else sfx.coin();
  nwSpeakSequence([line], { rate: slow ? 0.85 : 0.95 });
}

/** Helper to check normalized key for tests/diagnostics. */
export function nwVoiceKey(text: string): string {
  return vkey(text);
}
