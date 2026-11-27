import React, { useMemo, useState } from 'react';
import { useLocks } from '../lib/locks';
import { usePartBFlags } from '../lib/partbVis';
import { openRegistryEntry, searchRegistry, type RegistryEntry } from '../lib/registry';
import { sfx } from '../lib/sfx';
import { useStudentPreview } from '../lib/view';
import './homesearch.css';

export function HomeSearch() {
  const L = useLocks();
  const pv = useStudentPreview();
  usePartBFlags();
  const [query, setQuery] = useState('');

  const results: RegistryEntry[] = useMemo(() => {
    if (!query.trim()) return [];
    return searchRegistry(query, L, pv, 20);
  }, [query, L, pv]);

  const handlePick = (entry: RegistryEntry) => {
    sfx.pop();
    setQuery('');
    openRegistryEntry(entry);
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
                <span className="hs-where">{item.where}</span>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
