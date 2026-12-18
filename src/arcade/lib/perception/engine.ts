/* 🔬 Alphabet perception experiment engine (Alphabet Perception Universe, Dec 2026).
   A LISTENING experiment: the student hears a fixed, known recording and picks the letter. Nothing here scores
   speaking. Pure functions only (no screen, no cloud) so every rule can be tested.

   Phases and what each one allows:
     baseline  → audio only, NO feedback, NO pictures or hints   (before any teaching, the song included)
     teach     → feedback, mouth pictures, the song — this is the training
     post      → audio only, no feedback, no hints               (right after the teaching)
     retention → same as post, at least RETENTION_DAYS after that student's post-test
   Balanced trials: equal targets, every recording used about equally, at most MAX_RUN of the same letter in a row,
   and the answer positions balanced per letter. A seed makes a session reproducible. */

export type Letter = string; // 'R', 'O', or a JHS filler letter
export type Phase = 'baseline' | 'teach' | 'post' | 'retention';
export const PHASES: Phase[] = ['baseline', 'teach', 'post', 'retention'];
export const RETENTION_DAYS = 14; // Renjith, 18 Dec 2026: 2 weeks
export const MAX_RUN = 3;

export type Stimulus = { id: string; letter: Letter; voice: string; source: 'kokoro' | 'nh' | 'teacher'; accent: 'us' | 'uk'; speed: number; src: string; dur: number };
export type Condition = { output: 'speaker' | 'headphones' | 'unknown'; channel: 'clean' | 'radio' | 'noise' };
export type Trial = { i: number; stim: string; target: Letter; options: Letter[]; scored: boolean };

/** what a phase allows on screen */
export const rules = (p: Phase) => ({ feedback: p === 'teach', hints: p === 'teach', song: p === 'teach', test: p !== 'teach' });

/** small seeded random number generator (mulberry32) so a schedule can be rebuilt from its seed */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const shuffle = <T,>(a: T[], r: () => number) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j]!, b[i]!]; } return b; };

/** longest run of the same target */
export const longestRun = (ts: Letter[]) => { let best = 0, run = 0; ts.forEach((t, i) => { run = i && t === ts[i - 1] ? run + 1 : 1; best = Math.max(best, run); }); return best; };

export type ScheduleOpts = {
  stimuli: Stimulus[];
  targets?: Letter[];           // scored letters, default R and O
  perTarget: number;           // scored trials per target letter
  fillers?: Letter[];          // JHS: extra letters, not scored, keep attention up
  fillerCount?: number;
  options?: Letter[];          // the answer buttons; default = targets (+ fillers)
  seed: number;
  maxRun?: number;
};
/** a balanced, randomised trial list */
export function schedule(o: ScheduleOpts): Trial[] {
  const targets = o.targets || ['R', 'O'], maxRun = o.maxRun ?? MAX_RUN, r = rng(o.seed);
  const byL = (l: Letter) => o.stimuli.filter(s => s.letter === l);
  const items: { stim: string; target: Letter; scored: boolean }[] = [];
  const take = (l: Letter, n: number, scored: boolean) => {
    const pool = byL(l); if (!pool.length) throw new Error('no recordings for ' + l);
    /* controlled repetition: go round the recordings in a shuffled order, so uses differ by at most one */
    let order: Stimulus[] = [];
    for (let k = 0; k < n; k++) { if (!order.length) order = shuffle(pool, r); items.push({ stim: order.shift()!.id, target: l, scored }); }
  };
  targets.forEach(l => take(l, o.perTarget, true));
  (o.fillers || []).forEach((l, k, all) => take(l, Math.floor((o.fillerCount || 0) / all.length) + (k < (o.fillerCount || 0) % all.length ? 1 : 0), false));
  /* shuffle until no long runs (fall back to a greedy repair) */
  let seq = shuffle(items, r);
  for (let tries = 0; tries < 400 && longestRun(seq.map(x => x.target)) > maxRun; tries++) seq = shuffle(items, r);
  if (longestRun(seq.map(x => x.target)) > maxRun) seq = repairRuns(seq, maxRun);
  /* answer positions: for each target, half its trials put it first, half second (2 buttons); more buttons rotate */
  const opts = o.options || [...targets, ...(o.fillers || [])];
  const seen: Record<string, number> = {};
  return seq.map((x, i) => {
    const k = (seen[x.target] = (seen[x.target] ?? Math.floor(r() * opts.length)) + 1);
    const pos = k % opts.length, others = shuffle(opts.filter(l => l !== x.target), r);
    const options = others.slice(); options.splice(Math.min(pos, options.length), 0, x.target);
    return { i, stim: x.stim, target: x.target, options: options.slice(0, opts.length), scored: x.scored };
  });
}
function repairRuns<T extends { target: Letter }>(seq: T[], maxRun: number): T[] {
  const s = seq.slice();
  for (let i = 0; i < s.length; i++) {
    if (longestRun(s.slice(Math.max(0, i - maxRun), i + 1).map(x => x.target)) > maxRun) {
      const j = s.findIndex((x, k) => k > i && x.target !== s[i]!.target);
      if (j > 0) [s[i], s[j]] = [s[j]!, s[i]!];
    }
  }
  return s;
}

/* ---------- one answered trial ---------- */
export type TrialRecord = {
  session: string; phase: Phase; student: string | null; grade: number | null; klass: number | null;
  trial: number; stim: string; source: Stimulus['source']; voice: string; target: Letter; response: Letter | null; correct: boolean;
  rt_onset: number | null;  // ms from the sound starting to the tap
  rt_offset: number | null; // ms from the sound ending to the tap (negative = answered before it ended)
  replays: number; condition: Condition; attempt: number; answer_pos: number; scored: boolean; at: string;
  prior_teach: number; // practice taps this student made before this trial's session (a baseline should have 0)
};
/** build the record for one tap; times are performance.now() values in ms (null response = timed out) */
export function recordTap(a: { session: string; phase: Phase; student?: string | null; grade?: number | null; klass?: number | null; trial: Trial; stim: Stimulus;
  response: Letter | null; startedAt: number; endedAt: number | null; tappedAt: number | null; replays: number; condition: Condition; attempt: number; priorTeach?: number; at?: Date }): TrialRecord {
  const ok = a.response != null && a.response === a.trial.target;
  return {
    session: a.session, phase: a.phase, student: a.student ?? null, grade: a.grade ?? null, klass: a.klass ?? null,
    trial: a.trial.i, stim: a.stim.id, source: a.stim.source, voice: a.stim.voice, target: a.trial.target, response: a.response, correct: ok,
    rt_onset: a.tappedAt == null ? null : Math.round(a.tappedAt - a.startedAt),
    rt_offset: a.tappedAt == null || a.endedAt == null ? null : Math.round(a.tappedAt - a.endedAt),
    replays: a.replays, condition: a.condition, attempt: a.attempt, answer_pos: a.trial.options.indexOf(a.trial.target), scored: a.trial.scored,
    at: (a.at || new Date()).toISOString(), prior_teach: a.priorTeach ?? 0,
  };
}
/** a student may take the retention test only RETENTION_DAYS after their post-test */
export const retentionReady = (postAt: string | Date, now: Date = new Date(), days = RETENTION_DAYS) => now.getTime() - new Date(postAt).getTime() >= days * 864e5;
