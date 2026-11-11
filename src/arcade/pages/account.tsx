/* Student sign-in and "My progress".
   Students sign in by tapping school, grade, class and number, then a PIN (pages/signin.tsx) — no email
   is asked for or stored (audit C1). The teacher signs in on the 🔑 Teacher page.
   11 Nov 2026: the email form for "an older account" is gone — there were never any older student accounts. */
import { useEffect, useState } from 'react';
import { getClient, forgetWho, mean } from '../lib/tracking';
import '../games/sentences.css';
import './stats.css';
import { StudentSignIn } from './signin';
import { className, seatOfEmail } from '../lib/studentId';
import { go } from '../lib/router';

type Profile = { nickname: string; class_name: string; grade: number | null };
export function Account() {
  const [c, setC] = useState<any>(undefined); const [session, setSession] = useState<any>(null); const [profile, setProfile] = useState<Profile | null>(null); const [owner, setOwner] = useState(false);
  const [nick, setNick] = useState(''); const [msg, setMsg] = useState('');
  const [mine, setMine] = useState<{ attempts: any[]; answers: any[] } | null>(null);
  const [paused, setPaused] = useState<string | null>(null); /* the teacher has paused this account */
  const load = async (cl: any) => {
    const { data } = await cl.auth.getSession(); const s = data?.session || null; setSession(s); forgetWho();
    if (!s) { setProfile(null); setMine(null); return; }
    const o = await cl.rpc('is_owner'); setOwner(!!o.data);
    /* needs audit/proposed/0010_teacher_controls.sql; without it nobody is ever paused */
    const b = await cl.rpc('my_block').catch(() => ({ data: null })); setPaused(b?.data || null);
    const p = await cl.from('students').select('nickname,class_name,grade').eq('user_id', s.user.id).maybeSingle(); setProfile(p.data || null);
    const a = await cl.from('attempts').select('*').eq('user_id', s.user.id).order('created_at', { ascending: false }).limit(200);
    const w = await cl.from('answers').select('word,correct').eq('user_id', s.user.id).order('created_at', { ascending: false }).limit(2000);
    setMine({ attempts: a.data || [], answers: w.data || [] });
  };
  useEffect(() => { getClient().then(cl => { setC(cl); if (cl) load(cl); }); }, []);
  if (c === undefined) return <p className="u-msg">Loading…</p>;
  if (!c) return <p className="u-msg">Student accounts need Lovable Cloud. Ask your teacher.</p>;

  /* a student who signed in by tapping: only the nickname changes, never the class or the number */
  const saveSeatNickname = async () => {
    const st = seatOfEmail(session?.user?.email || ''); if (!st || !session) return;
    const r = await c.from('students').upsert({ user_id: session.user.id, nickname: nick.trim().slice(0, 30), class_name: className(st), grade: st.grade });
    if (r.error) setMsg(r.error.message); else { setNick(''); load(c); }
  };

  if (!session) return <StudentSignIn client={c} onDone={() => load(c)} onTeacher={() => go('teacher')} />;

  const seat = seatOfEmail(session.user?.email || '');

  const pct = (mine?.attempts || []).map(a => (a.score / Math.max(1, a.total)) * 100);
  const byWord: Record<string, { n: number; wrong: number }> = {};
  (mine?.answers || []).forEach(a => { const o = (byWord[a.word] = byWord[a.word] || { n: 0, wrong: 0 }); o.n++; if (!a.correct) o.wrong++; });
  const weak = Object.entries(byWord).filter(([, v]) => v.n >= 2 && v.wrong > 0).map(([w, v]) => ({ w, rate: v.wrong / v.n, n: v.n })).sort((a, b) => b.rate - a.rate || b.n - a.n).slice(0, 10);
  return (
    <section className="st-page">
      <h1 className="u-h1">🎒 {profile ? profile.nickname : 'My account'}</h1>
      {paused && (
        <p className="u-msg" role="alert">
          ⏸ Your teacher has paused this account, so your scores are not being saved right now. Please talk to your teacher.
          <span lang="ja"> 先生が このアカウントを 一時停止しています。てんすうは ほぞんされません。先生に きいてね。</span>
        </p>
      )}
      <p className="u-lead">{owner ? 'You are signed in as the teacher. Teacher play is not recorded.' : profile ? `Class ${profile.class_name}${seat ? ' · ' + seat.seat + '番' : ''}. Your scores are saved.` : 'Please finish your profile.'}</p>
      {!owner && seat && (
        /* the grade, class and number come from how the student signed in: only the nickname is theirs to change */
        <div className="st-card">
          <label>Nickname <span lang="ja">ニックネーム</span> <input value={nick} onChange={e => setNick(e.target.value)} maxLength={30} placeholder={profile?.nickname || ''} /></label>
          <p className="u-small">Your stars stay with your number ({className(seat)} {seat.seat}番), so you can change this whenever you like. <span lang="ja">ニックネームを かえても、スターは きえません。</span></p>
          <div className="u-row left"><button className="u-btn u-main" onClick={saveSeatNickname} disabled={!nick.trim()}>Save <span lang="ja">ほぞん</span></button></div>
        </div>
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
      <div className="u-row left"><button className="u-btn u-main" onClick={async () => { await c.auth.signOut(); forgetWho(); load(c); }}>🚪 Sign out <span lang="ja">サインアウト</span></button></div>
      {msg && <p className="u-msg">{msg}</p>}
    </section>
  );
}
