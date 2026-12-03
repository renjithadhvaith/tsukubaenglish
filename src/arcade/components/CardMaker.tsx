// @ts-nocheck -- UI component; the card rules it uses are typed and tested in ecData.ts
/* ✏️ Make your own card (after each comic). Tsunagi's sample card on one side, yours on the other.
   - DRAG a word chip into a blank, or TAP a chip and then a blank (a chip that fits only one empty blank goes
     straight in). Blanks only take words that fit them (a noun blank does not take an adjective).
   - Blanks marked ▾ (times, dates, right/left …) open a small list.
   - Tap a filled blank to take the word out again. Type your name in the name blank.
   - ✨ Show friends: the card big, with the conversation steps (greeting → your card → a question → closing).
   - ⬇️ Download: the card as a PNG picture (cardPaint.ts).
   Each card is kept on this device, so a student can come back to it later. */
import { useEffect, useMemo, useRef, useState } from 'react';
import { linePieces, lineText, wordInfo, isDone, usesName, FACES, FACE_GROUPS, faceById } from './ecData';
import { f3dFor } from '../data/fluent3d';
import { poseSrc } from '../data/tsunagiPoses';
import { useTsuSrc } from '../lib/tsutint';
import { paintCard, saveBlob, routeOf, PIN_PATH } from './cardPaint';
import { TsuPic, MOOD_POSE } from './comicArt';
import { FullBtn } from './PlanetComic';
import { speakLine, say, stopSpeech } from '../lib/speech';
import { sfx } from '../lib/sfx';
import { store } from '../lib/core';
import { Pic, confetti } from './ui';

const KEY = (id) => 'kizunaCard:' + id;
export const SWATCHES = ['', '#F29A4A', '#E8554E', '#E0779B', '#8E6BB8', '#3E8ED0', '#26A69A', '#43A047', '#F6A93B'];

/* 🗺️ the town card's little map: start ★, go up N blocks, turn, the place on your left/right */
export function TownMap({ fill }) { /* callers still pass emoji= (the place picture); the pin replaced it */
  const r = routeOf(fill);
  const done = fill.blocks && fill.turn && fill.side;
  /* 📍 21 Nov 2026: a glowing red pin (pure SVG, like Google Maps) marks the place. The place picture in a circle used an
     HTML foreignObject, which iPad Safari misplaces after turning to landscape (it slid out of its circle). */
  return (<svg viewBox="0 0 200 200" className="tp-map" aria-hidden="true">
    <rect x={0} y={0} width={200} height={200} rx={16} fill="#E8F5E1" />
    <path d="M100 196V6M8 140H192M8 90H192M8 40H192" stroke="#FFFFFF" strokeWidth={18} strokeLinecap="round" />
    {fill.blocks && r.n < 1 && <path d={`M8 ${r.y}H192`} stroke="#FFFFFF" strokeWidth={12} strokeLinecap="round" />}
    {fill.blocks && <path d={`M100 188V${r.y}${fill.turn ? `H${r.ex}` : ''}`} fill="none" stroke="#E8554E" strokeWidth={6} strokeDasharray="12 9" strokeLinecap="round" />}
    <circle cx={100} cy={188} r={8} fill="#2E3F73" /><text x={114} y={192} fontSize={11} fontWeight={800} fill="#2E3F73">START</text>
    {done && <g className="tp-pin" transform={`translate(${r.ex} ${r.tipY})`}>
      <ellipse cx={0} cy={0} rx={10} ry={4} fill="#E53935" opacity={0.45}>
        <animate attributeName="rx" values="6;16;6" dur="1.6s" repeatCount="indefinite" />
        <animate attributeName="opacity" values=".55;.05;.55" dur="1.6s" repeatCount="indefinite" />
      </ellipse>
      <g transform="scale(1.25)">
        <circle cx={0} cy={-25} r={15} fill="#FF3B30" opacity={0.35}>
          <animate attributeName="r" values="13;19;13" dur="1.6s" repeatCount="indefinite" />
          <animate attributeName="opacity" values=".45;.1;.45" dur="1.6s" repeatCount="indefinite" />
        </circle>
        <path d={PIN_PATH} fill="#E53935" stroke="#A01818" strokeWidth={1.6} />
        <circle cx={0} cy={-25} r={4.6} fill="#FFFFFF" />
      </g>
    </g>}
  </svg>);
}

/* 🙂 a clay 3D picture that is ALWAYS the 3D one (whatever the picture setting): the face picker and the card's face */
export function Clay({ e, className = '' }) {
  const [bad, setBad] = useState(false);
  const u = f3dFor(e)?.[0];
  return u && !bad ? <img className={'tp-clay ' + className} src={u} alt="" draggable={false} onError={() => setBad(true)} /> : <span className={'tp-clay tp-clay-emo ' + className} aria-hidden="true">{e}</span>;
}
export const TSU_FACE = '006-happy-cheeks';
/** Tsunagi's face for a card, in the 🌓 skin's colour (21 Nov 2026) */
function TsuFace({ className = '' }) { const src = useTsuSrc(poseSrc(TSU_FACE)); return src ? <img className={'tp-clay ' + className} src={src} alt="" draggable={false} /> : <span className={'tp-clay ' + className} aria-hidden="true" />; }
export function FaceArt({ face, className = '' }) {
  if (face === 'tsu') return <TsuFace className={className} />;
  const f = faceById(face); return f ? <Clay e={f.e} className={className} /> : null;
}
/** the face picker: boys and girls, family, funny ones */
export function FacePicker({ current, onPick, onClose }) {
  const first = useRef(null);
  useEffect(() => { first.current?.focus({ preventScroll: true }); const k = (e) => { if (e.key === 'Escape') { e.stopPropagation(); onClose(); } }; document.addEventListener('keydown', k, true); return () => document.removeEventListener('keydown', k, true); }, [onClose]);
  return (<div className="tp-faces" role="dialog" aria-modal="true" aria-label="Choose a face">
    <div className="tp-faces-box">
      <div className="tp-faces-top"><b>🙂 Choose a face <span lang="ja">顔をえらぼう</span></b>
        <button type="button" className="tp-pick-x" onClick={onClose} aria-label="Close">✕</button></div>
      {FACE_GROUPS.map((g, gi) => (<section key={g.id}>
        <h4>{g.en} <span lang="ja">{g.ja}</span></h4>
        <div className="tp-faces-grid">
          {FACES.filter((f) => f.group === g.id).map((f, i) => (<button key={f.id} ref={gi === 0 && i === 0 ? first : undefined} type="button" className={'tp-face' + (current === f.id ? ' on' : '')} onClick={() => { say(f.en); onPick(f.id); }} aria-label={f.en + ' (' + f.ja + ')'}>
            <Clay e={f.e} /><span>{f.en}</span>
          </button>))}
        </div>
      </section>))}
      {current && <button type="button" className="u-btn tp-face-none" onClick={() => onPick('')}>🚫 <span>No face · 顔なし</span></button>}
    </div>
  </div>);
}

/** the card itself: sample (read-only) or the student's (blanks to fill) */
export function CardFace({ card, fill, name, color, mine = false, onSlot, onName, hot, pick, big = false, face = '', onFace }) {
  const cc = color || card.color;
  const main = wordInfo(card, fill[card.pic]);
  const second = card.pic2 ? wordInfo(card, fill[card.pic2]) : null;
  const nameIn = (<input className="tp-name-in" value={name} onChange={(e) => onName(e.target.value.slice(0, 24))} placeholder={card.nameJa} aria-label={card.nameLabel} spellCheck={false} autoComplete="off" />);
  return (<div className={'tp-card' + (mine ? ' is-mine' : ' is-sample') + (big ? ' is-big' : '')} style={{ '--cc': cc }}>
    <div className="tp-card-head"><span className="tp-card-icon" aria-hidden="true">{card.icon}</span><b>{card.title}</b><span lang="ja">{card.titleJa}</span></div>
    <div className="tp-card-body">
      {(() => {
        /* the picture box: a chosen face (big) + the main word's picture as a badge; without a face, the word's picture.
           On the student's card the box is a button: tap → choose a face (FacePicker). */
        const inner = (<>
          {card.map ? <TownMap fill={fill} emoji={main?.e} />
            : face ? <FaceArt face={face} className="tp-face-main" />
            : main ? <Pic p={main.e} w={main.w} className="tp-pic-main" /> : <span className="tp-pic-q" aria-hidden="true">?</span>}
          {card.map && face ? <span className="tp-pic-2 tp-face-badge"><FaceArt face={face} /></span>
            : face && main ? <Pic p={main.e} w={main.w} className="tp-pic-2" />
            : !face && second && second.e !== main?.e ? <Pic p={second.e} w={second.w} className="tp-pic-2" /> : null}
          {mine && onFace && !face && <span className="tp-face-hint">🙂 Tap! <span lang="ja">顔をえらぼう</span></span>}
        </>);
        return mine && onFace
          ? <button type="button" className="tp-card-pic is-tap" onClick={onFace} aria-label="Choose a face for the card">{inner}</button>
          : <div className="tp-card-pic">{inner}</div>;
      })()}
      <div className="tp-card-lines">
        {card.lines.map((ln, li) => (<p key={li}>
          {linePieces(ln, fill, name).map((p, pi) => {
            if (p.name) return mine && onName ? <span key={pi}>{nameIn}</span> : <b key={pi} className="tp-filled">{p.t || '____'}</b>;
            if (!p.slot) return <span key={pi}>{p.t}</span>;
            const sl = card.slots.find((s) => s.id === p.slot);
            if (!mine) return <b key={pi} className="tp-filled">{p.t}</b>;
            const can = hot && sl.accept?.includes(hot);
            return (<button key={pi} type="button" data-slot={p.slot} className={'tp-slot' + (p.empty ? ' is-empty' : ' is-full') + (sl.pick ? ' is-pick' : '') + (can ? ' can-drop' : '') + (pick === p.slot ? ' is-open' : '')}
              onClick={() => onSlot(p.slot)} aria-label={p.empty ? 'Blank: ' + sl.hint : p.t + ' (tap to change)'}>
              {p.empty ? <span lang="ja">{sl.hint}{sl.pick ? ' ▾' : ''}</span> : p.t}
            </button>);
          })}
        </p>))}
      </div>
    </div>
    {!usesName(card) && <div className="tp-card-foot">{card.nameLabel === 'Your name' ? 'Name' : card.nameLabel}: {mine && onName ? nameIn : <b className="tp-filled">{name}</b>}</div>}
  </div>);
}

export default function CardMaker({ unit, onBack, onComic }) {
  const card = unit.card;
  const saved = useMemo(() => store.get(KEY(unit.id), null), [unit.id]);
  const [fill, setFill] = useState(() => (saved && saved.fill) || {});
  const [name, setName] = useState(() => (saved && saved.name) || '');
  const [color, setColor] = useState(() => (saved && saved.color) || '');
  const [face, setFace] = useState(() => (saved && saved.face) || '');
  const [printUrl, setPrintUrl] = useState('');
  const [faces, setFaces] = useState(false);
  const [sel, setSel] = useState(null);         /* tapped chip: { g, w } */
  const [pick, setPick] = useState(null);       /* open ▾ list: slot id */
  const [drag, setDrag] = useState(null);       /* { g, w, e, x, y } */
  const [msg, setMsg] = useState(null);
  const [show, setShow] = useState(false);
  const [sampleOpen, setSampleOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [talk, setTalk] = useState(-1);
  const ghost = useRef(null); const press = useRef(null); const msgT = useRef(0);
  const done = isDone(card, fill);
  const filled = card.slots.filter((s) => fill[s.id]).length;

  useEffect(() => { store.set(KEY(unit.id), { fill, name, color, face }); }, [unit.id, fill, name, color, face]);
  useEffect(() => () => { stopSpeech(); clearTimeout(msgT.current); }, []);
  const tell = (en, ja, ms = 2600) => { setMsg({ en, ja }); clearTimeout(msgT.current); msgT.current = window.setTimeout(() => setMsg(null), ms); };

  const put = (slotId, w) => {
    const was = isDone(card, fill);
    const nf = { ...fill, [slotId]: w }; setFill(nf); setSel(null); setPick(null); sfx.pop();
    if (!was && isDone(card, nf)) { sfx.win(); try { confetti(80); } catch { /* ignore */ } tell('Great! Your card is ready!', 'できた！カードのかんせい！', 3600); }
  };
  const fits = (slotId, g) => !!card.slots.find((s) => s.id === slotId)?.accept?.includes(g);
  const emptyFits = (g) => card.slots.filter((s) => !fill[s.id] && s.accept?.includes(g)).map((s) => s.id);

  /* --- tapping --- */
  const tapChip = (g, w) => {
    say(w);
    const free = emptyFits(g);
    if (free.length === 1) { put(free[0], w); return; }
    if (sel && sel.g === g && sel.w === w) { setSel(null); return; }
    setSel({ g, w }); setPick(null);
    if (!card.slots.some((s) => s.accept?.includes(g))) tell('This word has no blank here.', 'この単語が入る空らんはないよ。');
  };
  const tapSlot = (id) => {
    const sl = card.slots.find((s) => s.id === id);
    if (sel) {
      if (fits(id, sel.g)) { put(id, sel.w); return; }
      sfx.bad(); tell('That word does not go here. Try a glowing blank!', 'ここには入らないよ。光っている空らんに入れてね！'); return;
    }
    if (sl.pick) { setPick(pick === id ? null : id); return; }
    if (fill[id]) { const nf = { ...fill }; delete nf[id]; setFill(nf); sfx.flip(); return; }
    tell('Choose a word below, then tap here.', '下の単語をえらんでから、ここをタップしてね。');
  };

  /* --- dragging (mouse, pen and finger) --- */
  const onDown = (e, g, w, em) => {
    if (e.button !== undefined && e.button !== 0) return;
    press.current = { g, w, e: em, x0: e.clientX, y0: e.clientY, id: e.pointerId, moved: false };
  };
  useEffect(() => {
    const mv = (e) => {
      const p = press.current; if (!p || e.pointerId !== p.id) return;
      if (!p.moved && Math.hypot(e.clientX - p.x0, e.clientY - p.y0) > 8) { p.moved = true; setSel(null); setPick(null); setDrag({ g: p.g, w: p.w, e: p.e, x: e.clientX, y: e.clientY }); }
      if (p.moved) { e.preventDefault(); const gh = ghost.current; if (gh) gh.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%, -60%)`; }
    };
    const up = (e) => {
      const p = press.current; if (!p || e.pointerId !== p.id) return; press.current = null;
      if (!p.moved) { tapChip(p.g, p.w); return; }
      setDrag(null);
      const el = document.elementFromPoint(e.clientX, e.clientY); const slot = el && el.closest ? el.closest('[data-slot]') : null;
      if (!slot) return;
      const id = slot.getAttribute('data-slot');
      if (fits(id, p.g)) put(id, p.w); else { sfx.bad(); tell('That word does not go here. Try a glowing blank!', 'ここには入らないよ。光っている空らんに入れてね！'); }
    };
    const cancel = () => { press.current = null; setDrag(null); };
    window.addEventListener('pointermove', mv, { passive: false }); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', cancel);
    return () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', cancel); };
  });

  const readCard = () => {
    stopSpeech(); const lines = card.lines.map((l) => lineText(l, fill, name || '').replace(/___/g, 'blank'));
    const go = (i) => { if (i >= lines.length) { setTalk(-1); return; } setTalk(i); speakLine(lines[i], 0.85, { onEnd: () => window.setTimeout(() => go(i + 1), 250) }); };
    go(0);
  };
  const download = async () => {
    if (busy) return; setBusy(true);
    try {
      const blob = await paintCard({ card, fill, name, color: color || card.color, face });
      const who = (name || 'my').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '').toLowerCase() || 'my';
      const ok = await saveBlob(blob, `${unit.id}-${who}-card.png`);
      if (ok) tell('Saved! Look in your Downloads (or Photos).', '保存できたよ！ダウンロード（または写真）を見てね。', 3600);
    } catch { tell('Sorry, the download did not work on this device.', 'ごめんね、この機械ではダウンロードできなかったよ。'); }
    setBusy(false);
  };
  const printCard = async () => {
    if (busy) return; setBusy(true);
    try {
      const blob = await paintCard({ card, fill, name, color: color || card.color, face });
      const url = URL.createObjectURL(blob);
      setPrintUrl((old) => { if (old) URL.revokeObjectURL(old); return url; });
      window.setTimeout(() => { try { window.print(); } catch { /* ignore */ } }, 180);
    } catch { tell('Sorry, printing did not work on this device.', 'ごめんね、この機械では印刷できなかったよ。'); }
    setBusy(false);
  };
  useEffect(() => () => { if (printUrl) URL.revokeObjectURL(printUrl); }, [printUrl]);
  const clear = () => { setFill({}); setSel(null); setPick(null); sfx.whoosh(); };
  const hot = drag ? drag.g : sel ? sel.g : null;
  const pickSlot = pick ? card.slots.find((s) => s.id === pick) : null;

  return (<div className={'tp-maker' + (drag ? ' is-dragging' : '')}>
    <div className="tp-bar">
      <button type="button" className="u-btn tp-back" onClick={() => { stopSpeech(); onBack(); }}>← <span>Album</span></button>
      <div className="tp-bar-title"><b>Unit {unit.n} · Make your card!</b><span lang="ja">単語を空らんへドラッグしよう（タップでもOK）</span></div>
      <button type="button" className="u-btn tp-back" onClick={() => { stopSpeech(); onComic(); }} aria-label="Read the comic again">📖</button>
      <FullBtn />
    </div>
    <div className="tp-maker-cards">
      <section className={'tp-sample' + (sampleOpen ? ' is-open' : '')} aria-label="Tsunagi's sample card">
        <button type="button" className="tp-sample-tab" onClick={() => setSampleOpen(!sampleOpen)} aria-expanded={sampleOpen}>
          <TsuMini /> <span>Tsunagi’s card <span lang="ja">ツナギのカード</span></span><i aria-hidden="true">{sampleOpen ? '▴' : '▾'}</i>
        </button>
        <div className="tp-sample-card"><CardFace card={card} fill={card.sample.fill} name={card.sample.name} face="tsu" />
          <button type="button" className="u-btn tp-mini" onClick={() => { stopSpeech(); const ls = card.lines.map((l) => lineText(l, card.sample.fill, card.sample.name)); const go = (i) => { if (i < ls.length) speakLine(ls[i], 0.85, { onEnd: () => window.setTimeout(() => go(i + 1), 250) }); }; go(0); }}>🔊 <span>Listen</span></button>
        </div>
      </section>
      <section className="tp-mine" aria-label="My card">
        <CardFace card={card} fill={fill} name={name} color={color} mine onSlot={tapSlot} onName={setName} hot={hot} pick={pick} face={face} onFace={() => { setPick(null); setFaces(true); }} />
        {pickSlot && <div className="tp-pick" role="listbox" aria-label={pickSlot.hint}>
          {pickSlot.pick.map((o) => <button key={o} type="button" role="option" aria-selected={fill[pickSlot.id] === o} className={'tp-pick-opt' + (fill[pickSlot.id] === o ? ' on' : '')} onClick={() => { say(o); put(pickSlot.id, o); }}>{o}</button>)}
          <button type="button" className="tp-pick-x" onClick={() => setPick(null)} aria-label="Close">✕</button>
        </div>}
        <div className="tp-progress" aria-live="polite">
          <span className="tp-dots" aria-hidden="true">{card.slots.map((s) => <i key={s.id} className={fill[s.id] ? 'on' : ''} />)}</span>
          <span>{filled} / {card.slots.length}</span>
          {msg && <span className="tp-msg"><b>{msg.en}</b> <span lang="ja">{msg.ja}</span></span>}
        </div>
      </section>
    </div>
    <div className="tp-chips" aria-label="Word chips">
      {card.chips.map((g) => (<div key={g.id} className={'tp-group k-' + g.kind}>
        <h4><span className="tp-kind">{g.kind === 'noun' ? 'noun' : g.kind === 'adj' ? 'adjective' : 'word'}</span> {g.label} <span lang="ja">{g.ja}</span></h4>
        <div className="tp-chip-row">
          {g.words.map((w) => {
            const used = Object.values(fill).includes(w.w);
            return (<button key={w.w} type="button" className={'tp-chip k-' + g.kind + (sel && sel.w === w.w && sel.g === g.id ? ' is-sel' : '') + (used ? ' is-used' : '')}
              onPointerDown={(e) => onDown(e, g.id, w.w, w.e)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tapChip(g.id, w.w); } }}
              title={w.ja} aria-label={w.w + ' (' + w.ja + ')'}>
              <Pic p={w.e} w={w.w} className="tp-chip-pic" /><span>{w.w}</span>
            </button>);
          })}
        </div>
      </div>))}
    </div>
    <div className="tp-maker-act">
      <div className="tp-swatches" role="radiogroup" aria-label="Card colour">
        {SWATCHES.map((c) => <button key={c || 'own'} type="button" role="radio" aria-checked={color === c} className={'tp-sw' + (color === c ? ' on' : '')} style={{ background: c || card.color }} onClick={() => setColor(c)} aria-label={c ? 'Colour ' + c : 'Card colour'} />)}
      </div>
      <button type="button" className="u-btn" onClick={readCard}>🔊 <span>Read</span></button>
      <button type="button" className="u-btn" onClick={clear}>🧽 <span>Clear</span></button>
      <button type="button" className="u-btn tp-go" disabled={!done} onClick={() => { setShow(true); sfx.win(); }}>✨ <span>Show friends</span></button>
      <button type="button" className="u-btn tp-go" disabled={!done || busy} onClick={download}>⬇️ <span>{busy ? '…' : 'Download'}</span></button>
      <button type="button" className="u-btn tp-go" disabled={!done || busy} onClick={printCard}>🖨️ <span>Print</span></button>
    </div>
    {printUrl && (
      <div className="tp-print-sheet" aria-hidden="true">
        <h2>Renjith’s Learning Hub · My Kizuna Card <span lang="ja">きずなカード</span></h2>
        <p>Unit {unit.n} — {unit.title}</p>
        <img src={printUrl} alt="" />
        <div className="tp-print-meta"><span>Class: ____________</span><span>Name: ________________________</span></div>
      </div>
    )}
    {drag && <div ref={ghost} className={'tp-ghost k-' + (card.chips.find((g) => g.id === drag.g)?.kind || 'noun')} style={{ transform: `translate(${drag.x}px, ${drag.y}px) translate(-50%, -60%)` }} aria-hidden="true"><Pic p={drag.e} w={drag.w} className="tp-chip-pic" /><span>{drag.w}</span></div>}
    {faces && <FacePicker current={face} onPick={(f) => { setFace(f); setFaces(false); sfx.pop(); }} onClose={() => setFaces(false)} />}
    {show && <ShowFriends unit={unit} fill={fill} name={name} color={color} face={face} onClose={() => { stopSpeech(); setShow(false); }} onDownload={download} onPrint={printCard} busy={busy} talk={talk} />}
  </div>);
}

function TsuMini() { return <svg viewBox="-40 -100 80 104" className="tp-tsu-mini" aria-hidden="true"><TsuPic x={0} y={0} h={92} pose={MOOD_POSE.point} /></svg>; }

/** ✨ the card big, ready to show a friend, with the conversation steps to follow */
function ShowFriends({ unit, fill, name, color, face, onClose, onDownload, onPrint, busy }) {
  const card = unit.card;
  const steps = [
    { n: '1', en: card.talk.start, ja: 'はじめのあいさつ' },
    { n: '2', en: card.lines.map((l) => lineText(l, fill, name || '')).join(' '), ja: 'カードを見せながら話そう', card: true },
    { n: '3', en: card.talk.ask, ja: '友達にもきいてみよう' },
    { n: '4', en: card.talk.end, ja: '終わりのあいさつ' },
  ];
  const close = useRef(null);
  useEffect(() => { close.current?.focus({ preventScroll: true }); const k = (e) => { if (e.key === 'Escape') { e.stopPropagation(); onClose(); } }; document.addEventListener('keydown', k, true); return () => document.removeEventListener('keydown', k, true); }, [onClose]);
  return (<div className="tp-show" role="dialog" aria-modal="true" aria-label="Show your card to a friend">
    <div className="tp-show-top">
      <h3>✨ Show your card! <span lang="ja">友達に見せよう</span></h3>
      <div className="tp-show-tsu"><svg viewBox="-70 -150 140 156" aria-hidden="true"><TsuPic x={0} y={0} h={140} pose={MOOD_POSE.cheer} cls="tp-hop" /></svg></div>
      <span className="tp-show-btns"><FullBtn /><button ref={close} type="button" className="u-btn" onClick={onClose}>✕ <span>Back</span></button></span>
    </div>
    <div className="tp-show-main">
      <CardFace card={card} fill={fill} name={name} color={color} face={face} big />
    </div>
    <ol className="tp-steps">
      {steps.map((s) => <li key={s.n}><button type="button" onClick={() => speakLine(s.en, 0.85)}><i>{s.n}</i><span><b>{s.card ? '🪪 ' : ''}{s.card ? 'Read your card' : s.en}</b><span lang="ja">{s.ja}</span></span><em aria-hidden="true">🔊</em></button></li>)}
    </ol>
    <div className="tp-show-act">
      <button type="button" className="u-btn tp-go" disabled={busy} onClick={onDownload}>⬇️ <span>Download my card</span></button>
      <button type="button" className="u-btn tp-go" disabled={busy} onClick={onPrint}>🖨️ <span>Print / PDF</span></button>
    </div>
  </div>);
}
