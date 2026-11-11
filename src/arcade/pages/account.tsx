/* Student sign-in and "My progress". Uses Lovable Cloud email + password accounts. */
import { useEffect, useState } from 'react';
import { getClient, forgetWho, mean } from '../lib/tracking';
import '../games/sentences.css';
import './stats.css';
import { GRADES, gradeLabel } from '../lib/grades';

type Profile = { nickname: string; class_name: string; grade: number | null };
export function Account() {
  const [c, setC] = useState<any>(undefined); const [session, setSession] = useState<any>(null); const [profile, setProfile] = useState<Profile | null>(null); const [owner, setOwner] = useState(false);
  const [mode, setMode] = useState<'in' | 'up'>('in'); const [email, setEmail] = useState(''); const [pw, setPw] = useState(''); const [nick, setNick] = useState(''); const [grade, setGrade] = useState('5'); const [klass, setKlass] = useState('1'); const [msg, setMsg] = useState(''); const [busy, setBusy] = useState(false);
  const [mine, setMine] = useState<{ attempts: any[]; answers: any[] } | null>(null);
  const load = async (cl: any) => {
    const { data } = await cl.auth.getSession(); const s = data?.session || null; setSession(s); forgetWho();
    if (!s) { setProfile(null); setMine(null); return; }
    const o = await cl.rpc('is_owner'); setOwner(!!o.data);
    const p = await cl.from('students').select('nickname,class_name,grade').eq('user_id', s.user.id).maybeSingle(); setProfile(p.data || null);
    const a = await cl.from('attempts').select('*').eq('user_id', s.user.id).order('created_at', { ascending: false }).limit(200);
    const w = await cl.from('answers').select('word,correct').eq('user_id', s.user.id).order('created_at', { ascending: false }).limit(2000);
    setMine({ attempts: a.data || [], answers: w.data || [] });
  };
  useEffect(() => { getClient().then(cl => { setC(cl); if (cl) load(cl); }); }, []);
  if (c === undefined) return <p className="u-msg">Loading…</p>;
  if (!c) return <p className="u-msg">Student accounts need Lovable Cloud. Ask your teacher.</p>;

  const signIn = async () => { setBusy(true); setMsg(''); const { error } = await c.auth.signInWithPassword({ email: email.trim(), password: pw }); setBusy(false); if (error) setMsg('Could not sign in: ' + error.message); else load(c); };
  const signUp = async () => {
    if (!nick.trim()) { setMsg('Please type a nickname (no full names, please!).'); return; }
    if (pw.length < 6) { setMsg('The password needs at least 6 letters or numbers.'); return; }
    setBusy(true); setMsg('');
    const { data, error } = await c.auth.signUp({ email: email.trim(), password: pw });
    if (error) { setBusy(false); setMsg('Could not make the account: ' + error.message); return; }
    if (!data.session) { setBusy(false); setMsg('Check your email to confirm, then sign in.'); return; }
    const r = await c.from('students').upsert({ user_id: data.session.user.id, nickname: nick.trim().slice(0, 30), class_name: `${grade}-${klass}`, grade: +grade });
    setBusy(false); if (r.error) setMsg('Account made, but the profile was not saved: ' + r.error.message); load(c);
  };
  const saveProfile = async () => { if (!session) return; const r = await c.from('students').upsert({ user_id: session.user.id, nickname: nick.trim().slice(0, 30), class_name: `${grade}-${klass}`, grade: +grade }); if (r.error) setMsg(r.error.message); else load(c); };

  if (!session) return (
    <section className="u-auth">
      <h1>🎒 Student sign-in</h1>
      <p className="u-lead">Sign in so your scores are saved on every tablet. <span lang="ja">サインインすると、どのタブレットでも記録が残るよ。</span></p>
      <div className="u-row left"><button className={'u-chip' + (mode === 'in' ? ' on' : '')} onClick={() => setMode('in')}>I have an account</button><button className={'u-chip' + (mode === 'up' ? ' on' : '')} onClick={() => setMode('up')}>New account</button></div>
      <label>Email <input type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="username" /></label>
      <label>Password <input type="password" value={pw} onChange={e => setPw(e.target.value)} autoComplete={mode === 'up' ? 'new-password' : 'current-password'} /></label>
      {mode === 'up' && <>
        <label>Nickname (not your full name) <input value={nick} onChange={e => setNick(e.target.value)} maxLength={30} placeholder="e.g. Taro K" /></label>
        <div className="u-row left">
          <label className="u-sel">Grade <select value={grade} onChange={e => setGrade(e.target.value)}>{GRADES.map(g => <option key={g} value={g}>{gradeLabel(g)}</option>)}</select></label>
          <label className="u-sel">Class <select value={klass} onChange={e => setKlass(e.target.value)}>{['1', '2', '3', '4', '5', '6'].map(g => <option key={g}>{g}</option>)}</select></label>
        </div>
      </>}
      <div className="u-row left"><button className="u-btn u-main" disabled={busy || !email || !pw} onClick={mode === 'in' ? signIn : signUp}>{mode === 'in' ? 'Sign in' : 'Make my account'}</button></div>
      {msg && <p className="u-msg">{msg}</p>}
      <p className="u-small">On a shared tablet, always press Sign out when you finish.</p>
    </section>
  );

  const pct = (mine?.attempts || []).map(a => (a.score / Math.max(1, a.total)) * 100);
  const byWord: Record<string, { n: number; wrong: number }> = {};
  (mine?.answers || []).forEach(a => { const o = (byWord[a.word] = byWord[a.word] || { n: 0, wrong: 0 }); o.n++; if (!a.correct) o.wrong++; });
  const weak = Object.entries(byWord).filter(([, v]) => v.n >= 2 && v.wrong > 0).map(([w, v]) => ({ w, rate: v.wrong / v.n, n: v.n })).sort((a, b) => b.rate - a.rate || b.n - a.n).slice(0, 10);
  return (
    <section className="st-page">
      <h1 className="u-h1">🎒 {profile ? profile.nickname : 'My account'}</h1>
      <p className="u-lead">{owner ? 'You are signed in as the teacher. Teacher play is not recorded.' : profile ? `Class ${profile.class_name}. Your scores are saved.` : 'Please finish your profile.'}</p>
      {!owner && !profile && (
        <div className="st-card"><label>Nickname <input value={nick} onChange={e => setNick(e.target.value)} maxLength={30} /></label>
          <div className="u-row left"><label className="u-sel">Grade <select value={grade} onChange={e => setGrade(e.target.value)}>{GRADES.map(g => <option key={g} value={g}>{gradeLabel(g)}</option>)}</select></label><label className="u-sel">Class <select value={klass} onChange={e => setKlass(e.target.value)}>{['1', '2', '3', '4', '5', '6'].map(g => <option key={g}>{g}</option>)}</select></label><button className="u-btn u-main" onClick={saveProfile} disabled={!nick.trim()}>Save</button></div></div>
      )}
      {!owner && mine && (
        <div className="st-kpis">
          <div className="st-kpi"><b>{mine.attempts.length}</b><span>games played</span></div>
          <div className="st-kpi"><b>{pct.length ? Math.round(mean(pct)) + '%' : '–'}</b><span>average score</span></div>
          <div className="st-kpi"><b>{pct.length ? Math.round(Math.max(...pct)) + '%' : '–'}</b><span>best score</span></div>
          <div className="st-kpi"><b>{mine.attempts.reduce((x, a) => x + (a.stars || 0), 0)}</b><span>stars ⭐</span></div>
        </div>
      )}
      {!owner && weak.length > 0 && (
        <div className="st-card"><h2>💪 Words to practise</h2>
          <div className="st-chips">{weak.map(x => <span key={x.w} className="st-wchip">{x.w} <em>{Math.round(x.rate * 100)}% missed</em></span>)}</div></div>
      )}
      <div className="u-row left"><button className="u-btn" onClick={async () => { await c.auth.signOut(); forgetWho(); load(c); }}>Sign out</button></div>
      {msg && <p className="u-msg">{msg}</p>}
    </section>
  );
}
