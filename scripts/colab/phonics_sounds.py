# 🔤 Phonics sounds v2 (Dec 2026) — single letter sounds in the American voice (Kokoro af_heart), for Sky Lantern Night's
# "sound mode" (/h/ … /æ/ … /t/ … hat!). Run in Learning_Hub_Voices.ipynb after Step 2 (it uses `pipe`):
#   !wget -q -O phonics_sounds.py <raw url of this file>
#   %run -i phonics_sounds.py
#
# Phonics rules followed here:
#  • short vowels, brief and clear: a /æ/ (at), e /ɛ/ (egg), i /ɪ/ (it), o /ɑ/ (American "on"), u /ʌ/ (up)
#  • continuous sounds can be held: s /s/, m /m/, n /n/, f /f/ — never "suh", "muh", "fuh"
#  • stop sounds are crisp with NO vowel after them: /k/ /t/ /p/ are a burst of breath, /b/ /d/ /ɡ/ a short voiced pop;
#    h is a breath /h/; x is /ks/ (as at the end of "box"); c says /k/
# v1 cut sounds at the voice model's own phoneme boundaries; a listening check (Whisper can't judge single sounds, so
# formants and voicing were measured) showed those boundaries are too loose: "t" carried the next vowel ("ta"), "f" came
# out voiced, and the isolated /ɛ/ sat on top of /ɪ/. v2 finds every edge in the AUDIO itself:
#  • stops: from the release burst up to the first voiced frame of the vowel (unvoiced) or a 35 ms pop (voiced)
#  • f: the unvoiced hiss at the end of "if" / "off"
#  • vowels: made two ways (alone, and taken from a word); the one whose F1/F2 is nearest the American target is kept
import os, re, json, subprocess
import numpy as np, soundfile as sf, librosa

V = globals().get("AMERICAN_VOICE", "af_heart"); SPD = globals().get("SPEED", 0.9); SR = 24000
OUT = "/content/phonics"; os.makedirs(OUT, exist_ok=True)
vocab = pipe.model.vocab if hasattr(pipe, "model") and hasattr(pipe.model, "vocab") else None
HOP = int(0.005 * SR)                     # 5 ms analysis frames

def say(text):
    rs = list(pipe(text, voice=V, speed=SPD)); r = rs[0]
    audio = r.audio.detach().cpu().numpy() if hasattr(r.audio, "detach") else np.asarray(r.audio)
    dur = r.pred_dur.detach().cpu().numpy() if hasattr(r.pred_dur, "detach") else np.asarray(r.pred_dur)
    ph = "".join(c for c in r.phonemes if (vocab is None or c in vocab))
    spu = len(audio) / float(dur.sum()); cum = np.concatenate([[0], np.cumsum(dur)]) * spu
    after = ph.index(".") + 1             # everything after the carrier "Next."
    return audio.astype(np.float32), ph, cum, after

def analyse(y):
    rms = librosa.feature.rms(y=y, frame_length=HOP * 4, hop_length=HOP)[0]
    zcr = librosa.feature.zero_crossing_rate(y, frame_length=HOP * 4, hop_length=HOP)[0]
    f0, voiced, prob = librosa.pyin(y, fmin=110, fmax=520, sr=SR, frame_length=2048, hop_length=HOP)
    n = min(len(rms), len(zcr), len(voiced)); return rms[:n], zcr[:n], voiced[:n] & (prob[:n] > 0.4)

def finish(seg, name, kind, peak=0.7):
    seg = seg.astype(np.float32).copy()
    fi = int(0.004 * SR); fo = int({"stop": 0.008, "vowel": 0.04, "hold": 0.05}[kind] * SR)
    fo = min(fo, len(seg) // 3); fi = min(fi, len(seg) // 4)
    seg[:fi] *= np.linspace(0, 1, fi); seg[-fo:] *= np.linspace(1, 0, fo)
    seg = seg / (np.abs(seg).max() + 1e-9) * peak
    seg = np.concatenate([np.zeros(int(0.03 * SR), np.float32), seg, np.zeros(int(0.05 * SR), np.float32)])
    sf.write(f"{OUT}/{name}.wav", seg, SR)
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", f"{OUT}/{name}.wav", "-ac", "1", "-b:a", "64k", f"{OUT}/{name}.mp3"], check=True)
    return round((len(seg) / SR - 0.08) * 1000)

def word_start(y, rms):                   # the word after "Next.": first frame loud again after the pause
    quiet = rms < rms.max() * 0.03
    i = int(np.argmax(rms > rms.max() * 0.5))                  # inside "Next."
    while i < len(rms) and not quiet[i]: i += 1                # to its end
    while i < len(rms) and quiet[i]: i += 1                    # through the pause
    return i

def stop(name, text):
    y, ph, cum, after = say(text); rms, zcr, vo = analyse(y)
    ws = word_start(y, rms)
    v = ws + int(np.argmax(vo[ws:] & (rms[ws:] > rms.max() * 0.15)))   # first voiced, loud frame = the vowel
    if name in "bdg":                                          # voiced stop: a short pop, ending before the vowel steadies
        a, b = max(0, ws - 4), min(v + 7, ws + 14)
    else:                                                      # unvoiced stop / h: burst + breath, until the vowel
        a, b = max(0, ws - 2), v
    if b - a < 8: b = a + 8                                    # at least 40 ms
    return finish(y[a * HOP: b * HOP], name, "stop", 0.6), {"from": text, "ms": (b - a) * 5}

def coda(name, text, keep_ms):            # a sound at the END of a word: f in "if", ks in "box"
    y, ph, cum, after = say(text); rms, zcr, vo = analyse(y)
    ws = word_start(y, rms)
    vs = ws + int(np.argmax(vo[ws:]))                          # vowel starts
    ve = vs + int(np.argmax(~vo[vs:]))                         # vowel ends (voicing stops)
    loud = np.where(rms > rms.max() * 0.02)[0]; end = int(loud[-1]) + 1     # the last sound of the line (skips the silent k closure in box)
    b = min(end, ve + keep_ms // 5)
    return finish(y[ve * HOP: b * HOP], name, "hold"), {"from": text, "ms": (b - ve) * 5, "voiced_frames": int(vo[ve:b].sum())}

TARGET = {"a": (860, 2050), "e": (730, 2060), "i": (430, 2480), "o": (850, 1220), "u": (760, 1400)}   # American English, woman
def formants(seg):
    y = librosa.resample(seg.astype(float), orig_sr=SR, target_sr=10000); n = len(y)
    mid = y[int(n * 0.3): int(n * 0.7)]; mid = librosa.effects.preemphasis(mid) * np.hamming(len(mid))
    a = librosa.lpc(mid, order=12); rts = [x for x in np.roots(a) if np.imag(x) > 0.01]
    f = sorted((np.arctan2(np.imag(x), np.real(x)) * 10000 / (2 * np.pi), -10000 / np.pi * np.log(abs(x))) for x in rts)
    f = [fr for fr, bw in f if 250 < fr < 4000 and bw < 500]
    return f[:2] if len(f) >= 2 else [0, 0]
def vowel_from(y, ws, rms, vo):
    s = ws + int(np.argmax(vo[ws:] & (rms[ws:] > rms.max() * 0.25)))
    e = s
    while e < len(rms) and vo[e] and rms[e] > rms.max() * 0.25: e += 1
    return y[s * HOP: e * HOP]
def vowel(name, ipa, words):
    cands = []
    y, ph, cum, after = say(f"Next. [{name}](/ˈ{ipa}/)."); rms, zcr, vo = analyse(y)
    cands.append(("alone", vowel_from(y, word_start(y, rms), rms, vo)))
    for w in words:
        y, ph, cum, after = say(f"Next. {w}."); rms, zcr, vo = analyse(y)
        cands.append((w, vowel_from(y, word_start(y, rms), rms, vo)))
    t1, t2 = TARGET[name]; scored = []
    for src, seg in cands:
        if len(seg) < int(0.06 * SR): continue
        f1, f2 = formants(seg); d = ((f1 - t1) / t1) ** 2 + ((f2 - t2) / t2) ** 2
        scored.append((d, src, seg, round(f1), round(f2)))
    d, src, seg, f1, f2 = min(scored, key=lambda s: s[0])
    seg = seg[: int(0.32 * SR)]                                # short vowels stay short
    return finish(seg, name, "vowel"), {"from": src, "F1": f1, "F2": f2, "target": TARGET[name],
                                        "others": [(s[1], s[3], s[4]) for s in scored if s[1] != src]}

def hold(name, ipa):
    y, ph, cum, after = say(f"Next. [{name}](/{ipa * 3}/)."); rms, zcr, vo = analyse(y)
    ws = word_start(y, rms); e = ws + int(np.argmax(rms[ws:] < rms.max() * 0.03)) if np.any(rms[ws:] < rms.max() * 0.03) else len(rms)
    return finish(y[ws * HOP: e * HOP][: int(0.55 * SR)], name, "hold"), {"from": "alone", "voiced_frames": int(vo[ws:e].sum()), "frames": int(e - ws)}

report = {}
def run(name, fn, *a):
    try: ms, info = fn(name, *a); report[name] = {"ms": ms, **info}
    except Exception as e: report[name] = {"error": repr(e)}
for n, ipa, words in [("a", "æ", ["at", "apple"]), ("e", "ɛ", ["egg", "Ed"]), ("i", "ɪ", ["it", "in"]), ("o", "ɑ", ["on", "odd"]), ("u", "ʌ", ["up", "us"])]:
    run(n, vowel, ipa, words)
for n, ipa in [("s", "s"), ("m", "m"), ("n", "n")]: run(n, hold, ipa)
run("f", coda, "Next. if.", 380)
run("x", coda, "Next. box.", 300)
for n, w in [("k", "Next. cat."), ("t", "Next. top."), ("p", "Next. pig."), ("h", "Next. hat."), ("b", "Next. bed."), ("d", "Next. dog."), ("g", "Next. got.")]:
    run(n, stop, w)
json.dump(report, open(f"{OUT}/report.json", "w"), ensure_ascii=False, indent=1)
print(" | ".join(f"{k}:{v}" for k, v in report.items()))
try:
    from IPython.display import Audio, display, HTML
    for k in report:
        if "error" not in report[k]: display(HTML(f"<b>{k}</b>")); display(Audio(f"{OUT}/{k}.wav"))
except Exception: pass
