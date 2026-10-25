// @ts-nocheck -- checked by Learning Hub tests; realtime UI, skip strict type rules for this file
/* 🏆 Live Quiz (Kahoot-style). The TV (teacher, inside a unit's Team tab) hosts; tablets join from Home with a
   6-digit room number. Uses Lovable Cloud realtime *broadcast* channels (no database table): the TV keeps
   all scores in memory and sends the state; tablets send "join" and "answer". If the TV page is closed the game ends.
   Message budget: the TV sends at most ~1 state per second (+ a heartbeat every 2.5 s), so a class of 40 stays far
   below the realtime limits. Our own idea and code (the format is a common classroom quiz style). */
import { useEffect, useMemo, useRef, useState } from 'react';
import type { GameCtx } from './types';
import { getClient } from '../lib/tracking';
import { useLocks } from '../lib/locks';
import { store } from '../lib/core';
import { say } from '../lib/speech';
import { sfx } from '../lib/sfx';
import { confetti } from '../components/ui';
import { makeBank } from './funzone';
import { esQuizFor } from '../data/esQuiz';
import { refreshCustom } from '../lib/quizbank';

const SHAPES = ['▲', '◆', '●', '■']; const COLORS = ['#E5484D', '#1F6FEB', '#D4A017', '#2E9E5B'];
type LQ = { p: string; ja?: string; pic?: string; o: string[]; a: number };
const ch = (pin: string) => 'lq-' + pin;
const now = () => Date.now();
const clean = (s: string) => String(s || '').replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 14);

async function openChannel(pin: string, on: (ev: string, p: any) => void): Promise<{ send: (ev: string, p: any) => void; close: () => void } | string> {
  const c = await getClient(); if (!c || !c.channel) return 'Lovable Cloud is not connected, so a live quiz cannot start on this device.';
  const chan = c.channel(ch(pin), { config: { broadcast: { self: false, ack: false } } });
  ['state', 'join', 'answer', 'leave'].forEach(ev => chan.on('broadcast', { event: ev }, (m: any) => on(ev, m?.payload)));
  const ok = await new Promise<string | null>(res => {
    const t = setTimeout(() => res('The live connection did not answer (timed out).'), 9000);
    chan.subscribe((st: string) => { if (st === 'SUBSCRIBED') { clearTimeout(t); res(null); } else if (st === 'CHANNEL_ERROR' || st === 'TIMED_OUT' || st === 'CLOSED') { clearTimeout(t); res('The live connection was refused (' + st + ').'); } });
  });
  if (ok) { try { c.removeChannel(chan); } catch { /* ignore */ } return ok; }
  return { send: (ev, p) => { try { chan.send({ type: 'broadcast', event: ev, payload: p }); } catch { /* ignore */ } }, close: () => { try { c.removeChannel(chan); } catch { /* ignore */ } } };
}

/* ======================================================= TV / host ======================================================= */
function pickQuestions(ctx: GameCtx, n: number): LQ[] {
  const uid = typeof location !== 'undefined' ? (location.hash.replace(/^#\/?/, '').split('/')[1] || '') : '';
  const jhs = ctx.grade >= 7;
  const curated = makeBank([], [], jhs, esQuizFor(ctx.gid, uid));
  const words = makeBank(ctx.pool.length >= 4 ? ctx.pool : ctx.all, ctx.sents.filter(s => !s.includes('___')), jhs);
  const out: LQ[] = []; const seen = new Set<string>();
  for (let tries = 0; out.length < n && tries < n * 12; tries++) {
    const useCur = curated.ok && (out.length % 5 !== 2 || !words.ok); // mostly hand-written questions, some word questions
    const q = (useCur ? curated.next() : words.next()) || words.next() || curated.next(); if (!q) break;
    const k = q.prompt + '|' + q.answer + '|' + (q.pic || ''); if (seen.has(k) || q.options.length < 2) continue; seen.add(k);
    const o = q.options.slice(0, 4); if (!o.includes(q.answer)) continue;
    out.push({ p: q.prompt, ja: q.ja, pic: q.pic, o, a: o.indexOf(q.answer) });
  }
  return out;
}

type P = { id: string; name: string; score: number; streak: number; last?: [boolean, number] };
export function LiveHost({ ctx }: { ctx: GameCtx }) {
  const L = useLocks();
  const [phase, setPhase] = useState<'setup' | 'lobby' | 'question' | 'reveal' | 'final'>('setup');
  const [n, setN] = useState(() => store.get<number>('lq.n', 10)); const [secs, setSecs] = useState(() => store.get<number>('lq.secs', 20));
  const [pin, setPin] = useState(''); const [err, setErr] = useState(''); const [, force] = useState(0); const rerender = () => force(x => x + 1);
  const S = useRef({ players: new Map<string, P>(), kicked: new Set<string>(), qs: [] as LQ[], qi: 0, endsAt: 0, answers: new Map<string, { c: number; t: number }>(), phase: 'setup', dist: [0, 0, 0, 0], secs: 20 });
  const link = useRef<any>(null); const lastPush = useRef(0); const pend = useRef(0);

  const state = () => {
    const s = S.current; const q = s.qs[s.qi]; const ranked = [...s.players.values()].sort((a, b) => b.score - a.score);
    const rank = new Map(ranked.map(p => [p.id, 1 + ranked.filter(o => o.score > p.score).length])); // ties share a rank
    const base: any = { v: 1, phase: s.phase, qi: s.qi, total: s.qs.length, ids: [...s.players.keys()], kicked: [...s.kicked], top: ranked.slice(0, 5).map(p => [p.name, p.score]) };
    if (s.phase === 'question' && q) { base.q = { p: q.p, ja: q.ja, pic: q.pic, o: q.o }; base.left = Math.max(0, s.endsAt - now()); base.ans = [...s.answers.keys()]; }
    if (s.phase === 'reveal' && q) { base.q = { p: q.p, ja: q.ja, pic: q.pic, o: q.o }; base.a = q.a; base.dist = s.dist; }
    if (s.phase === 'reveal' || s.phase === 'final') { base.res = {}; s.players.forEach(p => { base.res[p.id] = [p.last ? p.last[0] : false, p.last ? p.last[1] : 0, p.score, rank.get(p.id)]; }); }
    return base;
  };
  /* at most one state message per second; urgent ones (phase changes) go at once */
  const push = (urgent = false) => {
    if (!link.current) return; const wait = urgent ? 0 : Math.max(0, 1000 - (now() - lastPush.current));
    if (pend.current) { if (!urgent) return; clearTimeout(pend.current); }
    pend.current = setTimeout(() => { pend.current = 0; lastPush.current = now(); link.current?.send('state', state()); }, wait) as any;
  };

  const onMsg = (ev: string, p: any) => {
    const s = S.current; if (!p || typeof p.id !== 'string' || p.id.length > 40) return;
    if (ev === 'join') {
      if (s.kicked.has(p.id)) { push(); return; }
      const name = clean(p.name) || 'Player'; const had = s.players.get(p.id);
      if (!had && s.players.size >= 60) return;
      s.players.set(p.id, had ? { ...had, name } : { id: p.id, name, score: 0, streak: 0 }); rerender(); push();
    } else if (ev === 'answer') {
      if (s.phase !== 'question' || p.qi !== s.qi || !s.players.has(p.id) || s.answers.has(p.id)) { push(); return; }
      const c = Number(p.c); if (!(c >= 0 && c < (s.qs[s.qi]?.o.length || 0))) return;
      s.answers.set(p.id, { c, t: Math.max(0, s.endsAt - now()) }); rerender(); push();
      if (s.answers.size >= s.players.size) setTimeout(reveal, 600);
    } else if (ev === 'leave') { if (s.phase === 'lobby') { s.players.delete(p.id); rerender(); push(); } }
  };

  const open = async () => {
    setErr(''); store.set('lq.n', n); store.set('lq.secs', secs); void refreshCustom();
    const qs = pickQuestions(ctx, n); if (qs.length < 3) { setErr('Not enough questions in this unit for a live quiz. Try another unit.'); return; }
    const p = String(100000 + Math.floor(Math.random() * 900000));
    const r = await openChannel(p, onMsg); if (typeof r === 'string') { setErr(r + ' If this keeps happening, Realtime may be switched off in Lovable Cloud.'); return; }
    link.current = r; const s = S.current; s.players.clear(); s.kicked.clear(); s.qs = qs; s.qi = 0; s.phase = 'lobby'; s.secs = secs;
    setPin(p); setPhase('lobby'); push(true);
  };
  const ask = (i: number) => {
    const s = S.current; s.qi = i; s.answers.clear(); s.dist = [0, 0, 0, 0]; s.endsAt = now() + s.secs * 1000; s.phase = 'question';
    setPhase('question'); push(true); const q = s.qs[i]; if (q && ctx.speech !== false) setTimeout(() => say(q.p.replace(/_{2,}/g, 'blank')), 400);
  };
  const reveal = () => {
    const s = S.current; if (s.phase !== 'question') return; const q = s.qs[s.qi];
    s.players.forEach(p => {
      const a = s.answers.get(p.id); const ok = !!a && a.c === q.a;
      if (a) s.dist[a.c] = (s.dist[a.c] || 0) + 1;
      if (ok) { p.streak++; const pts = Math.round(500 + 500 * (a!.t / (s.secs * 1000))) + Math.min(p.streak - 1, 3) * 100; p.score += pts; p.last = [true, pts]; }
      else { p.streak = 0; p.last = [false, 0]; }
    });
    s.phase = 'reveal'; setPhase('reveal'); push(true); sfx.good(); say(q.o[q.a]);
  };
  const next = () => { const s = S.current; if (s.qi + 1 < s.qs.length) ask(s.qi + 1); else { s.phase = 'final'; setPhase('final'); push(true); sfx.win(); confetti(160); } };
  const close = () => { link.current?.send('state', { v: 1, phase: 'closed', ids: [] }); setTimeout(() => { link.current?.close(); link.current = null; }, 300); S.current.phase = 'setup'; setPhase('setup'); setPin(''); };
  const again = () => { const s = S.current; const qs = pickQuestions(ctx, n); if (qs.length < 3) return; s.qs = qs; s.qi = 0; s.players.forEach(p => { p.score = 0; p.streak = 0; p.last = undefined; }); s.phase = 'lobby'; setPhase('lobby'); push(true); };
  const kick = (id: string) => { const s = S.current; s.players.delete(id); s.kicked.add(id); rerender(); push(true); };

  /* heartbeat (late joiners, lost messages) + timer */
  useEffect(() => {
    const hb = setInterval(() => { if (link.current && S.current.phase !== 'setup') push(); }, 2500);
    const tm = setInterval(() => { const s = S.current; if (s.phase === 'question') { rerender(); if (now() >= s.endsAt) reveal(); } }, 250);
    return () => { clearInterval(hb); clearInterval(tm); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { try { link.current?.send('state', { v: 1, phase: 'closed', ids: [] }); link.current?.close(); } catch { /* ignore */ } }, []);

  if (!L.teacher) return (
    <div className="lq lq-card u-center"><h2>🏆 Live Quiz</h2><p>Only the teacher can start a live quiz on the TV.</p><p><b>To join:</b> go to <b>Home → 🏆 Join live quiz</b> and type the number on the TV.</p><p lang="ja" className="u-small">参加するには：ホーム → 🏆 Join live quiz で、テレビの番号を入れよう。</p></div>
  );
  const s = S.current; const q = s.qs[s.qi]; const players = [...s.players.values()]; const ranked = players.slice().sort((a, b) => b.score - a.score);
  const site = typeof location !== 'undefined' ? location.host : 'tsukubaenglish.lovable.app';

  return (
    <div className="lq lq-host">
      <style>{CSS}</style>
      {phase === 'setup' && (
        <div className="lq-card u-center">
          <h2>🏆 Live Quiz</h2>
          <p>The TV shows the questions. Every tablet answers. Fast right answers get more points!</p>
          <p lang="ja" className="u-small">テレビに問題が出て、みんなはタブレットで答えます。はやく正解すると点数が高い！</p>
          <div className="u-row"><label>Questions <select value={n} onChange={e => setN(+e.target.value)}>{[5, 10, 15, 20].map(x => <option key={x} value={x}>{x}</option>)}</select></label>
            <label>Seconds <select value={secs} onChange={e => setSecs(+e.target.value)}>{[10, 15, 20, 30, 45].map(x => <option key={x} value={x}>{x}</option>)}</select></label></div>
          <button className="u-btn u-main lq-big" onClick={open}>📡 Open the room</button>
          {err && <p className="u-msg">⚠️ {err}</p>}
        </div>
      )}
      {phase === 'lobby' && (
        <div className="lq-card u-center">
          <p className="lq-join">On your tablet: <b>{site}</b> → <b>🏆 Join live quiz</b></p>
          <p lang="ja" className="u-small">タブレットで {site} を開いて「🏆 Join live quiz」をタップ</p>
          <div className="lq-pin" aria-label={'Room number ' + pin.split('').join(' ')}>{pin.slice(0, 3)} {pin.slice(3)}</div>
          <p className="lq-count">👥 {players.length} joined</p>
          <div className="lq-chips">{players.map(p => <span key={p.id} className="lq-chip">{p.name}<button onClick={() => kick(p.id)} aria-label={'Remove ' + p.name} title="Remove">✕</button></span>)}</div>
          <div className="u-row"><button className="u-btn u-main lq-big" disabled={!players.length} onClick={() => ask(0)}>▶ Start ({s.qs.length} questions)</button><button className="u-btn" onClick={close}>✕ Close room</button></div>
        </div>
      )}
      {(phase === 'question' || phase === 'reveal') && q && (
        <div className="lq-play">
          <div className="lq-top"><b>Question {s.qi + 1} / {s.qs.length}</b>
            {phase === 'question' ? <span className="lq-timer">⏱️ {Math.ceil(Math.max(0, s.endsAt - now()) / 1000)}</span> : <span>✅ Answer</span>}
            <span>👥 {phase === 'question' ? s.answers.size + ' / ' + players.length + ' answered' : players.length + ' players'}</span><span className="lq-pinsm">Room {pin}</span></div>
          {phase === 'question' && <div className="lq-bar"><i style={{ width: (100 * Math.max(0, s.endsAt - now()) / (s.secs * 1000)) + '%' }} /></div>}
          {q.pic && <div className="lq-pic">{q.pic}</div>}
          <h2 className="lq-q">{q.p}</h2>{q.ja && <p className="lq-ja" lang="ja">{q.ja}</p>}
          <div className="lq-opts">{q.o.map((o, i) => (
            <div key={i} className={'lq-opt' + (phase === 'reveal' ? (i === q.a ? ' ok' : ' dim') : '')} style={{ background: COLORS[i] }}>
              <span className="lq-shape">{SHAPES[i]}</span><span className="lq-otext">{o}</span>{phase === 'reveal' && <span className="lq-n">{i === q.a ? '✅ ' : ''}{s.dist[i] || 0}</span>}
            </div>))}</div>
          {phase === 'question' ? <div className="u-row"><button className="u-btn" onClick={reveal}>⏭ Show the answer now</button></div> : (
            <div className="lq-board"><h3>🏅 Top 5</h3><ol>{ranked.slice(0, 5).map(p => <li key={p.id}><b><em>{1 + ranked.filter(o => o.score > p.score).length}.</em> {p.name}</b><span>{p.score}{p.last && p.last[0] ? <i> +{p.last[1]}</i> : null}</span></li>)}</ol>
              <div className="u-row"><button className="u-btn u-main lq-big" onClick={next}>{s.qi + 1 < s.qs.length ? '▶ Next question' : '🏆 Show the winners'}</button></div></div>)}
        </div>
      )}
      {phase === 'final' && (
        <div className="lq-card u-center">
          <h2>🏆 Winners!</h2>
          <div className="lq-podium">{[1, 0, 2].map(i => ranked[i] ? <div key={i} className={'lq-step s' + (i + 1)}><b>{ranked[i].name}</b><span>{ranked[i].score}</span><div>{['🥇', '🥈', '🥉'][i]}</div></div> : <div key={i} className="lq-step empty" />)}</div>
          <ol className="lq-all">{ranked.slice(3).map(p => <li key={p.id}>{1 + ranked.filter(o => o.score > p.score).length}. {p.name} · {p.score}</li>)}</ol>
          <div className="u-row"><button className="u-btn u-main" onClick={again}>🔁 Play again (same players)</button><button className="u-btn" onClick={close}>✕ Close room</button></div>
        </div>
      )}
    </div>
  );
}

/* ======================================================= tablet / player ======================================================= */
/** one id per browser tab (kept through a reload), so two tabs or a shared tablet count as different players */
function myId() {
  const fresh = () => 'p' + Math.random().toString(36).slice(2, 10) + now().toString(36).slice(-4);
  try { let id = sessionStorage.getItem('unitarcade.lq.id') || ''; if (!id) { id = fresh(); sessionStorage.setItem('unitarcade.lq.id', id); } return id; } catch { return fresh(); }
}

export function LiveJoin() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <style>{CSS}</style>
      <div className="lq-joinbar"><button className="u-btn lq-joinbtn" onClick={() => setOpen(true)}>🏆 Join live quiz <span lang="ja" className="u-small">ライブクイズに参加</span></button></div>
      {open && <LivePlayer onClose={() => setOpen(false)} />}
    </>
  );
}

function LivePlayer({ onClose }: { onClose: () => void }) {
  const [pin, setPin] = useState(''); const [name, setName] = useState(() => store.get<string>('lq.name', ''));
  const [st, setSt] = useState<any>(null); const [status, setStatus] = useState<'form' | 'connecting' | 'in' | 'notfound' | 'error' | 'kicked' | 'closed'>('form');
  const [err, setErr] = useState(''); const [mine, setMine] = useState<{ qi: number; c: number } | null>(null); const [, tick] = useState(0);
  const link = useRef<any>(null); const id = useMemo(myId, []); const got = useRef(0); const gotAt = useRef(0); const joinTimer = useRef(0); const lastPhase = useRef('');

  const onMsg = (ev: string, p: any) => {
    if (ev !== 'state' || !p) return;
    got.current = now(); gotAt.current = now();
    if (p.phase === 'closed') { setStatus('closed'); return; }
    if (Array.isArray(p.kicked) && p.kicked.includes(id)) { setStatus('kicked'); return; }
    if (Array.isArray(p.ids) && p.ids.includes(id)) { setStatus('in'); }
    const key = p.phase + ':' + p.qi;
    if (key !== lastPhase.current) {
      if (p.phase === 'reveal' && p.res && p.res[id]) { if (p.res[id][0]) sfx.good(); else sfx.bad(); }
      if (p.phase === 'final') { const r = p.res?.[id]; if (r && r[2] > 0 && r[3] <= 3) confetti(120); }
      lastPhase.current = key;
    }
    setSt(p);
  };
  const join = async () => {
    const pn = pin.replace(/\D/g, ''); const nm = clean(name);
    if (pn.length !== 6) { setErr('The room number has 6 numbers.'); return; } if (!nm) { setErr('Type your name.'); return; }
    setErr(''); store.set('lq.name', nm); setStatus('connecting');
    const r = await openChannel(pn, onMsg); if (typeof r === 'string') { setStatus('error'); setErr(r); return; }
    link.current = r; got.current = 0; const started = now();
    const send = () => r.send('join', { id, name: nm });
    send(); joinTimer.current = setInterval(() => {
      if (statusRef.current === 'in') { clearInterval(joinTimer.current); return; }
      if (now() - started > 8000 && !got.current) { clearInterval(joinTimer.current); setStatus('notfound'); r.close(); link.current = null; return; }
      send();
    }, 2000) as any;
  };
  const statusRef = useRef(status); statusRef.current = status;
  const answer = (c: number) => {
    if (!st || st.phase !== 'question' || mine?.qi === st.qi) return;
    setMine({ qi: st.qi, c }); link.current?.send('answer', { id, qi: st.qi, c });
    setTimeout(() => { if (link.current && !(stRef.current?.ans || []).includes(id) && stRef.current?.phase === 'question') link.current.send('answer', { id, qi: st.qi, c }); }, 2500);
  };
  const stRef = useRef(st); stRef.current = st;
  const leave = () => { try { link.current?.send('leave', { id }); link.current?.close(); } catch { /* ignore */ } link.current = null; clearInterval(joinTimer.current); onClose(); };
  useEffect(() => { const t = setInterval(() => tick(x => x + 1), 250); return () => { clearInterval(t); clearInterval(joinTimer.current); try { link.current?.close(); } catch { /* ignore */ } }; }, []);
  useEffect(() => { document.documentElement.classList.add('lq-open'); return () => document.documentElement.classList.remove('lq-open'); }, []);

  const p = st; const res = p?.res?.[id]; const quiet = got.current && now() - got.current > 9000;
  const left = p && p.phase === 'question' ? Math.max(0, (p.left || 0) - (now() - gotAt.current)) : 0;
  const answered = p && mine && mine.qi === p.qi;
  return (
    <div className="lq lq-over" role="dialog" aria-modal="true" aria-label="Live quiz">
      <div className="lq-overtop"><b>🏆 Live Quiz</b>{status === 'in' && <span>{clean(name)}</span>}<button className="u-btn" onClick={leave}>✕ Exit</button></div>
      <div className="lq-overbody">
        {(status === 'form' || status === 'notfound' || status === 'error' || status === 'kicked' || status === 'closed') && (
          <div className="lq-card lq-form">
            {status === 'notfound' && <p className="u-msg">No quiz with this number. Look at the TV and try again. <span lang="ja">番号をもう一度見てね。</span></p>}
            {status === 'kicked' && <p className="u-msg">The teacher removed you from this quiz. Ask the teacher.</p>}
            {status === 'closed' && <p className="u-msg">The quiz has finished. Thank you for playing! <span lang="ja">おつかれさま！</span></p>}
            <label>Room number <span lang="ja" className="u-small">テレビの番号</span><input inputMode="numeric" autoComplete="off" maxLength={7} value={pin} onChange={e => setPin(e.target.value.replace(/[^\d ]/g, ''))} placeholder="123 456" className="lq-pinin" /></label>
            <label>Your name <span lang="ja" className="u-small">なまえ（英語で）</span><input value={name} maxLength={14} onChange={e => setName(e.target.value)} placeholder="Ken" autoComplete="off" /></label>
            {err && <p className="u-msg">⚠️ {err}</p>}
            <button className="u-btn u-main lq-big" onClick={join}>▶ Join</button>
          </div>
        )}
        {status === 'connecting' && <div className="lq-card u-center"><div className="lq-spin">📡</div><p>Joining room {pin}… <span lang="ja">参加中…</span></p></div>}
        {status === 'in' && p && (
          <>
            {quiet && <p className="u-msg">Waiting for the TV… <span lang="ja">テレビを待っています</span></p>}
            {p.phase === 'lobby' && <div className="lq-card u-center"><div className="lq-bigemoji">✅</div><h2>You’re in, {clean(name)}!</h2><p>Look at the TV. The quiz starts soon. <span lang="ja">テレビを見てね！</span></p><p className="u-small">👥 {p.ids.length} players</p></div>}
            {p.phase === 'question' && p.q && (answered
              ? <div className="lq-card u-center"><div className="lq-bigemoji" style={{ color: COLORS[mine!.c] }}>{SHAPES[mine!.c]}</div><h2>Answer sent!</h2><p>Look at the TV. <span lang="ja">テレビを見てね</span></p><p className="u-small">⏱️ {Math.ceil(left / 1000)}</p></div>
              : <div className="lq-ans">
                  <p className="lq-anstop"><b>Question {p.qi + 1} / {p.total}</b><span>⏱️ {Math.ceil(left / 1000)}</span></p>
                  <p className="lq-mini">{p.q.p}</p>
                  <div className="lq-btns">{p.q.o.map((o: string, i: number) => <button key={i} className="lq-abtn" style={{ background: COLORS[i] }} onClick={() => answer(i)} disabled={left <= 0}><span className="lq-shape">{SHAPES[i]}</span><span>{o}</span></button>)}</div>
                </div>)}
            {p.phase === 'reveal' && <div className={'lq-card u-center lq-res ' + (res && res[0] ? 'good' : 'bad')}><div className="lq-bigemoji">{res && res[0] ? '🎉' : mine?.qi === p.qi ? '😅' : '⏰'}</div>
              <h2>{res && res[0] ? 'Correct! +' + res[1] : mine?.qi === p.qi ? 'Not this time' : 'Time’s up!'}</h2>
              <p>Answer: <b>{p.q?.o[p.a]}</b></p>{res && <p className="lq-rank">⭐ {res[2]} points · #{res[3]}</p>}</div>}
            {p.phase === 'final' && <div className="lq-card u-center"><div className="lq-bigemoji">{res && res[2] > 0 && res[3] <= 3 ? ['🥇', '🥈', '🥉'][res[3] - 1] : '🏁'}</div><h2>{res ? 'You are #' + res[3] + '!' : 'Finished!'}</h2>{res && <p className="lq-rank">⭐ {res[2]} points</p>}<p>Great job! <span lang="ja">よくがんばったね！</span></p></div>}
          </>
        )}
        {status === 'in' && !p && <div className="lq-card u-center"><div className="lq-spin">📡</div><p>Joined. Waiting for the TV…</p></div>}
      </div>
    </div>
  );
}

const CSS = `
.lq-joinbar{ margin:.6rem 0; }
.lq-joinbtn{ width:100%; font-size:1.15rem!important; padding:.8rem 1rem!important; background:linear-gradient(90deg,#FFC83D,#FF8A3D)!important; color:#16203F!important; }
.lq-joinbtn .u-small{ margin-left:.4rem; opacity:.85; }
.lq .lq-card{ background:var(--u-card); color:var(--u-ink); border:4px solid var(--u-line); border-radius:22px; box-shadow:0 6px 0 var(--u-shade); padding:1.2rem; margin:.6rem auto; max-width:900px; }
.lq label{ font-weight:800; display:inline-flex; gap:.4rem; align-items:center; margin:.3rem .6rem; }
.lq select{ font:inherit; padding:.3rem .5rem; border:3px solid var(--u-line); border-radius:10px; background:var(--u-card); color:var(--u-ink); }
.lq .lq-big{ font-size:1.3rem!important; padding:.8rem 1.4rem!important; }
.lq .lq-join{ font-size:1.3rem; margin:.2rem 0; }
.lq .lq-pin{ font-family:var(--u-display); font-size:clamp(3rem,12vw,7rem); letter-spacing:.08em; line-height:1.1; margin:.3rem 0; }
.lq .lq-count{ font-weight:800; font-size:1.2rem; }
.lq .lq-chips{ display:flex; flex-wrap:wrap; gap:.4rem; justify-content:center; margin:.6rem 0 1rem; }
.lq .lq-chip{ background:var(--u-soft); border:3px solid var(--u-line); border-radius:999px; padding:.25rem .3rem .25rem .8rem; font-weight:800; display:inline-flex; gap:.3rem; align-items:center; animation:lq-pop .3s ease-out; }
.lq .lq-chip button{ all:unset; cursor:pointer; padding:0 .35rem; border-radius:50%; opacity:.6; } .lq .lq-chip button:hover{ opacity:1; }
@keyframes lq-pop{ from{ transform:scale(.4); opacity:0 } to{ transform:none; opacity:1 } }
.lq .lq-play{ max-width:1100px; margin:0 auto; text-align:center; }
.lq .lq-top{ display:flex; flex-wrap:wrap; gap:.6rem 1.2rem; justify-content:space-between; align-items:center; font-weight:800; font-size:1.1rem; }
.lq .lq-timer{ font-size:1.6rem; font-family:var(--u-display); }
.lq .lq-pinsm{ opacity:.7; }
.lq .lq-bar{ height:12px; border-radius:99px; background:var(--u-soft); border:2px solid var(--u-line); overflow:hidden; margin:.4rem 0; } .lq .lq-bar i{ display:block; height:100%; background:#FFC83D; transition:width .25s linear; }
.lq .lq-pic{ font-size:clamp(3rem,9vw,5rem); line-height:1.1; }
.lq .lq-q{ font-family:var(--u-display); font-size:clamp(1.6rem,4.4vw,2.8rem); margin:.4rem 0 .2rem; }
.lq .lq-ja{ opacity:.8; margin:0 0 .6rem; }
.lq .lq-opts{ display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:.7rem; margin:.6rem 0; }
.lq .lq-opt{ color:#fff; border-radius:16px; padding:1rem; font-weight:800; font-size:clamp(1.2rem,3vw,1.9rem); display:flex; align-items:center; gap:.8rem; text-align:left; border:4px solid rgba(0,0,0,.25); box-shadow:0 5px 0 rgba(0,0,0,.25); transition:opacity .3s, transform .3s; }
.lq .lq-opt.dim{ opacity:.35; } .lq .lq-opt.ok{ transform:scale(1.03); outline:5px solid #fff; outline-offset:-9px; }
.lq .lq-shape{ font-size:1.4em; line-height:1; flex:none; } .lq .lq-otext{ flex:1; } .lq .lq-n{ font-size:1.2em; }
.lq .lq-board{ max-width:560px; margin:.6rem auto; text-align:left; } .lq .lq-board h3{ text-align:center; margin:.2rem 0; }
.lq .lq-board ol{ margin:0; padding-left:1.6rem; } .lq .lq-board li{ font-size:1.25rem; padding:.2rem 0; } .lq .lq-board li span{ float:right; font-weight:800; } .lq .lq-board li i{ color:#2E9E5B; font-style:normal; margin-left:.3rem; }
.lq .lq-podium{ display:flex; gap:.6rem; align-items:flex-end; justify-content:center; margin:1rem 0; }
.lq .lq-step{ width:min(30%,180px); border:4px solid var(--u-line); border-radius:16px 16px 0 0; background:var(--u-soft); padding:.6rem .3rem; display:flex; flex-direction:column; gap:.2rem; font-weight:800; animation:lq-rise .8s ease-out both; }
.lq .lq-step b{ font-size:1.3rem; word-break:break-word; } .lq .lq-step div{ font-size:2.4rem; }
.lq .lq-step.s1{ min-height:220px; background:#FFE9A8; animation-delay:.9s; } .lq .lq-step.s2{ min-height:170px; animation-delay:.5s; } .lq .lq-step.s3{ min-height:130px; animation-delay:.2s; } .lq .lq-step.empty{ visibility:hidden; }
@keyframes lq-rise{ from{ transform:translateY(60px); opacity:0 } to{ transform:none; opacity:1 } }
.lq .lq-all{ columns:2; text-align:left; max-width:520px; margin:.4rem auto 1rem; font-weight:700; } .lq .lq-all li{ break-inside:avoid; }
html.lq-open body{ overflow:hidden; }
.lq-over{ position:fixed; inset:0; z-index:60; background:var(--u-paper); color:var(--u-ink); display:flex; flex-direction:column; padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px); font-family:var(--u-body); }
.lq-over .lq-overtop{ display:flex; gap:.6rem; align-items:center; justify-content:space-between; padding:.5rem .8rem; background:var(--u-card); border-bottom:3px solid var(--u-line); }
.lq-over .lq-overtop .u-btn{ color:var(--u-ink); }
.lq-over .lq-overbody{ flex:1; overflow:auto; padding:.6rem; display:flex; flex-direction:column; justify-content:center; }
.lq-over .lq-form{ max-width:460px; width:100%; } .lq-over .lq-form label{ display:block; margin:.6rem 0; }
.lq-over input{ display:block; width:100%; box-sizing:border-box; margin-top:.25rem; font:inherit; font-weight:800; font-size:1.3rem; padding:.6rem .7rem; border:3px solid var(--u-line); border-radius:14px; background:var(--u-card); color:var(--u-ink); }
.lq-over .lq-pinin{ font-size:2rem; letter-spacing:.15em; text-align:center; }
.lq-over .lq-big{ width:100%; margin-top:.4rem; }
.lq-over .lq-bigemoji{ font-size:5rem; line-height:1.1; }
.lq-over .lq-spin{ font-size:3rem; animation:lq-pulse 1s ease-in-out infinite alternate; } @keyframes lq-pulse{ to{ transform:scale(1.25); } }
.lq-over .lq-ans{ display:flex; flex-direction:column; height:100%; gap:.5rem; }
.lq-over .lq-anstop{ display:flex; justify-content:space-between; font-size:1.3rem; margin:0; } .lq-over .lq-mini{ text-align:center; font-weight:800; font-size:1.15rem; margin:0; }
.lq-over .lq-btns{ flex:1; display:grid; grid-template-columns:1fr 1fr; gap:.6rem; min-height:260px; }
.lq-over .lq-abtn{ all:unset; box-sizing:border-box; cursor:pointer; color:#fff; border-radius:18px; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:.3rem; padding:.6rem; font-weight:800; font-size:clamp(1.35rem,6vw,2.2rem); line-height:1.2; word-break:break-word; text-align:center; border:4px solid rgba(0,0,0,.25); box-shadow:0 6px 0 rgba(0,0,0,.25); -webkit-tap-highlight-color:transparent; }
.lq-over .lq-abtn:active{ transform:translateY(3px); box-shadow:0 3px 0 rgba(0,0,0,.25); } .lq-over .lq-abtn .lq-shape{ font-size:2.4rem; }
.lq-over .lq-abtn:disabled{ opacity:.5; }
.lq-over .lq-res.good{ border-color:#2E9E5B; } .lq-over .lq-res.bad{ border-color:#E5484D; }
.lq-over .lq-rank{ font-size:1.5rem; font-weight:800; }
.lq-over .lq-card h2{ font-size:clamp(1.6rem,7vw,2.4rem); margin:.3rem 0; } .lq-over .lq-card p{ font-size:1.15rem; }
.lq .lq-board em{ font-style:normal; opacity:.6; margin-right:.2rem; } .lq .lq-board ol, .lq .lq-all{ list-style:none; padding-left:0; }
`;
