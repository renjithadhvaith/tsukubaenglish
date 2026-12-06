"""✂️ Find short voice clips that start with a click left from the carrier word "Next." ("t-hotel") and write
public/voice/trims.json (ms to skip; the app applies it only while the line is at the same pack + offset).
Run after uploading new packs:  python3 scripts/voice-trims.py      (needs ffmpeg + numpy)
A real h / f / s / vowel fades in; a clip that is loud in its first 2–4 ms and then drops by 8 dB has a click."""
import json, re, subprocess, numpy as np
IDX = json.load(open("public/voice/index.json")); D, P = IDX["lines"], IDX["packs"]
STOP = re.compile(r"^(c|k|p|t|b|d|g|q|x|j|ch|letter:)")  # these start with their own burst
SON = re.compile(r"^(m|n|l|r|w|y|a|e|i|o|u)(?!h)")  # these start with a voiced sound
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
    L2 = [lv(a, i) for i in range(min(60, len(a) // F))]
    # pattern 1: loud in the first 2–4 ms, then 8 dB quieter (the click sits right at the start: "t-hotel")
    l0 = max(L2[0], L2[1]); cut = 0
    if l0 > -30:
        for i in range(2, 16):
            if L2[i] < l0 - 8: cut = i * 2; break
    # pattern 2: a short bump in the first 30 ms, a dip at least 7 dB lower, then the word rises again ("t-help")
    if not cut and P[L[0]].startswith("redo-onsets"):  # only lines remade with the carrier2 notebook (Dec 3 2026) have this click
        for i in range(0, 15):
            if L2[i] < -34 or L2[i] < max(L2[max(0, i - 1):i + 2]): continue
            j = min(range(i + 1, i + 9), key=lambda x: L2[x]); m = L2[j]
            if L2[i] - m >= 7 and j < 22 and max(L2[j + 1:j + 31]) >= m + 6:
                cut = (j + 1) * 2; break
    # pattern 3 (Dec 5 2026, "mask" heard as "d-mask"): a word that starts with m n l r w y or a vowel never starts with hiss,
    # so a hiss in the first 30 ms, before any voice, is the click; m/n words skip on to the nasal hum (at most 26 ms more)
    if not cut and SON.match(k):
        fr = [a[i * F:(i + 1) * F] for i in range(40)]
        lvl = [lv(a, i) for i in range(40)]; zcr = [float((np.diff(np.sign(f)) != 0).mean()) for f in fr]
        first = next((i for i in range(40) if lvl[i] > -38), 99)
        hs = [i for i in range(20) if lvl[i] > -38 and zcr[i] > 0.25]
        if hs and hs[0] <= first + 1 and any(lvl[j] > -30 and zcr[j] < 0.12 for j in range(max(hs) + 1, 40)):
            end = max(hs) + 1; cut = end * 2
            if k[0] in "mn":
                for j in range(end, min(40, end + 13)):
                    sp = np.abs(np.fft.rfft(fr[j] * np.hanning(F), 256)); c = (sp * np.fft.rfftfreq(256, 1 / SR)).sum() / (sp.sum() + 1e-9)
                    if c < 700 and lvl[j] > -35: cut = j * 2; break
                else: cut = (end + 13) * 2
    if cut: trims[k] = [L[0], L[1], cut]
# Checked by hand (the click is too soft for the rules): word → ms
MANUAL = {"house": 20, "hello": 36, "green light go": 40, "watch the parade": 12}  # Dec 6 2026: Truck Play lines
for k, ms in MANUAL.items():
    if k in D: trims[k] = [D[k][0], D[k][1], ms]
json.dump({"about": "Dec 2026: ms to skip at the start of a clip (a click left from the carrier word 'Next.'). Used only while the line still sits at the same pack + offset, so a remade line ignores its old trim. Made by scripts/voice-trims.py.", "trims": trims},
          open("public/voice/trims.json", "w"), separators=(",", ":"))
print(len(trims), "clips trimmed:", ", ".join(sorted(trims)[:40]), "…")
