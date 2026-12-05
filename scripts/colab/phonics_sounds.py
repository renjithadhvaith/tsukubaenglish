# 🔤 Phonics sounds (Dec 2026) — single letter sounds in the American voice (Kokoro af_heart), for Sky Lantern Night's
# "sound mode" (/h/ … /æ/ … /t/ … hat!). Run in Learning_Hub_Voices.ipynb after Step 2 (it uses `pipe`):
#   !wget -q -O phonics_sounds.py <raw url of this file>
#   %run phonics_sounds.py
#
# Phonics rules followed here:
#  • short vowels are said briefly and clearly: a /æ/ (apple), e /ɛ/ (egg), i /ɪ/ (in), o /ɑ/ (American "hot"), u /ʌ/ (up)
#  • continuous sounds can be held: s /s/, m /m/, n /n/, f /f/ ("sss", "mmm") — never "suh", "muh"
#  • stop sounds are crisp, with NO added "uh": b /b/, c and k /k/, d /d/, g /ɡ/, p /p/, t /t/; h is a short breath /h/
#  • x says /ks/ (as at the end of "box"); c says /k/ (as in "cat")
# A voice can't say a crisp /b/ on its own (it adds "uh", or nothing). So the stops and h are cut out of a real word the
# voice says, at the model's own phoneme boundaries (pred_dur), the way a phonics teacher isolates the first sound.
# Every line is said after the carrier "Next." (the notebook's SHORT_LINE_FIX trick) and only our sound is kept.
import os, re, json, subprocess
import numpy as np, soundfile as sf

V = globals().get("AMERICAN_VOICE", "af_heart"); SPD = globals().get("SPEED", 0.9); SR = 24000
OUT = "/content/phonics"; os.makedirs(OUT, exist_ok=True)
vocab = pipe.model.vocab if hasattr(pipe, "model") and hasattr(pipe.model, "vocab") else None

# sound name → (text to say, which phonemes to keep: a regex on the phonemes AFTER the carrier, how to use it)
SOUNDS = {
    # vowels: the phoneme alone, inside the carrier
    "a": ("Next. [a](/ˈæ/).", "æ", "vowel"),
    "e": ("Next. [e](/ˈɛ/).", "ɛ", "vowel"),
    "i": ("Next. [i](/ˈɪ/).", "ɪ", "vowel"),
    "o": ("Next. [o](/ˈɑ/).", "ɑ", "vowel"),
    "u": ("Next. [u](/ˈʌ/).", "ʌ", "vowel"),
    # continuous consonants, held a little
    "s": ("Next. [s](/sss/).", "s+", "hold"),
    "m": ("Next. [m](/mmm/).", "m+", "hold"),
    "n": ("Next. [n](/nnn/).", "n+", "hold"),
    "f": ("Next. [f](/fff/).", "f+", "hold"),
    # stops and h: cut from the start of a real word (x from the end of "box")
    "k": ("Next. cat.", "k", "stop"),
    "t": ("Next. top.", "t", "stop"),
    "d": ("Next. dog.", "d", "stop"),
    "g": ("Next. got.", "ɡ", "stop"),
    "p": ("Next. pig.", "p", "stop"),
    "b": ("Next. bed.", "b", "stop"),
    "h": ("Next. hat.", "h", "stop"),
    "x": ("Next. box.", "ks", "stop"),
}

def say(text):
    rs = list(pipe(text, voice=V, speed=SPD))
    if len(rs) != 1: raise RuntimeError(f"{text!r}: expected one chunk, got {len(rs)}")
    r = rs[0]
    audio = r.audio.detach().cpu().numpy() if hasattr(r.audio, "detach") else np.asarray(r.audio)
    ph = r.phonemes
    dur = r.pred_dur.detach().cpu().numpy() if hasattr(r.pred_dur, "detach") else np.asarray(r.pred_dur)
    kept = [c for c in ph if (vocab is None or c in vocab)]          # the model only sees phonemes in its vocabulary
    if len(dur) != len(kept) + 2: raise RuntimeError(f"{text!r}: {len(dur)} durations for {len(kept)} phonemes")
    spu = len(audio) / float(dur.sum())                               # samples per duration unit (≈ 600 at 24 kHz)
    return audio, "".join(kept), dur, spu

def cut(name, text, pat, kind):
    audio, ph, dur, spu = say(text)
    start_from = ph.index(".") + 1                                    # skip the carrier "Next."
    m = re.compile(pat).search(ph, start_from)
    if not m: raise RuntimeError(f"{name}: {pat!r} not found in {ph!r}")
    cum = np.concatenate([[0], np.cumsum(dur)])
    a = int(cum[m.start() + 1] * spu); b = int(cum[m.end() + 1] * spu)   # +1: the first duration is the start token
    pad_in = int(0.012 * SR) if kind == "stop" else int(0.02 * SR)
    pad_out = int(0.03 * SR) if kind == "stop" else int(0.04 * SR)
    seg = audio[max(0, a - pad_in): min(len(audio), b + pad_out)].astype(np.float32)
    fi, fo = int(0.004 * SR), int((0.012 if kind == "stop" else 0.03) * SR)
    seg[:fi] *= np.linspace(0, 1, fi); seg[-fo:] *= np.linspace(1, 0, fo)
    seg = seg / (np.abs(seg).max() + 1e-9) * 0.7                      # same loudness for every sound (about -3 dB)
    seg = np.concatenate([np.zeros(int(0.03 * SR), np.float32), seg, np.zeros(int(0.05 * SR), np.float32)])
    wav = f"{OUT}/{name}.wav"; sf.write(wav, seg, SR)
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", wav, "-ac", "1", "-b:a", "64k", f"{OUT}/{name}.mp3"], check=True)
    core = (b - a) / SR
    return {"sound": name, "kind": kind, "text": text, "phonemes": ph, "kept": ph[m.start():m.end()], "core_ms": round(core * 1000), "spu": round(spu, 1)}

report = []
for name, (text, pat, kind) in SOUNDS.items():
    try: report.append(cut(name, text, pat, kind))
    except Exception as e: report.append({"sound": name, "error": str(e)})

# simple checks: sounds of each kind have sensible lengths (a stop is short, a held sound is long)
LIMITS = {"stop": (25, 220), "vowel": (70, 420), "hold": (150, 900)}
bad = [r for r in report if "error" in r or not (LIMITS[r["kind"]][0] <= r["core_ms"] <= LIMITS[r["kind"]][1])]
json.dump(report, open(f"{OUT}/report.json", "w"), ensure_ascii=False, indent=1)
for r in report: print(r)
print(f"\n✅ {len(report) - len(bad)} sounds made;  ⚠️ {len(bad)} to look at:", [r["sound"] for r in bad])
try:
    from IPython.display import Audio, display, HTML
    for r in report:
        if "error" not in r: display(HTML(f"<b>/{r['kept']}/</b> ({r['sound']})")); display(Audio(f"{OUT}/{r['sound']}.wav"))
except Exception: pass
