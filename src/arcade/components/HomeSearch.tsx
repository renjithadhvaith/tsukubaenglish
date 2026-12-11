import React, { useEffect, useMemo, useState } from 'react';
import { useLocks } from '../lib/locks';
import { usePartBFlags } from '../lib/partbVis';
import type { RegistryEntry } from '../lib/registry';
import { sfx } from '../lib/sfx';
import { useStudentPreview } from '../lib/view';
import './homesearch.css';

type Registry = typeof import('../lib/registry');
let regCache: Registry | null = null;
const loadRegistry = () => import('../lib/registry').then(m => (regCache = m));

export function HomeSearch() {
  const L = useLocks();
  const pv = useStudentPreview();
  usePartBFlags();
  const [query, setQuery] = useState('');
  /* ⚡ 8 Dec 2026 speed audit: the search index pulls in every Hidden English discovery and every comic (≈800 KB of
     script). Home no longer waits for it: it downloads when the box is touched, or quietly a few seconds after Home. */
  const [reg, setReg] = useState<Registry | null>(regCache);
  const want = () => { if (!regCache) void loadRegistry().then(m => setReg(m)); };
  useEffect(() => { if (regCache) return undefined; const t = window.setTimeout(want, 4000); return () => window.clearTimeout(t); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (query.trim()) want(); }, [query]); // eslint-disable-line react-hooks/exhaustive-deps

  const results: RegistryEntry[] = useMemo(() => {
    if (!query.trim() || !reg) return [];
    return reg.searchRegistry(query, L, pv, 20);
  }, [query, L, pv, reg]);

  const handlePick = (entry: RegistryEntry) => {
    sfx.pop();
    setQuery('');
    reg?.openRegistryEntry(entry);
  };

  return (
    <div className="hs-wrap" data-testid="home-search">
      <div className="hs-bar" role="search">
        <span className="hs-icon" aria-hidden="true">🔎</span>
        <input
          type="search"
          className="hs-input"
          data-testid="home-search-input"
          value={query}
          onFocus={want}
          onPointerDown={want}
          onChange={e => setQuery(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Escape') setQuery('');
            else if (e.key === 'Enter' && results[0]) handlePick(results[0]);
          }}
          placeholder="Search games, units, mysteries, Grammar Roots, にっき, 文法…"
          aria-label="Search games, units, discoveries and activities"
        />
        {query && (
          <button
            type="button"
            className="hs-clear"
            aria-label="Clear search"
            onClick={() => setQuery('')}
          >
            ✕
          </button>
        )}
      </div>

      {query.trim().length > 0 && (
        <div className="hs-results" data-testid="home-search-results" role="listbox" aria-label="Search results">
          {results.length === 0 ? (
            <div className="u-small u-center" style={{ padding: '0.6rem' }}>
              No unlocked activities matched “{query}”.{' '}
              <span lang="ja">見つかりませんでした（ロック中の項目は表示されません）。</span>
            </div>
          ) : (
            results.map(item => (
              <button
                key={item.id}
                type="button"
                role="option"
                aria-selected="false"
                data-testid={`search-hit-${item.id}`}
                className="hs-item"
                onClick={() => handlePick(item)}
              >
                <span className="hs-emo" aria-hidden="true">{item.icon}</span>
                <span className="hs-body">
                  <span className="hs-name">{item.name}</span>
                  {item.ja && <span className="hs-ja" lang="ja">{item.ja}</span>}
                </span>
                {(() => {
                  const place = reg?.placeOf(item);
                  if (!place) return <span className="hs-where">{item.where}</span>;
                  const goPlace = (e: React.SyntheticEvent) => {
                    e.stopPropagation();
                    e.preventDefault();
                    sfx.pop();
                    if (place.kind === 'search') { setQuery(place.query); return; }
                    setQuery('');
                    reg?.openPlace(place);
                  };
                  return (
                    <span
                      className="hs-where hs-where-go"
                      role="link"
                      tabIndex={0}
                      data-testid={`search-where-${item.id}`}
                      title="Show where it is · どこにあるか見る"
                      onClick={goPlace}
                      onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') goPlace(e); }}
                    >
                      📍 {item.where}
                    </span>
                  );
                })()}
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
