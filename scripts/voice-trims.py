"""✂️ Find short voice clips that start with a click left from the carrier word "Next." ("t-hotel") and write
public/voice/trims.json (ms to skip; the app applies it only while the line is at the same pack + offset).
Run after uploading new packs:  python3 scripts/voice-trims.py      (needs ffmpeg + numpy)
A real h / f / s / vowel fades in; a clip that is loud in its first 2–4 ms and then drops by 8 dB has a click."""
import json, re, subprocess, numpy as np
IDX = json.load(open("public/voice/index.json")); D, P = IDX["lines"], IDX["packs"]
STOP = re.compile(r"^(c|k|p|t|b|d|g|q|x|j|ch|letter:)")  # these start with their own burst
SR, F = 24000, 48  # 2 ms frames
cache = {}
def pcm(i):
    if i not in cache:
        raw = subprocess.run(["ffmpeg", "-v", "quiet", "-i", "public/voice/" + P[i], "-f", "s16le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True).stdout
        cache[i] = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
    return cache[i]
def lv(a, i): f = a[i * F:(i + 1) * F]; return 20 * np.log10(np.sqrt(np.mean(f ** 2)) + 1e-6)
trims = {}
for k, L in D.items():
    if STOP.match(k) or len(k.split()) > 3: continue
    a = pcm(L[0])[int(L[1] * 24):int((L[1] + L[2]) * 24)]
    if len(a) < 24 * 60: continue
    l0 = max(lv(a, 0), lv(a, 1))
    if l0 <= -30: continue
    for i in range(2, 16):
        if lv(a, i) < l0 - 8: trims[k] = [L[0], L[1], i * 2]; break
json.dump({"about": "Dec 2026: ms to skip at the start of a clip (a click left from the carrier word 'Next.'). Used only while the line still sits at the same pack + offset, so a remade line ignores its old trim. Made by scripts/voice-trims.py.", "trims": trims},
          open("public/voice/trims.json", "w"), separators=(",", ":"))
print(len(trims), "clips trimmed:", ", ".join(sorted(trims)[:40]), "…")
