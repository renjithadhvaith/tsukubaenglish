/* 🔬 English Under the Microscope (Hidden English) — Interactive 6-Step Discovery Lab
   - 32 curated discoveries (14 core + 18 Google Drive research discoveries)
   - Discovery Explorer categories, Grade-level filter, Search, Theme & Usage Verdict filters
   - Elementary vs. Junior High explanation level toggle
   - Classroom Discussion mode (discuss first, reveal explanation when ready)
   - Kokoro-only audio playback (vpHas + sayPackOnly — NEVER silently falls back to SpeechSynthesis)
   - Transparent research provenance kept separate from official linguistic references */

import React, { useMemo, useState } from 'react';
import { sayPackOnly } from '../lib/speech';
import { vpHas } from '../lib/voicepack';
import {
  EXPLORER_CATEGORIES,
  HIDDEN_DISCOVERIES,
  VERDICT_META,
  getDiscoveryById,
  searchDiscoveries,
  type ExplorerCategory,
  type GradeLevelTag,
  type HiddenDiscovery,
  type HiddenTheme,
  type UsageVerdict,
} from './hiddenEnglishData';
import { getSkillById } from './learningGraph';

export interface HiddenEnglishLabProps {
  selectedDiscoveryId: string | null;
  onSelectDiscovery: (id: string | null) => void;
  onNavigateUnit: (gid: string, uid: string) => void;
  onNavigateSkill: (skillId: string) => void;
}

const THEMES: Array<HiddenTheme | 'ALL'> = [
  'ALL',
  'Phonics & Sounds',
  'Onset & Rime',
  'Spelling Patterns',
  'Word Structure',
  'Pronunciation & Listening',
  'Articles',
  'Countability',
  'Plurals & Exceptions',
  'Pronouns & Telephone',
  'Requests & Politeness',
  'Context & Pragmatics',
  'Collocations & Verbs',
  'Regional Variation',
  'Conditionals & Wishes',
  'Tense & Time',
  'Modals & Certainty',
  'Verb Patterns',
  'Comparison & Adjectives',
  'Passive & Doers',
  'Clauses & Questions',
  'Quantity & Time Words',
];

const VERDICTS: Array<UsageVerdict | 'ALL'> = [
  'ALL',
  'correct_but_context_mismatch',
  'grammatically_possible_unnatural',
  'regional_variation',
  'formal_vs_informal',
  'natural_and_appropriate',
  'grammatically_incorrect',
];

/* "I lost my key. / I’ve lost my key." holds two sentences: the voice pack records each one separately,
   so each gets its own button (one lookup for the whole line would never find a clip). */
function KokoroAudioButton({ phrase, compact = false }: { phrase: string; compact?: boolean }) {
  const parts = phrase.split(/\s+\/\s+/).map((p) => p.trim()).filter(Boolean);
  if (parts.length > 1) {
    return (
      <span className="lu-audio-parts">
        {parts.map((p) => <KokoroAudioOne key={p} phrase={p} compact />)}
      </span>
    );
  }
  return <KokoroAudioOne phrase={phrase} compact={compact} />;
}

function KokoroAudioOne({ phrase, compact = false }: { phrase: string; compact?: boolean }) {
  const [playing, setPlaying] = useState(false);
  const hasClip = vpHas(phrase);

  if (!hasClip) {
    return (
      <span
        className="lu-audio-queued"
        data-testid="lu-audio-queued"
        title="Queued in docs/hidden-english-audio-production-list.md for Kokoro af_heart recording (no browser TTS fallback)"
      >
        🎙️ {compact ? 'Queued' : 'Kokoro audio queued'}
      </span>
    );
  }

  return (
    <button
      type="button"
      className={compact ? 'lu-inline-say' : 'lu-pill lu-audio-pill'}
      data-testid="lu-audio-kokoro"
      onClick={() => {
        setPlaying(true);
        sayPackOnly(phrase, () => setPlaying(false));
      }}
      aria-label={`Listen to ${phrase} with Kokoro voice`}
    >
      {playing ? '🔊 Playing…' : compact ? `🔊 “${phrase}”` : '🔊 Listen (Kokoro)'}
    </button>
  );
}

function DiscoveryDetail({
  d,
  onBack,
  onOpenDiscovery,
  onNavigateUnit,
  onNavigateSkill,
}: {
  d: HiddenDiscovery;
  onBack: () => void;
  onOpenDiscovery: (id: string) => void;
  onNavigateUnit: (gid: string, uid: string) => void;
  onNavigateSkill: (skillId: string) => void;
}) {
  const [pickedThink, setPickedThink] = useState<string | null>(null);
  const [clueOpen, setClueOpen] = useState(false);
  const [logicOpen, setLogicOpen] = useState(false);
  const [pickedTransfer, setPickedTransfer] = useState<string | null>(null);
  const [classroomMode, setClassroomMode] = useState(false);
  const [expLevel, setExpLevel] = useState<'elementary' | 'jhs'>(
    d.gradeLevel === 'Elementary' ? 'elementary' : 'jhs',
  );

  const verdict = VERDICT_META[d.usageVerdict];
  const thinkChoice = d.thinkOptions.find((o) => o.id === pickedThink);
  const transferChoice = d.transferOptions.find((o) => o.id === pickedTransfer);

  const toggleClassroomMode = () => {
    setClassroomMode((prev) => {
      const next = !prev;
      if (next) setLogicOpen(false); // Hide explanation initially so class discusses first
      return next;
    });
  };

  return (
    <article
      className={`lu-disc-detail${classroomMode ? ' is-classroom' : ''}`}
      data-testid="lu-discovery-detail"
      data-discovery-id={d.id}
    >
      <div className="lu-disc-topbar">
        <button type="button" className="lu-pill" data-testid="lu-disc-back" onClick={onBack}>
          ← All Mysteries ({HIDDEN_DISCOVERIES.length})
        </button>
        <div className="lu-disc-topbar-right">
          {d.explorerCategory && <span className="lu-cat-pill">{d.explorerCategory}</span>}
          {d.gradeLevel && <span className="lu-grade-pill">{d.gradeLevel}</span>}
          <span className={`lu-verdict-badge lu-tone-${verdict.tone}`} data-testid="lu-verdict-badge">
            {verdict.label}
          </span>
          <button
            type="button"
            className={`lu-pill${classroomMode ? ' is-active' : ''}`}
            data-testid="lu-disc-classroom-btn"
            onClick={toggleClassroomMode}
          >
            📺 {classroomMode ? 'Classroom Discussion: ON' : 'Classroom Discussion'}
          </button>
        </div>
      </div>

      {/* STEP 1 — PRESENT THE MYSTERY */}
      <section className="lu-step-card lu-step-1" data-testid="lu-step-1">
        <div className="lu-step-tag">STEP 1 · PRESENT THE MYSTERY</div>
        <div className="lu-disc-hero">
          <span className="lu-disc-emoji" aria-hidden="true">{d.emoji}</span>
          <div>
            <h2>
              Mystery #{d.number}: {d.title}
            </h2>
            <p className="lu-ja" lang="ja">{d.jaTitle}</p>
          </div>
        </div>
        <p className="lu-situation">
          <b>Situation:</b> {d.situation}
        </p>
        <div className="lu-quote-box">
          <span className="lu-quote-text">“{d.originalExpression}”</span>
          <KokoroAudioButton phrase={d.originalExpression} />
        </div>
        {d.visualPattern && (
          <div className="lu-visual-pattern" data-testid="lu-visual-pattern" aria-label={d.visualPattern.label}>
            <div className="lu-vp-label">👀 {d.visualPattern.label}</div>
            <div className="lu-vp-tiles">
              {d.visualPattern.tiles.map((tile, idx) => (
                <span key={idx} className={`lu-vp-tile${tile.role ? ` is-${tile.role}` : ' is-sep'}`}>
                  {tile.text}
                </span>
              ))}
            </div>
          </div>
        )}
        <p className="lu-mystery-q">🔬 {d.mysteryQuestion}</p>
        {classroomMode && (
          <div className="lu-classroom-prompt" data-testid="lu-classroom-prompt">
            <strong>👩‍🏫 Classroom Discussion Prompt:</strong> {d.classroomPrompt}
            {!logicOpen && (
              <div style={{ marginTop: '0.6rem' }}>
                <button
                  type="button"
                  className="lu-pill lu-primary-pill"
                  data-testid="lu-classroom-reveal-btn"
                  onClick={() => setLogicOpen(true)}
                >
                  👁️ Reveal Explanation for Class
                </button>
              </div>
            )}
          </div>
        )}
      </section>

      {/* STEP 2 — ASK THE LEARNER TO THINK */}
      <section className="lu-step-card lu-step-2" data-testid="lu-step-2">
        <div className="lu-step-tag">STEP 2 · THINK &amp; PREDICT</div>
        <h3>{d.thinkPrompt}</h3>
        <div className="lu-opt-list">
          {d.thinkOptions.map((opt) => (
            <button
              key={opt.id}
              type="button"
              data-testid={`lu-think-opt-${opt.id}`}
              className={`lu-opt-btn${pickedThink === opt.id ? (opt.isBest ? ' is-best' : ' is-note') : ''}`}
              onClick={() => {
                setPickedThink(opt.id);
                if (!classroomMode) setLogicOpen(true);
              }}
            >
              <span>{opt.label}</span>
            </button>
          ))}
        </div>
        {thinkChoice && (
          <div className="lu-opt-feedback" data-testid="lu-think-feedback" role="status">
            <strong>{thinkChoice.isBest ? '✨ Insightful!' : '🔎 Let’s look closer:'}</strong>{' '}
            {thinkChoice.verdictNote}
          </div>
        )}
      </section>

      {/* STEP 3 — REVEAL THE CLUE */}
      <section className="lu-step-card lu-step-3" data-testid="lu-step-3">
        <div className="lu-step-tag">STEP 3 · REVEAL THE CLUE</div>
        {!clueOpen ? (
          <button
            type="button"
            className="lu-pill lu-clue-btn"
            data-testid="lu-reveal-clue-btn"
            onClick={() => setClueOpen(true)}
          >
            💡 Reveal Clue
          </button>
        ) : (
          <p className="lu-clue-text" data-testid="lu-clue-text">
            💡 <b>Clue:</b> {d.clueHint}
          </p>
        )}
      </section>

      {/* STEP 4 — EXPLAIN THE HIDDEN LOGIC (WITH ELEMENTARY / JHS LEVEL SWITCH) */}
      <section className="lu-step-card lu-step-4" data-testid="lu-step-4">
        <div className="lu-step-tag">STEP 4 · HIDDEN LOGIC EXPLAINED</div>
        {!logicOpen ? (
          <button
            type="button"
            className="lu-pill lu-primary-pill"
            data-testid="lu-reveal-logic-btn"
            onClick={() => setLogicOpen(true)}
          >
            🔬 Open Full Explanation
          </button>
        ) : (
          <div className="lu-logic-body" data-testid="lu-logic-body">
            <div className="lu-verdict-row">
              <span className={`lu-verdict-badge lu-tone-${verdict.tone}`}>
                {verdict.label} · <span lang="ja">{verdict.ja}</span>
              </span>
              <span className="lu-review-pill">
                Status:{' '}
                {d.reviewStatus === 'verified'
                  ? '✓ Verified'
                  : d.reviewStatus === 'teacher_reviewed'
                    ? '👩‍🏫 Teacher Reviewed'
                    : '⏳ Needs Linguistic Review'}
              </span>
              <div className="lu-level-toggle" role="tablist" aria-label="Explanation level">
                <button
                  type="button"
                  role="tab"
                  aria-selected={expLevel === 'elementary'}
                  data-testid="lu-level-elementary"
                  className={`lu-pill${expLevel === 'elementary' ? ' lu-primary-pill' : ''}`}
                  onClick={() => setExpLevel('elementary')}
                >
                  🌱 Elementary
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={expLevel === 'jhs'}
                  data-testid="lu-level-jhs"
                  className={`lu-pill${expLevel === 'jhs' ? ' lu-primary-pill' : ''}`}
                  onClick={() => setExpLevel('jhs')}
                >
                  🎓 Junior High
                </button>
              </div>
            </div>

            {expLevel === 'elementary' && d.elementaryExplanation ? (
              <p className="lu-learner-exp lu-elem-exp" data-testid="lu-elementary-text">
                🌱 <b>Simple Guide:</b> {d.elementaryExplanation}
              </p>
            ) : (
              <p className="lu-learner-exp" data-testid="lu-jhs-text">
                {d.learnerExplanation}
              </p>
            )}
            <p className="lu-ja-box" lang="ja">{d.jaSummary}</p>

            <div className="lu-two-col">
              <div className="lu-sub-card">
                <h4>✨ Natural Alternatives</h4>
                <ul>
                  {d.naturalAlternatives.map((alt, i) => (
                    <li key={i} className="lu-alt-row">
                      <strong>“{alt.phrase}”</strong>{' '}
                      <KokoroAudioButton phrase={alt.phrase} compact />
                      <span className="lu-alt-note"> — {alt.note}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="lu-sub-card">
                <h4>✅ When the Original IS Natural / Valid</h4>
                <ul>
                  {d.whenOriginalIsCorrect.map((ex, i) => (
                    <li key={i}>{ex}</li>
                  ))}
                </ul>
              </div>
            </div>

            {expLevel === 'jhs' && (
              <div className="lu-two-col">
                <div className="lu-sub-card">
                  <h4>🧠 Deeper Linguistic Explanation</h4>
                  <p>{d.linguisticExplanation}</p>
                </div>
                <div className="lu-sub-card">
                  <h4>🌍 Exceptions &amp; Regional Variations</h4>
                  <ul>
                    {d.exceptionsAndVariations.map((ex, i) => (
                      <li key={i}>{ex}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {d.sourceProvenance && (
              <div className="lu-provenance-box" data-testid="lu-source-provenance">
                <b>📁 Teacher Research Provenance (Google Drive — not official linguistic authority):</b>{' '}
                <em>{d.sourceProvenance.documentTitle}</em> → “{d.sourceProvenance.sectionHeading}” (
                {d.sourceProvenance.origin === 'direct_from_document'
                  ? 'direct from document'
                  : 'developed from observation'}
                ). {d.sourceProvenance.note}
              </div>
            )}

            <p className="lu-sources">
              <b>Linguistic References:</b> {d.sources.join(' · ')}
            </p>
          </div>
        )}
      </section>

      {/* STEP 5 — TEST TRANSFER */}
      <section className="lu-step-card lu-step-5" data-testid="lu-step-5">
        <div className="lu-step-tag">STEP 5 · TEST TRANSFER IN A NEW CONTEXT</div>
        <h3>{d.transferPrompt}</h3>
        <div className="lu-opt-list">
          {d.transferOptions.map((opt) => (
            <button
              key={opt.id}
              type="button"
              data-testid={`lu-transfer-opt-${opt.id}`}
              className={`lu-opt-btn${pickedTransfer === opt.id ? (opt.isBest ? ' is-best' : ' is-note') : ''}`}
              onClick={() => setPickedTransfer(opt.id)}
            >
              <span>{opt.label}</span>
            </button>
          ))}
        </div>
        {transferChoice && (
          <div className="lu-opt-feedback" data-testid="lu-transfer-feedback" role="status">
            <strong>{transferChoice.isBest ? '🎉 Transfer mastered!' : '💡 Compare again:'}</strong>{' '}
            {transferChoice.verdictNote}
          </div>
        )}
      </section>

      {/* STEP 6 — CONNECT THE DISCOVERY */}
      <section className="lu-step-card lu-step-6" data-testid="lu-step-6">
        <div className="lu-step-tag">STEP 6 · CONNECTIONS IN THE UNIVERSE</div>
        <div className="lu-conn-grid">
          <div>
            <h4>📚 Related Textbook Units</h4>
            <div className="lu-chip-wrap">
              {d.relatedUnits.map((ru) => (
                <button
                  key={`${ru.gid}/${ru.uid}`}
                  type="button"
                  className="lu-link-chip"
                  data-testid={`lu-disc-unit-${ru.gid}-${ru.uid}`}
                  onClick={() => onNavigateUnit(ru.gid, ru.uid)}
                  title={ru.reason}
                >
                  {ru.gid.toUpperCase()} / {ru.uid.toUpperCase()} →
                </button>
              ))}
            </div>
          </div>

          <div>
            <h4>🕸️ Related Skills</h4>
            <div className="lu-chip-wrap">
              {d.relatedSkillIds.map((sid) => {
                const sk = getSkillById(sid);
                if (!sk) return null;
                return (
                  <button
                    key={sid}
                    type="button"
                    className="lu-link-chip"
                    onClick={() => onNavigateSkill(sid)}
                  >
                    {sk.emoji} {sk.name} →
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <h4>🔬 Related Mysteries</h4>
            <div className="lu-chip-wrap">
              {d.relatedDiscoveryIds.map((rid) => {
                const rel = getDiscoveryById(rid);
                if (!rel) return null;
                return (
                  <button
                    key={rid}
                    type="button"
                    className="lu-link-chip"
                    onClick={() => onOpenDiscovery(rid)}
                  >
                    {rel.emoji} {rel.title} →
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </article>
  );
}

export function HiddenEnglishLab({
  selectedDiscoveryId,
  onSelectDiscovery,
  onNavigateUnit,
  onNavigateSkill,
}: HiddenEnglishLabProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<ExplorerCategory | 'ALL'>('ALL');
  const [gradeLevel, setGradeLevel] = useState<GradeLevelTag | 'ALL'>('ALL');
  const [theme, setTheme] = useState<HiddenTheme | 'ALL'>('ALL');
  const [verdict, setVerdict] = useState<UsageVerdict | 'ALL'>('ALL');

  const active = selectedDiscoveryId ? getDiscoveryById(selectedDiscoveryId) : undefined;
  const filtered = useMemo(
    () => searchDiscoveries({ query, category, gradeLevel, theme, verdict }),
    [query, category, gradeLevel, theme, verdict],
  );

  if (active) {
    return (
      <DiscoveryDetail
        key={active.id}
        d={active}
        onBack={() => onSelectDiscovery(null)}
        onOpenDiscovery={(id) => onSelectDiscovery(id)}
        onNavigateUnit={onNavigateUnit}
        onNavigateSkill={onNavigateSkill}
      />
    );
  }

  return (
    <section className="lu-microscope" data-testid="lu-microscope-lab">
      <div className="lu-micro-hero">
        <div className="lu-micro-badge">🔬 ENGLISH UNDER THE MICROSCOPE · {HIDDEN_DISCOVERIES.length} DISCOVERIES</div>
        <h2>Discover the hidden logic behind everyday English.</h2>
        <p>
          Explore {HIDDEN_DISCOVERIES.length} mysteries that make students say “Wait… English does THAT?!” — from articles, countability, and Japanese/English Yes-No logic to sound secrets and prepositions.
          <span lang="ja">教科書の見出しだけでは見えない「英語の隠れたルールと場面のニュアンス」を、なぞ解き形式で発見しよう！</span>
        </p>
      </div>

      {/* Discovery Explorer Category Pills */}
      <div className="lu-cat-bar" role="tablist" aria-label="Discovery Explorer Categories" data-testid="lu-cat-bar">
        <button
          type="button"
          role="tab"
          aria-selected={category === 'ALL'}
          data-testid="lu-cat-ALL"
          className={`lu-cat-tab${category === 'ALL' ? ' is-active' : ''}`}
          onClick={() => setCategory('ALL')}
        >
          ✨ All ({HIDDEN_DISCOVERIES.length})
        </button>
        {EXPLORER_CATEGORIES.map((cat) => {
          const count = HIDDEN_DISCOVERIES.filter((d) => d.explorerCategory === cat).length;
          return (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={category === cat}
              data-testid={`lu-cat-${cat}`}
              className={`lu-cat-tab${category === cat ? ' is-active' : ''}`}
              onClick={() => setCategory(cat)}
            >
              {cat} ({count})
            </button>
          );
        })}
      </div>

      {/* Search & Filter Controls */}
      <div className="lu-filter-bar" role="search">
        <input
          type="search"
          className="lu-search-input"
          data-testid="lu-disc-search"
          placeholder="Search mysteries (e.g. hamburger, yes/no, club, walked, dates)…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search Hidden English mysteries"
        />
        <select
          className="lu-select"
          data-testid="lu-disc-grade-filter"
          value={gradeLevel}
          onChange={(e) => setGradeLevel(e.target.value as GradeLevelTag | 'ALL')}
          aria-label="Filter by grade level"
        >
          <option value="ALL">All Levels (ES &amp; JHS)</option>
          <option value="Elementary">Elementary (G3–G6)</option>
          <option value="Junior High">Junior High (G7–G9)</option>
        </select>
        <select
          className="lu-select"
          data-testid="lu-disc-theme-filter"
          value={theme}
          onChange={(e) => setTheme(e.target.value as HiddenTheme | 'ALL')}
          aria-label="Filter by theme"
        >
          {THEMES.map((t) => (
            <option key={t} value={t}>
              {t === 'ALL' ? 'All Themes' : t}
            </option>
          ))}
        </select>
        <select
          className="lu-select"
          data-testid="lu-disc-verdict-filter"
          value={verdict}
          onChange={(e) => setVerdict(e.target.value as UsageVerdict | 'ALL')}
          aria-label="Filter by usage category"
        >
          {VERDICTS.map((v) => (
            <option key={v} value={v}>
              {v === 'ALL' ? 'All Usage Categories' : VERDICT_META[v].label}
            </option>
          ))}
        </select>
      </div>

      <p className="lu-count-note" data-testid="lu-disc-count">
        Showing <b>{filtered.length}</b> of {HIDDEN_DISCOVERIES.length} Hidden English mysteries
      </p>

      <div className="lu-disc-grid">
        {filtered.map((d) => {
          const vm = VERDICT_META[d.usageVerdict];
          return (
            <button
              key={d.id}
              type="button"
              className="lu-disc-card"
              data-testid={`lu-disc-card-${d.id}`}
              onClick={() => onSelectDiscovery(d.id)}
            >
              <div className="lu-disc-card-top">
                <span className="lu-disc-card-emoji" aria-hidden="true">{d.emoji}</span>
                <div className="lu-disc-badges-right">
                  {d.explorerCategory && <span className="lu-cat-pill">{d.explorerCategory}</span>}
                  {d.gradeLevel && <span className="lu-grade-pill">{d.gradeLevel}</span>}
                </div>
              </div>
              <h3>
                #{d.number} {d.title}
              </h3>
              <p className="lu-disc-card-quote">“{d.originalExpression}”</p>
              <p className="lu-disc-card-q">{d.mysteryQuestion}</p>
              <div className="lu-disc-card-foot">
                <span className={`lu-verdict-badge lu-tone-${vm.tone}`}>{vm.label}</span>
                <span className="lu-open-cta">Investigate →</span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
