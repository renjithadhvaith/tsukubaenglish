/* 🖼️ Picture gallery (teacher, Nov 2026): every vocabulary picture in all three families.
   ✏️ Drawings · 🧊 3D · 😀 Emoji · ⚖️ Compare (the three side by side) · ⚠️ Missing (stand-ins still shown).
   Search by word / emoji / Japanese, filter by grade and word group, tap a picture to see it big.
   Light on old tablets: the list is paged (48 at a time), pictures load lazily and decode off the main thread, every
   picture box has a fixed size (no jumping), and the cells are skipped by the page painter (games/drawmode.tsx). */
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { pictureCoverage, missingPictures, onMissing, resolvePicture, type CoverageRow, type Shown } from '../data/pictures';
import { getPicMode, PIC_MODE_LABEL, type PicMode } from '../lib/picmode';
import { say } from '../lib/speech';
import './picgallery.css';
import { isTextPic } from '../lib/textpic';

type Tab = 'draw' | '3d' | 'emoji' | 'compare' | 'missing';
const PAGE = 48;
const TABS: [Tab, string][] = [['draw', '✏️ Drawings'], ['3d', '🧊 3D'], ['emoji', '😀 Emoji'], ['compare', '⚖️ Compare'], ['missing', '⚠️ Missing']];

/** one picture, drawn for the gallery itself (not by the page painter), in a fixed-size box */
export function GalleryPic({ s, p, size = 72 }: { s: Shown; p: string; size?: number }) {
  if (s.k === 'plain') return <span className="pg-pic pg-plain" style={{ width: size, height: size, fontSize: Math.round(size * (isTextPic(p) || p.length > 4 ? 0.28 : 0.62)) }}>{p}</span>;
  const urls = s.k === 'bg' ? s.urls : [s.url]; const two = urls.length > 1;
  return (
    <span className={'pg-pic' + (s.k === 'ph' ? ' pg-ph' : '') + (two ? ' pg-two' : '')} style={{ width: two ? Math.round(size * 1.5) : size, height: size }}>
      {urls.map((u, i) => <img key={i} src={u} alt="" width={two ? Math.round(size * 0.72) : size} height={two ? Math.round(size * 0.72) : size} loading="lazy" decoding="async" draggable={false} />)}
      {(s.k === 'above' || (s.k === 'clay' && s.text)) && !(s.k === 'above' && s.self) && <small>{p}</small>}
    </span>
  );
}
const status = (s: Shown): [string, string] => s.k === 'ph' ? ['pg-st-miss', 'stand-in'] : s.k === 'plain' ? ['pg-st-txt', 'text only'] :
  s.k === 'clay' ? ['pg-st-own', 'our clay'] : s.k === 'bg' && s.src === 'fluent' ? ['pg-st-ok', 'Fluent 3D'] : s.k === 'bg' && s.src === 'flag' ? ['pg-st-ok', 'flag'] :
  s.k === 'above' && s.src === 'card' ? ['pg-st-own', 'clay card'] : ['pg-st-ok', s.fam === 'draw' ? 'drawing' : '3D'];
const shownFor = (r: CoverageRow, f: PicMode) => (f === 'draw' ? r.draw : f === '3d' ? r.d3 : r.emoji);

export function PictureGallery({ onClose }: { onClose: () => void }) {
  const [tab, setTab] = useState<Tab>(() => (getPicMode() as Tab));
  const [q, setQ] = useState(''); const [grade, setGrade] = useState(0); const [group, setGroup] = useState('');
  const [n, setN] = useState(PAGE); const [big, setBig] = useState<CoverageRow | null>(null);
  const [, bump] = useState(0);
  useEffect(() => onMissing(() => bump(x => x + 1)), []);
  const rows = useMemo(() => pictureCoverage(), []);
  const groups = useMemo(() => { const m = new Map<string, number>(); rows.forEach(r => { if (!grade || r.grade === grade) m.set(r.set, (m.get(r.set) || 0) + 1); }); return Array.from(m.entries()).sort((a, b) => a[0].localeCompare(b[0])); }, [rows, grade]);
  const grades = useMemo(() => Array.from(new Set(rows.map(r => r.grade))).sort((a, b) => a - b), [rows]);
  const fam: PicMode = tab === 'draw' || tab === '3d' || tab === 'emoji' ? tab : '3d';
  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    return rows.filter(r => (!grade || r.grade === grade) && (!group || r.set === group)
      && (!t || r.w.toLowerCase().includes(t) || r.p.includes(q.trim()) || r.j.includes(q.trim()))
      && (tab !== 'missing' || r.d3.k === 'ph' || r.draw.k === 'ph')
      /* a family tab lists the words that HAVE a picture there (a stand-in counts: it shows what is still missing) */
      && (tab === 'compare' || tab === 'missing' || tab === 'emoji' || shownFor(r, fam).k !== 'plain'));
  }, [rows, q, grade, group, tab, fam]);
  useEffect(() => { setN(PAGE); }, [q, grade, group, tab]);
  const counts = useMemo(() => {
    const c = (f: PicMode) => rows.filter(r => { const s = shownFor(r, f); return s.k !== 'plain' && s.k !== 'ph'; }).length;
    return { draw: c('draw'), d3: c('3d'), ph3: rows.filter(r => r.d3.k === 'ph').length, phd: rows.filter(r => r.draw.k === 'ph').length };
  }, [rows]);
  const runtime = missingPictures();
  const cell = (r: CoverageRow, i: number): ReactNode => tab === 'compare' ? (
    <button key={i} className="pg-row" onClick={() => setBig(r)}>
      <b>{r.w}</b>
      {(['emoji', 'draw', '3d'] as PicMode[]).map(f => <GalleryPic key={f} s={shownFor(r, f)} p={r.p} size={56} />)}
    </button>
  ) : (
    <button key={i} className="pg-cell" onClick={() => setBig(r)} title={r.w}>
      <GalleryPic s={tab === 'missing' ? (r.d3.k === 'ph' ? r.d3 : r.draw) : shownFor(r, fam)} p={r.p} />
      <b>{r.w}</b>
      {tab !== 'emoji' && (() => { const [c, l] = status(tab === 'missing' ? (r.d3.k === 'ph' ? r.d3 : r.draw) : shownFor(r, fam)); return <i className={'pg-st ' + c}>{tab === 'missing' ? (r.d3.k === 'ph' ? '🧊 ' : '✏️ ') + l : l}</i>; })()}
    </button>
  );
  return (
    <div className="pg ua-gal" data-no3d="1">
      <div className="pg-head">
        <div>
          <h3>🖼️ Picture gallery</h3>
          <p className="u-small">{rows.length} vocabulary pictures · ✏️ {counts.draw} drawn · 🧊 {counts.d3} in 3D · stand-ins: 🧊 {counts.ph3}, ✏️ {counts.phd}. Students see: <b>{PIC_MODE_LABEL[getPicMode()]}</b></p>
        </div>
        <button className="u-btn" onClick={onClose}>✕ Close</button>
      </div>
      <div className="pg-tabs" role="tablist">{TABS.map(([t, l]) => <button key={t} role="tab" aria-selected={tab === t} className={'pg-tab' + (tab === t ? ' on' : '')} onClick={() => setTab(t)}>{l}</button>)}</div>
      <div className="pg-filters">
        <input className="pg-search" type="search" placeholder="Search a word, emoji or 日本語" value={q} onChange={e => setQ(e.target.value)} aria-label="Search pictures" />
        <select value={grade} onChange={e => { setGrade(Number(e.target.value)); setGroup(''); }} aria-label="Grade"><option value={0}>All grades</option>{grades.map(g => <option key={g} value={g}>Grade {g}</option>)}</select>
        <select value={group} onChange={e => setGroup(e.target.value)} aria-label="Word group"><option value="">All word groups</option>{groups.map(([g, c]) => <option key={g} value={g}>{g} ({c})</option>)}</select>
        <span className="u-small">{list.length} shown</span>
      </div>
      {tab === 'missing' && <p className="u-small pg-note">A stand-in (🧊 a clay frame, ✏️ an empty drawn frame) is shown in place of a picture that is not made yet, so the families never mix. {list.length ? 'These unit words still need one:' : 'Every unit word has a picture in both families. ✅'}{runtime.length ? ' Seen on this device (teacher quizzes, edited words): ' + runtime.map(m => (m.fam === '3d' ? '🧊 ' : '✏️ ') + (m.word || m.pic)).join(', ') : ''}</p>}
      <div className={tab === 'compare' ? 'pg-rows' : 'pg-grid'}>
        {tab === 'compare' && <div className="pg-row pg-rowhead"><b>Word</b><span>😀 Emoji</span><span>✏️ Drawing</span><span>🧊 3D</span></div>}
        {list.slice(0, n).map(cell)}
      </div>
      {n < list.length && <div className="u-row"><button className="u-btn" onClick={() => setN(x => x + PAGE * 2)}>Show more ({list.length - n} left)</button></div>}
      {big && (
        <div className="u-veil" onClick={e => { if (e.target === e.currentTarget) setBig(null); }}>
          <div className="u-dlg pg-big" role="dialog" aria-modal="true" aria-label={'Picture of ' + big.w}>
            <h2>{big.w} <button className="u-btn" onClick={() => say(big.w)} aria-label={'Say ' + big.w}>🔊</button></h2>
            <p className="u-small">Grade {big.grade} · {big.unit} · {big.set}{big.j ? ' · ' + big.j : ''}</p>
            <div className="pg-bigrow">
              {(['emoji', 'draw', '3d'] as PicMode[]).map(f => { const s = resolvePicture(big.w, big.p, f, { text: big.text }); const [c, l] = status(s); return (
                <figure key={f}><GalleryPic s={s} p={big.p} size={150} /><figcaption>{PIC_MODE_LABEL[f]}{f !== 'emoji' && <i className={'pg-st ' + c}>{l}</i>}</figcaption></figure>
              ); })}
            </div>
            <div className="u-row"><button className="u-btn u-main" onClick={() => setBig(null)}>OK</button></div>
          </div>
        </div>
      )}
    </div>
  );
}
