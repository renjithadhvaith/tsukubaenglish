/* 🐸 THE LIVING LEARNING RIVERS — Gama-chan's Journey Through the Tsukuba Learning Universe
   - Transforms the 5 real existing Learning Rivers into living Japanese countryside storybook journeys.
   - Reuses buildLearningUniverse() (zero duplicate curriculum/skills/edges) & real unitStars() progress.
   - Features Gama-chan (ガマちゃん) movement controller (walk, hop, discover, celebrate, think, point, rest),
     prerequisite wooden bridges, floating clickable vocabulary (via existing say()), skip/fast-forward,
     reduced-motion support, and document.visibilityState auto-pause. */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { lockIdFor } from '../lib/core';
import { useLocks } from '../lib/locks';
import { say } from '../lib/speech';
import {
  PROVENANCE_LABEL,
  type LearningUniverseData,
} from './learningGraph';
import { GamaChanRig, type GamaAnim, type GamaView } from './GamaChanRig';
import {
  STONE_STATE_META,
  buildLivingRiverModel,
  type RiverStopModel,
} from './riverProgressAdapter';
import './livingRivers.css';

export interface LivingLearningRiversProps {
  universe: LearningUniverseData;
  onNavigateUnit: (gid: string, uid: string) => void;
  onNavigateSkill: (skillId: string) => void;
}

const STAGE_LABEL: Record<string, { short: string; label: string }> = {
  introduced: { short: 'I', label: 'Introduced' },
  practised: { short: 'P', label: 'Practised' },
  revisited: { short: 'R', label: 'Revisited' },
};

function prefersReducedMotion(): boolean {
  try {
    return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

export function LivingLearningRivers({
  universe,
  onNavigateUnit,
  onNavigateSkill,
}: LivingLearningRiversProps) {
  const L = useLocks();

  // Active river (defaults to River 1 of the 5 real rivers)
  const [activeRiverId, setActiveRiverId] = useState<string>(universe.rivers[0]?.id ?? 'river-quantities');
  const activeRiver = useMemo(
    () => universe.rivers.find((r) => r.id === activeRiverId) ?? universe.rivers[0]!,
    [universe.rivers, activeRiverId],
  );

  // Build real progress model (zero fabricated completion!)
  const lockSig = L ? (L.teacher ? 'T' : JSON.stringify(L.rows ?? [])) : 'N';
  const model = useMemo(
    () =>
      buildLivingRiverModel(activeRiver, universe, {
        isUnitOpen: (gid, uid) => !L || L.teacher || L.isOpen(lockIdFor(gid, uid)),
      }),
    [activeRiver, universe, lockSig], // eslint-disable-line react-hooks/exhaustive-deps
  );

  // Gama-chan movement & expression controller state
  const [selectedIdx, setSelectedIdx] = useState<number>(0);
  const [gamaIdx, setGamaIdx] = useState<number>(0);
  const [gamaAnim, setGamaAnim] = useState<GamaAnim>('idle');
  const [gamaView, setGamaView] = useState<GamaView>('three-quarter');
  const [gamaFacing, setGamaFacing] = useState<'right' | 'left'>('right');
  const [isTraveling, setIsTraveling] = useState<boolean>(false);
  const [fastMode, setFastMode] = useState<boolean>(false);
  const [pageHidden, setPageHidden] = useState<boolean>(false);
  const [gamaNote, setGamaNote] = useState<string>('Tap any stepping stone to explore this river with Gama-chan!');
  const travelTimer = useRef<number | null>(null);

  // Pause all animations automatically when the browser tab is hidden
  useEffect(() => {
    const onVis = () => setPageHidden(document.visibilityState === 'hidden');
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  // Reset Gama-chan sensibly when switching rivers
  useEffect(() => {
    if (travelTimer.current) window.clearTimeout(travelTimer.current);
    setSelectedIdx(0);
    setGamaIdx(0);
    setIsTraveling(false);
    setGamaAnim('idle');
    setGamaView('three-quarter');
    setGamaFacing('right');
    setGamaNote(`Welcome to ${activeRiver.title}! Tap a stepping stone to hop along the path.`);
  }, [activeRiver.id, activeRiver.title]);

  useEffect(() => {
    return () => {
      if (travelTimer.current) window.clearTimeout(travelTimer.current);
    };
  }, []);

  const arriveAtStop = (targetIdx: number, stopModel: RiverStopModel) => {
    setGamaIdx(targetIdx);
    setIsTraveling(false);
    setGamaView('three-quarter');

    if (stopModel.state === 'unit_progress') {
      setGamaAnim('celebrate');
      setGamaFacing('right');
      setGamaNote(
        `Nice! You have ${stopModel.stars}★ recorded in ${stopModel.unit?.title ?? stopModel.stop.label}. Keep practising this skill!`,
      );
    } else if (stopModel.state === 'prereq_required') {
      setGamaAnim('think');
      setGamaFacing('left'); // Look back toward the earlier prerequisite bridge!
      const preName = stopModel.prereqSkills[0]?.name ?? 'an earlier skill';
      setGamaNote(`Hmm! Cross the prerequisite bridge from "${preName}" first to prepare for this stone.`);
    } else if (stopModel.isLockedByTeacher) {
      setGamaAnim('rest');
      setGamaFacing('right');
      setGamaNote(`This unit is currently locked in classroom settings — ask your teacher when it opens!`);
    } else if (stopModel.unit && stopModel.unit.sampleWords.length > 0) {
      setGamaAnim('discover');
      setGamaFacing('right');
      setGamaNote(`Ooh! Look at the vocabulary waiting at ${stopModel.unit.title}! Tap a word to hear it.`);
    } else {
      setGamaAnim('point');
      setGamaFacing('right');
      setGamaNote(`Let’s check out ${stopModel.skill?.name ?? stopModel.stop.label}!`);
    }
  };

  /** Natural stepping-stone hop controller (with instant skip/fast-forward & reduced-motion support). */
  const travelToStop = (targetIdx: number) => {
    const stopModel = model.stops[targetIdx];
    if (!stopModel) return;

    setSelectedIdx(targetIdx);
    if (travelTimer.current) window.clearTimeout(travelTimer.current);

    if (targetIdx === gamaIdx || fastMode || prefersReducedMotion()) {
      arriveAtStop(targetIdx, stopModel);
      return;
    }

    const dir = targetIdx > gamaIdx ? 1 : -1;
    setGamaFacing(dir > 0 ? 'right' : 'left');
    setGamaView('side');
    setIsTraveling(true);

    let stepCur = gamaIdx;
    const stepNext = () => {
      stepCur += dir;
      setGamaIdx(stepCur);
      setGamaAnim(Math.abs(targetIdx - stepCur) > 0 ? 'hop' : 'walk');
      if (stepCur === targetIdx) {
        travelTimer.current = window.setTimeout(() => {
          arriveAtStop(targetIdx, stopModel);
        }, 180);
      } else {
        travelTimer.current = window.setTimeout(stepNext, 180);
      }
    };
    setGamaAnim('hop');
    travelTimer.current = window.setTimeout(stepNext, 120);
  };

  const skipTravel = () => {
    if (travelTimer.current) window.clearTimeout(travelTimer.current);
    const stopModel = model.stops[selectedIdx];
    if (stopModel) arriveAtStop(selectedIdx, stopModel);
  };

  const selectedStop = model.stops[selectedIdx] ?? model.stops[0]!;
  const gamaStop = model.stops[gamaIdx] ?? model.stops[0]!;
  const animPaused = pageHidden || prefersReducedMotion();

  // Build smooth SVG polyline/curve for the winding river path
  const riverSvgPath = useMemo(() => {
    const pts = model.stops.map((s) => ({ x: s.xPct * 10, y: s.yPct * 3.4 }));
    if (pts.length === 0) return '';
    let d = `M 20 ${pts[0]!.y} L ${pts[0]!.x} ${pts[0]!.y}`;
    for (let i = 1; i < pts.length; i++) {
      const prev = pts[i - 1]!;
      const cur = pts[i]!;
      const cx = (prev.x + cur.x) / 2;
      d += ` Q ${cx} ${prev.y}, ${cur.x} ${cur.y}`;
    }
    const last = pts[pts.length - 1]!;
    d += ` L 980 ${last.y}`;
    return d;
  }, [model.stops]);

  const floatingWords = selectedStop?.unit?.sampleWords.slice(0, 6) ?? [];

  return (
    <section
      className="lr-root"
      data-testid="living-learning-rivers"
      data-river-id={activeRiver.id}
      style={{
        ['--lr-sky-top' as string]: model.theme.skyTop,
        ['--lr-sky-bot' as string]: model.theme.skyBottom,
        ['--lr-accent' as string]: model.theme.accentColor,
      }}
    >
      {/* Header & 5-River Journey Switcher */}
      <div className="lr-head">
        <div>
          <div className="lr-eyebrow">🐸 GAMA-CHAN’S JOURNEY · THE FIVE LIVING LEARNING RIVERS</div>
          <h3>Learning is a journey. Every new skill takes you somewhere.</h3>
          <p className="lr-sub">
            Choose one of the 5 Tsukuba Learning Rivers. Tap any stepping stone to walk and hop along the curriculum with Gama-chan (ガマちゃん).
          </p>
        </div>
        <div className="lr-controls">
          <button
            type="button"
            className={`lr-pill${fastMode ? ' is-on' : ''}`}
            data-testid="lr-fast-toggle"
            onClick={() => setFastMode((v) => !v)}
          >
            ⏩ {fastMode ? 'Fast Travel: ON' : 'Fast Travel'}
          </button>
          {isTraveling && (
            <button type="button" className="lr-pill lr-skip-btn" data-testid="lr-skip-btn" onClick={skipTravel}>
              Skip Hop →
            </button>
          )}
        </div>
      </div>

      {/* River Selector Pills (all 5 real rivers, preserving exact names) */}
      <div className="lr-river-tabs" role="tablist" aria-label="Five Living Learning Rivers">
        {universe.rivers.map((r, idx) => (
          <button
            key={r.id}
            type="button"
            role="tab"
            aria-selected={r.id === activeRiver.id}
            data-testid={`lr-river-tab-${r.id}`}
            className={`lr-river-tab${r.id === activeRiver.id ? ' is-active' : ''}`}
            onClick={() => {
              if (travelTimer.current) window.clearTimeout(travelTimer.current);
              setSelectedIdx(0);
              setGamaIdx(0);
              setIsTraveling(false);
              setGamaAnim('idle');
              setGamaView('three-quarter');
              setGamaFacing('right');
              setActiveRiverId(r.id);
            }}
          >
            <span className="lr-tab-num">{idx + 1}</span>
            <span>{r.title.replace(/^The\s+/i, '').replace(/\s+River$/i, '')}</span>
          </button>
        ))}
      </div>

      {/* Active River Banner */}
      <div className="lr-river-banner">
        <div>
          <strong>{activeRiver.title}</strong>{' '}
          <span className="lr-ja" lang="ja">
            {activeRiver.ja}
          </span>
          <p className="lr-river-desc">
            {activeRiver.description} <em className="lr-spiral">({activeRiver.spiralNote})</em>
          </p>
        </div>
        <div className="lr-banner-meta">
          <span className="lr-season-pill">{model.theme.seasonLabel}</span>
          <span className="lr-prov-pill">{PROVENANCE_LABEL[activeRiver.provenance].label}</span>
          <span className="lr-stars-pill" data-testid="lr-river-progress">
            {model.theme.milestoneIcon} {model.unitsWithProgressCount}/{model.stops.length} units with stars · ⭐ {model.totalStars}
          </span>
        </div>
      </div>

      {/* =====================================================================
          STORYBOOK LANDSCAPE CANVAS (DESKTOP / TABLET / CLASSROOM TV)
         ===================================================================== */}
      <div className={`lr-scene-wrap${animPaused ? ' is-paused' : ''}`} data-testid="lr-scene-canvas">
        {/* Hand-painted SVG Mount Tsukuba twin peaks, drifting clouds, flowing river & prerequisite bridges */}
        <svg viewBox="0 0 1000 340" className="lr-scene-svg" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id={`sky-${activeRiver.id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={model.theme.skyTop} />
              <stop offset="100%" stopColor={model.theme.skyBottom} />
            </linearGradient>
          </defs>

          {/* Sky backdrop */}
          <rect x="0" y="0" width="1000" height="340" fill={`url(#sky-${activeRiver.id})`} />

          {/* Drifting storybook clouds */}
          <g className="lr-clouds" opacity="0.72">
            <ellipse cx="170" cy="48" rx="46" ry="15" fill="#ffffff" />
            <ellipse cx="195" cy="44" rx="34" ry="13" fill="#ffffff" />
            <ellipse cx="760" cy="56" rx="52" ry="16" fill="#ffffff" />
            <ellipse cx="792" cy="51" rx="32" ry="12" fill="#ffffff" />
          </g>

          {/* Mount Tsukuba Twin Peaks silhouette (Nantai-san & Nyotai-san) */}
          <path
            d="M0 175 Q180 140 330 148 L430 68 Q465 92 495 84 L555 58 L690 146 Q850 135 1000 165 L1000 340 L0 340 Z"
            fill={model.theme.mountainColor}
            opacity="0.55"
          />

          {/* Rolling Tsukuba countryside hills & rice-field terraces */}
          <path
            d="M0 185 Q240 142 510 176 Q780 210 1000 158 L1000 340 L0 340 Z"
            fill={model.theme.hillColor}
            opacity="0.78"
          />
          <path
            d="M0 215 Q320 185 620 212 Q820 228 1000 198 L1000 340 L0 340 Z"
            fill={model.theme.bankColor}
          />

          {/* Winding flowing river bed + animated water highlight */}
          <path
            d={riverSvgPath}
            fill="none"
            stroke={model.theme.waterColor}
            strokeWidth="58"
            strokeLinecap="round"
          />
          <path
            d={riverSvgPath}
            fill="none"
            stroke={model.theme.waterHighlight}
            strokeWidth="12"
            strokeDasharray="24 22"
            strokeLinecap="round"
            className="lr-water-flow"
            opacity="0.65"
          />

          {/* Wooden Prerequisite Bridges connecting stops linked by SKILL_EDGES */}
          {model.bridges.map((br, bi) => {
            const a = model.stops[br.fromIndex]!;
            const b = model.stops[br.toIndex]!;
            const x1 = a.xPct * 10;
            const y1 = a.yPct * 3.4;
            const x2 = b.xPct * 10;
            const y2 = b.yPct * 3.4;
            const mx = (x1 + x2) / 2;
            const my = Math.min(y1, y2) - 28;
            const isHighlighted = selectedIdx === br.toIndex || selectedIdx === br.fromIndex;
            return (
              <g key={bi} className={`lr-bridge${isHighlighted ? ' is-lit' : ''}`}>
                <path
                  d={`M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`}
                  fill="none"
                  stroke={isHighlighted ? '#b45309' : '#92400e'}
                  strokeWidth={isHighlighted ? '8' : '5'}
                  strokeDasharray="8 4"
                  opacity={isHighlighted ? 0.95 : 0.65}
                />
              </g>
            );
          })}
        </svg>

        {/* Subtle Wildlife & Swaying Countryside Flora */}
        <span className="lr-wildlife" aria-hidden="true">
          {model.theme.wildlife}
        </span>

        {/* Interactive Stepping Stones (Desktop/TV spatial positions) */}
        <div className="lr-stones-layer">
          {model.stops.map((st) => {
            const sm = STONE_STATE_META[st.state];
            const isSelected = st.index === selectedIdx;
            const stage = STAGE_LABEL[st.stop.stage] ?? { short: 'P', label: 'Practised' };
            return (
              <button
                key={`${st.unitKey}-${st.index}`}
                type="button"
                className={`lr-stone lr-tone-${sm.tone}${isSelected ? ' is-selected' : ''}`}
                style={{ left: `${st.xPct}%`, top: `${st.yPct}%` }}
                data-testid={`lr-stone-${st.index}`}
                data-state={st.state}
                aria-pressed={isSelected}
                aria-label={`Stop ${st.index + 1}: ${st.stop.label}. Skill: ${st.skill?.name ?? st.stop.skillId}. Status: ${sm.label}. ${st.stars} stars.`}
                onClick={() => travelToStop(st.index)}
              >
                <span className="lr-stone-top">
                  <span className="lr-stone-icon" aria-hidden="true">
                    {st.state === 'unit_progress' ? model.theme.milestoneIcon : sm.icon}
                  </span>
                  <span className="lr-stone-stage">{stage.short}</span>
                </span>
                <span className="lr-stone-grade">
                  {st.stop.gid.toUpperCase()} {st.stop.uid.toUpperCase()}
                </span>
                <span className="lr-stone-name">{st.skill?.emoji} {st.unit?.title ?? st.stop.label}</span>
                <span className="lr-stone-status-text">{sm.label}</span>
              </button>
            );
          })}

          {/* Animated Gama-chan positioned smoothly at current stone */}
          <div
            className="lr-gama-actor"
            style={{
              left: `${gamaStop.xPct}%`,
              top: `${Math.max(18, gamaStop.yPct - 18)}%`,
            }}
          >
            <GamaChanRig
              anim={gamaAnim}
              view={gamaView}
              facing={gamaFacing}
              size={84}
              paused={animPaused}
              label={`Gama-chan (${gamaAnim}) at ${gamaStop.stop.label}`}
            />
          </div>
        </div>
      </div>

      {/* =====================================================================
          MOBILE ADAPTED VERTICAL STEPPING-STONE TRAIL (<= 680px)
         ===================================================================== */}
      <div className="lr-mobile-trail" data-testid="lr-mobile-trail">
        <div className="lr-mobile-gama-bar">
          <GamaChanRig anim={gamaAnim} view="front" size={64} paused={animPaused} />
          <p className="lr-gama-bubble">{gamaNote}</p>
        </div>
        <div className="lr-mobile-steps">
          {model.stops.map((st) => {
            const sm = STONE_STATE_META[st.state];
            const isSelected = st.index === selectedIdx;
            return (
              <button
                key={`mob-${st.unitKey}-${st.index}`}
                type="button"
                className={`lr-mobile-step lr-tone-${sm.tone}${isSelected ? ' is-selected' : ''}`}
                onClick={() => travelToStop(st.index)}
              >
                <span className="lr-mob-badge">
                  {st.state === 'unit_progress' ? model.theme.milestoneIcon : sm.icon} {st.stop.gid.toUpperCase()} {st.stop.uid.toUpperCase()}
                </span>
                <strong>{st.unit?.title ?? st.stop.label}</strong>
                <span className="lr-mob-status">{sm.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Gama-chan Speech Bubble (Desktop/TV) + Quick Mood Preview */}
      <div className="lr-gama-dialogue">
        <span className="lr-gama-tag">🐸 Gama-chan (ガマちゃん):</span>
        <span>{gamaNote}</span>
        <div className="lr-pose-strip" aria-label="Gama-chan reactions">
          {(['idle', 'hop', 'discover', 'celebrate', 'think', 'rest'] as GamaAnim[]).map((a) => (
            <button
              key={a}
              type="button"
              className={`lr-pose-btn${gamaAnim === a ? ' is-on' : ''}`}
              onClick={() => setGamaAnim(a)}
            >
              {a}
            </button>
          ))}
        </div>
      </div>

      {/* =====================================================================
          COMPACT SKILL INTERACTION PANEL (REAL DATA & EXISTING ROUTES)
         ===================================================================== */}
      {selectedStop && (
        <div className="lr-panel" data-testid="lr-interaction-panel">
          <div className="lr-panel-head">
            <div>
              <span className={`lr-state-badge lr-tone-${STONE_STATE_META[selectedStop.state].tone}`}>
                {STONE_STATE_META[selectedStop.state].icon} {STONE_STATE_META[selectedStop.state].label} ·{' '}
                <span lang="ja">{STONE_STATE_META[selectedStop.state].ja}</span>
              </span>
              <h4>
                {selectedStop.skill?.emoji} {selectedStop.skill?.name ?? selectedStop.stop.skillId}
              </h4>
              <p className="lr-panel-sub">
                <b>{selectedStop.stop.label}</b> · {STAGE_LABEL[selectedStop.stop.stage]?.label} ·{' '}
                {PROVENANCE_LABEL[selectedStop.stop.provenance].label} · Unit stars recorded: ⭐ {selectedStop.stars}{' '}
                <em>(unit-level progress; not individual skill mastery)</em>
                {selectedStop.isLockedByTeacher && <> · 🔒 Locked in class</>}
              </p>
            </div>
            <div className="lr-panel-actions">
              <button
                type="button"
                className="lr-cta lr-cta-primary"
                data-testid="lr-open-unit-btn"
                onClick={() => onNavigateUnit(selectedStop.stop.gid, selectedStop.stop.uid)}
              >
                Open Unit ({selectedStop.stop.gid.toUpperCase()} {selectedStop.stop.uid.toUpperCase()}) →
              </button>
              {selectedStop.skill && (
                <button
                  type="button"
                  className="lr-cta"
                  data-testid="lr-open-skill-btn"
                  onClick={() => onNavigateSkill(selectedStop.skill!.id)}
                >
                  Inspect Skill →
                </button>
              )}
            </div>
          </div>

          <p className="lr-panel-rel">
            <b>Why this stone matters:</b> {selectedStop.stop.relationship}
            {selectedStop.skill && <> — {selectedStop.skill.summary}</>}
          </p>

          {/* Prerequisite Bridges (navigable!) */}
          {selectedStop.prereqEdges.length > 0 && (
            <div className="lr-prereq-box" data-testid="lr-prereq-box">
              <strong>🌉 Prerequisite Bridges (Earlier Skills That Support This Stone):</strong>
              <div className="lr-chip-row">
                {selectedStop.prereqEdges.map((edge) => {
                  const pre = selectedStop.prereqSkills.find((s) => s.id === edge.fromSkillId);
                  if (!pre) return null;
                  return (
                    <button
                      key={edge.fromSkillId}
                      type="button"
                      className="lr-bridge-chip"
                      data-testid={`lr-prereq-link-${pre.id}`}
                      onClick={() => onNavigateSkill(pre.id)}
                      title={edge.reason}
                    >
                      🌉 {pre.emoji} {pre.name} ({PROVENANCE_LABEL[edge.provenance].label}) →
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Floating Real Vocabulary Discoveries (clickable audio via existing say()) */}
          {floatingWords.length > 0 && (
            <div className="lr-vocab-box" data-testid="lr-vocab-box">
              <strong>🍃 Floating Vocabulary Discoveries (Tap to hear):</strong>
              <div className="lr-chip-row">
                {floatingWords.map((w) => (
                  <button
                    key={w}
                    type="button"
                    className="lr-vocab-chip"
                    data-testid={`lr-vocab-${w.toLowerCase().replace(/\s+/g, '-')}`}
                    onClick={() => {
                      setGamaAnim('point');
                      say(w, 0.85);
                    }}
                  >
                    🔊 {w}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

export default LivingLearningRivers;
