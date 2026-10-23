// @ts-nocheck -- checked by Unit Arcade tests; skip strict type rules for this file
/* Stress analysis: what each syllable should look like in Praat / Audacity.
   Built automatically from the word's syllables and vowel stress (data/phonics.ts). */
import { useState } from 'react';
import { say } from '../lib/speech';
import './stresschart.css';

const REDUCED = new Set(['ə', 'ɪ', 'ɚ', 'ʊ']);
type Row = { syl: string; v: string; s: number; amp: 'High' | 'Medium' | 'Low'; dur: 'Stretched' | 'Short' | 'Reduced'; pitch: string; spec: string; reduced: boolean; kind: 'strong' | 'medium' | 'weak' };
function rows(chunks: string[], vowels: { v: string; s: number }[]): Row[] {
  const prim = vowels.findIndex(v => v.s === 1);
  return vowels.map((vw, i) => {
    const syl = chunks[i] || '•'; const after = prim >= 0 && i > prim; const red = vw.s === 0 && REDUCED.has(vw.v);
    if (vw.s === 1) return { syl, v: vw.v, s: 1, amp: 'High', dur: 'Stretched', pitch: i === vowels.length - 1 ? 'Spike ⤴ then falling ↘' : 'Spike ⤴', spec: 'Clear formants (sharp stripes)', reduced: false, kind: 'strong' };
    if (vw.s === 2) return { syl, v: vw.v, s: 2, amp: 'Medium', dur: 'Short', pitch: 'Small rise / flat →', spec: 'Clear formants', reduced: false, kind: 'medium' };
    return { syl, v: vw.v, s: 0, amp: red ? 'Low' : 'Medium', dur: red ? 'Reduced' : 'Short', pitch: after ? 'Falling ↘' : 'Flat →', spec: red ? 'Schwa blur (fuzzy, weak stripes)' : 'Mostly clear, weaker', reduced: red, kind: 'weak' };
  });
}
function stretch(syl: string) { const m = syl.match(/[aeiouy]+/i); if (!m) return syl.toUpperCase(); const i = (m.index || 0) + m[0].length - 1; return (syl.slice(0, i + 1) + syl[i].repeat(2) + syl.slice(i + 1)).toUpperCase(); }

/** Little picture of what the software shows: waveform blobs, pitch line, spectrogram stripes. */
function Viz({ R }: { R: Row[] }) {
  const W = 300, H = 150; const n = R.length; const wts = R.map(r => (r.dur === 'Stretched' ? 2.2 : r.dur === 'Short' ? 1.2 : 0.8)); const tot = wts.reduce((a, b) => a + b, 0);
  let x = 10; const cols = R.map((r, i) => { const w = ((W - 20) * wts[i]) / tot; const o = { x, w, r }; x += w; return o; });
  const pitchY = (r: Row) => (r.s === 1 ? 14 : r.s === 2 ? 26 : 34);
  let pd = ''; cols.forEach((c, i) => { const y = pitchY(c.r); const x1 = c.x + 4, x2 = c.x + c.w - 4; if (c.r.s === 1) pd += `${i ? 'L' : 'M'}${x1} ${y + 12} Q${(x1 + x2) / 2} ${y - 6} ${x2} ${c.r.pitch.includes('falling') ? y + 16 : y + 6} `; else pd += `${i ? 'L' : 'M'}${x1} ${y} L${x2} ${c.r.pitch.startsWith('Falling') ? y + 8 : y} `; });
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="sc-viz" role="img" aria-label="What the software shows for each syllable">
      <text x="4" y="10" className="sc-lab">pitch</text>
      <path d={pd} fill="none" stroke="#FF5C6C" strokeWidth="3" strokeLinecap="round" />
      {cols.map((c, i) => { const amp = c.r.amp === 'High' ? 22 : c.r.amp === 'Medium' ? 13 : 7; const cy = 72; let d = ''; const steps = Math.max(6, Math.round(c.w / 4)); for (let k = 0; k <= steps; k++) { const xx = c.x + (c.w * k) / steps; const env = Math.sin((Math.PI * k) / steps); d += `${k ? 'L' : 'M'}${xx.toFixed(1)} ${(cy + (k % 2 ? -1 : 1) * amp * env).toFixed(1)} `; } return <g key={i}><path d={d} fill="none" stroke="#3FA7FF" strokeWidth="2" /><text x={c.x + c.w / 2} y="146" textAnchor="middle" className={'sc-syl ' + c.r.kind}>{c.r.s === 1 ? c.r.syl.toUpperCase() : c.r.syl}</text></g>; })}
      <text x="4" y="58" className="sc-lab">loudness</text>
      {cols.map((c, i) => <g key={'s' + i} opacity={c.r.reduced ? 0.35 : 1}>{[0, 1, 2].map(f2 => <rect key={f2} x={c.x + 3} y={100 + f2 * 10 - (c.r.s === 1 ? 2 : 0)} width={c.w - 6} height={c.r.reduced ? 7 : 4} rx="2" fill={c.r.reduced ? '#8A94A6' : '#2B2F45'} style={c.r.reduced ? { filter: 'blur(1.5px)' } : undefined} />)}</g>)}
      <text x="4" y="96" className="sc-lab">vowel stripes</text>
    </svg>
  );
}

export function StressChart({ word, chunks, vowels }: { word: string; chunks?: string[] | null; vowels?: { v: string; s: number }[] }) {
  const [open, setOpen] = useState(false); const [help, setHelp] = useState(false);
  if (!vowels || !vowels.length) return null;
  const ch = chunks && chunks.length === vowels.length ? chunks : vowels.length === 1 ? [word] : vowels.map((_, i) => '#' + (i + 1));
  const R = rows(ch, vowels); const prim = R.findIndex(r => r.s === 1);
  const reds = R.filter(r => r.reduced); const full0 = R.filter(r => r.s === 0 && !r.reduced);
  const shaped = R.map((r, i) => (i === prim ? stretch(r.syl) : r.syl)).join('-');
  const tip = R.length === 1 ? `Say “${stretch(word)}!” like one big drum hit: loud, a bit long, voice up then down.` : `Say “${shaped}”: punch ${R[prim] ? R[prim].syl.toUpperCase() : ''} like a drum hit (louder, longer, higher), and ${reds.length ? 'squash the other parts into a tiny, quick “uh”' : 'keep the other parts short and quiet'}.`;
  return (
    <div className="sc">
      <button className="sg-helpbtn" onClick={() => setOpen(o => !o)} aria-expanded={open}>{open ? '✕ Close' : '📈 Stress analysis: what Praat / Audacity would show'}</button>
      {open && <>
        <Viz R={R} />
        <div className="sc-scroll"><table className="sc-table">
          <thead><tr><th>Syllable</th><th>Waveform<br /><small>loudness</small></th><th>Duration<br /><small>length</small></th><th>Pitch (F0)<br /><small>high / low</small></th><th>Spectrogram<br /><small>vowel clarity</small></th></tr></thead>
          <tbody>{R.map((r, i) => <tr key={i} className={r.kind}><td><b>{r.s === 1 ? r.syl.toUpperCase() : r.syl}</b> <span className="sc-ipa">/{r.v}/</span><br /><small>{r.s === 1 ? '⭐ strong' : r.s === 2 ? 'medium' : 'weak'}</small></td><td>{r.amp === 'High' ? '🔊 High peaks' : r.amp === 'Medium' ? '🔉 Medium peaks' : '🔈 Low peaks'}</td><td>{r.dur === 'Stretched' ? '⟷ Stretched' : r.dur === 'Short' ? '↔ Short' : '· Reduced (very short)'}</td><td>{r.pitch}</td><td>{r.spec}</td></tr>)}</tbody>
        </table></div>
        <p><b>Vowel reduction:</b> {reds.length ? reds.map(r => `“${r.syl}” reduces to ${r.v === 'ə' || r.v === 'ɚ' ? 'a schwa /ə/' : 'a short /' + r.v + '/'}`).join('; ') + '.' : 'No vowel reduces to a schwa here.'}{full0.length ? ` ${full0.map(r => `“${r.syl}” keeps a full /${r.v}/ but stays weak.`).join(' ')}` : ''}</p>
        <p className="sc-tip">🎯 <b>Practice:</b> {tip} <button className="u-btn" onClick={() => say(word, 0.7)}>🔊</button></p>
        <button className="u-btn" onClick={() => setHelp(h => !h)}>{help ? '✕ Hide' : '❓ What do these mean? (for students)'}</button>
        {help && <div className="sc-help">
          <p>🌊 <b>Waveform = loudness.</b> Tall wiggles are loud (a dog’s “WOOF!”); small wiggles are quiet (a whisper). The strong syllable has the tallest wiggles. <span lang="ja">波の高さ＝音の大きさ。</span></p>
          <p>⏱️ <b>Duration = length.</b> A stretched syllable is like stretchy gum or a football announcer’s “GOOOAL!”. A reduced one is a tiny “uh”, as quick as a hiccup. <span lang="ja">長さ。強い音節は長くのばす。</span></p>
          <p>🎵 <b>Pitch (F0) = how high the voice goes.</b> A mosquito buzz is very high, a big drum is low, a crying baby goes “waaAAah” up and down. The strong syllable spikes up (and often falls after it). <span lang="ja">声の高さ。強い音節で上がる。</span></p>
          <p>🦓 <b>Spectrogram = vowel clarity.</b> Clear vowels show sharp dark stripes, like a zebra (these are called <i>formants</i>). A schwa looks blurry, like stripes in fog. <span lang="ja">しま模様がはっきり＝母音がはっきり。ぼやけている＝弱い「ア」(ə)。</span></p>
          <p>🎤 Try it: record yourself in Audacity or Praat and compare your picture with this one!</p>
        </div>}
      </>}
    </div>
  );
}
