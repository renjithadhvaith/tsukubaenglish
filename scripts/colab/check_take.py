# Close "listen" to one sung take: Whisper on short overlapping windows, with NO lyric prompt (so it can't just echo the lyrics).
# Usage in Colab: TAKE=/content/squeeze/take1.wav python check_take.py  → prints what it hears in each window.
import os, numpy as np, soundfile as sf
from scipy.signal import resample_poly
from faster_whisper import WhisperModel
m = WhisperModel("medium.en", device="cuda", compute_type="float16")
a, sr = sf.read(os.environ["TAKE"]); a = a.mean(1) if a.ndim > 1 else a
a = resample_poly(a, 16000, sr).astype(np.float32); sr = 16000
for s in np.arange(0, len(a) / sr, 6.0):
    seg = a[int(s * sr):int((s + 8) * sr)]
    segs, _ = m.transcribe(seg, word_timestamps=True, beam_size=5, condition_on_previous_text=False, language="en", vad_filter=False)
    ws = [f"{w.word.strip()}@{s + w.start:.1f}" for g in segs for w in g.words]
    print(f"[{s:5.1f}] " + " ".join(ws), flush=True)
