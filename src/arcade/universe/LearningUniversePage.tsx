/* 🌌 Tsukuba Learning Universe — Bird's-Eye Curriculum Explorer, Skill Network,
   Teacher Curriculum Map & English Under the Microscope (Hidden English)
   - All views read from the single pure Learning Brain (./learningGraph.ts)
   - Switching views preserves the active Grade, Unit, Skill, or Discovery selection
   - Every game/unit launch opens a real existing Tsukuba English route via go(...)
   - Clearly distinguishes curriculum coverage from student mastery */

import React, { useMemo, useState } from 'react';
import { go } from '../lib/router';
import {
  PROVENANCE_LABEL,
  buildLearningUniverse,
  getSkillById,
  type CoverageStage,
  type SkillStrand,
} from './learningGraph';
import { getDiscoveryById } from './hiddenEnglishData';
import { HiddenEnglishLab } from './HiddenEnglishLab';
import './universe.css';

export type UniverseView = 'universe' | 'network' | 'map' | 'microscope';

export interface LearningUniversePageProps {
  initialView?: UniverseView;
  initialDiscoveryId?: string | null;
}

const STRANDS: readonly SkillStrand[] = [
  'Nouns & Quantities',
  'Articles & Reference',
  'Questions & Requests',
  'Verbs & Collocations',
  'Discourse & Culture',
];

const STAGE_BADGE: Record<CoverageStage, { short: string; label: string; cls: string }> = {
  introduced: { short: 'I', label: 'Introduced', cls: 'is-intro' },
  practised: { short: 'P', label: 'Practised', cls: 'is-prac' },
  revisited: { short: 'R', label: 'Revisited', cls: 'is-rev' },
};

export function LearningUniversePage({
  initialView = 'universe',
  initialDiscoveryId = null,
}: LearningUniversePageProps) {
  const universe = useMemo(() => buildLearningUniverse(), []);

  // Shared selection state preserved across ALL views!
  const [view, setView] = useState<UniverseView>(initialView);
  const [selectedGradeId, setSelectedGradeId] = useState<string | null>(null);
  const [selectedUnitKey, setSelectedUnitKey] = useState<string | null>(null);
  const [selectedSkillId, setSelectedSkillId] = useState<string | null>(null);
  const [selectedDiscoveryId, setSelectedDiscoveryId] = useState<string | null>(initialDiscoveryId);
  const [activeRiverId, setActiveRiverId] = useState<string | null>(null);

  const selectedGrade = selectedGradeId
    ? universe.grades.find((g) => g.id === selectedGradeId) ?? null
    : null;
  const selectedUnit = selectedUnitKey ? universe.unitsByKey[selectedUnitKey] ?? null : null;
  const selectedSkill = selectedSkillId ? getSkillById(selectedSkillId) ?? null : null;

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
          <button type="button" className="lu-pill" onClick={() => go('')}>
            ← Home
          </button>
        </div>

        <nav className="lu-tabs" aria-label="Learning Universe Views">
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
            🕸️ Skill Network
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
      {view === 'universe' && (
        <div className="lu-view-body" data-testid="lu-view-universe">
          {/* LEVEL 4 — SKILL EXPLORER */}
          {selectedSkill ? (
            <section className="lu-panel" data-testid="lu-level-skill">
              <div className="lu-panel-head">
                <div>
                  <span className="lu-level-tag">LEVEL 4 · SKILL EXPLORER</span>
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
                  <h4>➡️ Next Logical Steps</h4>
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
                    {universe.edges.filter((e) => e.fromSkillId === selectedSkill.id).length === 0 && (
                      <span className="lu-muted">Capstone communication skill.</span>
                    )}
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

              {selectedUnit.isReviewOrEmpty && (
                <div className="lu-honest-banner">
                  ℹ️ This unit is currently a review or empty placeholder in <code>units.ts</code> ({selectedUnit.wordCount} words, {selectedUnit.sentenceCount} sentences).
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
                  <h4>💬 Sentence Patterns ({selectedUnit.sentenceCount} sentences)</h4>
                  {selectedUnit.sampleSentences.length > 0 ? (
                    <ul>
                      {selectedUnit.sampleSentences.map((s, i) => (
                        <li key={i}>{s}</li>
                      ))}
                    </ul>
                  ) : (
                    <span className="lu-muted">No sample sentences defined yet for this unit.</span>
                  )}
                </div>
              </div>

              {/* Linked Skills */}
              <div className="lu-sub-card">
                <h4>🕸️ Connected Language Skills</h4>
                <div className="lu-chip-wrap">
                  {selectedUnit.skillIds.length > 0 ? (
                    selectedUnit.skillIds.map((sid) => {
                      const sk = getSkillById(sid);
                      if (!sk) return null;
                      return (
                        <button
                          key={sid}
                          type="button"
                          className="lu-link-chip"
                          data-testid={`lu-unit-skill-${sid}`}
                          onClick={() => zoomToSkill(sid)}
                        >
                          {sk.emoji} {sk.name} →
                        </button>
                      );
                    })
                  ) : (
                    <span className="lu-muted">Not yet mapped to a specific skill node (honestly unmapped).</span>
                  )}
                </div>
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
                    <span className="lu-muted">No unit-specific mystery linked yet — browse all 14 in Hidden English!</span>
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
                      className="lu-launch-btn"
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
                    {selectedGrade.totalSentences} sentences · {selectedGrade.discoveryCount} linked mysteries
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
                {selectedGrade.units.map((u) => (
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
                      {u.skillIds.length > 0 ? (
                        <span className="lu-tag-ok">{u.skillIds.length} skill(s)</span>
                      ) : (
                        <span className="lu-tag-unmapped">Unmapped</span>
                      )}
                      {u.discoveryIds.length > 0 && (
                        <span className="lu-tag-micro">🔬 {u.discoveryIds.length}</span>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </section>
          ) : (
            /* LEVEL 1 — BIRD'S-EYE ALL-GRADES UNIVERSE (GRADES 3–9) */
            <section className="lu-overview" data-testid="lu-level-all-grades">
              <div className="lu-stats-ribbon">
                <span><b>{universe.stats.gradeCount}</b> Grades (3–9)</span>
                <span><b>{universe.stats.unitCount}</b> Textbook Units</span>
                <span><b>{universe.stats.wordCount}</b> Words</span>
                <span><b>{universe.stats.skillCount}</b> Core Skills</span>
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

              {/* Cross-Grade Learning Rivers */}
              <section className="lu-rivers-section" data-testid="lu-learning-rivers">
                <div className="lu-section-head">
                  <h3>🌊 Cross-Grade Learning Rivers</h3>
                  <p>Follow how real English ideas grow from Grade 3 through Grade 9 (provenance explicitly labeled).</p>
                </div>
                <div className="lu-river-cards">
                  {universe.rivers.map((r) => {
                    const open = activeRiverId === r.id;
                    return (
                      <div key={r.id} className={`lu-river-card${open ? ' is-open' : ''}`}>
                        <button
                          type="button"
                          className="lu-river-head"
                          onClick={() => setActiveRiverId(open ? null : r.id)}
                        >
                          <div>
                            <strong>{r.title}</strong>
                            <span className="lu-ja" lang="ja">{r.ja}</span>
                          </div>
                          <span className="lu-prov-tag">{PROVENANCE_LABEL[r.provenance].label}</span>
                        </button>
                        <p className="lu-river-desc">{r.description}</p>
                        <div className="lu-river-stops">
                          {r.stops.map((st, idx) => (
                            <React.Fragment key={`${st.gid}/${st.uid}`}>
                              <button
                                type="button"
                                className="lu-stop-pill"
                                onClick={() => zoomToUnit(st.gid, st.uid)}
                              >
                                {st.label}
                              </button>
                              {idx < r.stops.length - 1 && <span className="lu-arrow" aria-hidden="true">→</span>}
                            </React.Fragment>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* Featured Hidden English Spotlight */}
              <section className="lu-spotlight">
                <div>
                  <h3>🔬 English Under the Microscope</h3>
                  <p>
                    Explore 14 interactive language mysteries — from “My hamburger is from America.” and “three lettuces” to modern telephone English and polite requests.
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
              <h2>🕸️ Skill Network &amp; Prerequisite Progression</h2>
              <p className="lu-lead">
                Click any skill to inspect its prerequisites, misconceptions, textbook placements, and linked Hidden English mysteries.
              </p>
            </div>
          </div>

          <div className="lu-network-strands">
            {STRANDS.map((strand) => {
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
                              <span>📚 {sk.placements.length} units</span>
                              <span>🔬 {sk.discoveryIds.length} mysteries</span>
                            </div>
                          </button>
                          {idx < strandSkills.length - 1 && (
                            <div className="lu-chain-arrow" aria-hidden="true">
                              ↓ {outEdges[0] ? PROVENANCE_LABEL[outEdges[0].provenance].label : 'Related'}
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
          VIEW C: CURRICULUM MAP (TEACHER COVERAGE MATRIX — NOT MASTERY!)
         ===================================================================== */}
      {view === 'map' && (
        <section className="lu-panel" data-testid="lu-view-map">
          <div className="lu-panel-head">
            <div>
              <h2>🗺️ Teacher Curriculum Coverage Map (Grades 3–9)</h2>
              <p className="lu-honest-banner" data-testid="lu-coverage-disclaimer">
                ⚠️ <b>Coverage ≠ Mastery:</b> This grid shows where skills appear in textbook units (<b>I</b> = Introduced,{' '}
                <b>P</b> = Practised, <b>R</b> = Revisited, <b>—</b> = Not mapped yet). Having an activity does not mean students have mastered the skill.
              </p>
            </div>
          </div>

          <div className="lu-map-scroll">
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
                {universe.skills.map((sk) => (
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
          Tsukuba Learning Universe maps real units from <b>Let’s Try 1–2</b> &amp; <b>New Horizon 5–6 / 1–3</b> ({universe.stats.unitCount} units; {universe.stats.unmappedUnitCount} units still unmapped to skills).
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
