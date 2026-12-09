/* 🌌 Tsukuba Learning Universe — Bird's-Eye Curriculum Explorer, Skill Network,
   Teacher Curriculum Map & English Under the Microscope (Hidden English)
   - All views read from the single pure Learning Brain (./learningGraph.ts)
   - Switching views preserves the active Grade, Unit, Skill, or Discovery selection
   - Every game/unit launch opens a real existing Tsukuba English route via go(...)
   - Clearly distinguishes Curriculum Coverage, Mapping Status, and Student Mastery */

import { openWithReturn } from '../lib/returnTo';
import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { go } from '../lib/router';
import { prefetchWorldGateway } from '../lib/prefetch';
import {
  MAPPING_STATUS_META,
  PROVENANCE_LABEL,
  SKILL_STRANDS,
  buildLearningUniverse,
  getSkillById,
  getSkillProficiency,
  type CoverageStage,
  type MappingStatus,
  type SkillStrand,
} from './learningGraph';
import { getDiscoveryById } from './hiddenEnglishData';
import { HiddenEnglishLab } from './HiddenEnglishLab';
import { LivingLearningRivers } from './LivingLearningRivers';
import './universe.css';
import { CuteLoader } from '../components/CuteLoader';

/* ⚡ Lazy-load the heavy 2D papercraft World Gateway so opening Hidden English or Curriculum Map stays fast */
const WorldGateway = lazy(() => import('../world/WorldGateway').then((m) => ({ default: m.WorldGateway })));

export type UniverseView = 'world' | 'universe' | 'network' | 'map' | 'microscope';

export interface LearningUniversePageProps {
  initialView?: UniverseView;
  initialDiscoveryId?: string | null;
  /** 🗺️ World Gateway (#/universe/rivers): scroll to the Living Learning Rivers once the page is open */
  initialFocus?: 'rivers' | null;
}

const STAGE_BADGE: Record<CoverageStage, { short: string; label: string; cls: string }> = {
  introduced: { short: 'I', label: 'Introduced', cls: 'is-intro' },
  practised: { short: 'P', label: 'Practised', cls: 'is-prac' },
  revisited: { short: 'R', label: 'Revisited', cls: 'is-rev' },
};

export function LearningUniversePage({
  initialView = 'universe',
  initialDiscoveryId = null,
  initialFocus = null,
}: LearningUniversePageProps) {
  const universe = useMemo(() => buildLearningUniverse(), []);

  /* #/universe/rivers: bring the rivers into view (no smooth scroll under reduce motion) */
  useEffect(() => {
    if (initialFocus !== 'rivers') return undefined;
    const t = window.setTimeout(() => {
      const el = document.querySelector('[data-testid="lu-learning-rivers"]');
      if (!el || typeof (el as HTMLElement).scrollIntoView !== 'function') return;
      let calm = false;
      try { calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { /* ignore */ }
      (el as HTMLElement).scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
    }, 120);
    return () => window.clearTimeout(t);
  }, [initialFocus]);

  // Shared selection state preserved across ALL views!
  const [view, setView] = useState<UniverseView>(initialView);
  const [selectedGradeId, setSelectedGradeId] = useState<string | null>(null);
  const [selectedUnitKey, setSelectedUnitKey] = useState<string | null>(null);
  const [selectedSkillId, setSelectedSkillId] = useState<string | null>(null);
  const [selectedDiscoveryId, setSelectedDiscoveryId] = useState<string | null>(initialDiscoveryId);

  /* Keep mounted LearningUniversePage synced when hash navigation changes between #/universe/* and #/microscope/* */
  useEffect(() => {
    setView(initialView);
  }, [initialView]);
  useEffect(() => {
    if (initialDiscoveryId !== null) setSelectedDiscoveryId(initialDiscoveryId);
  }, [initialDiscoveryId]);

  // Curriculum Map interactive filters & progressive-disclosure state
  const [mapMode, setMapMode] = useState<'units' | 'matrix'>('units');
  const [filterGrade, setFilterGrade] = useState<string>('ALL');
  const [filterStrand, setFilterStrand] = useState<SkillStrand | 'ALL'>('ALL');
  const [filterStatus, setFilterStatus] = useState<MappingStatus | 'ALL'>('ALL');
  const [filterStage, setFilterStage] = useState<CoverageStage | 'ALL'>('ALL');
  const [filterHiddenOnly, setFilterHiddenOnly] = useState<boolean>(false);
  const [filterResource, setFilterResource] = useState<'ALL' | 'comic' | 'special'>('ALL');
  const [expandedMapUnitKey, setExpandedMapUnitKey] = useState<string | null>(null);

  const selectedGrade = selectedGradeId
    ? universe.grades.find((g) => g.id === selectedGradeId) ?? null
    : null;
  const selectedUnit = selectedUnitKey ? universe.unitsByKey[selectedUnitKey] ?? null : null;
  const selectedSkill = selectedSkillId ? getSkillById(selectedSkillId) ?? null : null;

  const allUnits = useMemo(() => universe.grades.flatMap((g) => g.units), [universe]);

  const filteredMapUnits = useMemo(() => {
    return allUnits.filter((u) => {
      if (filterGrade !== 'ALL' && u.gid !== filterGrade) return false;
      if (filterStatus !== 'ALL' && u.mappingStatus !== filterStatus) return false;
      if (filterStrand !== 'ALL' && !u.skillPlacements.some((sp) => sp.strand === filterStrand)) return false;
      if (filterStage !== 'ALL' && !u.skillPlacements.some((sp) => sp.stage === filterStage)) return false;
      if (filterHiddenOnly && u.discoveryIds.length === 0) return false;
      if (filterResource === 'comic' && u.comics.length === 0) return false;
      if (filterResource === 'special' && !u.activities.some((a) => a.isSpecial)) return false;
      return true;
    });
  }, [allUnits, filterGrade, filterStatus, filterStrand, filterStage, filterHiddenOnly, filterResource]);

  const filteredMatrixSkills = useMemo(() => {
    return universe.skills.filter((sk) => {
      if (filterStrand !== 'ALL' && sk.strand !== filterStrand) return false;
      if (filterHiddenOnly && sk.discoveryIds.length === 0) return false;
      if (filterStage !== 'ALL' && !sk.placements.some((p) => p.stage === filterStage)) return false;
      return true;
    });
  }, [universe.skills, filterStrand, filterHiddenOnly, filterStage]);

  const resetMapFilters = () => {
    setFilterGrade('ALL');
    setFilterStrand('ALL');
    setFilterStatus('ALL');
    setFilterStage('ALL');
    setFilterHiddenOnly(false);
    setFilterResource('ALL');
  };

  // Navigation helpers
  const zoomToAllGrades = () => {
    setSelectedGradeId(null);
    setSelectedUnitKey(null);
    setSelectedSkillId(null);
    setView('universe');
  };

  const zoomToGrade = (gid: string) => {
    setSelectedGradeId(gid);
    setSelectedUnitKey(null);
    setSelectedSkillId(null);
    setView('universe');
  };

  const zoomToUnit = (gid: string, uid: string) => {
    setSelectedGradeId(gid);
    setSelectedUnitKey(`${gid}/${uid}`);
    setSelectedSkillId(null);
    setView('universe');
  };

  const zoomToSkill = (skillId: string) => {
    setSelectedSkillId(skillId);
    setView('universe');
  };

  const openDiscovery = (id: string) => {
    setSelectedDiscoveryId(id);
    setView('microscope');
  };

  return (
    <div className="lu-root" data-testid="lu-root" data-view={view}>
      {/* Top Header & Persistent View Switcher */}
      <header className="lu-header">
        <div className="lu-header-top">
          <div>
            <div className="lu-eyebrow">🌌 TSUKUBA LEARNING UNIVERSE · GRADES 3–9</div>
            <h1 className="lu-title">Explore the Whole English Curriculum</h1>
          </div>
        </div>

        <nav className="lu-tabs" aria-label="Learning Universe Views">
          <button
            type="button"
            data-testid="lu-tab-world"
            className={`lu-tab lu-tab-world${view === 'world' ? ' is-active' : ''}`}
            onPointerEnter={() => { void prefetchWorldGateway(); }}
            onFocus={() => { void prefetchWorldGateway(); }}
            onClick={() => setView('world')}
          >
            🗺️ World Gateway <span lang="ja" className="lu-tab-ja">入口</span>
          </button>
          <button
            type="button"
            data-testid="lu-tab-universe"
            className={`lu-tab${view === 'universe' ? ' is-active' : ''}`}
            onClick={() => setView('universe')}
          >
            🌌 Learning Universe
          </button>
          <button
            type="button"
            data-testid="lu-tab-network"
            className={`lu-tab${view === 'network' ? ' is-active' : ''}`}
            onClick={() => setView('network')}
          >
            🕸️ Skill Network ({universe.stats.skillCount})
          </button>
          <button
            type="button"
            data-testid="lu-tab-map"
            className={`lu-tab${view === 'map' ? ' is-active' : ''}`}
            onClick={() => setView('map')}
          >
            🗺️ Curriculum Map
          </button>
          <button
            type="button"
            data-testid="lu-tab-microscope"
            className={`lu-tab lu-tab-micro${view === 'microscope' ? ' is-active' : ''}`}
            onClick={() => setView('microscope')}
          >
            🔬 Hidden English ({universe.stats.discoveryCount})
          </button>
          <button
            type="button"
            data-testid="lu-tab-grammar-roots"
            className="lu-tab"
            onClick={() => {
              const g = selectedGradeId || 'g5';
              const u = selectedUnit?.uid || 'u1';
              openWithReturn(`${g}/${u}/roots`);
            }}
          >
            🌳 Grammar Roots <span lang="ja" className="lu-tab-ja">文法の根っこ</span>
          </button>
        </nav>

        {/* Persistent Context Breadcrumbs */}
        <div className="lu-breadcrumbs" data-testid="lu-breadcrumbs" aria-label="Exploration level">
          <button type="button" className="lu-crumb" onClick={zoomToAllGrades}>
            🌌 All Grades (3–9)
          </button>
          {selectedGrade && (
            <>
              <span aria-hidden="true">›</span>
              <button type="button" className="lu-crumb" onClick={() => zoomToGrade(selectedGrade.id)}>
                {selectedGrade.regionEmoji} Grade {selectedGrade.grade} ({selectedGrade.book})
              </button>
            </>
          )}
          {selectedUnit && (
            <>
              <span aria-hidden="true">›</span>
              <button
                type="button"
                className="lu-crumb"
                onClick={() => zoomToUnit(selectedUnit.gid, selectedUnit.uid)}
              >
                {selectedUnit.emoji} {selectedUnit.title}
              </button>
            </>
          )}
          {selectedSkill && (
            <>
              <span aria-hidden="true">›</span>
              <span className="lu-crumb is-current">
                {selectedSkill.emoji} {selectedSkill.name}
              </span>
            </>
          )}
        </div>
      </header>

      {/* =====================================================================
          VIEW A: LEARNING UNIVERSE (5-LEVEL INTERACTIVE CLAY EXPLORATION)
         ===================================================================== */}
      {view === 'world' && (
        <div className="lu-view-body" data-testid="lu-view-world">
          <Suspense fallback={<CuteLoader icon="world" emoji="🌏" label="Opening the World Gateway…" ja="せかいへの とびらを ひらいているよ…" />}>
            <WorldGateway universeStats={{ rivers: universe.stats.riverCount, discoveries: universe.stats.discoveryCount, units: universe.stats.unitCount, skills: universe.stats.skillCount }} />
          </Suspense>
        </div>
      )}

      {view === 'universe' && (
        <div className="lu-view-body" data-testid="lu-view-universe">
          {/* LEVEL 4 — SKILL EXPLORER */}
          {selectedSkill ? (
            <section className="lu-panel" data-testid="lu-level-skill">
              <div className="lu-panel-head">
                <div>
                  <span className="lu-level-tag">
                    LEVEL 4 · SKILL EXPLORER · {selectedSkill.strand.toUpperCase()} · {selectedSkill.gradeRange}
                  </span>
                  <h2>
                    {selectedSkill.emoji} {selectedSkill.name}
                  </h2>
                  <p className="lu-ja" lang="ja">{selectedSkill.ja}</p>
                </div>
                <button
                  type="button"
                  className="lu-pill"
                  onClick={() => setSelectedSkillId(null)}
                >
                  ← Back
                </button>
              </div>

              <p className="lu-lead">{selectedSkill.summary}</p>
              <p className="lu-evidence-note">
                <b>Curriculum relevance:</b> {selectedSkill.curriculumEvidence}
              </p>

              {/* 6-Stage Cognitive Progression (keeps skill taxonomy clean without fragmenting IDs) */}
              {(() => {
                const prog = getSkillProficiency(selectedSkill.id);
                if (!prog) return null;
                return (
                  <div className="lu-sub-card" data-testid="lu-skill-progression">
                    <h4>🪜 Cognitive &amp; Performance Progression (Stages Within This Skill)</h4>
                    <div className="lu-prog-grid">
                      <div><b>1. Recognition:</b> {prog.recognition}</div>
                      <div><b>2. Comprehension:</b> {prog.comprehension}</div>
                      <div><b>3. Controlled Production:</b> {prog.controlledProduction}</div>
                      <div><b>4. Independent Production:</b> {prog.independentProduction}</div>
                      <div><b>5. Interaction:</b> {prog.interaction}</div>
                      <div><b>6. Transfer:</b> {prog.transfer}</div>
                    </div>
                  </div>
                );
              })()}

              <div className="lu-two-col">
                <div className="lu-sub-card">
                  <h4>⚠️ Common Misconceptions to Watch For</h4>
                  <ul>
                    {selectedSkill.misconceptions.map((m, i) => (
                      <li key={i}>{m}</li>
                    ))}
                  </ul>
                </div>
                <div className="lu-sub-card">
                  <h4>✨ Examples &amp; Exceptions</h4>
                  <ul>
                    {selectedSkill.examples.map((ex, i) => (
                      <li key={`e-${i}`}><b>Example:</b> {ex}</li>
                    ))}
                    {selectedSkill.exceptions.map((ex, i) => (
                      <li key={`x-${i}`}><b>Exception:</b> {ex}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Prerequisites & Next Steps */}
              <div className="lu-two-col">
                <div className="lu-sub-card">
                  <h4>⬅️ Prerequisites (Before This Skill)</h4>
                  <div className="lu-chip-wrap">
                    {universe.edges
                      .filter((e) => e.toSkillId === selectedSkill.id)
                      .map((e) => {
                        const pre = getSkillById(e.fromSkillId);
                        if (!pre) return null;
                        return (
                          <button
                            key={e.fromSkillId}
                            type="button"
                            className="lu-link-chip"
                            onClick={() => zoomToSkill(pre.id)}
                            title={`${PROVENANCE_LABEL[e.provenance].label}: ${e.reason}`}
                          >
                            {pre.emoji} {pre.name} <em>({e.provenance.replace(/_/g, ' ')})</em>
                          </button>
                        );
                      })}
                    {universe.edges.filter((e) => e.toSkillId === selectedSkill.id).length === 0 && (
                      <span className="lu-muted">Foundational entry skill — no prior skill mapped.</span>
                    )}
                  </div>
                </div>
                <div className="lu-sub-card">
                  <h4>➡️ Next Logical Steps &amp; Related Skills</h4>
                  <div className="lu-chip-wrap">
                    {universe.edges
                      .filter((e) => e.fromSkillId === selectedSkill.id)
                      .map((e) => {
                        const nxt = getSkillById(e.toSkillId);
                        if (!nxt) return null;
                        return (
                          <button
                            key={e.toSkillId}
                            type="button"
                            className="lu-link-chip"
                            onClick={() => zoomToSkill(nxt.id)}
                            title={`${PROVENANCE_LABEL[e.provenance].label}: ${e.reason}`}
                          >
                            {nxt.emoji} {nxt.name} →
                          </button>
                        );
                      })}
                    {selectedSkill.relatedSkillIds
                      .filter((rid) => !universe.edges.some((e) => e.fromSkillId === selectedSkill.id && e.toSkillId === rid))
                      .map((rid) => {
                        const rel = getSkillById(rid);
                        if (!rel) return null;
                        return (
                          <button
                            key={rid}
                            type="button"
                            className="lu-link-chip"
                            onClick={() => zoomToSkill(rel.id)}
                          >
                            🔗 {rel.emoji} {rel.name}
                          </button>
                        );
                      })}
                  </div>
                </div>
              </div>

              {/* Curriculum Placements */}
              <div className="lu-sub-card">
                <h4>📚 Where This Skill Appears in the Curriculum (Coverage, Not Student Mastery)</h4>
                <div className="lu-placement-list">
                  {selectedSkill.placements.map((p) => {
                    const uNode = universe.unitsByKey[`${p.gid}/${p.uid}`];
                    const sb = STAGE_BADGE[p.stage];
                    return (
                      <button
                        key={`${p.gid}/${p.uid}`}
                        type="button"
                        className="lu-placement-row"
                        onClick={() => zoomToUnit(p.gid, p.uid)}
                      >
                        <span className={`lu-stage-pill ${sb.cls}`}>{sb.label}</span>
                        <b>
                          {p.gid.toUpperCase()} / {uNode ? uNode.title : p.uid}
                        </b>
                        <span className="lu-prov-tag">{PROVENANCE_LABEL[p.provenance].label}</span>
                        <span className="lu-conf-tag">Conf: {p.confidence}</span>
                        <span className="lu-muted">{p.evidence}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Linked Hidden English Discoveries */}
              {selectedSkill.discoveryIds.length > 0 && (
                <div className="lu-sub-card">
                  <h4>🔬 Related Hidden English Mysteries</h4>
                  <div className="lu-chip-wrap">
                    {selectedSkill.discoveryIds.map((did) => {
                      const d = getDiscoveryById(did);
                      if (!d) return null;
                      return (
                        <button
                          key={did}
                          type="button"
                          className="lu-link-chip lu-mystery-chip"
                          onClick={() => openDiscovery(did)}
                        >
                          {d.emoji} {d.title} →
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </section>
          ) : selectedUnit ? (
            /* LEVEL 3 — UNIT EXPLORER (+ LEVEL 5 REAL EXPERIENCE LAUNCHER) */
            <section className="lu-panel" data-testid="lu-level-unit">
              <div className="lu-panel-head">
                <div>
                  <span className="lu-level-tag">
                    LEVEL 3 · UNIT EXPLORER · GRADE {selectedUnit.grade}
                  </span>
                  <h2>
                    {selectedUnit.emoji} {selectedUnit.title}
                  </h2>
                  <p className="lu-lead">{selectedUnit.goal}</p>
                  <div className="lu-status-row">
                    <span className={`lu-status-pill is-${MAPPING_STATUS_META[selectedUnit.mappingStatus].tone}`}>
                      {MAPPING_STATUS_META[selectedUnit.mappingStatus].label}
                    </span>
                    <span className="lu-conf-tag">Confidence: {selectedUnit.mappingConfidence}</span>
                    <span className="lu-muted">{selectedUnit.mappingNote}</span>
                  </div>
                </div>
                <div className="lu-btn-row">
                  <button
                    type="button"
                    className="lu-pill"
                    onClick={() => setSelectedUnitKey(null)}
                  >
                    ← Grade {selectedUnit.grade}
                  </button>
                  <button
                    type="button"
                    className="lu-pill lu-primary-pill"
                    data-testid="lu-open-real-unit"
                    onClick={() => go(selectedUnit.key)}
                  >
                    Open Unit Page →
                  </button>
                </div>
              </div>

              {(selectedUnit.isReviewOrEmpty || selectedUnit.mappingStatus === 'needs_review') && (
                <div className="lu-honest-banner">
                  ⚠️ <b>Source Limitation:</b> {selectedUnit.mappingNote}
                </div>
              )}

              <div className="lu-two-col">
                <div className="lu-sub-card">
                  <h4>📖 Vocabulary ({selectedUnit.wordCount} words)</h4>
                  <div className="lu-word-chips">
                    {selectedUnit.sampleWords.length > 0 ? (
                      selectedUnit.sampleWords.map((w, i) => (
                        <span key={i} className="lu-word-chip">{w}</span>
                      ))
                    ) : (
                      <span className="lu-muted">No unit word list defined.</span>
                    )}
                  </div>
                </div>
                <div className="lu-sub-card">
                  <h4>💬 Sentence Patterns ({selectedUnit.sentenceCount} in units.ts{selectedUnit.keySentencePatterns.length > 0 ? ` · ${selectedUnit.keySentencePatterns.length} official key patterns` : ''})</h4>
                  {selectedUnit.sampleSentences.length > 0 ? (
                    <ul>
                      {selectedUnit.sampleSentences.map((s, i) => (
                        <li key={i}>{s}</li>
                      ))}
                    </ul>
                  ) : selectedUnit.keySentencePatterns.length > 0 ? (
                    <ul>
                      {selectedUnit.keySentencePatterns.slice(0, 6).map((p, i) => (
                        <li key={`kp-${i}`}><code>{p}</code></li>
                      ))}
                    </ul>
                  ) : (
                    <span className="lu-muted">No sample sentences stored yet in units.ts for this unit.</span>
                  )}
                  {selectedUnit.supplementaryExamples.length > 0 && (
                    <div className="lu-supp-box" data-testid="lu-unit-supplementary">
                      <span className="lu-supp-badge">Teacher-created supplementary examples (not official textbook quotes)</span>
                      <ul>
                        {selectedUnit.supplementaryExamples.map((ex, i) => (
                          <li key={`sup-${i}`}>{ex}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>

              {selectedUnit.communicationObjective && (
                <div className="lu-sub-card" data-testid="lu-unit-depth">
                  <h4>🎯 Communication Objective &amp; Curriculum Connections</h4>
                  <p className="lu-lead">{selectedUnit.communicationObjective}</p>
                  {selectedUnit.priorLearning && (
                    <p className="lu-muted"><b>Prior learning needed:</b> {selectedUnit.priorLearning}</p>
                  )}
                  {selectedUnit.supportsLaterLearning && (
                    <p className="lu-muted"><b>Supports later learning:</b> {selectedUnit.supportsLaterLearning}</p>
                  )}
                  {selectedUnit.sourceNote && (
                    <p className="lu-muted"><b>Source transparency:</b> {selectedUnit.sourceNote}</p>
                  )}
                </div>
              )}

              {/* Linked Skills with Evidence */}
              <div className="lu-sub-card">
                <h4>🕸️ Connected Language Skills &amp; Evidence ({selectedUnit.skillPlacements.length})</h4>
                {selectedUnit.skillPlacements.length > 0 ? (
                  <div className="lu-placement-list">
                    {selectedUnit.skillPlacements.map((sp) => {
                      const sb = STAGE_BADGE[sp.stage];
                      return (
                        <button
                          key={sp.skillId}
                          type="button"
                          className="lu-placement-row"
                          data-testid={`lu-unit-skill-${sp.skillId}`}
                          onClick={() => zoomToSkill(sp.skillId)}
                        >
                          <span className={`lu-stage-pill ${sb.cls}`}>{sb.label}</span>
                          <b>
                            {sp.skillEmoji} {sp.skillName}
                          </b>
                          <span className="lu-prov-tag">{PROVENANCE_LABEL[sp.provenance].label}</span>
                          <span className="lu-muted">{sp.evidence}</span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <span className="lu-muted">Flagged for review — insufficient unit evidence to assign skill nodes reliably.</span>
                )}
              </div>

              {/* Linked Hidden English Discoveries */}
              <div className="lu-sub-card">
                <h4>🔬 Hidden English Mysteries for This Unit</h4>
                <div className="lu-chip-wrap">
                  {selectedUnit.discoveryIds.length > 0 ? (
                    selectedUnit.discoveryIds.map((did) => {
                      const d = getDiscoveryById(did);
                      if (!d) return null;
                      return (
                        <button
                          key={did}
                          type="button"
                          className="lu-link-chip lu-mystery-chip"
                          data-testid={`lu-unit-disc-${did}`}
                          onClick={() => openDiscovery(did)}
                        >
                          {d.emoji} {d.title} →
                        </button>
                      );
                    })
                  ) : (
                    <span className="lu-muted">No unit-specific mystery linked — browse all {universe.stats.discoveryCount} in Hidden English!</span>
                  )}
                </div>
              </div>

              {/* LEVEL 5 — LAUNCH ACTUAL EXISTING GAMES & COMICS */}
              <div className="lu-sub-card lu-launch-card" data-testid="lu-level-launch">
                <h4>🎮 Level 5 · Launch Existing Learning Experiences</h4>
                <p className="lu-muted">Every button below launches the real Tsukuba English activity — zero placeholder routes.</p>
                <div className="lu-launch-grid">
                  {selectedUnit.activities.map((act) => (
                    <button
                      key={act.gameId}
                      type="button"
                      className={`lu-launch-btn${act.isSpecial ? ' is-special' : ''}`}
                      data-testid={`lu-launch-${act.gameId}`}
                      onClick={() => go(act.route)}
                    >
                      <span aria-hidden="true">{act.emoji}</span>
                      <span>{act.name}</span>
                      <span className="lu-launch-tab">{act.tab}</span>
                    </button>
                  ))}
                  {selectedUnit.comics.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      className="lu-launch-btn lu-comic-btn"
                      onClick={() => go(c.route)}
                    >
                      <span aria-hidden="true">📖</span>
                      <span>Comic: {c.title}</span>
                      <span className="lu-launch-tab">Story</span>
                    </button>
                  ))}
                </div>
              </div>
            </section>
          ) : selectedGrade ? (
            /* LEVEL 2 — GRADE EXPLORER */
            <section className="lu-panel" data-testid="lu-level-grade">
              <div className="lu-panel-head">
                <div>
                  <span className="lu-level-tag">LEVEL 2 · GRADE EXPLORER</span>
                  <h2>
                    {selectedGrade.regionEmoji} Grade {selectedGrade.grade} — {selectedGrade.book}
                  </h2>
                  <p className="lu-lead">
                    {selectedGrade.regionName} · {selectedGrade.units.length} units · {selectedGrade.totalWords} words ·{' '}
                    {selectedGrade.totalSentences} sentences · {selectedGrade.mappedSkillCount} skills ·{' '}
                    {selectedGrade.discoveryCount} mysteries
                  </p>
                </div>
                <div className="lu-btn-row">
                  <button type="button" className="lu-pill" onClick={zoomToAllGrades}>
                    ← All Grades
                  </button>
                  <button
                    type="button"
                    className="lu-pill lu-primary-pill"
                    onClick={() => go(selectedGrade.id)}
                  >
                    Open Grade {selectedGrade.grade} →
                  </button>
                </div>
              </div>

              <div className="lu-unit-grid">
                {selectedGrade.units.map((u) => {
                  const stMeta = MAPPING_STATUS_META[u.mappingStatus];
                  return (
                    <button
                      key={u.key}
                      type="button"
                      className={`lu-unit-card${u.isReviewOrEmpty ? ' is-sparse' : ''}`}
                      data-testid={`lu-unit-card-${u.gid}-${u.uid}`}
                      onClick={() => zoomToUnit(u.gid, u.uid)}
                    >
                      <div className="lu-unit-top">
                        <span className="lu-unit-num">{u.n === 'Talk' ? '💬' : `U${u.n}`}</span>
                        <span className="lu-unit-em" aria-hidden="true">{u.emoji}</span>
                      </div>
                      <h3>{u.title}</h3>
                      <p className="lu-unit-goal">{u.goal}</p>
                      <div className="lu-unit-meta">
                        <span>{u.wordCount}w · {u.sentenceCount}s</span>
                        <span className={`lu-status-pill is-${stMeta.tone}`}>{stMeta.label}</span>
                        {u.skillIds.length > 0 && (
                          <span className="lu-tag-ok">{u.skillIds.length} skill(s)</span>
                        )}
                        {u.comics.length > 0 && (
                          <span className="lu-tag-comic">📖 {u.comics.length}</span>
                        )}
                        {u.discoveryIds.length > 0 && (
                          <span className="lu-tag-micro">🔬 {u.discoveryIds.length}</span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          ) : (
            /* LEVEL 1 — BIRD'S-EYE ALL-GRADES UNIVERSE (GRADES 3–9) */
            <section className="lu-overview" data-testid="lu-level-all-grades">
              <div className="lu-stats-ribbon">
                <span><b>{universe.stats.gradeCount}</b> Grades (3–9)</span>
                <span><b>{universe.stats.unitCount}</b> Textbook Units</span>
                <span><b>{universe.stats.wordCount}</b> Words</span>
                <span><b>{universe.stats.skillCount}</b> Skills</span>
                <span><b>{universe.stats.edgeCount}</b> Prerequisite Links</span>
                <span><b>{universe.stats.discoveryCount}</b> Hidden English Mysteries</span>
                <span><b>{universe.stats.comicCount}</b> Motion Comics</span>
              </div>

              {/* Clay Island Regions for ALL 7 Grades */}
              <div className="lu-island-grid">
                {universe.grades.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    className="lu-island-card"
                    style={{ ['--g-col' as string]: g.color }}
                    data-testid={`lu-grade-island-${g.id}`}
                    onClick={() => zoomToGrade(g.id)}
                  >
                    <div className="lu-island-top">
                      <span className="lu-island-em" aria-hidden="true">{g.regionEmoji}</span>
                      <span className="lu-island-book">{g.book}</span>
                    </div>
                    <h2>Grade {g.grade}</h2>
                    <p className="lu-island-region">{g.regionName}</p>
                    <div className="lu-island-stats">
                      <span>📚 {g.units.length} units</span>
                      <span>📝 {g.totalWords} words</span>
                      <span>🕸️ {g.mappedSkillCount} skills</span>
                      <span>🔬 {g.discoveryCount} mysteries</span>
                    </div>
                    <span className="lu-island-cta">Zoom into Grade {g.grade} →</span>
                  </button>
                ))}
              </div>

              {/* Cross-Grade Living Learning Rivers (Gama-chan's Journey) */}
              <div className="lu-rivers-section" data-testid="lu-learning-rivers">
                <LivingLearningRivers
                  universe={universe}
                  onNavigateUnit={zoomToUnit}
                  onNavigateSkill={zoomToSkill}
                />
              </div>

              {/* Featured Hidden English Spotlight */}
              <section className="lu-spotlight">
                <div>
                  <h3>🔬 English Under the Microscope</h3>
                  <p>
                    Explore {universe.stats.discoveryCount} interactive language mysteries — from “My hamburger is from America.” and Japanese vs. English Yes/No logic to sound secrets, prepositions, and dummy “It”.
                  </p>
                </div>
                <button
                  type="button"
                  className="lu-pill lu-primary-pill"
                  onClick={() => setView('microscope')}
                >
                  Open Discovery Lab →
                </button>
              </section>
            </section>
          )}
        </div>
      )}

      {/* =====================================================================
          VIEW B: SKILL NETWORK (PREREQUISITE GRAPH BY STRAND)
         ===================================================================== */}
      {view === 'network' && (
        <section className="lu-panel" data-testid="lu-view-network">
          <div className="lu-panel-head">
            <div>
              <h2>🕸️ Skill Network &amp; Prerequisite Progression ({universe.stats.skillCount} Skills · {universe.stats.edgeCount} Links)</h2>
              <p className="lu-lead">
                Organized cleanly across {SKILL_STRANDS.length} strands to avoid visual clutter. Click any skill to inspect prerequisites, textbook placements, and linked Hidden English mysteries.
              </p>
            </div>
          </div>

          <div className="lu-network-strands">
            {SKILL_STRANDS.map((strand) => {
              const strandSkills = universe.skills.filter((s) => s.strand === strand);
              return (
                <div key={strand} className="lu-strand-col">
                  <h3>{strand}</h3>
                  <div className="lu-strand-chain">
                    {strandSkills.map((sk, idx) => {
                      const outEdges = universe.edges.filter((e) => e.fromSkillId === sk.id);
                      return (
                        <React.Fragment key={sk.id}>
                          <button
                            type="button"
                            className={`lu-skill-node${selectedSkillId === sk.id ? ' is-selected' : ''}`}
                            data-testid={`lu-net-skill-${sk.id}`}
                            onClick={() => zoomToSkill(sk.id)}
                          >
                            <div className="lu-skill-node-top">
                              <span>{sk.emoji}</span>
                              <strong>{sk.name}</strong>
                            </div>
                            <span className="lu-ja" lang="ja">{sk.ja}</span>
                            <div className="lu-skill-node-meta">
                              <span>🎓 {sk.gradeRange}</span>
                              <span>📚 {sk.placements.length} units</span>
                              {sk.discoveryIds.length > 0 && <span>🔬 {sk.discoveryIds.length}</span>}
                            </div>
                          </button>
                          {idx < strandSkills.length - 1 && (
                            <div className="lu-chain-arrow" aria-hidden="true">
                              ↓ {outEdges[0] ? PROVENANCE_LABEL[outEdges[0].provenance].label : 'Parallel / Related'}
                            </div>
                          )}
                        </React.Fragment>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* =====================================================================
          VIEW C: CURRICULUM MAP (TEACHER COVERAGE DIRECTORY + SKILL MATRIX)
         ===================================================================== */}
      {view === 'map' && (
        <section className="lu-panel" data-testid="lu-view-map">
          <div className="lu-panel-head">
            <div>
              <h2>🗺️ Teacher Curriculum Map (Grades 3–9 · {universe.stats.unitCount} Units)</h2>
              <p className="lu-honest-banner" data-testid="lu-coverage-disclaimer">
                ⚠️ <b>Coverage ≠ Mastery:</b> This map separates <b>Mapping Status</b> (<b>{universe.stats.fullyMappedCount}</b> Fully mapped ·{' '}
                <b>{universe.stats.partiallyMappedCount}</b> Partially mapped · <b>{universe.stats.needsReviewCount}</b> Needs review) from{' '}
                <b>Learning Stages</b> (<b>I</b> = Introduced, <b>P</b> = Practised, <b>R</b> = Revisited). Having an activity never implies student mastery.
              </p>
            </div>
            <div className="lu-btn-row" role="tablist" aria-label="Curriculum Map Mode">
              <button
                type="button"
                role="tab"
                aria-selected={mapMode === 'units'}
                data-testid="lu-map-mode-units"
                className={`lu-pill${mapMode === 'units' ? ' lu-primary-pill' : ''}`}
                onClick={() => setMapMode('units')}
              >
                📋 Unit Directory ({filteredMapUnits.length}/{universe.stats.unitCount})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mapMode === 'matrix'}
                data-testid="lu-map-mode-matrix"
                className={`lu-pill${mapMode === 'matrix' ? ' lu-primary-pill' : ''}`}
                onClick={() => setMapMode('matrix')}
              >
                📊 Skill × Grade Matrix ({filteredMatrixSkills.length})
              </button>
            </div>
          </div>

          {/* Practical Teacher Filters */}
          <div className="lu-filter-bar" data-testid="lu-map-filters">
            <label className="lu-filter-field">
              <span>Grade</span>
              <select
                aria-label="Filter by grade"
                data-testid="lu-filter-grade"
                value={filterGrade}
                onChange={(e) => setFilterGrade(e.target.value)}
              >
                <option value="ALL">All Grades (3–9)</option>
                {universe.grades.map((g) => (
                  <option key={g.id} value={g.id}>
                    Grade {g.grade} ({g.book})
                  </option>
                ))}
              </select>
            </label>

            <label className="lu-filter-field">
              <span>Skill Strand</span>
              <select
                aria-label="Filter by skill strand"
                data-testid="lu-filter-strand"
                value={filterStrand}
                onChange={(e) => setFilterStrand(e.target.value as SkillStrand | 'ALL')}
              >
                <option value="ALL">All 6 Strands</option>
                {SKILL_STRANDS.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </label>

            {mapMode === 'units' && (
              <label className="lu-filter-field">
                <span>Mapping Status</span>
                <select
                  aria-label="Filter by mapping status"
                  data-testid="lu-filter-status"
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value as MappingStatus | 'ALL')}
                >
                  <option value="ALL">All Statuses</option>
                  <option value="fully_mapped">Fully mapped ({universe.stats.fullyMappedCount})</option>
                  <option value="partially_mapped">Partially mapped ({universe.stats.partiallyMappedCount})</option>
                  <option value="needs_review">Needs review ({universe.stats.needsReviewCount})</option>
                </select>
              </label>
            )}

            <label className="lu-filter-field">
              <span>Learning Stage</span>
              <select
                aria-label="Filter by learning stage"
                data-testid="lu-filter-stage"
                value={filterStage}
                onChange={(e) => setFilterStage(e.target.value as CoverageStage | 'ALL')}
              >
                <option value="ALL">All Stages (I / P / R)</option>
                <option value="introduced">I — Introduced</option>
                <option value="practised">P — Practised</option>
                <option value="revisited">R — Revisited</option>
              </select>
            </label>

            {mapMode === 'units' && (
              <label className="lu-filter-field">
                <span>Resources</span>
                <select
                  aria-label="Filter by activities or comics"
                  data-testid="lu-filter-resource"
                  value={filterResource}
                  onChange={(e) => setFilterResource(e.target.value as 'ALL' | 'comic' | 'special')}
                >
                  <option value="ALL">All Activities &amp; Comics</option>
                  <option value="comic">Has Motion Comic ({universe.stats.connectedComicUnitCount} units)</option>
                  <option value="special">Has Special Unit Activity</option>
                </select>
              </label>
            )}

            <label className="lu-filter-check">
              <input
                type="checkbox"
                data-testid="lu-filter-hidden"
                checked={filterHiddenOnly}
                onChange={(e) => setFilterHiddenOnly(e.target.checked)}
              />
              <span>🔬 Hidden English only</span>
            </label>

            <button type="button" className="lu-pill lu-reset-btn" onClick={resetMapFilters}>
              Reset
            </button>
          </div>

          {mapMode === 'units' ? (
            /* SUB-VIEW 1: UNIT COVERAGE DIRECTORY WITH PROGRESSIVE-DISCLOSURE EVIDENCE */
            <div className="lu-map-unit-list" data-testid="lu-map-unit-list">
              {filteredMapUnits.length === 0 ? (
                <p className="lu-muted">No units match the current filter combination. Click Reset to view all 63 units.</p>
              ) : (
                filteredMapUnits.map((u) => {
                  const stMeta = MAPPING_STATUS_META[u.mappingStatus];
                  const isExpanded = expandedMapUnitKey === u.key;
                  return (
                    <article
                      key={u.key}
                      className={`lu-map-unit-card${isExpanded ? ' is-expanded' : ''}${u.mappingStatus === 'needs_review' ? ' is-review' : ''}`}
                      data-testid={`lu-map-unit-${u.gid}-${u.uid}`}
                    >
                      <button
                        type="button"
                        className="lu-map-unit-summary"
                        onClick={() => setExpandedMapUnitKey(isExpanded ? null : u.key)}
                        aria-expanded={isExpanded}
                      >
                        <div className="lu-map-unit-main">
                          <span className="lu-unit-num">
                            G{u.grade} · {u.n === 'Talk' ? 'Talk' : `U${u.n}`}
                          </span>
                          <strong>
                            {u.emoji} {u.title}
                          </strong>
                          <span className={`lu-status-pill is-${stMeta.tone}`}>{stMeta.label}</span>
                        </div>

                        <div className="lu-map-unit-badges">
                          <span className="lu-meta-chip">{u.wordCount}w · {u.sentenceCount}s</span>
                          {u.comics.length > 0 && <span className="lu-tag-comic">📖 {u.comics.length} comic</span>}
                          {u.activities.length > 0 && <span className="lu-meta-chip">🎮 {u.activities.length} games</span>}
                          {u.discoveryIds.length > 0 && <span className="lu-tag-micro">🔬 {u.discoveryIds.length}</span>}
                          <span className="lu-expand-caret" aria-hidden="true">{isExpanded ? '▲' : '▼'}</span>
                        </div>
                      </button>

                      {/* Multi-skill preview pills */}
                      <div className="lu-map-skill-pills">
                        {u.skillPlacements.length > 0 ? (
                          u.skillPlacements.map((sp) => {
                            const sb = STAGE_BADGE[sp.stage];
                            return (
                              <span key={sp.skillId} className={`lu-mini-skill ${sb.cls}`}>
                                <b>{sb.short}</b> {sp.skillEmoji} {sp.skillName}
                              </span>
                            );
                          })
                        ) : (
                          <span className="lu-muted">⚠️ {u.mappingNote}</span>
                        )}
                      </div>

                      {/* Progressive-disclosure Evidence Drawer */}
                      {isExpanded && (
                        <div className="lu-map-evidence-drawer" data-testid={`lu-map-evidence-${u.gid}-${u.uid}`}>
                          <p className="lu-lead">
                            <b>Unit Objective:</b> {u.goal}
                          </p>
                          <p className="lu-muted">
                            <b>Mapping Rationale (Confidence: {u.mappingConfidence}):</b> {u.mappingNote}
                          </p>

                          {u.skillPlacements.length > 0 && (
                            <div className="lu-placement-list">
                              {u.skillPlacements.map((sp) => {
                                const sb = STAGE_BADGE[sp.stage];
                                return (
                                  <button
                                    key={sp.skillId}
                                    type="button"
                                    className="lu-placement-row"
                                    onClick={() => zoomToSkill(sp.skillId)}
                                  >
                                    <span className={`lu-stage-pill ${sb.cls}`}>{sb.label}</span>
                                    <b>{sp.skillEmoji} {sp.skillName}</b>
                                    <span className="lu-prov-tag">{PROVENANCE_LABEL[sp.provenance].label}</span>
                                    <span className="lu-muted">{sp.evidence}</span>
                                  </button>
                                );
                              })}
                            </div>
                          )}

                          <div className="lu-drawer-actions">
                            {u.discoveryIds.map((did) => {
                              const d = getDiscoveryById(did);
                              if (!d) return null;
                              return (
                                <button
                                  key={did}
                                  type="button"
                                  className="lu-link-chip lu-mystery-chip"
                                  onClick={() => openDiscovery(did)}
                                >
                                  🔬 {d.title} →
                                </button>
                              );
                            })}
                            <button
                              type="button"
                              className="lu-pill lu-primary-pill"
                              onClick={() => zoomToUnit(u.gid, u.uid)}
                            >
                              Inspect Unit &amp; Launch Games →
                            </button>
                          </div>
                        </div>
                      )}
                    </article>
                  );
                })
              )}
            </div>
          ) : (
            /* SUB-VIEW 2: COMPACT SKILL × GRADE COVERAGE MATRIX */
            <div className="lu-map-scroll" data-testid="lu-map-matrix">
              <table className="lu-map-table">
                <thead>
                  <tr>
                    <th>Language Skill</th>
                    {universe.grades.map((g) => (
                      <th key={g.id}>
                        <button type="button" className="lu-th-btn" onClick={() => zoomToGrade(g.id)}>
                          G{g.grade}
                        </button>
                      </th>
                    ))}
                    <th>🔬</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredMatrixSkills.map((sk) => (
                    <tr key={sk.id}>
                      <td>
                        <button type="button" className="lu-skill-row-btn" onClick={() => zoomToSkill(sk.id)}>
                          {sk.emoji} {sk.name}
                        </button>
                      </td>
                      {universe.grades.map((g) => {
                        const matches = sk.placements.filter((p) => p.gid === g.id);
                        if (matches.length === 0) {
                          return (
                            <td key={g.id} className="lu-cell-empty" aria-label="Not mapped">
                              —
                            </td>
                          );
                        }
                        const first = matches[0]!;
                        const sb = STAGE_BADGE[first.stage];
                        return (
                          <td key={g.id}>
                            <button
                              type="button"
                              className={`lu-cell-pill ${sb.cls}`}
                              onClick={() => zoomToUnit(first.gid, first.uid)}
                              title={matches.map((m) => `${m.uid.toUpperCase()} (${m.stage}): ${m.evidence}`).join('\n')}
                            >
                              {sb.short} · {first.uid.toUpperCase()}
                              {matches.length > 1 ? ` +${matches.length - 1}` : ''}
                            </button>
                          </td>
                        );
                      })}
                      <td>
                        <span className="lu-disc-num">{sk.discoveryIds.length}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* =====================================================================
          VIEW D: ENGLISH UNDER THE MICROSCOPE (HIDDEN ENGLISH)
         ===================================================================== */}
      {view === 'microscope' && (
        <HiddenEnglishLab
          selectedDiscoveryId={selectedDiscoveryId}
          onSelectDiscovery={setSelectedDiscoveryId}
          onNavigateUnit={zoomToUnit}
          onNavigateSkill={zoomToSkill}
        />
      )}

      {/* Attribution & Provenance Footer */}
      <footer className="lu-footer">
        <p>
          Tsukuba Learning Universe maps real units from <b>Let’s Try 1–2</b> &amp; <b>New Horizon 5–6 / 1–3</b> (
          {universe.stats.unitCount} units: {universe.stats.fullyMappedCount} fully mapped ·{' '}
          {universe.stats.partiallyMappedCount} partially mapped · {universe.stats.needsReviewCount} needs review).
          Prerequisite-graph design inspired by{' '}
          <a href="https://withmarble.com" target="_blank" rel="noreferrer">
            Marble Skill Taxonomy (v1)
          </a>{' '}
          (© Generative Spark, Inc., ODbL 1.0 / CC BY-SA 4.0).
        </p>
      </footer>
    </div>
  );
}

export default LearningUniversePage;
