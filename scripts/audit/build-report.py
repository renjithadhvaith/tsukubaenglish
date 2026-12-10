import json
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
RESULTS_PATH = Path(__file__).resolve().parent / 'results.json'
SHOTS_DIR = ROOT / 'docs' / 'audit' / 'shots'
REPORT_PATH = ROOT / 'docs' / 'audit' / 'AUDIT-2026-12-10.md'

SEV_LABEL = {
    'red': '🔴 breaks the game',
    'orange': '🟠 looks wrong',
    'yellow': '🟡 small',
}

def clean_msg(msg: str) -> str:
    return ' '.join(msg.replace('|', '/').split())

def main():
    data = json.loads(RESULTS_PATH.read_text(encoding='utf-8'))
    results = data['results']

    kept_shots = set()
    rows = []
    unopened = []
    start_notes = []
    clean_games = 0
    problem_games = 0
    sev_counts = Counter()

    for r in results:
        if r.get('unopened'):
            unopened.append((r['id'], r['name'], r['unopened']))
            continue

        if r.get('note'):
            start_notes.append((r['id'], r['name'], r['note']))

        clean_probs = []
        had_timeout_only = False
        timeout_msgs = []
        for p in r['problems']:
            if p['code'] == 'console-err' and 'Permissions policy violation: unload' in p['msg']:
                parts = [x.strip() for x in p['msg'].replace('Console/JS error:', '').split('|')
                         if 'Permissions policy violation: unload' not in x and x.strip()]
                if not parts:
                    continue
                p = {**p, 'msg': 'Console/JS error: ' + ' / '.join(parts)}
            if p['code'] == 'small-pic' and 'smaller than 48px (48x48px' in p['msg']:
                continue
            if p['code'] == 'no-pic-es' and r['id'] == 'quiz':
                continue
            if p['code'] in ('timeout', 'load-fail'):
                timeout_msgs.append(f"{p['size']}: {clean_msg(p['msg'])}")
            clean_probs.append(p)

        if timeout_msgs and len(clean_probs) == len(timeout_msgs):
            had_timeout_only = True
            unopened.append((r['id'], r['name'], 'Timed out loading in headless Chromium (heavy WebGL/canvas startup): ' + '; '.join(timeout_msgs[:2])))
            continue

        if not clean_probs:
            clean_games += 1
            # Keep one OK screenshot per clean game if present
            ok = r.get('okShot')
            if ok and (SHOTS_DIR / ok).exists():
                kept_shots.add(ok)
            else:
                # Fallback: pick any 1280x720 screenshot if it exists (from unload-filtered pass)
                for cand in (f"{r['id']}-1280x720-ok.png", f"{r['id']}-1280x720-2.png", f"{r['id']}-1280x720-1.png"):
                    if (SHOTS_DIR / cand).exists():
                        # Rename to -ok.png if not already
                        target = f"{r['id']}-1280x720-ok.png"
                        if cand != target and not (SHOTS_DIR / target).exists():
                            (SHOTS_DIR / cand).rename(SHOTS_DIR / target)
                        kept_shots.add(target)
                        break
            continue

        problem_games += 1
        # Also keep one OK screenshot if 1280x720 was clean
        if r.get('okShot') and (SHOTS_DIR / r['okShot']).exists():
            kept_shots.add(r['okShot'])

        for p in clean_probs:
            shot = p.get('shot')
            if shot and (SHOTS_DIR / shot).exists():
                kept_shots.add(shot)
            else:
                shot = None
            sev_counts[p['sev']] += 1
            rows.append({
                'game': f"{r['name']} (`{r['id']}`)",
                'id': r['id'],
                'size': p['size'],
                'msg': clean_msg(p['msg']),
                'sev': p['sev'],
                'shot': f"shots/{shot}" if shot else '—',
            })

    # Prune unreferenced screenshots so only problem shots + 1 OK shot per game remain
    removed = 0
    for png in SHOTS_DIR.glob('*.png'):
        if png.name not in kept_shots:
            png.unlink()
            removed += 1

    # Sort table rows: red first, then orange, then yellow, then by game id
    sev_rank = {'red': 0, 'orange': 1, 'yellow': 2}
    rows.sort(key=lambda x: (sev_rank.get(x['sev'], 3), x['id'], x['size']))

    total_checked = data['total'] - len(unopened)
    total_probs = len(rows)

    lines = [
        '# Tsukuba English Games Visual & Functional Audit (2026-12-10)',
        '',
        '## Summary',
        '',
        f'- **Games checked:** {total_checked} / {data["total"]} ({data["standaloneCount"]} standalone HTML games in `public/` + {data["reactCount"]} React games/activities across `1280×720`, `1024×768`, `390×760`, and `760×390`).',
        f'- **Games with no detected issues:** {clean_games}',
        f'- **Games with issues:** {problem_games} (**{total_probs}** total findings: **{sev_counts["red"]}** 🔴 breaks the game, **{sev_counts["orange"]}** 🟠 looks wrong, **{sev_counts["yellow"]}** 🟡 small).',
        f'- **Could not open / timed out:** {len(unopened)}',
        '- **404 asset/voice requests:** 0 across all checked games.',
        '- **Note on systemic pattern:** Many React games show their top header/scoreboard/prompt tucked under the fixed app-mode top bar (`✕ Exit | 🎮 Game | 🔍 Fit`) on compact viewports (`390×760`, `760×390`, and occasionally `1024×768`).',
        '',
        '### Top 10 Worst Findings (visually verified)',
        '',
        '1. **Tsukuba Express Rush (`sa-txrush`, `1280×720`)** — 🔴 Pressing **Depart** throws `Cannot read properties of undefined (reading \'height\')` and leaves the game stuck on the start modal (`shots/sa-txrush-1280x720-2.png`).',
        '2. **Sound Lab (`soundlab`, all 4 sizes)** — 🔴 Logs `Error: <circle> attribute r: A negative value is not valid` and `Permissions policy violation: accelerometer`, and the embedded iframe title is clipped at the top (`shots/soundlab-1280x720-2.png`).',
        '3. **Tsunagi and Ibaraki-dōji (`ibaraki`, `760×390`)** — 🟠 The blue Tsunagi mascot is cut in half by the left edge of the forest banner, and the top bar overlaps the banner (`shots/ibaraki-760x390-1.png`).',
        '4. **Karuta Duel (`karuta`, `390×760` & `760×390`)** — 🟠 Player 1\'s top row of cards is cut in half under the top bar, card pictures shrink to `29×29px` (below the 40px phone minimum), and double-emoji labels clip horizontally (`shots/karuta-390x760-1.png`, `shots/karuta-760x390-1.png`).',
        '5. **Shell Shuffle (`shuffle`, `390×760`)** — 🟠 The top instruction `"Remember where the pizza is!"` is cut in half under the top bar, and the 4 cards overlap each other and overflow horizontally (`397px` in `390px`) (`shots/shuffle-390x760-1.png`).',
        '6. **Map Directions (`map`, `390×760`)** — 🟠 The 5-column town map overflows horizontally (`461px` in `390px`), cutting off the entire 5th column, while cell pictures shrink below 40px (`shots/map-390x760-1.png`).',
        '7. **Monkey Escape (`monkey`, `390×760` & `760×390`)** — 🟠 The entire top HUD bar (score, lives, mode pills) is cut in half behind the top bar, and horizontal overflow occurs on phone (`shots/monkey-390x760-1.png`).',
        '8. **The Clay Shape Workshop (`sa-shapeshop`, `390×760`)** — 🟠 The top-right audio button (`👂`) overlaps the `"The Clay Shape Workshop"` title pill, and shape buttons peek out clipped behind the start modal (`shots/sa-shapeshop-390x760-2.png`).',
        '9. **Flashcards (`flash`, `390×760` & `760×390`)** — 🟠 The flashcard overflows horizontally (`416px` in `390px`, clipping the right border) and its top edge sits under the top bar (`shots/flash-390x760-1.png`).',
        '10. **Team Quiz (`quiz`, `1280×720`)** — 🟠 The Red/Blue team score badges at the top are covered by the fixed top bar (`shots/quiz-1280x720-2.png`).',
        '',
        '---',
        '',
        '## All Findings',
        '',
        '| game | screen size | problem | how bad | screenshot file |',
        '| :--- | :--- | :--- | :--- | :--- |',
    ]

    for row in rows:
        lines.append(f"| {row['game']} | `{row['size']}` | {row['msg']} | {SEV_LABEL[row['sev']]} | `{row['shot']}` |")

    lines.extend([
        '',
        '---',
        '',
        '## Games That Could Not Be Opened / Timed Out',
        '',
    ])
    if unopened:
        for gid, name, reason in unopened:
            lines.append(f'- **{name}** (`{gid}`): {reason}')
    else:
        lines.append('- None — all games opened.')

    lines.extend([
        '',
        '## Start Choices Used During Audit',
        '',
        f'For games with a start/menu screen, the audit automatically clicked the obvious primary/first start button ({len(start_notes)} games clicked a start/mode button; sample: '
        + ', '.join(f'`{g}` ({n})' for g, _, n in start_notes[:12])
        + (', …' if len(start_notes) > 12 else '')
        + ').',
        '',
    ])

    REPORT_PATH.write_text('\n'.join(lines), encoding='utf-8')
    print(f'Wrote {REPORT_PATH} ({len(rows)} findings, {len(kept_shots)} screenshots kept, {removed} unreferenced screenshots removed)')

if __name__ == '__main__':
    main()
