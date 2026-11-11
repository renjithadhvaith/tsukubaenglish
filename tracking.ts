/* Records results for signed-in students (Lovable Cloud). Guests and the teacher are not recorded.
   Events wait in a small queue on the device and are sent when online. */
const found = import.meta.glob('/src/integrations/supabase/client.ts');
let clientP: Promise<any> | null = null;
export function getClient(): Promise<any> {
  if (!clientP) clientP = (async () => {
    const k = Object.keys(found)[0]; if (!k) return null;
    try { const m: any = await found[k]!(); return m.supabase || null; } catch { return null; }
  })();
  return clientP;
}
/** tests only: use this client instead of the real cloud client */
export function setClientForTests(c: any) { clientP = Promise.resolve(c); me = undefined; }
const QKEY = 'unitarcade.track.queue';
export type Ev = { t: 'attempt' | 'answer'; user_id: string; [k: string]: any };
function readQ(): Ev[] { try { return JSON.parse(localStorage.getItem(QKEY) || '[]'); } catch { return []; } }
function writeQ(q: Ev[]) { try { localStorage.setItem(QKEY, JSON.stringify(q.slice(-3000))); } catch { /* ignore */ } }

let me: { id: string; owner: boolean } | null | undefined; let meAt = 0;
async function who(): Promise<{ id: string; owner: boolean } | null> {
  if (me !== undefined && Date.now() - meAt < 60000) return me;
  const c = await getClient(); if (!c) { me = null; return null; }
  try {
    const { data } = await c.auth.getSession(); const s = data && data.session;
    if (!s) { me = null; } else { const r = await c.rpc('is_owner'); me = { id: s.user.id, owner: !!r.data }; }
  } catch { me = null; }
  meAt = Date.now(); return me;
}
export function forgetWho() { me = undefined; }
/** who is signed in (null = guest); owner = the teacher account */
export const whoAmI = () => who();

let timer: any = null;
function flushSoon() { if (timer) return; timer = setTimeout(() => { timer = null; flush(); }, 1500); }
const sameEv = (a: Ev, b: Ev) => JSON.stringify(a) === JSON.stringify(b);
/** the queue without the first copy of each sent event (events added while sending stay) */
export function withoutSent(queue: Ev[], sent: Ev[]): Ev[] {
  const left = queue.slice();
  sent.forEach(e => { const i = left.findIndex(x => sameEv(x, e)); if (i >= 0) left.splice(i, 1); });
  return left;
}
let flushing: Promise<void> | null = null;
/** Sends the waiting results of the student who is signed in now.
    Audit A1: (1) one flush at a time, so nothing is sent twice; (2) only this student's events are sent: another
    student's leftovers on a shared tablet are refused by the database and used to block the whole queue for ever
    (they wait until that student signs in on this device again); (3) each part leaves the queue as soon as it is
    saved, so a failure in the second part does not send the first part again. */
export function flush(): Promise<void> {
  if (flushing) return flushing;
  const p = (async () => {
    const c = await getClient(); if (!c || !readQ().length) return;
    let uid = '';
    try { const { data } = await c.auth.getSession(); uid = (data && data.session && data.session.user && data.session.user.id) || ''; } catch { return; }
    if (!uid) return;
    const mine = readQ().filter(e => e.user_id === uid); if (!mine.length) return;
    const send = async (kind: Ev['t'], table: string) => {
      const part = mine.filter(e => e.t === kind); if (!part.length) return;
      const { error } = await c.from(table).insert(part.map(({ t, ...r }) => r));
      if (error) throw error;
      writeQ(withoutSent(readQ(), part));
    };
    try { await send('attempt', 'attempts'); await send('answer', 'answers'); } catch { /* keep the rest; try again later */ }
  })().finally(() => { if (flushing === p) flushing = null; });
  flushing = p; return p;
}
if (typeof window !== 'undefined') {
  window.addEventListener('online', () => flush());
  setInterval(() => flush(), 30000);
  /* a sign-in or sign-out anywhere in the app (Teacher page too): forget who we thought was signed in (audit A11) */
  void getClient().then(c => { try { c?.auth?.onAuthStateChange?.(() => { forgetWho(); flushSoon(); }); } catch { /* ignore */ } });
}
function route(): { grade: string; unit: string; game: string } {
  try { const p = window.location.hash.replace(/^#\/?/, '').split('/').filter(Boolean); return { grade: p[0] || '', unit: p[1] || '', game: p[2] || '' }; } catch { return { grade: '', unit: '', game: '' }; }
}
export async function logAttempt(a: { score: number; total: number; stars: number; grade?: string; unit?: string; game?: string }) {
  const u = await who(); if (!u || u.owner) return;
  const r = route();
  const ev: Ev = { t: 'attempt', user_id: u.id, grade: a.grade || r.grade, unit: a.unit || r.unit, game: a.game || r.game, score: Math.round(a.score), total: Math.max(1, Math.round(a.total)), stars: a.stars };
  writeQ([...readQ(), ev]); flushSoon();
}
export async function logAnswer(word: string, correct: boolean, extra?: { grade?: string; unit?: string; game?: string }) {
  if (!word) return;
  const u = await who(); if (!u || u.owner) return;
  const r = route();
  const ev: Ev = { t: 'answer', user_id: u.id, grade: extra?.grade || r.grade, unit: extra?.unit || r.unit, game: extra?.game || r.game || 'daily', word: word.slice(0, 60), correct };
  writeQ([...readQ(), ev]); flushSoon();
}

/* ---------- statistics helpers ---------- */
export const mean = (a: number[]) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
export function median(a: number[]) { if (!a.length) return 0; const s = a.slice().sort((x, y) => x - y); const m = Math.floor(s.length / 2); return s.length % 2 ? s[m]! : (s[m - 1]! + s[m]!) / 2; }
export function sd(a: number[]) { if (a.length < 2) return 0; const m = mean(a); return Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / (a.length - 1)); }
export function quantile(a: number[], q: number) { if (!a.length) return 0; const s = a.slice().sort((x, y) => x - y); const pos = (s.length - 1) * q; const lo = Math.floor(pos), hi = Math.ceil(pos); return s[lo]! + (s[hi]! - s[lo]!) * (pos - lo); }
export async function fetchAll(c: any, table: string, build: (q: any) => any, max = 20000): Promise<any[]> {
  const out: any[] = []; const page = 1000;
  for (let from = 0; from < max; from += page) {
    const { data, error } = await build(c.from(table).select('*')).range(from, from + page - 1);
    if (error) throw error; out.push(...(data || [])); if (!data || data.length < page) break;
  }
  return out;
}
