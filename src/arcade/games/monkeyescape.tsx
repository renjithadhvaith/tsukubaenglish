import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { requiredAt } from '../lib/arrays';
import { shuffle, store, type Item } from '../lib/core';
import { playCritter } from '../lib/critters';
import { refreshCustom } from '../lib/quizbank';
import { say, speakLine } from '../lib/speech';
import { sfx } from '../lib/sfx';
import { AutoFitText } from '../lib/autofit';
import { Pic, confetti } from '../components/ui';
import { tintedSrc, useTsuColor } from '../components/tsunagi';
import { esQuizFor } from '../data/esQuiz';
import { poseSrc } from '../data/tsunagiPoses';
import type { Hooks, Q } from './funzone';
import type { GameCtx } from './types';
import {
  MONKEY_LEVELS,
  computeMonkeyRig,
  resolveMonkeyAnswer,
  stepPendulum,
  tsunagiMilestoneForStreak,
  type MonkeyState,
  type PendulumState,
} from './monkeyEngine';
import './monkeyescape.css';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  kind: 'dust' | 'sparkle' | 'leaf' | 'mote';
}

function prefersReducedMotion(): boolean {
  try {
    return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

/** Build unit-scoped question generator when mounted directly from a Unit route (#/<gid>/<uid>/monkey). */
function buildUnitQuestioner(ctx: GameCtx): () => Q {
  void refreshCustom();
  let uid = '';
  try {
    uid = window.location.hash.replace(/^#\/?/, '').split('/')[1] || '';
  } catch {
    uid = '';
  }
  const sourcePool: Item[] = (ctx.pool.length >= 4 ? ctx.pool : ctx.all).filter(i => i.w.trim().length > 0);
  const sents = (ctx.sents || []).filter(s => !s.includes('___') && s.split(/\s+/).length >= 3);
  const quiz = esQuizFor(ctx.gid, uid);
  let qDeck = shuffle(quiz);
  let wDeck = shuffle(sourcePool);

  return (): Q => {
    if (quiz.length > 0 && (sourcePool.length < 4 || Math.random() < 0.45)) {
      if (!qDeck.length) qDeck = shuffle(quiz);
      const x = qDeck.pop()!;
      return {
        prompt: x.q,
        ...(x.ja ? { ja: x.ja } : {}),
        ...(x.pic ? { pic: x.pic } : {}),
        options: shuffle([x.a, ...x.x.slice(0, 3)]),
        answer: x.a,
        word: x.a,
        speak: x.q,
      };
    }

    if (sourcePool.length >= 4) {
      if (sents.length > 0 && Math.random() < 0.3) {
        const sent = sents[Math.floor(Math.random() * sents.length)]!;
        const match = sourcePool.find(it => !it.w.includes(' ') && new RegExp(`\\b${it.w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(sent));
        if (match) {
          const wrongs = shuffle(sourcePool.filter(w => w.w.toLowerCase() !== match.w.toLowerCase())).slice(0, 3).map(w => w.w);
          if (wrongs.length === 3) {
            return {
              prompt: sent.replace(new RegExp(`\\b${match.w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i'), '____'),
              ...(match.j ? { ja: match.j } : {}),
              ...(match.p ? { pic: match.p } : {}),
              options: shuffle([match.w, ...wrongs]),
              answer: match.w,
              word: match.w,
              speak: sent,
            };
          }
        }
      }

      if (!wDeck.length) wDeck = shuffle(sourcePool);
      const target = wDeck.pop()!;
      const wrongs = shuffle(sourcePool.filter(w => w.w.toLowerCase() !== target.w.toLowerCase())).slice(0, 3).map(w => w.w);
      while (wrongs.length < 3) {
        const fb = ['park', 'station', 'school', 'library'][wrongs.length]!;
        if (fb !== target.w.toLowerCase() && !wrongs.includes(fb)) wrongs.push(fb);
        else wrongs.push(`choice ${wrongs.length + 1}`);
      }
      const jhs = ctx.grade >= 7;
      const clue = jhs ? target.p || target.j : target.j || target.p;
      return {
        prompt: clue && clue !== target.w ? `Which English word matches “${clue}”?` : 'Listen and pick the right word!',
        ...(target.p && !jhs ? { pic: target.p } : {}),
        options: shuffle([target.w, ...wrongs.slice(0, 3)]),
        answer: target.w,
        word: target.w,
        speak: target.w,
      };
    }

    return {
      prompt: 'Go straight and turn right! Which phrase means まっすぐ行く?',
      pic: '🌴',
      options: shuffle(['Go straight', 'Turn left', 'Turn right', 'Stop here']),
      answer: 'Go straight',
      word: 'Go straight',
      speak: 'Go straight',
    };
  };
}

interface RunnerProps {
  askNext: () => Q;
  onRecord: (word: string, ok: boolean) => void;
  onFinish: (score: number, correct: number, asked: number) => void;
  unitItems?: Item[];
}

function MonkeyEscapeRunner({ askNext, onRecord, onFinish, unitItems = [] }: RunnerProps) {
  const [lvlIdx, setLvlIdx] = useState<0 | 1 | 2>(0);
  const [stepInLvl, setStepInLvl] = useState(0);
  const [inBoss, setInBoss] = useState(false);
  const [bossStep, setBossStep] = useState(0);
  const [hearts, setHearts] = useState(3);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [shields, setShields] = useState(1); // Start with 1 Banana Shield!
  const [slowCharges, setSlowCharges] = useState(1); // Start with 1 Slow-Time Vine!
  const [slowActive, setSlowActive] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [calmPref, setCalmPref] = useState<boolean>(() => store.get<boolean>('mk.calm', false));
  const [q, setQ] = useState<Q>(() => askNext());
  const [pickedOpt, setPickedOpt] = useState<string | null>(null);
  const [tsuCheer, setTsuCheer] = useState<{ src: string; text: string; ja: string } | null>(null);
  const [statusMsg, setStatusMsg] = useState<string>('Answer unit questions to leap vines & outrun Kong-Dōji!');

  const tsuColor = useTsuColor();
  const calm = calmPref || prefersReducedMotion();
  const lvl = requiredAt(MONKEY_LEVELS, lvlIdx);

  const askedAtRef = useRef<number>(performance.now());
  const statsRef = useRef({ correct: 0, asked: 0 });
  const rootRef = useRef<HTMLDivElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Parallax & rig DOM refs (mutated directly in rAF at 60fps — zero React re-renders per frame!)
  const farMtRef = useRef<SVGGElement | null>(null);
  const midTreesRef = useRef<SVGGElement | null>(null);
  const nearLeavesRef = useRef<SVGGElement | null>(null);
  const fgFernsRef = useRef<SVGGElement | null>(null);
  const vineGroupRef = useRef<SVGGElement | null>(null);
  const monkeyWrapRef = useRef<SVGGElement | null>(null);
  const monkeyBodyRef = useRef<SVGGElement | null>(null);
  const armBackRef = useRef<SVGGElement | null>(null);
  const armFrontRef = useRef<SVGGElement | null>(null);
  const legBackRef = useRef<SVGGElement | null>(null);
  const legFrontRef = useRef<SVGGElement | null>(null);
  const tailBaseRef = useRef<SVGGElement | null>(null);
  const tailTipRef = useRef<SVGGElement | null>(null);
  const eyeGroupRef = useRef<SVGGElement | null>(null);
  const pupilGroupRef = useRef<SVGGElement | null>(null);
  const shadowRef = useRef<SVGEllipseElement | null>(null);
  const bossGroupRef = useRef<SVGGElement | null>(null);

  // Mutable simulation state inside rAF
  const simRef = useRef<{
    state: MonkeyState;
    stateElapsed: number;
    t: number;
    scrollX: number;
    timeScale: number;
    slowMoLeft: number;
    shakeLeft: number;
    shakeAmp: number;
    cameraZoom: number;
    targetZoom: number;
    pendulum: PendulumState;
    bossX: number;
    targetBossX: number;
    particles: Particle[];
  }>({
    state: 'run',
    stateElapsed: 0,
    t: 0,
    scrollX: 0,
    timeScale: 1,
    slowMoLeft: 0,
    shakeLeft: 0,
    shakeAmp: 0,
    cameraZoom: 1,
    targetZoom: 1,
    pendulum: { angle: -0.58, omega: 0, length: 95 },
    bossX: -180,
    targetBossX: -180,
    particles: [],
  });

  const spawnBurst = useCallback((kind: Particle['kind'], x: number, y: number, count: number) => {
    if (calm) return;
    const palette =
      kind === 'sparkle'
        ? ['#FDE047', '#FACC15', '#FFFBEB']
        : kind === 'leaf'
          ? ['#4ADE80', '#22C55E', '#BBF7D0']
          : ['#E2E8F0', '#CBD5E1', '#FEF3C7'];
    const arr = simRef.current.particles;
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = (kind === 'dust' ? 45 : 95) + Math.random() * 90;
      arr.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - (kind === 'dust' ? 20 : 55),
        life: 0,
        maxLife: 0.45 + Math.random() * 0.45,
        size: kind === 'dust' ? 5 + Math.random() * 5 : 4 + Math.random() * 4,
        color: palette[i % palette.length]!,
        kind,
      });
    }
  }, [calm]);

  // Seed ambient jungle canopy dust motes
  useEffect(() => {
    if (calm) {
      simRef.current.particles = [];
      return;
    }
    const motes: Particle[] = Array.from({ length: 18 }, (_, i) => ({
      x: (i * 53) % 800,
      y: 35 + ((i * 37) % 240),
      vx: -12 - (i % 4) * 5,
      vy: Math.sin(i) * 6,
      life: 0,
      maxLife: 9999,
      size: 2.2 + (i % 3) * 1.1,
      color: 'rgba(254, 249, 195, 0.55)',
      kind: 'mote',
    }));
    simRef.current.particles = motes;
  }, [calm]);

  // Speak each new question cleanly at locked 1.0 rate
  useEffect(() => {
    askedAtRef.current = performance.now();
    if (q.speak) say(q.speak);
  }, [q]);

  // Keep boss position & zoom synced with boss phase
  useEffect(() => {
    simRef.current.targetBossX = inBoss ? 92 : -180;
    simRef.current.targetZoom = inBoss && !calm ? 1.06 : 1;
    if (inBoss && !calm) {
      simRef.current.shakeLeft = 0.42;
      simRef.current.shakeAmp = 6;
    }
  }, [inBoss, calm]);

  // 60fps requestAnimationFrame loop (transform/opacity + lightweight particle canvas; pauses when hidden)
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    let paused = typeof document !== 'undefined' && document.hidden;

    const onVis = () => {
      paused = document.hidden;
      if (!paused) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      } else {
        cancelAnimationFrame(raf);
      }
    };
    document.addEventListener('visibilitychange', onVis);

    const frame = (now: number) => {
      if (paused) return;
      const rawDt = Math.min(0.04, Math.max(0.001, (now - last) / 1000));
      last = now;

      const S = simRef.current;
      if (S.slowMoLeft > 0) {
        S.slowMoLeft = Math.max(0, S.slowMoLeft - rawDt);
        S.timeScale = 0.34;
      } else {
        S.timeScale = slowActive ? 0.52 : 1;
      }
      const dt = rawDt * S.timeScale;
      S.t += dt;
      S.stateElapsed += rawDt;

      // State transitions: anticipate -> jump -> landing dust -> run; swing -> run; stumble -> run
      if (S.state === 'anticipate' && S.stateElapsed >= 0.13) {
        S.state = 'jump';
        S.stateElapsed = 0;
        sfx.boing();
      } else if (S.state === 'jump' && S.stateElapsed >= 0.62) {
        S.state = 'run';
        S.stateElapsed = 0;
        spawnBurst('dust', 310, 348, 8);
      } else if (S.state === 'swing') {
        S.pendulum = stepPendulum(S.pendulum, dt * 3.2);
        if (S.stateElapsed >= 0.85) {
          S.state = 'run';
          S.stateElapsed = 0;
          spawnBurst('dust', 310, 348, 7);
        }
      } else if (S.state === 'stumble' && S.stateElapsed >= 0.68) {
        S.state = 'run';
        S.stateElapsed = 0;
      }

      const moveFactor = S.state === 'stumble' ? 0.3 : S.state === 'victory' ? 0.15 : 1;
      const speed = (calm ? lvl.speed * 0.35 : lvl.speed) * moveFactor;
      S.scrollX = (S.scrollX + speed * dt) % 1600;

      // 4-Layer Parallax (transform: translate3d only!)
      const sx = S.scrollX;
      if (farMtRef.current) {
        farMtRef.current.style.transform = `translate3d(${-((sx * 0.12) % 800).toFixed(1)}px, 0, 0)`;
      }
      if (midTreesRef.current) {
        midTreesRef.current.style.transform = `translate3d(${-((sx * 0.38) % 800).toFixed(1)}px, 0, 0)`;
      }
      if (nearLeavesRef.current) {
        const sway = calm ? 0 : Math.sin(S.t * 2.2) * 4;
        nearLeavesRef.current.style.transform = `translate3d(${-((sx * 0.72) % 800).toFixed(1)}px, ${sway.toFixed(1)}px, 0)`;
      }
      if (fgFernsRef.current) {
        fgFernsRef.current.style.transform = calm
          ? 'translate3d(0, 0, 0)'
          : `translate3d(${-((sx * 1.22) % 800).toFixed(1)}px, 0, 0)`;
      }

      // Swing vine visibility & rotation
      if (vineGroupRef.current) {
        const deg = (S.pendulum.angle * 180) / Math.PI;
        vineGroupRef.current.style.opacity = S.state === 'swing' ? '1' : '0.32';
        vineGroupRef.current.style.transform = `rotate(${(S.state === 'swing' ? deg : Math.sin(S.t * 1.8) * 5).toFixed(1)}deg)`;
      }

      // Articulated Monkey Rig Kinematics
      const rig = computeMonkeyRig(S.state, S.t, S.stateElapsed, S.pendulum.angle, calm);
      const swingDx = S.state === 'swing' ? Math.sin(S.pendulum.angle) * 52 : 0;
      if (monkeyWrapRef.current) {
        monkeyWrapRef.current.style.transform = `translate3d(${(295 + swingDx).toFixed(1)}px, ${(308 + rig.yOffset).toFixed(1)}px, 0)`;
      }
      if (monkeyBodyRef.current) {
        monkeyBodyRef.current.style.transform = `scale(${rig.squashX.toFixed(3)}, ${rig.squashY.toFixed(3)}) rotate(${rig.bodyTilt.toFixed(1)}deg)`;
      }
      if (armFrontRef.current) armFrontRef.current.style.transform = `rotate(${rig.armFrontDeg.toFixed(1)}deg)`;
      if (armBackRef.current) armBackRef.current.style.transform = `rotate(${rig.armBackDeg.toFixed(1)}deg)`;
      if (legFrontRef.current) legFrontRef.current.style.transform = `rotate(${rig.legFrontDeg.toFixed(1)}deg)`;
      if (legBackRef.current) legBackRef.current.style.transform = `rotate(${rig.legBackDeg.toFixed(1)}deg)`;
      if (tailBaseRef.current) tailBaseRef.current.style.transform = `rotate(${rig.tailWaveDeg.toFixed(1)}deg)`;
      if (tailTipRef.current) tailTipRef.current.style.transform = `rotate(${rig.tailTipDeg.toFixed(1)}deg)`;
      if (eyeGroupRef.current) eyeGroupRef.current.style.transform = `scaleY(${rig.blinkScaleY.toFixed(2)})`;
      if (pupilGroupRef.current) pupilGroupRef.current.style.transform = `translate3d(${rig.pupilDx.toFixed(1)}px, 0, 0)`;
      if (shadowRef.current) {
        const liftScale = Math.max(0.38, 1 + rig.yOffset / 130);
        shadowRef.current.style.transform = `translate3d(${(295 + swingDx).toFixed(1)}px, 355px, 0) scale(${liftScale.toFixed(2)}, 1)`;
        shadowRef.current.style.opacity = String((0.36 * liftScale).toFixed(2));
      }

      // Boss chase actor interpolation + rumble
      S.bossX += (S.targetBossX - S.bossX) * Math.min(1, rawDt * 4.5);
      if (bossGroupRef.current) {
        const stomp = inBoss && !calm ? Math.abs(Math.sin(S.t * 9.5)) * -14 : 0;
        bossGroupRef.current.style.transform = `translate3d(${S.bossX.toFixed(1)}px, ${(275 + stomp).toFixed(1)}px, 0)`;
        bossGroupRef.current.style.opacity = S.bossX > -150 ? '1' : '0';
      }

      // Camera zoom + damped screen shake on viewport
      S.cameraZoom += (S.targetZoom - S.cameraZoom) * Math.min(1, rawDt * 5);
      let shakeX = 0;
      let shakeY = 0;
      if (S.shakeLeft > 0 && !calm) {
        S.shakeLeft = Math.max(0, S.shakeLeft - rawDt);
        const k = S.shakeLeft * S.shakeAmp;
        shakeX = (Math.random() * 2 - 1) * k;
        shakeY = (Math.random() * 2 - 1) * k;
      } else if (inBoss && !calm) {
        // Subtle continuous ground rumble while boss chases
        shakeY = Math.sin(S.t * 28) * 1.4;
      }
      if (viewportRef.current) {
        viewportRef.current.style.transform = `translate3d(${shakeX.toFixed(1)}px, ${shakeY.toFixed(1)}px, 0) scale(${S.cameraZoom.toFixed(3)})`;
      }

      // Canvas particles (dust motes, banana sparkles, landing puffs, leaf bursts)
      const cvs = canvasRef.current;
      if (cvs) {
        const ctx2d = cvs.getContext('2d');
        if (ctx2d) {
          ctx2d.clearRect(0, 0, 800, 450);
          if (!calm) {
            const nextParticles: Particle[] = [];
            for (const pt of S.particles) {
              if (pt.kind === 'mote') {
                pt.x += pt.vx * dt;
                pt.y += Math.sin(S.t * 1.6 + pt.x * 0.02) * 10 * dt;
                if (pt.x < -10) pt.x = 810;
                ctx2d.fillStyle = pt.color;
                ctx2d.beginPath();
                ctx2d.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
                ctx2d.fill();
                nextParticles.push(pt);
              } else {
                pt.life += rawDt;
                if (pt.life < pt.maxLife) {
                  pt.x += pt.vx * rawDt;
                  pt.y += pt.vy * rawDt;
                  pt.vy += 190 * rawDt;
                  const alpha = Math.max(0, 1 - pt.life / pt.maxLife);
                  ctx2d.globalAlpha = alpha;
                  ctx2d.fillStyle = pt.color;
                  ctx2d.beginPath();
                  ctx2d.arc(pt.x, pt.y, pt.size * alpha + 1, 0, Math.PI * 2);
                  ctx2d.fill();
                  ctx2d.globalAlpha = 1;
                  nextParticles.push(pt);
                }
              }
            }
            S.particles = nextParticles;
          }
        }
      }

      raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [calm, inBoss, lvl.speed, slowActive, spawnBurst]);

  // Show Tsunagi milestone cheer ONLY on 3 / 5 / 10+ streaks (never on wrong answers!)
  const triggerTsunagiStreak = useCallback((nextStreak: number) => {
    const m = tsunagiMilestoneForStreak(nextStreak);
    if (!m) return;
    const rawSrc = poseSrc(m.poseId);
    void tintedSrc(rawSrc, tsuColor).then(src => {
      setTsuCheer({ src: src || rawSrc, text: m.cheer, ja: m.ja });
    });
    window.setTimeout(() => setTsuCheer(null), 2600);
  }, [tsuColor]);

  const activateSlowVine = () => {
    if (slowCharges <= 0 || slowActive) return;
    setSlowCharges(c => c - 1);
    setSlowActive(true);
    sfx.whoosh();
    spawnBurst('leaf', 310, 280, 14);
    setStatusMsg('🌿⏳ Slow-Time Vine active! Take a calm breath!');
    window.setTimeout(() => setSlowActive(false), 6500);
  };

  const toggleCalm = () => {
    setCalmPref(prev => {
      const next = !prev;
      store.set('mk.calm', next);
      return next;
    });
  };

  const toggleFull = () => {
    setFullscreen(prev => {
      const next = !prev;
      try {
        if (next && rootRef.current?.requestFullscreen) {
          void rootRef.current.requestFullscreen().catch(() => {});
        } else if (!next && document.fullscreenElement) {
          void document.exitFullscreen?.().catch(() => {});
        }
      } catch {
        /* CSS fixed fullscreen handles restricted webviews */
      }
      return next;
    });
  };

  const handleChoice = (opt: string) => {
    if (pickedOpt !== null) return;
    setPickedOpt(opt);
    const ok = opt === q.answer;
    const elapsedMs = performance.now() - askedAtRef.current;

    statsRef.current.asked += 1;
    if (ok) statsRef.current.correct += 1;
    onRecord(q.word || q.answer, ok);

    /* Dec 2026: the next question waits until the answer has been said (it used to appear while the answer was still speaking) */
    let answerSaid: Promise<void> = Promise.resolve();
    const out = resolveMonkeyAnswer({
      ok,
      combo,
      maxCombo,
      shields,
      answerMs: elapsedMs,
      inBoss,
      level: lvl.level,
    });

    setCombo(out.combo);
    setMaxCombo(out.maxCombo);
    setShields(out.shieldLeft);
    if (out.awardPowerUp === 'slow') {
      setSlowCharges(c => c + 1);
      spawnBurst('leaf', 310, 270, 14);
    } else if (out.awardPowerUp === 'shield') {
      spawnBurst('sparkle', 310, 280, 14);
    }

    if (ok) {
      setScore(s => s + out.scoreGain);
      sfx.good();
      if (out.combo === 3 || out.combo === 5 || out.combo === 10) {
        void playCritter('monkey');
      }
      triggerTsunagiStreak(out.combo);
      spawnBurst('sparkle', 320, 285, 16);

      // Slow-mo juice on fast "Perfect!" answer
      if (out.perfect && !calm) {
        simRef.current.slowMoLeft = 0.28;
      }

      // Alternate between anticipation->jump and vine pendulum swing!
      if (inBoss || stepInLvl % 2 === 1) {
        simRef.current.state = 'swing';
        simRef.current.stateElapsed = 0;
        simRef.current.pendulum = { angle: -0.68, omega: 0.4, length: 92 };
      } else {
        simRef.current.state = 'anticipate';
        simRef.current.stateElapsed = 0;
      }

      setStatusMsg(
        out.perfect
          ? `⚡ Perfect Leap! +${out.scoreGain} pts${out.awardPowerUp ? (out.awardPowerUp === 'shield' ? ' · +🍌 Banana Shield!' : ' · +🌿 Slow Vine!') : ''}`
          : `✅ Nice! “${q.answer}” (+${out.scoreGain})`,
      );
      answerSaid = new Promise<void>(res => { let done = false; const fin = () => { if (!done) { done = true; res(); } }; try { speakLine(q.answer, undefined, { onEnd: fin }); } catch { fin(); } window.setTimeout(fin, 4000); });
    } else {
      sfx.bad();
      simRef.current.state = 'stumble';
      simRef.current.stateElapsed = 0;
      if (!calm) {
        simRef.current.shakeLeft = 0.35;
        simRef.current.shakeAmp = 7;
      }
      if (out.shieldUsed) {
        setStatusMsg(`🍌🛡️ Banana Shield saved your ${out.combo}× streak! Right answer: “${q.answer}”`);
      } else {
        const nextHearts = hearts - 1;
        setHearts(nextHearts);
        setStatusMsg(`🍌 Slip! The answer was “${q.answer}”. Keep going!`);
        if (nextHearts <= 0) {
          window.setTimeout(() => {
            onFinish(score, statsRef.current.correct, statsRef.current.asked);
          }, 950);
          return;
        }
      }
    }

    // Advance checkpoint -> Boss Chase -> Next Level / Final Escape! (after the answer is said, at least 780 ms)
    const advance = (fn: () => void) => { void Promise.all([answerSaid, new Promise(r => window.setTimeout(r, 780))]).then(() => window.setTimeout(fn, 250)); };
    advance(() => {
      setPickedOpt(null);
      if (!ok && !out.shieldUsed) {
        setQ(askNext());
        return;
      }
      if (!inBoss) {
        if (stepInLvl + 1 >= lvl.checkpoints) {
          setInBoss(true);
          setBossStep(0);
          sfx.boom();
          setStatusMsg(`🦍 BOSS CHASE! Kong-Dōji is charging! Answer ${lvl.bossSteps} fast to escape Level ${lvl.level}!`);
          setQ(askNext());
        } else {
          setStepInLvl(s => s + 1);
          setQ(askNext());
        }
      } else {
        if (bossStep + 1 >= lvl.bossSteps) {
          // Level cleared! Final escape in slow-motion + confetti!
          sfx.win();
          confetti(lvlIdx === 2 ? 150 : 75);
          if (!calm) simRef.current.slowMoLeft = 0.65;
          simRef.current.state = 'victory';
          simRef.current.stateElapsed = 0;
          if (lvlIdx < 2) {
            const nextLvl = (lvlIdx + 1) as 0 | 1 | 2;
            setStatusMsg(`🎉 Escaped Level ${lvl.level}! Entering Level ${nextLvl + 1}: ${MONKEY_LEVELS[nextLvl]!.name}!`);
            window.setTimeout(() => {
              simRef.current.state = 'run';
              setInBoss(false);
              setBossStep(0);
              setStepInLvl(0);
              setLvlIdx(nextLvl);
              setQ(askNext());
            }, 1100);
          } else {
            const bonus = 300;
            const finalScore = score + (ok ? out.scoreGain : 0) + bonus;
            setScore(finalScore);
            setStatusMsg('🏆 GRAND ESCAPE! You cleared all 3 Mt. Tsukuba Jungle levels!');
            window.setTimeout(() => {
              onFinish(finalScore, statsRef.current.correct, statsRef.current.asked);
            }, 1350);
          }
        } else {
          setBossStep(b => b + 1);
          setQ(askNext());
        }
      }
    });
  };

  // Pick a unit picture item to show on the trail collectible badge (respects active Emoji / Drawings / 3D Clay mode!)
  const trailItem = useMemo(() => {
    if (q.pic) return { p: q.pic, w: q.word || q.answer };
    const found = unitItems.find(i => i.w.toLowerCase() === (q.word || q.answer).toLowerCase());
    if (found) return { p: found.p || '🍌', w: found.w };
    return { p: '🍌', w: 'banana' };
  }, [q, unitItems]);

  return (
    <div ref={rootRef} className={'mk-root' + (fullscreen ? ' mk-fullscreen' : '')} data-testid="monkey-escape-game" data-level={lvl.level}>
      {/* HUD */}
      <div className="mk-hud">
        <div className="mk-hud-group">
          <span className="mk-badge">🌴 Lv.{lvl.level} {lvl.name}</span>
          <span className="mk-badge" aria-label={`${hearts} hearts`}>{'❤️'.repeat(Math.max(0, hearts))}</span>
          <span className="mk-badge">⭐ {score}</span>
          {combo > 0 && (
            <span className="mk-badge is-combo" data-testid="mk-combo-meter">
              🔥 {combo}× Streak
            </span>
          )}
        </div>
        <div className="mk-hud-group">
          <span className="mk-badge" title="Banana Shield protects your streak once!">
            🍌🛡️ ×{shields}
          </span>
          <button
            type="button"
            className={'mk-pwr-btn' + (slowCharges > 0 && !slowActive ? ' is-ready' : '')}
            disabled={slowCharges <= 0 || slowActive}
            onClick={activateSlowVine}
            title="Slow-Time Vine slows the jungle chase"
          >
            🌿⏳ Slow ×{slowCharges}
          </button>
          <button
            type="button"
            className="mk-pwr-btn"
            aria-pressed={calmPref}
            data-testid="mk-calm-toggle"
            onClick={toggleCalm}
          >
            🌿 {calmPref ? 'Calm: ON' : 'Calm'}
          </button>
          <button
            type="button"
            className="mk-pwr-btn"
            aria-pressed={fullscreen}
            data-testid="mk-fullscreen-toggle"
            onClick={toggleFull}
          >
            {fullscreen ? '✕ Exit Full' : '⛶ Game View'}
          </button>
        </div>
      </div>

      {/* 4-Layer Parallax SVG + Particle Canvas Stage */}
      <div ref={viewportRef} className="mk-viewport">
        <svg viewBox="0 0 800 450" preserveAspectRatio="xMidYMid slice" className="mk-sky-svg" role="img" aria-label={`Monkey Escape Level ${lvl.level}: ${lvl.name}`}>
          <defs>
            <linearGradient id={`mk-sky-${lvl.level}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={lvl.skyTop} />
              <stop offset="58%" stopColor={lvl.skyMid} />
              <stop offset="100%" stopColor={lvl.skyHorizon} />
            </linearGradient>
            <linearGradient id="mk-beam" x1="0" y1="0" x2="0.4" y2="1">
              <stop offset="0%" stopColor={lvl.sunBeam} />
              <stop offset="100%" stopColor="rgba(255,255,255,0)" />
            </linearGradient>
          </defs>

          {/* Sky backdrop (Day -> Golden -> Sunset shift across Levels 1-3) */}
          <rect x="0" y="0" width="800" height="450" fill={`url(#mk-sky-${lvl.level})`} />
          <circle cx={lvl.level === 1 ? 640 : lvl.level === 2 ? 540 : 440} cy={lvl.level === 3 ? 215 : 95} r={lvl.level === 3 ? 54 : 38} fill="#FEF08A" opacity="0.82" />

          {/* LAYER 1 (FAR): Twin-peaked Mount Tsukuba silhouette (tiled 2x800 for seamless wrap) */}
          <g ref={farMtRef}>
            {[0, 800].map(ox => (
              <g key={ox} transform={`translate(${ox}, 0)`}>
                <path
                  d="M0 330 L140 245 L245 148 L305 198 L372 138 L485 255 L630 225 L800 330 Z"
                  fill={lvl.mtFar}
                  opacity="0.78"
                />
                <path d="M0 340 Q200 295 400 332 T800 335 L800 450 L0 450 Z" fill="#1E3A2F" opacity="0.55" />
              </g>
            ))}
          </g>

          {/* Volumetric Canopy Light Shafts */}
          {!calm && (
            <g pointerEvents="none">
              <polygon points="140,0 245,0 380,450 230,450" fill="url(#mk-beam)" />
              <polygon points="460,0 555,0 695,450 565,450" fill="url(#mk-beam)" />
            </g>
          )}

          {/* LAYER 2 (MID): Cedar & Jungle Trees */}
          <g ref={midTreesRef}>
            {[0, 800].map(ox => (
              <g key={ox} transform={`translate(${ox}, 0)`}>
                {[60, 210, 360, 520, 680].map((tx, idx) => (
                  <g key={tx} transform={`translate(${tx}, 0)`}>
                    <rect x="-10" y="130" width="20" height="230" fill="#3F2718" opacity="0.85" />
                    <circle cx="0" cy={125 + (idx % 2) * 18} r="62" fill={lvl.canopyMid} />
                    <circle cx="-36" cy={145 + (idx % 2) * 12} r="44" fill={lvl.canopyMid} opacity="0.9" />
                    <circle cx="38" cy={148 + (idx % 2) * 12} r="44" fill={lvl.canopyMid} opacity="0.9" />
                  </g>
                ))}
              </g>
            ))}
          </g>

          {/* LAYER 3 (NEAR): Swaying Canopy Leaves + Ground Trail */}
          <g ref={nearLeavesRef}>
            {[0, 800].map(ox => (
              <g key={ox} transform={`translate(${ox}, 0)`}>
                <rect x="0" y="346" width="800" height="104" fill="#15803D" />
                <rect x="0" y="352" width="800" height="32" fill="#A16207" />
                {[40, 180, 320, 470, 620, 750].map(lx => (
                  <path key={lx} d={`M${lx} 0 Q${lx + 24} 52 ${lx - 8} 96 Q${lx - 28} 48 ${lx} 0 Z`} fill="#22C55E" opacity="0.88" />
                ))}
              </g>
            ))}
          </g>

          {/* Overhead Swinging Vine (Pendulum Pivot at 315, 0) */}
          <g ref={vineGroupRef} style={{ transformOrigin: '315px 0px' }}>
            <path d="M315 0 Q306 115 315 235" fill="none" stroke="#166534" strokeWidth="7" strokeLinecap="round" />
            <circle cx="315" cy="235" r="8" fill="#4ADE80" stroke="#14532D" strokeWidth="2.5" />
          </g>

          {/* Kong-Dōji Boss Chase Rig (Big Gorilla / Ibaraki-dōji horned jungle boss) */}
          <g ref={bossGroupRef} style={{ opacity: 0 }}>
            {/* Dec 2026 redraw: Kong-Dōji, a horned oni-gorilla RUNNING to the right after the monkey (legs, swinging arms, face) */}
            <g className={'mk-boss' + (inBoss && !calm ? ' is-run' : '')}>
              <ellipse cx="4" cy="84" rx="46" ry="9" fill="rgba(0,0,0,0.3)" />
              {/* back leg + back arm (darker, behind the body) */}
              <g className="mk-boss-legB" style={{ transformOrigin: '-8px 44px' }}>
                <path d="M-8 44 L-16 78" stroke="#1E1B4B" strokeWidth="17" strokeLinecap="round" />
                <ellipse cx="-12" cy="80" rx="13" ry="6" fill="#1E1B4B" />
              </g>
              <g className="mk-boss-armB" style={{ transformOrigin: '-6px 4px' }}>
                <path d="M-6 4 Q-30 22 -26 46" fill="none" stroke="#1E1B4B" strokeWidth="14" strokeLinecap="round" />
                <circle cx="-26" cy="48" r="8" fill="#1E1B4B" />
              </g>
              {/* body leaning forward */}
              <ellipse cx="2" cy="16" rx="32" ry="34" fill="#4338CA" stroke="#16203F" strokeWidth="4" transform="rotate(14 2 16)" />
              <ellipse cx="12" cy="20" rx="17" ry="20" fill="#818CF8" opacity=".55" transform="rotate(14 12 20)" />
              {/* oni tiger-stripe pants */}
              <path d="M-24 34 Q2 50 28 40 L24 54 Q0 62 -22 50 Z" fill="#FACC15" stroke="#16203F" strokeWidth="3" />
              <path d="M-14 40 l4 14 M0 44 l2 14 M14 43 l-1 13" stroke="#16203F" strokeWidth="3" strokeLinecap="round" />
              {/* front leg */}
              <g className="mk-boss-legF" style={{ transformOrigin: '10px 46px' }}>
                <path d="M10 46 L20 78" stroke="#3730A3" strokeWidth="18" strokeLinecap="round" />
                <ellipse cx="24" cy="80" rx="14" ry="6.5" fill="#312E81" stroke="#16203F" strokeWidth="2" />
              </g>
              {/* head, facing right */}
              <g transform="translate(30 -22)">
                <path d="M-12 -14 L-20 -40 L-2 -20 Z" fill="#FACC15" stroke="#16203F" strokeWidth="3" strokeLinejoin="round" />
                <path d="M8 -16 L16 -42 L18 -16 Z" fill="#FACC15" stroke="#16203F" strokeWidth="3" strokeLinejoin="round" />
                <circle cx="0" cy="0" r="22" fill="#4F46E5" stroke="#16203F" strokeWidth="4" />
                <ellipse cx="9" cy="8" rx="13" ry="10" fill="#A5B4FC" />
                <circle cx="2" cy="-4" r="5.5" fill="#FEF9C3" stroke="#16203F" strokeWidth="2" />
                <circle cx="14" cy="-4" r="5.5" fill="#FEF9C3" stroke="#16203F" strokeWidth="2" />
                <circle cx="4" cy="-3.5" r="2.4" fill="#16203F" /><circle cx="16" cy="-3.5" r="2.4" fill="#16203F" />
                <path d="M-4 -12 L7 -8 M20 -12 L10 -8" stroke="#16203F" strokeWidth="3.2" strokeLinecap="round" />
                <path d="M2 12 Q11 20 20 11" fill="#7F1D1D" stroke="#16203F" strokeWidth="2.5" />
                <path d="M5 13 l2 4 l2 -3 M14 13.5 l2 4 l2 -4" fill="#FFFFFF" stroke="#16203F" strokeWidth="1" />
              </g>
              {/* front arm reaching for the monkey */}
              <g className="mk-boss-armF" style={{ transformOrigin: '16px 4px' }}>
                <path d="M16 4 Q40 6 52 22" fill="none" stroke="#3730A3" strokeWidth="15" strokeLinecap="round" />
                <circle cx="54" cy="24" r="9" fill="#4338CA" stroke="#16203F" strokeWidth="3" />
              </g>
            </g>
          </g>

          {/* Ground Shadow under Monkey */}
          <ellipse ref={shadowRef} cx="0" cy="0" rx="30" ry="8" fill="rgba(0,0,0,0.3)" />

          {/* ARTICULATED MONKEY RIG (60fps overlap on arms, legs, S-curve tail & blinking eyes) */}
          <g ref={monkeyWrapRef}>
            {/* Banana Shield Golden Orbit */}
            {shields > 0 && (
              <circle cx="0" cy="-6" r="46" fill="rgba(250, 204, 21, 0.14)" stroke="#FACC15" strokeWidth="3" strokeDasharray="9 6" />
            )}
            <g ref={monkeyBodyRef} style={{ transformOrigin: '0px 10px' }}>
              {/* S-curve Overlapping Tail (Base + Tip) */}
              <g ref={tailBaseRef} transform="translate(-18, 12)" style={{ transformOrigin: '-18px 12px' }}>
                <path d="M-18 12 Q-46 2 -50 -20" fill="none" stroke="#92400E" strokeWidth="8" strokeLinecap="round" />
                <g ref={tailTipRef} style={{ transformOrigin: '-50px -20px' }}>
                  <path d="M-50 -20 Q-56 -42 -38 -46" fill="none" stroke="#92400E" strokeWidth="7" strokeLinecap="round" />
                </g>
              </g>

              {/* Back Arm & Back Leg */}
              <g ref={legBackRef} style={{ transformOrigin: '-6px 22px' }}>
                <path d="M-6 22 L-14 44 L-4 46" fill="none" stroke="#78350F" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
              </g>
              <g ref={armBackRef} style={{ transformOrigin: '-4px -4px' }}>
                <path d="M-4 -4 L-16 18 L-6 26" fill="none" stroke="#78350F" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
              </g>

              {/* Torso & Belly */}
              <ellipse cx="0" cy="8" rx="20" ry="24" fill="#B45309" stroke="#16203F" strokeWidth="3.5" />
              <ellipse cx="5" cy="10" rx="12" ry="16" fill="#FDE68A" />

              {/* Head, Ears & Face */}
              <g transform="translate(8, -24)">
                <circle cx="-14" cy="0" r="8" fill="#B45309" stroke="#16203F" strokeWidth="3" />
                <circle cx="-14" cy="0" r="4" fill="#FDE68A" />
                <circle cx="0" cy="0" r="19" fill="#B45309" stroke="#16203F" strokeWidth="3.5" />
                <ellipse cx="6" cy="4" rx="13" ry="11" fill="#FDE68A" />
                {/* Blinking & Look-Ahead Eyes */}
                <g ref={eyeGroupRef} style={{ transformOrigin: '6px -3px' }}>
                  <circle cx="2" cy="-3" r="4.3" fill="#FFFFFF" />
                  <circle cx="12" cy="-3" r="4.3" fill="#FFFFFF" />
                  <g ref={pupilGroupRef}>
                    <circle cx="2.5" cy="-3" r="2.3" fill="#16203F" />
                    <circle cx="12.5" cy="-3" r="2.3" fill="#16203F" />
                  </g>
                </g>
                {/* Happy smile */}
                <path d="M3 7 Q8 12 13 7" fill="none" stroke="#16203F" strokeWidth="2.6" strokeLinecap="round" />
              </g>

              {/* Front Leg & Front Arm */}
              <g ref={legFrontRef} style={{ transformOrigin: '6px 22px' }}>
                <path d="M6 22 L14 44 L24 44" fill="none" stroke="#B45309" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
              </g>
              <g ref={armFrontRef} style={{ transformOrigin: '8px -4px' }}>
                <path d="M8 -4 L22 16 L28 10" fill="none" stroke="#B45309" strokeWidth="9.5" strokeLinecap="round" strokeLinejoin="round" />
              </g>
            </g>
          </g>

          {/* LAYER 4 (FOREGROUND): Brushing Jungle Ferns */}
          <g ref={fgFernsRef} pointerEvents="none">
            {[0, 800].map(ox => (
              <g key={ox} transform={`translate(${ox}, 0)`}>
                {[20, 260, 510, 710].map(fx => (
                  <g key={fx} transform={`translate(${fx}, 450)`} opacity="0.86">
                    <path d="M0 0 Q-32 -55 -64 -72 Q-18 -30 0 0 Z" fill="#14532D" />
                    <path d="M0 0 Q8 -68 42 -88 Q24 -36 0 0 Z" fill="#166534" />
                    <path d="M0 0 Q38 -48 74 -56 Q32 -20 0 0 Z" fill="#15803D" />
                  </g>
                ))}
              </g>
            ))}
          </g>
        </svg>

        {/* Particle Canvas (motes, banana sparkles, landing dust, leaf bursts) */}
        <canvas ref={canvasRef} width={800} height={450} className="mk-fx-canvas" />
        <div className={'mk-slow-tint' + (slowActive ? ' is-on' : '')} />

        {inBoss && (
          <div className="mk-boss-banner" role="status">
            🦍 BOSS CHASE! Leap {bossStep + 1} / {lvl.bossSteps}
          </div>
        )}

        {/* Trail Collectible Picture Badge (follows active Emoji / Drawings / 3D Clay mode!) */}
        <div className="mk-trail-token" aria-hidden="true">
          <Pic p={trailItem.p} w={trailItem.w} />
        </div>

        {/* Tsunagi Streak Cheer (3 / 5 / 10+ streaks ONLY — never on mistakes!) */}
        {tsuCheer && (
          <div className="mk-tsu-cheer" data-testid="mk-tsunagi-cheer" role="status">
            <img src={tsuCheer.src} alt="" />
            <div>
              <b>{tsuCheer.text}</b>
              <div lang="ja" style={{ fontSize: '0.75rem', opacity: 0.8 }}>{tsuCheer.ja}</div>
            </div>
          </div>
        )}
      </div>

      {/* Smooth Eased Unit Question Panel */}
      <div className={'mk-qcard' + (pickedOpt ? ' is-running' : '')}>
        <div className="mk-qhead">
          <div className="mk-qprompt">
            <div className="mk-qpic">
              <Pic p={trailItem.p} w={trailItem.w} />
            </div>
            <div className="mk-qtext">
              <h3>{q.prompt}</h3>
              {q.ja && <div lang="ja" className="u-small">{q.ja}</div>}
            </div>
          </div>
          {q.speak && (
            <button type="button" className="u-btn" onClick={() => say(q.speak!)}>
              🔊 Listen
            </button>
          )}
        </div>

        <div className="mk-choices" role="group" aria-label="Answer choices">
          {q.options.map((opt, i) => {
            const cls =
              pickedOpt !== null
                ? opt === q.answer
                  ? ' is-good'
                  : opt === pickedOpt
                    ? ' is-bad'
                    : ''
                : '';
            return (
              <button
                key={`${opt}-${i}`}
                type="button"
                className={'mk-choice' + cls}
                disabled={pickedOpt !== null}
                onClick={() => handleChoice(opt)}
              >
                <AutoFitText as="span" text={opt} minPx={12} />
              </button>
            );
          })}
        </div>

        <p className="u-small u-center" style={{ margin: '0.55rem 0 0' }} aria-live="polite">
          {statusMsg}
        </p>
      </div>
    </div>
  );
}

/** Unit-route Monkey Escape (#/<gid>/<uid>/monkey) — pulls questions directly from the selected unit! */
export function MonkeyEscape({ ctx }: { ctx: GameCtx }) {
  const askNext = useMemo(() => buildUnitQuestioner(ctx), [ctx]);
  return (
    <MonkeyEscapeRunner
      askNext={askNext}
      onRecord={(word, ok) => ctx.record(word, ok)}
      onFinish={(score, correct, asked) =>
        ctx.finish(correct, Math.max(1, asked), { title: `🐵 Monkey Escape: ${score} pts` })
      }
      unitItems={ctx.pool.length ? ctx.pool : ctx.all}
    />
  );
}

/** Fun Zone Monkey Escape — uses Fun Zone Hooks (unit or whole-grade selector in Fun Zone)! */
export function MonkeyEscapeFZ({ hooks }: { hooks: Hooks }) {
  const askNext = useCallback((): Q => {
    return (
      hooks.ask(false) || {
        prompt: 'Go straight! Which word means 公園?',
        pic: '🌳',
        options: shuffle(['park', 'station', 'school', 'bank']),
        answer: 'park',
        word: 'park',
        speak: 'park',
      }
    );
  }, [hooks]);

  return (
    <MonkeyEscapeRunner
      askNext={askNext}
      onRecord={(word, ok) => hooks.record(word, ok)}
      onFinish={(score, correct, asked) => hooks.done(score, correct, asked)}
    />
  );
}
