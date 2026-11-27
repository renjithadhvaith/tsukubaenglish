/* 📔 Item 14 — TSUNAGI'S DIARY (Unit Page + Year-Long Class Storybook + Standalone Modal Opener)
   - Each unlocked unit reveals 1 Diary Page written in that unit's grammar with 2–3 hidden mistakes to tap & fix.
   - Pages collect into a year-long Class Storybook saved per class in Supabase (via diaryCloud.ts).
   - Respects teacher locks (students never see locked grades/units, and hidden when teacher switches Diary OFF).
   - Reachable from Tsunagi's House, Unit Read & Write tab, AND Home Search! */

import React, { createElement, useEffect, useMemo, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { lockIdFor } from '../lib/core';
import {
  fetchClassDiary,
  getActiveDiaryClass,
  getLocalDiaryForClass,
  loadDiaryClasses,
  recordDiaryFix,
  setActiveDiaryClass,
  type ClassDiaryProgress,
} from '../lib/diaryCloud';
import { useLocks } from '../lib/locks';
import { partbVisible, usePartBFlags } from '../lib/partbVis';
import { say } from '../lib/speech';
import { sfx } from '../lib/sfx';
import { useStudentPreview, visibleTo } from '../lib/view';
import { Pic, confetti } from '../components/ui';
import { Tsunagi } from '../components/tsunagi';
import { allDiaryPages, diaryPageFor, type DiaryPageData } from '../data/diaryPages';
import type { GameCtx } from './types';
import './partb.css';

interface DiaryCoreProps {
  initialGid?: string;
  initialUid?: string;
  onUnitFinish?: (fixedCount: number, totalMistakes: number) => void;
  onCloseModal?: () => void;
}

export function TsunagiDiaryCore({
  initialGid = 'g5',
  initialUid = 'u1',
  onUnitFinish,
  onCloseModal,
}: DiaryCoreProps) {
  const L = useLocks();
  const pv = useStudentPreview();
  usePartBFlags();

  // Filter all diary pages strictly by teacher Grade & Unit locks!
  const unlockedPages = useMemo(() => {
    return allDiaryPages().filter(p =>
      L ? visibleTo(L, p.gid, pv) && visibleTo(L, lockIdFor(p.gid, p.uid), pv) : true,
    );
  }, [L, pv]);

  const startPage = useMemo(() => {
    const exact = unlockedPages.find(p => p.gid === initialGid && p.uid === initialUid);
    if (exact) return exact;
    const sameG = unlockedPages.find(p => p.gid === initialGid);
    return sameG || unlockedPages[0] || diaryPageFor(initialGid, initialUid);
  }, [unlockedPages, initialGid, initialUid]);

  const [view, setView] = useState<'page' | 'storybook'>('page');
  const [activeKey, setActiveKey] = useState<string>(startPage.unitKey);
  const [classKey, setClassKey] = useState<string>(() => getActiveDiaryClass());
  const [classes, setClasses] = useState<string[]>([getActiveDiaryClass()]);
  const [customClassInput, setCustomClassInput] = useState('');
  const [progress, setProgress] = useState<ClassDiaryProgress>(() => getLocalDiaryForClass(getActiveDiaryClass()));
  const [selectedMistakeIdx, setSelectedMistakeIdx] = useState<number | null>(null);
  const [wiggleNote, setWiggleNote] = useState('');

  useEffect(() => {
    setActiveKey(startPage.unitKey);
  }, [startPage.unitKey]);

  useEffect(() => {
    void loadDiaryClasses(initialGid).then(list => {
      if (list.length) setClasses(list);
    });
  }, [initialGid]);

  useEffect(() => {
    setActiveDiaryClass(classKey);
    setProgress(getLocalDiaryForClass(classKey));
    void fetchClassDiary(classKey).then(setProgress);
  }, [classKey]);

  if (!partbVisible('diary', L, pv)) {
    return (
      <div className="pb-wrap">
        <div className="pb-card u-center">
          <p className="u-msg">📔 Tsunagi’s Diary is currently closed by your teacher.</p>
          {onCloseModal && <button type="button" className="u-btn" onClick={onCloseModal}>✕ Close</button>}
        </div>
      </div>
    );
  }

  if (!unlockedPages.length) {
    return (
      <div className="pb-wrap">
        <div className="pb-card u-center">
          <p className="u-msg">
            📔 Pages unlock as your teacher opens each unit in class!{' '}
            <span lang="ja">先生がユニットを開けると、にっきのページが読めるようになるよ！</span>
          </p>
          {onCloseModal && <button type="button" className="u-btn" onClick={onCloseModal}>✕ Close</button>}
        </div>
      </div>
    );
  }

  const page: DiaryPageData = unlockedPages.find(p => p.unitKey === activeKey) || unlockedPages[0]!;
  const fixedIndices = progress.fixedByUnit[page.unitKey] || [];
  const pageComplete = fixedIndices.length >= page.mistakes.length;
  const activeMistake = selectedMistakeIdx !== null ? page.mistakes[selectedMistakeIdx] ?? null : null;
  const totalCollected = unlockedPages.filter(p => !!progress.completedUnits[p.unitKey]).length;

  const handleTokenTap = (mistakeIdx: number | undefined, wordText: string) => {
    if (mistakeIdx === undefined) {
      sfx.tick();
      setWiggleNote(`“${wordText}” is already right! Keep hunting for the ${page.mistakes.length - fixedIndices.length} hidden slip(s)!`);
      return;
    }
    if (fixedIndices.includes(mistakeIdx)) {
      say(page.mistakes[mistakeIdx]!.right.replace(/[.,?!]/g, ''));
      return;
    }
    sfx.pop();
    setWiggleNote('');
    setSelectedMistakeIdx(mistakeIdx);
  };

  const applyFixChoice = async (choice: string) => {
    if (!activeMistake) return;
    if (choice === activeMistake.right) {
      sfx.good();
      setSelectedMistakeIdx(null);
      setWiggleNote(`✨ Fixed! ${activeMistake.why}`);
      const updated = await recordDiaryFix({
        classKey,
        unitKey: page.unitKey,
        mistakeIdx: activeMistake.index,
        totalMistakes: page.mistakes.length,
      });
      setProgress(updated);
      const nowFixed = updated.fixedByUnit[page.unitKey] || [];
      if (nowFixed.length >= page.mistakes.length) {
        sfx.win();
        confetti(75);
        say(page.cleanParagraph);
      } else {
        say(activeMistake.right.replace(/[.,?!]/g, ''));
      }
    } else {
      sfx.bad();
      setWiggleNote('Hmm, try one of the other words!');
    }
  };

  const addClassTag = () => {
    const c = customClassInput.trim();
    if (!c) return;
    if (!classes.includes(c)) setClasses(prev => [...prev, c].sort());
    setClassKey(c);
    setCustomClassInput('');
  };

  return (
    <div className="pb-wrap" data-testid="tsunagi-diary">
      <div className="pb-top">
        <div className="pb-pills" role="tablist">
          <button
            type="button"
            className={'pb-pill' + (view === 'page' ? ' is-on' : '')}
            onClick={() => setView('page')}
          >
            📔 Diary Page ({fixedIndices.length}/{page.mistakes.length} Fixed)
          </button>
          <button
            type="button"
            className={'pb-pill' + (view === 'storybook' ? ' is-on' : '')}
            data-testid="diary-storybook-tab"
            onClick={() => setView('storybook')}
          >
            📚 Class {classKey} Storybook ({totalCollected}/{unlockedPages.length})
          </button>
        </div>

        <div className="pb-pills">
          <label className="u-sel">
            🏫 Class{' '}
            <select
              aria-label="Select class storybook"
              value={classKey}
              onChange={e => setClassKey(e.target.value)}
            >
              {classes.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </label>
          {L.teacher && (
            <span style={{ display: 'inline-flex', gap: '0.25rem' }}>
              <input
                value={customClassInput}
                onChange={e => setCustomClassInput(e.target.value)}
                placeholder="e.g. 5-3"
                style={{ width: '4.6rem', borderRadius: '10px', padding: '0.2rem 0.45rem', border: '2px solid var(--u-line)' }}
              />
              <button type="button" className="u-btn" onClick={addClassTag}>+</button>
            </span>
          )}
          {onCloseModal && (
            <button type="button" className="u-btn" onClick={onCloseModal}>
              ✕ Back
            </button>
          )}
        </div>
      </div>

      {view === 'page' ? (
        <div className="td-page">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.6rem' }}>
            <div>
              <small style={{ fontWeight: 800, opacity: 0.75 }}>{page.dateLabel}</small>
              <h2 style={{ margin: '0.1rem 0 0' }}>{page.emoji} {page.unitTitle}</h2>
            </div>
            <div style={{ display: 'flex', gap: '0.45rem', fontSize: '2rem' }}>
              {page.stickers.map((st, i) => (
                <span key={i} title={st.w}><Pic p={st.p} w={st.w} /></span>
              ))}
            </div>
          </div>

          <p className="u-small" style={{ marginTop: 0 }}>
            🔎 Tap the <b>{page.mistakes.length} hidden mistakes</b> in Tsunagi’s diary entry to fix them!{' '}
            <span lang="ja">にっきの中にかくれた {page.mistakes.length} つのまちがいをタップして直そう！</span>
          </p>

          <div className="td-lines" data-testid="diary-tokens">
            {page.tokens.map((tk, idx) => {
              const isFixed = tk.mistakeIndex !== undefined && fixedIndices.includes(tk.mistakeIndex);
              const isSel = tk.mistakeIndex !== undefined && selectedMistakeIdx === tk.mistakeIndex;
              const shownWord = isFixed ? page.mistakes[tk.mistakeIndex!]!.right : tk.text;
              return (
                <button
                  key={idx}
                  type="button"
                  data-mistake={tk.mistakeIndex !== undefined ? '1' : '0'}
                  className={'td-tok' + (isFixed ? ' is-fixed' : '') + (isSel ? ' is-active' : '')}
                  onClick={() => handleTokenTap(tk.mistakeIndex, shownWord)}
                >
                  {shownWord}
                </button>
              );
            })}
          </div>

          {activeMistake && (
            <div className="td-fix-pop" data-testid="diary-fix-popup">
              <p style={{ margin: '0 0 0.45rem', fontWeight: 800 }}>
                ✏️ Fix <b>“{activeMistake.wrong}”</b>: <span lang="ja" className="u-small">{activeMistake.ja}</span>
              </p>
              <div className="u-row left">
                {activeMistake.choices.map((ch, i) => (
                  <button
                    key={`${ch}-${i}`}
                    type="button"
                    className="u-btn u-main"
                    onClick={() => void applyFixChoice(ch)}
                  >
                    {ch}
                  </button>
                ))}
              </div>
            </div>
          )}

          {wiggleNote && (
            <p className="u-small" style={{ marginTop: '0.55rem', fontWeight: 800 }} role="status">
              {wiggleNote}
            </p>
          )}

          {pageComplete && (
            <div className="u-center" style={{ marginTop: '0.85rem' }}>
              <Tsunagi
                pose="hero"
                size={88}
                mood="cheer"
                bubble={`Yay! Class ${classKey} saved this page in our Storybook!`}
              />
              <div className="u-row" style={{ marginTop: '0.5rem' }}>
                <button type="button" className="u-btn" onClick={() => say(page.cleanParagraph)}>
                  🔊 Read Clean Diary Aloud
                </button>
                <button type="button" className="u-btn u-main" onClick={() => setView('storybook')}>
                  📚 View Class Storybook ({totalCollected}/{unlockedPages.length})
                </button>
                {onUnitFinish && (
                  <button
                    type="button"
                    className="u-btn u-main"
                    onClick={() => onUnitFinish(fixedIndices.length, page.mistakes.length)}
                  >
                    Finish ✓
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="pb-card" data-testid="diary-storybook-view">
          <h3 style={{ marginTop: 0 }}>
            📚 Class {classKey} Year-Long Storybook ({totalCollected} / {unlockedPages.length} Pages Fixed)
          </h3>
          <p className="u-small">
            Every unit your teacher opens adds a new page to Class {classKey}’s storybook (saved in Supabase).{' '}
            <span lang="ja">クリアしたページが1年間の物語になるよ！</span>
          </p>

          <div className="td-book-grid">
            {unlockedPages.map(p => {
              const done = !!progress.completedUnits[p.unitKey];
              const fixedN = (progress.fixedByUnit[p.unitKey] || []).length;
              return (
                <button
                  key={p.unitKey}
                  type="button"
                  className={'td-book-card' + (done ? ' is-done' : '')}
                  onClick={() => {
                    setActiveKey(p.unitKey);
                    setSelectedMistakeIdx(null);
                    setView('page');
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                    <span>{p.emoji} <b>{p.book}</b></span>
                    <span>{done ? '🌟 Complete' : `${fixedN}/${p.mistakes.length}`}</span>
                  </div>
                  <b>{p.unitTitle}</b>
                  {done && <small style={{ opacity: 0.75 }}>Saved {progress.completedUnits[p.unitKey]}</small>}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

/** Unit-route component (#/<gid>/<uid>/diary). */
export function TsunagiDiary({ ctx }: { ctx: GameCtx }) {
  const uid = useMemo(() => {
    try { return window.location.hash.replace(/^#\/?/, '').split('/')[1] || 'u1'; } catch { return 'u1'; }
  }, []);

  return (
    <TsunagiDiaryCore
      initialGid={ctx.gid}
      initialUid={uid}
      onUnitFinish={(fixed, total) => {
        ctx.record('diary', true);
        ctx.finish(fixed, total, { title: '📔 Tsunagi’s Diary Page Saved!' });
      }}
    />
  );
}

/* Standalone Modal Opener so Tsunagi's House & Home Search can open the Diary directly over any screen! */
let diaryModal: { root: Root; host: HTMLElement } | null = null;

export function openTsunagiDiary(opts?: { gid?: string; uid?: string; onClose?: () => void }): void {
  if (typeof document === 'undefined') return;
  if (diaryModal && !diaryModal.host.isConnected) {
    try { diaryModal.root.unmount(); } catch { /* ignore */ }
    diaryModal = null;
  }
  if (diaryModal) return;

  const host = document.createElement('div');
  host.className = 'td-modal-back';
  host.setAttribute('role', 'dialog');
  host.setAttribute('aria-modal', 'true');
  host.setAttribute('aria-label', "Tsunagi's Diary");
  document.body.appendChild(host);
  const root = createRoot(host);
  diaryModal = { root, host };

  const close = () => {
    if (!diaryModal) return;
    const cur = diaryModal;
    diaryModal = null;
    try { cur.root.unmount(); } catch { /* ignore */ }
    cur.host.remove();
    opts?.onClose?.();
  };

  root.render(
    createElement(TsunagiDiaryCore, {
      ...(opts?.gid ? { initialGid: opts.gid } : {}),
      ...(opts?.uid ? { initialUid: opts.uid } : {}),
      onCloseModal: close,
    }),
  );
}
