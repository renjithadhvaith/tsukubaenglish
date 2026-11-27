import React, { useMemo, useState } from 'react';
import type { Item } from '../lib/core';
import {
  countProfileCustomizations,
  editablePlaceCatalog,
  placeWithArticle,
  saveRidePlacesState,
  useRidePlaces,
  type RidePlacesState,
} from '../lib/ridePlaces';
import { speakLine } from '../lib/speech';
import { sfx } from '../lib/sfx';

const EXTRA_ICONS = ['🏫', '🏢', '🌳', '🚉', '📚', '🏥', '🏛️', '🛍️', '🏪', '🍜', '🥖', '⛩️', '🏯', '⚽', '🚀'];

const PLACEHOLDER_EXAMPLES: Record<string, string> = {
  'elementary school': 'e.g. Midorino Elementary School',
  'junior high school': 'e.g. Midorino Gakuen JHS',
  station: 'e.g. Midorino Station / Tsukuba Station',
  park: 'e.g. Doho Park / Bampaku Park',
  library: 'e.g. Tsukuba Central Library',
  museum: 'e.g. Tsukuba Art Museum',
  hospital: 'e.g. Tsukuba University Hospital',
  supermarket: 'e.g. Kasumi Supermarket',
  'convenience store': 'e.g. 7-Eleven / FamilyMart',
  bookstore: 'e.g. Tsutaya Bookstore',
  shrine: 'e.g. Tsukubasan Shrine',
  'space center': 'e.g. JAXA Space Center',
  'expo center': 'e.g. Tsukuba Expo Center',
};

export interface RidePlacesEditorProps {
  unitItems?: Item[];
  onClose?: () => void;
}

export function RidePlacesEditor({ unitItems, onClose }: RidePlacesEditorProps) {
  const { state, profile } = useRidePlaces();
  const catalog = useMemo(() => editablePlaceCatalog(unitItems), [unitItems]);

  const [newSchoolName, setNewSchoolName] = useState('');
  const [extraIcon, setExtraIcon] = useState('🛍️');
  const [extraName, setExtraName] = useState('');
  const [syncStatus, setSyncStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [filterQ, setFilterQ] = useState('');

  const cloneState = (): RidePlacesState => JSON.parse(JSON.stringify(state)) as RidePlacesState;

  const commit = async (next: RidePlacesState, syncCloud = false) => {
    if (syncCloud) setSyncStatus('saving');
    const ok = await saveRidePlacesState(next);
    if (syncCloud) {
      setSyncStatus('saved');
      if (ok) sfx.good();
      else sfx.pop();
      window.setTimeout(() => setSyncStatus('idle'), 1800);
    }
  };

  const switchPreset = (id: string) => {
    const next = cloneState();
    if (!next.profiles[id]) return;
    next.activeId = id;
    sfx.pop();
    void commit(next, true);
  };

  const addSchoolPreset = () => {
    const label = newSchoolName.trim();
    if (!label) return;
    const slug =
      label
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 20) || 'school-' + Date.now().toString(36).slice(-4);
    const next = cloneState();
    const id = next.profiles[slug] ? `${slug}-${Date.now().toString(36).slice(-3)}` : slug;
    next.profiles[id] = {
      id,
      name: label,
      renames: { ...profile.renames },
      hidden: [...profile.hidden],
      added: [...profile.added],
    };
    next.activeId = id;
    setNewSchoolName('');
    sfx.good();
    void commit(next, true);
  };

  const deleteCurrentPreset = () => {
    if (profile.id === 'default') return;
    const next = cloneState();
    delete next.profiles[profile.id];
    next.activeId = 'default';
    sfx.pop();
    void commit(next, true);
  };

  const updateRename = (baseW: string, val: string) => {
    const next = cloneState();
    const cur = next.profiles[next.activeId]!;
    const k = baseW.toLowerCase();
    if (!val.trim() || val.trim() === baseW) {
      delete cur.renames[k];
    } else {
      cur.renames[k] = val;
    }
    void commit(next, false);
  };

  const toggleHidden = (baseW: string, landmark?: boolean) => {
    if (landmark) return;
    const next = cloneState();
    const cur = next.profiles[next.activeId]!;
    const k = baseW.toLowerCase();
    const isHidden = cur.hidden.includes(k);
    if (isHidden) {
      cur.hidden = cur.hidden.filter(x => x !== k);
    } else {
      const visibleTargetCount =
        catalog.filter(c => !c.landmark && !cur.hidden.includes(c.w.toLowerCase())).length + cur.added.length;
      if (visibleTargetCount <= 4) return; // Always keep at least 4 places for routes!
      cur.hidden.push(k);
    }
    sfx.tick();
    void commit(next, false);
  };

  const addExtraPlace = () => {
    const clean = extraName.trim();
    if (!clean) return;
    const next = cloneState();
    const cur = next.profiles[next.activeId]!;
    cur.added.push({
      id: 'pl-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
      w: clean,
      p: extraIcon,
    });
    setExtraName('');
    sfx.good();
    void commit(next, true);
  };

  const removeExtraPlace = (id: string) => {
    const next = cloneState();
    const cur = next.profiles[next.activeId]!;
    cur.added = cur.added.filter(a => a.id !== id);
    sfx.tick();
    void commit(next, true);
  };

  const applySampleMidorino = () => {
    const next = cloneState();
    const cur = next.profiles[next.activeId]!;
    cur.renames = {
      ...cur.renames,
      'elementary school': 'Midorino Elementary School',
      'junior high school': 'Midorino Gakuen Junior High School',
      station: 'Midorino Station',
      park: 'Bampaku Kinen Park',
      'space center': 'JAXA Space Center',
      'expo center': 'Tsukuba Expo Center',
    };
    sfx.good();
    void commit(next, true);
  };

  const resetAll = () => {
    const next = cloneState();
    const cur = next.profiles[next.activeId]!;
    cur.renames = {};
    cur.hidden = [];
    cur.added = [];
    sfx.pop();
    void commit(next, true);
  };

  const filteredCatalog = useMemo(() => {
    const q = filterQ.trim().toLowerCase();
    if (!q) return catalog;
    return catalog.filter(c => {
      const custom = profile.renames[c.w.toLowerCase()] || '';
      return (
        c.w.toLowerCase().includes(q) ||
        c.ja.toLowerCase().includes(q) ||
        custom.toLowerCase().includes(q)
      );
    });
  }, [catalog, filterQ, profile.renames]);

  const editedCount = countProfileCustomizations(profile);

  return (
    <div className="rd-edit-card" data-testid="ride-places-editor">
      <div className="rd-edit-head">
        <div>
          <h3 style={{ margin: 0 }}>🏫 Tsukuba 3D Ride — Edit Town Places</h3>
          <p className="u-small" style={{ margin: '0.2rem 0 0' }}>
            Rename textbook places for your school’s neighborhood (e.g. <i>elementary school</i> →{' '}
            <b>Midorino Elementary School</b>). Saved per school preset &amp; synced to all student tablets!{' '}
            <span lang="ja">学校や地域に合わせて町の場所の名前を変更できます。</span>
          </p>
        </div>
        {onClose && (
          <button
            type="button"
            className="u-btn u-main"
            onClick={() => {
              void commit(cloneState(), true);
              onClose();
            }}
          >
            ✓ Done
          </button>
        )}
      </div>

      {/* 1. School Town Preset Bar */}
      <div className="rd-edit-presets">
        <label className="u-sel">
          🏫 Active School Town:{' '}
          <select
            data-testid="ride-preset-select"
            value={profile.id}
            onChange={e => switchPreset(e.target.value)}
          >
            {Object.values(state.profiles).map(p => (
              <option key={p.id} value={p.id}>
                {p.name}
                {countProfileCustomizations(p) > 0 ? ` (${countProfileCustomizations(p)} custom)` : ''}
              </option>
            ))}
          </select>
        </label>

        {profile.id !== 'default' && (
          <button type="button" className="u-btn" onClick={deleteCurrentPreset} title="Delete this school preset">
            🗑️ Delete Preset
          </button>
        )}

        <div className="rd-edit-newpreset">
          <input
            value={newSchoolName}
            onChange={e => setNewSchoolName(e.target.value)}
            placeholder="New school preset (e.g. Midorino ES)"
            aria-label="New school preset name"
          />
          <button
            type="button"
            className="u-btn"
            disabled={!newSchoolName.trim()}
            onClick={addSchoolPreset}
          >
            + Save Preset
          </button>
        </div>
      </div>

      {/* 2. Quick Actions & Filter */}
      <div className="rd-edit-toolbar">
        <input
          type="search"
          className="rd-edit-search"
          value={filterQ}
          onChange={e => setFilterQ(e.target.value)}
          placeholder="🔎 Filter places (e.g. school, station, 小学校)…"
          aria-label="Filter town places"
        />
        <button type="button" className="rd-chip" onClick={applySampleMidorino}>
          ✨ Sample: Midorino Area
        </button>
        {editedCount > 0 && (
          <button type="button" className="rd-chip" onClick={resetAll}>
            ↺ Reset All ({editedCount})
          </button>
        )}
        <button
          type="button"
          className="u-btn u-main"
          data-testid="ride-sync-btn"
          disabled={syncStatus === 'saving'}
          onClick={() => void commit(cloneState(), true)}
        >
          {syncStatus === 'saving' ? '☁️ Syncing…' : syncStatus === 'saved' ? '✓ Synced to Class!' : '☁️ Save & Sync'}
        </button>
      </div>

      {/* 3. Editable Place List */}
      <div className="rd-edit-list">
        {filteredCatalog.map(item => {
          const k = item.w.toLowerCase();
          const customVal = profile.renames[k] ?? '';
          const isHidden = profile.hidden.includes(k);
          const effectiveName = customVal.trim() || item.w;
          const placeholder = PLACEHOLDER_EXAMPLES[k] || `Custom name for ${item.w}…`;

          return (
            <div
              key={k}
              className={'rd-edit-row' + (isHidden ? ' is-off' : '') + (customVal.trim() ? ' is-custom' : '')}
            >
              <label className="rd-edit-base" title={item.landmark ? 'Tsukuba landmark (always shown)' : 'Include in town'}>
                {!item.landmark && (
                  <input
                    type="checkbox"
                    checked={!isHidden}
                    onChange={() => toggleHidden(item.w, item.landmark)}
                  />
                )}
                <span className="rd-edit-emo" aria-hidden="true">{item.p}</span>
                <span>
                  <b>{item.w}</b>
                  {item.ja && <small lang="ja"> · {item.ja}</small>}
                </span>
              </label>

              <div className="rd-edit-inputwrap">
                <input
                  type="text"
                  data-testid={`ride-place-input-${k.replace(/\s+/g, '-')}`}
                  value={customVal}
                  disabled={isHidden}
                  placeholder={placeholder}
                  aria-label={`Custom name for ${item.w}`}
                  onChange={e => updateRename(item.w, e.target.value)}
                  onBlur={() => void commit(cloneState(), true)}
                />
                {customVal && (
                  <button
                    type="button"
                    className="rd-chip"
                    title={`Reset back to "${item.w}"`}
                    onClick={() => {
                      updateRename(item.w, '');
                      window.setTimeout(() => void commit(cloneState(), true), 20);
                    }}
                  >
                    ↺
                  </button>
                )}
                <button
                  type="button"
                  className="rd-chip"
                  title={`Hear: "Let’s go to ${placeWithArticle(effectiveName)}."`}
                  onClick={() => speakLine(`Let’s go to ${placeWithArticle(effectiveName)}.`)}
                >
                  🔊
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* 4. Extra Added Local Places */}
      <div className="rd-edit-extra">
        <b>➕ Add Another Local Place</b>{' '}
        <span className="u-small" lang="ja">（地域のショッピングモールやお店を追加）</span>
        {profile.added.length > 0 && (
          <div className="rd-edit-addedchips">
            {profile.added.map(a => (
              <span key={a.id} className="rd-edit-addedpill">
                {a.p} <b>{a.w}</b>
                <button type="button" onClick={() => speakLine(`Let’s go to ${placeWithArticle(a.w)}.`)} title="Hear">
                  🔊
                </button>
                <button type="button" onClick={() => removeExtraPlace(a.id)} aria-label={`Remove ${a.w}`}>
                  ✕
                </button>
              </span>
            ))}
          </div>
        )}
        <div className="rd-edit-addrow">
          <select value={extraIcon} onChange={e => setExtraIcon(e.target.value)} aria-label="Choose place icon">
            {EXTRA_ICONS.map(ic => (
              <option key={ic} value={ic}>{ic}</option>
            ))}
          </select>
          <input
            type="text"
            value={extraName}
            onChange={e => setExtraName(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter' && extraName.trim()) addExtraPlace();
            }}
            placeholder="e.g. IIAS Tsukuba Mall / Costco / Kasuga Park"
            aria-label="Extra local place name"
          />
          <button
            type="button"
            className="u-btn"
            disabled={!extraName.trim()}
            onClick={addExtraPlace}
          >
            + Add Place
          </button>
        </div>
      </div>
    </div>
  );
}
