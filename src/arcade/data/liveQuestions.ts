// @ts-nocheck -- checked by Unit Arcade tests; skip strict type rules for this file
/* 🌐 Live questions for 💬 Question Spark (Dec 2026).
   Fetched straight from the teacher's browser via the public Stack Exchange API (no key, no backend; CORS is open).
   Picks well-voted questions from the last ~6 months on English Language Learners (ell) or English Language & Usage
   (english). Results are cached for the session so each spin doesn't spend the daily quota (300 requests/IP/day). */

export type LiveQ = { id: string; q: string; url: string; site: 'ell' | 'english'; siteName: string; score: number; answers: number; tags: string[] };

export const LIVE_SITES = { ell: 'English Language Learners', english: 'English Language & Usage' } as const;

/** Stack Exchange titles arrive HTML-escaped ("&quot;some&quot;"). */
export function decodeEntities(s: string): string {
  return String(s || '')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCharCode(parseInt(n, 16)))
    .replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
}

export function apiUrl(site: 'ell' | 'english', now = Date.now()): string {
  const from = Math.floor((now - 183 * 86400000) / 1000);
  return 'https://api.stackexchange.com/2.3/questions?order=desc&sort=votes&pagesize=50&site=' + site + '&fromdate=' + from;
}

/** Turn an API response into clean items: answered, positive score, not closed. */
export function parseItems(json: any, site: 'ell' | 'english'): LiveQ[] {
  const items = (json && Array.isArray(json.items)) ? json.items : [];
  return items
    .filter((it: any) => it && it.title && it.link && it.score > 0 && it.answer_count > 0 && !it.closed_date)
    .map((it: any) => ({ id: site + '-' + it.question_id, q: decodeEntities(it.title), url: it.link, site, siteName: LIVE_SITES[site], score: it.score, answers: it.answer_count, tags: (it.tags || []).slice(0, 5) }));
}

const cache: Partial<Record<'ell' | 'english', LiveQ[]>> = {};
export function _clearLiveCache() { delete cache.ell; delete cache.english; }

/** Fetch (or reuse) a site's list. Throws a friendly Error when offline / blocked / quota used. */
export async function loadLive(site: 'ell' | 'english', f: typeof fetch = fetch): Promise<LiveQ[]> {
  if (cache[site]?.length) return cache[site]!;
  let res: Response;
  try { res = await f(apiUrl(site)); } catch { throw new Error('Could not reach Stack Exchange (offline or blocked on this network).'); }
  const json = await res.json().catch(() => null);
  if (!res.ok || !json || json.error_id) throw new Error('Stack Exchange said no' + (json?.error_message ? ': ' + json.error_message : '') + '. Try again later.');
  const list = parseItems(json, site);
  if (!list.length) throw new Error('No live questions came back. Try again later.');
  cache[site] = list;
  return list;
}

/** The prompt for a live question: read the real thread first, then write the article. */
export function buildLivePrompt(x: LiveQ): string {
  return [
    'Write a learning article for high-school level learners of English (Japanese students, CEFR A2–B1) about this real question from ' + x.siteName + ' Stack Exchange:',
    '',
    `QUESTION: ${x.q}`,
    `Thread: ${x.url}  (score ${x.score}, ${x.answers} answer${x.answers === 1 ? '' : 's'}; tags: ${x.tags.join(', ') || '—'})`,
    '',
    'First read the thread and its best answers (if you cannot open it, search for the question and similar discussions, and say so). Summarise in 3 lines what the experts there agreed on and where they disagreed.',
    '',
    'The article must have:',
    '1. A hook: a short real-life scene or mini dialogue that shows the puzzle.',
    '2. The short answer in 2–3 plain sentences.',
    '3. Step-by-step logic: what the words literally say (semantics), what people actually mean (pragmatics), and the test that proves the difference.',
    '4. 6–10 natural example sentences, ✓/✗ marked where useful, with a one-line note each.',
    '5. Japanese ↔ English: how Japanese handles the same idea, and the usual mistake Japanese learners make.',
    '6. Insight: the bigger idea a curious student can take away (how language works).',
    '7. A 5-question check quiz with answers, and a 2-minute pair-talk task.',
    '8. Sources: the thread plus anything else you used, with links. Paraphrase; never invent quotes or statistics. Say where usage varies (US/UK, formal/casual).',
    '',
    'Keep sentences short and clear, explain any technical term the first time, and use headings. If the question is too advanced or not suitable for teenagers, say so and suggest a simpler related question instead.',
  ].join('\n');
}
