# Re-time parts of a sung take where Whisper lost track (10 s chunks, 12 s windows). Riddim Drum, Dec 2026.
import json, soundfile as sf, numpy as np
from scipy.signal import resample_poly
from faster_whisper import WhisperModel
m = WhisperModel("small.en", device="cpu", compute_type="int8")
L = json.load(open("/content/spec.json"))["lyrics"]
plain = " ".join(l for l in L.splitlines() if l and not l.startswith("["))
out = {}
for take, a0, a1 in ((1, 0, 36), (2, 70, 125)):
    a, sr = sf.read(f"/content/riddimdrum/take{take}.wav"); a = resample_poly(a.mean(1), 1, 3).astype(np.float32); sr = 16000
    words = []
    for s in np.arange(a0, a1, 10.0):
        seg = a[int(s * sr):int(min(a1, s + 12) * sr)]
        segs, _ = m.transcribe(seg, word_timestamps=True, beam_size=5, condition_on_previous_text=False, language="en", initial_prompt=plain[:600])
        for g in segs:
            for w in g.words:
                t = s + w.start
                if t < s + 10 or s + 10 >= a1: words.append({"w": w.word.strip(), "s": round(t, 2), "e": round(s + w.end, 2)})
    out[take] = words
    print(take, " ".join(f"{w['w']}@{w['s']}" for w in words))
json.dump(out, open("/content/fix.json", "w"))
