import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '../..');
const PUBLIC_DIR = path.join(REPO_ROOT, 'public');
const SHOTS_DIR = path.join(REPO_ROOT, 'docs', 'audit', 'shots');
const RESULTS_PATH = path.join(__dirname, 'results.json');
const PORT = 4179;
const BASE_URL = `http://localhost:${PORT}`;

const SIZES = [
  { label: '1280x720', width: 1280, height: 720, phone: false },
  { label: '1024x768', width: 1024, height: 768, phone: false },
  { label: '390x760', width: 390, height: 760, phone: true },
  { label: '760x390', width: 760, height: 390, phone: true },
];

fs.mkdirSync(SHOTS_DIR, { recursive: true });

function listStandaloneGames() {
  return fs.readdirSync(PUBLIC_DIR, { withFileTypes: true })
    .filter(d => d.isDirectory() && fs.existsSync(path.join(PUBLIC_DIR, d.name, 'index.html')))
    .map(d => d.name)
    .sort();
}

function startAuditVite() {
  return new Promise((resolve, reject) => {
    const viteBin = path.join(REPO_ROOT, 'node_modules', 'vite', 'bin', 'vite.js');
    const cfg = path.join(__dirname, 'vite.config.ts');
    const child = spawn(process.execPath, [viteBin, '--config', cfg], {
      cwd: REPO_ROOT,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let out = '';
    const timer = setTimeout(() => reject(new Error('Audit Vite server timed out:\n' + out)), 30000);
    const onData = (chunk) => {
      const s = chunk.toString();
      out += s;
      if (s.includes(`:${PORT}`) || s.includes('ready in')) {
        clearTimeout(timer);
        resolve(child);
      }
    };
    child.stdout.on('data', onData);
    child.stderr.on('data', onData);
    child.on('exit', (code) => {
      clearTimeout(timer);
      reject(new Error(`Audit Vite exited early (${code}):\n${out}`));
    });
  });
}

async function inspectDom(page, { vw, vh, phone, isElementary, phase }) {
  return await page.evaluate(({ vw, vh, phone, isElementary, phase }) => {
    const findings = [];
    const vis = (el) => {
      const st = getComputedStyle(el);
      if (st.display === 'none' || st.visibility === 'hidden' || parseFloat(st.opacity) < 0.05) return false;
      const r = el.getBoundingClientRect();
      return r.width > 1 && r.height > 1;
    };

    // 0. Crash / error boundary
    const crashEl = document.querySelector('[data-audit-error="true"]');
    if (crashEl) {
      findings.push({ sev: 'red', code: 'crash', msg: `Game crashed on ${phase}: ${crashEl.textContent?.slice(0, 140)}` });
      return { findings, blank: false };
    }

    // Blank screen check
    const bodyText = (document.body?.innerText || '').trim();
    const hasCanvas = [...document.querySelectorAll('canvas')].some(vis);
    const hasImg = [...document.querySelectorAll('img, svg')].some(vis);
    if (!bodyText && !hasCanvas && !hasImg) {
      findings.push({ sev: 'red', code: 'blank', msg: `Blank screen on ${phase} (no text, canvas, or images).` });
      return { findings, blank: true };
    }

    // 8. Plain "Loading..." screen without clay loader
    const hasClayLoader = Boolean(document.querySelector('[class*="cute-loader"], [class*="cl-"], img[src*="vocab"], img[src*="clay"]'));
    if (/^\s*loading\.{0,3}\s*$/i.test(bodyText) && !hasClayLoader && !hasCanvas) {
      findings.push({ sev: 'orange', code: 'plain-loading', msg: `Plain "Loading…" screen shown instead of clay loader on ${phase}.` });
    }

    // 5a. Horizontal scrollbar
    const scrollW = document.documentElement.scrollWidth;
    if (scrollW > vw + 6) {
      findings.push({ sev: 'orange', code: 'hscroll', msg: `Horizontal overflow (${scrollW}px wide in ${vw}px viewport) on ${phase}.` });
    }

    // 2. Overlap check among visible interactive controls / cards / HUD badges
    const sels = 'button, [role="button"], .u-btn, .u-opt, [class*="card"], [class*="bubble"], [class*="hud"], [class*="badge"]';
    const els = [...document.querySelectorAll(sels)].filter(el => {
      if (!vis(el)) return false;
      const r = el.getBoundingClientRect();
      // Only consider elements actually inside viewport
      return r.right > 0 && r.left < vw && r.bottom > 0 && r.top < vh && r.width >= 20 && r.height >= 16;
    });
    const overlaps = [];
    for (let i = 0; i < Math.min(els.length, 60); i++) {
      const a = els[i];
      const ra = a.getBoundingClientRect();
      for (let j = i + 1; j < Math.min(els.length, 60); j++) {
        const b = els[j];
        if (a.contains(b) || b.contains(a)) continue;
        // Skip if same parent is a flex/grid stack that intentionally overlays (e.g. z-index badge or card stack)
        const rb = b.getBoundingClientRect();
        const ox = Math.min(ra.right, rb.right) - Math.max(ra.left, rb.left);
        const oy = Math.min(ra.bottom, rb.bottom) - Math.max(ra.top, rb.top);
        if (ox > 12 && oy > 12) {
          const area = ox * oy;
          const minArea = Math.min(ra.width * ra.height, rb.width * rb.height);
          if (area / minArea > 0.28) {
            const ta = (a.innerText || a.getAttribute('aria-label') || a.className || a.tagName).toString().trim().slice(0, 24);
            const tb = (b.innerText || b.getAttribute('aria-label') || b.className || b.tagName).toString().trim().slice(0, 24);
            overlaps.push(`"${ta}" overlaps "${tb}"`);
            if (overlaps.length >= 2) break;
          }
        }
      }
      if (overlaps.length >= 2) break;
    }
    if (overlaps.length) {
      findings.push({ sev: 'orange', code: 'overlap', msg: `Overlapping UI elements on ${phase}: ${overlaps.join('; ')}.` });
    }

    // 3. Pictures too small to see (.u-pic, .mk-qpic, question imgs)
    const minSide = phone ? 40 : 48;
    const picEls = [...document.querySelectorAll('.u-pic, .mk-qpic, .u-q img, .u-card img, .ua-vocab-img')].filter(vis);
    const tinyPics = [];
    for (const el of picEls) {
      // Skip tiny decorative icons inside buttons/headers (< 24px font-size inline button icon)
      if (el.closest('button.u-btn, .u-gamebar, header, nav') && !el.classList.contains('u-pic') && !el.classList.contains('mk-qpic')) continue;
      const r = el.getBoundingClientRect();
      const s = Math.min(r.width, r.height);
      if (s > 0 && s < minSide) {
        tinyPics.push(`${Math.round(r.width)}x${Math.round(r.height)}px`);
      }
    }
    if (tinyPics.length) {
      findings.push({ sev: 'orange', code: 'small-pic', msg: `Question picture smaller than ${minSide}px (${tinyPics.slice(0, 3).join(', ')}) on ${phase}.` });
    }

    // 5b. Text cut off / overflowing its box
    const textEls = [...document.querySelectorAll('h1, h2, h3, button, .u-btn, .u-opt, .u-q, .u-prompt, p')].filter(vis);
    const clipped = [];
    for (const el of textEls.slice(0, 80)) {
      const txt = (el.innerText || '').trim();
      if (txt.length < 4) continue;
      const st = getComputedStyle(el);
      const ovX = st.overflowX === 'hidden' || st.overflowX === 'clip';
      const ovY = st.overflowY === 'hidden' || st.overflowY === 'clip';
      if (ovX && el.scrollWidth > el.clientWidth + 8) {
        clipped.push(`"${txt.slice(0, 26)}" clipped horizontally (${el.scrollWidth}>${el.clientWidth}px)`);
      } else if (ovY && el.scrollHeight > el.clientHeight + 10) {
        clipped.push(`"${txt.slice(0, 26)}" clipped vertically (${el.scrollHeight}>${el.clientHeight}px)`);
      }
      if (clipped.length >= 2) break;
    }
    if (clipped.length) {
      findings.push({ sev: 'yellow', code: 'text-clip', msg: `Text clipped on ${phase}: ${clipped.join('; ')}.` });
    }

    // 1. Character / major visual element cut off by viewport edge
    const charEls = [...document.querySelectorAll('img, [class*="char"], [class*="hero"], [class*="tsunagi"], [class*="mascot"], [class*="gama"]')].filter(vis);
    const cutChars = [];
    for (const el of charEls.slice(0, 40)) {
      const r = el.getBoundingClientRect();
      if (r.width < 50 || r.height < 50) continue;
      // Ignore full-bleed background images
      if (r.width >= vw * 0.9 && r.height >= vh * 0.9) continue;
      if ((r.left < -16 && r.right > 20) || (r.right > vw + 16 && r.left < vw - 20)) {
        cutChars.push(`${el.tagName.toLowerCase()}.${(el.className || '').toString().split(' ')[0]} cut horizontally`);
      }
      if (cutChars.length >= 2) break;
    }
    if (cutChars.length) {
      findings.push({ sev: 'orange', code: 'edge-cut', msg: `Character or illustration cut off by screen edge on ${phase}: ${cutChars.join('; ')}.` });
    }

    // 4. Elementary question with no picture (only check on play screen when options exist)
    if (isElementary && phase === 'play') {
      const qBox = document.querySelector('.u-q, .u-prompt, [class*="question"]');
      const opts = document.querySelectorAll('.u-opt, [class*="opt"], [class*="choice"]');
      if (qBox && opts.length >= 2 && vis(qBox)) {
        const hasVisual = Boolean(qBox.querySelector('img, svg, canvas, .u-pic, .ua-vocab-img')) ||
          /\p{Extended_Pictographic}/u.test(qBox.textContent || '') ||
          [...opts].some(o => o.querySelector('img, svg, .u-pic, .ua-vocab-img') || /\p{Extended_Pictographic}/u.test(o.textContent || ''));
        if (!hasVisual && (qBox.textContent || '').trim().length > 2) {
          findings.push({ sev: 'yellow', code: 'no-pic-es', msg: `Elementary question appears to have no picture or emoji ("${(qBox.textContent || '').trim().slice(0, 35)}").` });
        }
      }
    }

    return { findings, blank: false };
  }, { vw, vh, phone, isElementary, phase });
}

async function tryStartAndPlay(page) {
  let note = null;
  // Try clicking a Start / Play / Go / Solo / first choice button
  const startRegex = /^(start|play|go|begin|let's play|let’s play|solo|1 player|open|enter|ready|next|continue|try|practice|easy|normal|stage 1|level 1|round 1)/i;
  for (let step = 0; step < 2; step++) {
    const clicked = await page.evaluate((rxStr) => {
      const rx = new RegExp(rxStr, 'i');
      const btns = [...document.querySelectorAll('button, [role="button"], a.u-btn, .u-btn')].filter(el => {
        const st = getComputedStyle(el);
        if (st.display === 'none' || st.visibility === 'hidden' || el.disabled) return false;
        const r = el.getBoundingClientRect();
        return r.width > 20 && r.height > 16 && r.top >= 0 && r.bottom <= window.innerHeight + 100;
      });
      // Prefer explicit start/play/solo button
      let target = btns.find(b => rx.test((b.innerText || '').trim()));
      if (!target) {
        // Check for primary button (.u-main, .primary, .start-btn)
        target = btns.find(b => /u-main|start|play|primary|cta/i.test(b.className || ''));
      }
      if (target) {
        const label = (target.innerText || '').trim().slice(0, 30);
        target.click();
        return label || 'button';
      }
      return null;
    }, startRegex.source);
    if (clicked) {
      if (!note) note = `clicked "${clicked}"`;
      await page.waitForTimeout(900);
    } else {
      break;
    }
  }

  // Perform up to 3 answer clicks (avoiding back/close/mute/help/reset/settings)
  for (let ans = 0; ans < 3; ans++) {
    const did = await page.evaluate(() => {
      const skip = /back|close|home|mute|sound|audio|help|\?|settings|teacher|reset|quit|exit|share|demo|knob|fullscreen|日本語|english/i;
      const opts = [...document.querySelectorAll('.u-opt, [class*="choice"], [class*="answer"], [class*="opt"], .u-card button, button:not([disabled])')].filter(el => {
        const st = getComputedStyle(el);
        if (st.display === 'none' || st.visibility === 'hidden' || el.disabled) return false;
        const r = el.getBoundingClientRect();
        if (r.width < 28 || r.height < 20 || r.top < 0 || r.left < 0 || r.right > window.innerWidth) return false;
        const t = (el.innerText || el.getAttribute('aria-label') || '').trim();
        if (skip.test(t)) return false;
        return true;
      });
      if (!opts.length) return false;
      opts[0].click();
      return true;
    });
    if (!did) break;
    await page.waitForTimeout(650);
  }
  return note;
}

async function auditOne(browser, item) {
  const gameResult = {
    id: item.id,
    name: item.name,
    kind: item.kind,
    url: item.url,
    grade: item.grade ?? null,
    note: null,
    unopened: null,
    problems: [],
    okShot: null,
  };

  if (item.unopened) {
    gameResult.unopened = item.unopened;
    return gameResult;
  }

  let hasAnyProblem = false;
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, reducedMotion: 'no-preference', permissions: [] });
  const page = await ctx.newPage();
  page.setDefaultTimeout(6000);
  page.on('dialog', d => { d.dismiss().catch(() => {}); });

  const runAllSizes = async () => {
    for (const sz of SIZES) {
      await page.setViewportSize({ width: sz.width, height: sz.height });
      const consoleErrors = [];
      const failedReqs = [];

      const onConsole = (msg) => {
        if (msg.type() === 'error') {
          const txt = msg.text();
          if (/supabase|ERR_CONNECTION_REFUSED|favicon\.ico|Permissions policy violation: unload/i.test(txt)) return;
          consoleErrors.push(txt.slice(0, 140));
        }
      };
      const onPageError = (err) => {
        consoleErrors.push(String(err?.message || err).slice(0, 140));
      };
      const onResponse = (res) => {
        const st = res.status();
        const url = res.url();
        if (st >= 400 && !url.includes('favicon.ico') && !url.includes('supabase')) {
          const short = url.replace(BASE_URL, '');
          failedReqs.push(`${st} ${short}`);
        }
      };

      page.on('console', onConsole);
      page.on('pageerror', onPageError);
      page.on('response', onResponse);

      let shotCount = 0;
      const takeShot = async (suffix) => {
        shotCount++;
        const fname = `${item.id}-${sz.label}-${suffix || shotCount}.png`;
        await page.screenshot({ path: path.join(SHOTS_DIR, fname), fullPage: false, animations: 'disabled', timeout: 6000 });
        return fname;
      };

      try {
        await page.goto(item.url, { waitUntil: 'domcontentloaded', timeout: 10000 });
        await page.waitForTimeout(1100);

        const startCheck = await inspectDom(page, {
          vw: sz.width, vh: sz.height, phone: sz.phone,
          isElementary: item.grade >= 3 && item.grade <= 6,
          phase: 'start',
        });

        let startShot = null;
        if (startCheck.findings.length) {
          startShot = await takeShot('1');
          hasAnyProblem = true;
          for (const f of startCheck.findings) {
            gameResult.problems.push({ size: sz.label, sev: f.sev, code: f.code, msg: f.msg, shot: startShot });
          }
        }

        // Play (~3 interactions)
        const startNote = await tryStartAndPlay(page);
        if (startNote && !gameResult.note) gameResult.note = startNote;
        await page.waitForTimeout(650);

        const playCheck = await inspectDom(page, {
          vw: sz.width, vh: sz.height, phone: sz.phone,
          isElementary: item.grade >= 3 && item.grade <= 6,
          phase: 'play',
        });

        // Deduplicate play findings against start findings of same code
        const startCodes = new Set(startCheck.findings.map(f => f.code));
        const newPlayFindings = playCheck.findings.filter(f => !startCodes.has(f.code) || f.code === 'crash');

        // Add console & 404 findings
        const uniqErrs = [...new Set(consoleErrors)].slice(0, 3);
        const uniqReqs = [...new Set(failedReqs)].slice(0, 3);
        if (uniqErrs.length) {
          newPlayFindings.push({ sev: 'red', code: 'console-err', msg: `Console/JS error: ${uniqErrs.join(' | ')}` });
        }
        if (uniqReqs.length) {
          const isAsset = uniqReqs.some(r => /\.(webp|png|jpg|svg|mp3|ogg|wav|json)/i.test(r));
          newPlayFindings.push({ sev: isAsset ? 'orange' : 'yellow', code: 'net-404', msg: `Failed request(s): ${uniqReqs.join(', ')}` });
        }

        if (newPlayFindings.length) {
          const playShot = await takeShot('2');
          hasAnyProblem = true;
          for (const f of newPlayFindings) {
            gameResult.problems.push({ size: sz.label, sev: f.sev, code: f.code, msg: f.msg, shot: playShot });
          }
        } else if (sz.label === '1280x720' && !startShot) {
          // Keep one OK screenshot per game (1280x720 play screen)
          gameResult.okShot = await takeShot('ok');
        }
      } catch (e) {
        const msg = `Failed to load at ${sz.label}: ${String(e?.message || e).slice(0, 120)}`;
        hasAnyProblem = true;
        let shot = null;
        try { shot = await takeShot('err'); } catch { /* ignore */ }
        gameResult.problems.push({ size: sz.label, sev: 'red', code: 'load-fail', msg, shot });
      } finally {
        page.off('console', onConsole);
        page.off('pageerror', onPageError);
        page.off('response', onResponse);
      }
    }
  };

  try {
    await Promise.race([
      runAllSizes(),
      new Promise((_, reject) => setTimeout(() => reject(new Error('Per-game 40s audit timeout')), 40000)),
    ]);
  } catch (e) {
    gameResult.problems.push({ size: 'all', sev: 'red', code: 'timeout', msg: String(e?.message || e), shot: null });
  } finally {
    await ctx.close().catch(() => {});
  }

  return gameResult;
}

async function main() {
  console.log('Starting isolated audit Vite server...');
  const vite = await startAuditVite();
  const browser = await chromium.launch({ headless: true });

  try {
    // 1. Standalone games
    const standalone = listStandaloneGames().map(folder => ({
      id: `sa-${folder}`,
      name: folder,
      kind: 'standalone',
      url: `${BASE_URL}/${folder}/index.html`,
      grade: 5,
    }));

    // 2. Fetch React game catalog from harness
    const catPage = await browser.newPage();
    await catPage.goto(`${BASE_URL}/index.html?catalog=1`, { waitUntil: 'networkidle', timeout: 30000 });
    const rawCat = await catPage.locator('#audit-catalog').innerText();
    await catPage.close();
    const reactCatalog = JSON.parse(rawCat);

    const reactItems = reactCatalog.map(c => ({
      id: c.id,
      name: c.name,
      kind: 'react',
      grade: c.grade,
      url: `${BASE_URL}/index.html?game=${encodeURIComponent(c.id)}&gid=${c.gid}&uid=${c.uid}`,
      unopened: !c.hasComp ? 'No component registered in GAMES / SENTENCE_GAMES / FUN_UNIT_GAMES' : null,
    }));

    const ALL = [...standalone, ...reactItems];
    const retryTimeouts = process.argv.includes('--retry-timeouts');
    let prevMap = new Map();
    if (retryTimeouts && fs.existsSync(RESULTS_PATH)) {
      const prev = JSON.parse(fs.readFileSync(RESULTS_PATH, 'utf8'));
      for (const r of prev.results || []) prevMap.set(r.id, r);
    }

    const toRun = retryTimeouts
      ? ALL.filter(item => {
          const prev = prevMap.get(item.id);
          return !prev || prev.problems.some(p => p.code === 'timeout' || p.code === 'load-fail');
        })
      : ALL;

    console.log(retryTimeouts
      ? `Retrying ${toRun.length} timed-out games at concurrency=2...`
      : `Auditing ${standalone.length} standalone + ${reactItems.length} React games = ${ALL.length} total across 4 sizes...`);

    const CONCURRENCY = retryTimeouts ? 2 : 8;
    const resultsMap = new Map(prevMap);
    let nextIdx = 0;
    let doneCount = 0;

    async function worker() {
      while (true) {
        const idx = nextIdx++;
        if (idx >= toRun.length) break;
        const item = toRun[idx];
        resultsMap.set(item.id, await auditOne(browser, item));
        doneCount++;
        if (doneCount % 10 === 0 || doneCount === toRun.length) {
          const ordered = ALL.map(a => resultsMap.get(a.id)).filter(Boolean);
          const probCount = ordered.reduce((s, r) => s + r.problems.length, 0);
          console.log(`Progress: ${doneCount}/${toRun.length} (${probCount} total findings across ${ordered.length} games)`);
          fs.writeFileSync(RESULTS_PATH, JSON.stringify({ generatedAt: new Date().toISOString(), total: ALL.length, standaloneCount: standalone.length, reactCount: reactItems.length, results: ordered }, null, 2));
        }
      }
    }

    await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));

    const finalResults = ALL.map(a => resultsMap.get(a.id)).filter(Boolean);
    fs.writeFileSync(RESULTS_PATH, JSON.stringify({ generatedAt: new Date().toISOString(), total: ALL.length, standaloneCount: standalone.length, reactCount: reactItems.length, results: finalResults }, null, 2));
    console.log(`Done! Saved ${RESULTS_PATH}`);
  } finally {
    await browser.close();
    vite.kill();
  }
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
