/* 🎭 Chess Lesson Theatre: the one clock (Nov 2026).
   MotionPlayer owns the lesson time t (ms). Everything on screen is drawn from frameAt(t) (lessonScript.ts), so there is
   exactly one source of timing: pieces, overlays, captions and Tsunagi can never drift apart.
   - play / pause / seek / next / prev / restart / speed; the clock stops by itself at every unanswered question;
   - per-frame listeners (the boards and Tsunagi) are called on every tick and update the DOM directly — React only
     re-renders on "beats" (a new caption, a question, play ↔ pause, the end), never 60 times a second;
   - the page being hidden pauses the lesson; destroy() cancels the animation frame and every listener.
   - holds (🎬 Game Cinema, Nov 2026): hold(id, t) puts a barrier on the timeline — play, seek, next, the scrubber and
     the timeline can never carry the clock past it until release(id). Used to stop the whole-game replay at an
     unfinished Guided Discovery; the beat says which hold the clock is resting on (beat.held).
   The clock is driven by requestAnimationFrame in the browser and by advance(ms) in tests (deterministic). */
import { frameAt, type Compiled, type Frame, type AskAt, type Phase } from './lessonScript';
import { prefersReducedMotion } from './motionConfig';

export type Beat = { t: number; playing: boolean; ended: boolean; caption: number; waiting: AskAt | null; speed: number; step: number; steps: number; phase: Phase; held: string | null };
type FrameFn = (f: Frame) => void;
type BeatFn = (b: Beat) => void;

export class MotionPlayer {
  readonly C: Compiled;
  t = 0;
  playing = false;
  speed = 1;
  reduced: boolean;
  private answered = new Set<string>();
  private holds = new Map<string, number>();
  private frames = new Set<FrameFn>();
  private beats = new Set<BeatFn>();
  private raf = 0;
  private last = 0;
  private lastBeat = '';
  private dead = false;
  private onVis = () => { if (typeof document !== 'undefined' && document.hidden) this.pause(); };

  constructor(C: Compiled, o: { reduced?: boolean; speed?: number } = {}) {
    this.C = C; this.reduced = o.reduced ?? prefersReducedMotion(); this.speed = o.speed ?? 1;
    if (typeof document !== 'undefined') document.addEventListener('visibilitychange', this.onVis);
  }
  /** the next question the clock must stop at (not answered yet), at or after time t */
  nextAsk(t = this.t): AskAt | null { for (const a of this.C.asks) if (a.at >= t - 0.5 && !this.answered.has(a.ask.id)) return a; return null; }
  /** the question the lesson is waiting for right now */
  waiting(): AskAt | null { const a = this.nextAsk(); return a && Math.abs(a.at - this.t) < 0.5 ? a : null; }
  ended(): boolean { return this.t >= this.C.dur - 0.5; }
  /** a barrier at time t that the clock cannot pass until release(id) (an unfinished learning event) */
  hold(id: string, t: number) { this.holds.set(id, Math.max(0, Math.min(this.C.dur, t))); this.emit(true); }
  release(id: string) { if (this.holds.delete(id)) this.emit(true); }
  isHeld(id: string) { return this.holds.has(id); }
  /** the first hold at or after time t */
  nextHold(t = this.t): { id: string; at: number } | null { let id = '', at = Infinity; for (const [k, v] of this.holds) if (v >= t - 0.5 && v < at) { id = k; at = v; } return id ? { id, at } : null; }
  /** the hold the clock is resting on right now */
  heldAt(): string | null { const h = this.nextHold(); return h && Math.abs(h.at - this.t) < 0.5 ? h.id : null; }
  /** the first barrier (question or hold) at or after t */
  private nextStop(t: number): number | null { const a = this.nextAsk(t); const h = this.nextHold(t); const xs = [a ? a.at : null, h ? h.at : null].filter((x): x is number => x !== null); return xs.length ? Math.min(...xs) : null; }
  isAnswered(id: string) { return this.answered.has(id); }

  frame(): Frame { return frameAt(this.C, this.t, this.reduced); }
  onFrame(f: FrameFn): () => void { this.frames.add(f); f(this.frame()); return () => { this.frames.delete(f); }; }
  onBeat(f: BeatFn): () => void { this.beats.add(f); f(this.beat()); return () => { this.beats.delete(f); }; }
  beat(): Beat {
    const fr = this.frame(); const stops = this.C.stops; let step = 0; for (let i = 0; i < stops.length; i++) if ((stops[i] ?? 0) <= this.t + 0.5) step = i;
    return { t: this.t, playing: this.playing, ended: this.ended(), caption: fr.caption, waiting: this.waiting(), speed: this.speed, step, steps: Math.max(1, stops.length - 1), phase: fr.phase, held: this.heldAt() };
  }
  private emit(force = false) {
    if (this.dead) return;
    const fr = this.frame(); this.frames.forEach(f => f(fr));
    const b = this.beat(); const sig = `${b.playing}|${b.ended}|${b.caption}|${b.waiting ? b.waiting.ask.id : ''}|${b.speed}|${b.step}|${b.phase}|${b.held || ''}`;
    if (force || sig !== this.lastBeat) { this.lastBeat = sig; this.beats.forEach(f => f(b)); }
  }

  /** move the clock by ms of real time (× speed), stopping at the next unanswered question and at the end */
  advance(ms: number) {
    if (!this.playing || this.dead) return;
    const stop = this.nextStop(this.t); let nt = this.t + Math.max(0, ms) * this.speed;
    if (stop !== null && nt >= stop) { nt = stop; this.playing = false; }
    if (nt >= this.C.dur) { nt = this.C.dur; this.playing = false; }
    this.t = nt; this.emit();
  }
  private loop = (ts: number) => {
    if (!this.playing || this.dead) { this.raf = 0; return; }
    const dt = this.last ? Math.min(100, ts - this.last) : 0; this.last = ts; /* a long gap (tab switch) never jumps the lesson */
    this.advance(dt);
    this.raf = this.playing ? requestAnimationFrame(this.loop) : 0;
  };
  play() {
    if (this.dead) return;
    if (this.ended()) this.seek(0);
    if (this.waiting() || this.heldAt()) { this.playing = false; this.emit(true); return; } /* answer first / finish the held event first */
    this.playing = true; this.last = 0;
    if (typeof requestAnimationFrame === 'function' && !this.raf) this.raf = requestAnimationFrame(this.loop);
    this.emit();
  }
  pause() { this.playing = false; if (this.raf && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(this.raf); this.raf = 0; this.emit(); }
  toggle() { if (this.playing) this.pause(); else this.play(); }
  /** jump to a time (never past an unanswered question) */
  seek(t: number) {
    let nt = Math.max(0, Math.min(this.C.dur, t));
    const stop = this.nextStop(Math.min(this.t, nt)); if (stop !== null && nt > stop) nt = stop;
    this.t = nt; this.emit();
  }
  /** the next / previous step (a step ends after each caption, move, new position or question) */
  next() { const s = this.C.stops.find(x => x > this.t + 0.5); this.pause(); this.seek(s ?? this.C.dur); }
  prev() { const st = this.C.stops.filter(x => x < this.t - 0.5); this.pause(); this.seek(st.length ? st[st.length - 1]! : 0); }
  /** back to the start; answers are kept unless fresh (a replay flows straight through the questions already solved) */
  restart(fresh = false) { if (fresh) this.answered.clear(); this.pause(); this.t = 0; this.emit(true); }
  setSpeed(s: number) { this.speed = Math.max(0.1, Math.min(4, s)); this.emit(true); }
  setReduced(r: boolean) { this.reduced = r; this.emit(true); }
  /** the student answered (or was shown) the question: the clock may pass it */
  answer(id: string, go = true) { this.answered.add(id); if (go) this.play(); else this.emit(true); }
  destroy() {
    this.dead = true; this.playing = false; if (this.raf && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(this.raf); this.raf = 0;
    this.frames.clear(); this.beats.clear();
    if (typeof document !== 'undefined') document.removeEventListener('visibilitychange', this.onVis);
  }
}
