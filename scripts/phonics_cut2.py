# 🔤 Phonics sounds, part 2 (6 Dec 2026): the letters the first recordings did not have, cut straight out of words in the
# American voice pack (public/voice). Edges measured with Praat on these clips: where F1 rises into the vowel, or the hiss stops.
# l r z v are held (time-stretched); w y are glides; j is an affricate; q is /k/ + /w/. Usage: python scripts/phonics_cut2.py
import json, subprocess, numpy as np, soundfile as sf, librosa, warnings; warnings.filterwarnings('ignore')
SR = 24000; OUT = 'public/voice/phonics'
I = json.load(open('public/voice/index.json')); L, P = I['lines'], I['packs']; TR = json.load(open('public/voice/trims.json'))['trims']
def clip(w):
    l = L[w]; t = TR.get(w); cut = t[2] if t and t[0] == l[0] and t[1] == l[1] else 0
    raw = subprocess.run(['ffmpeg', '-v', 'quiet', '-ss', str((l[1] + cut) / 1000), '-t', str((l[2] - cut) / 1000), '-i', 'public/voice/' + P[l[0]], '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.float32).copy()
# sound: (word, start s, end s, kind, stretch-to seconds or None)   — times are inside the trimmed clip
CUTS = {
  'l': ('lion',  0.055, 0.108, 'hold', 0.26),
  'r': ('red',   0.052, 0.120, 'hold', 0.26),
  'w': ('water', 0.042, 0.100, 'glide', None),
  'y': ('yes',   0.058, 0.118, 'glide', None),
  'z': ('zoo',   0.022, 0.088, 'hold', 0.30),
  'v': ('van',   0.028, 0.058, 'hold', 0.24),
  'j': ('jump',  0.028, 0.086, 'stop', None),
}
def finish(seg, kind):
    fi = int(0.004 * SR); fo = min(int({'stop': 0.010, 'glide': 0.025, 'hold': 0.05}[kind] * SR), len(seg) // 3)
    seg[:fi] *= np.linspace(0, 1, fi); seg[-fo:] *= np.linspace(1, 0, fo)
    seg = seg / (np.abs(seg).max() + 1e-9) * (0.55 if kind == 'stop' else 0.6)
    return np.clip(seg, -0.95, 0.95)
made = {}
for name, (w, a, b, kind, stretch) in CUTS.items():
    y = clip(w); seg = y[int(a * SR):int(b * SR)].copy()
    if stretch: seg = librosa.effects.time_stretch(seg, rate=len(seg) / SR / stretch).astype(np.float32)
    made[name] = finish(seg, kind)
# this voice devoices /z/ everywhere (zoo, easy, busy, music): add the voice back. /z/ = the /s/-like hiss + a low buzz,
# here the /n/ hum low-passed below 400 Hz (only the voice's pitch and first harmonics are left), at the hiss's level
import scipy.signal as ss
nb, _ = librosa.load(f'{OUT}/n.mp3', sr=SR); nb = nb[int(0.03 * SR):]
bb, aa = ss.butter(4, 400 / (SR / 2))
def voiced(name, level):                               # z and v (both devoiced by this voice) get their buzz back
    x = made[name]; buzz = ss.filtfilt(bb, aa, np.resize(nb, len(x))).astype(np.float32) * np.linspace(0, 1, len(x)) ** 0.15
    y = x + buzz / (np.abs(buzz).max() + 1e-9) * level; fo = int(0.05 * SR); y[-fo:] *= np.linspace(1, 0, fo)
    made[name] = (y / (np.abs(y).max() + 1e-9) * 0.6).astype(np.float32)
voiced('z', 0.42); voiced('v', 0.6)
k, _ = librosa.load(f'{OUT}/k.mp3', sr=SR); k = k[int(0.02 * SR):]; k = k[:np.max(np.nonzero(np.abs(k) > 0.01)) + 1]
made['q'] = np.concatenate([k / (np.abs(k).max() + 1e-9) * 0.55, np.zeros(int(0.015 * SR), np.float32), made['w']])   # q says /kw/
for name, seg in made.items():
    seg = np.concatenate([np.zeros(int(0.02 * SR), np.float32), seg, np.zeros(int(0.04 * SR), np.float32)]).astype(np.float32)
    sf.write(f'/tmp/ph_{name}.wav', seg, SR)
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', f'/tmp/ph_{name}.wav', '-ac', '1', '-b:a', '64k', f'{OUT}/{name}.mp3'], check=True)
    print(name, f'{len(seg) / SR * 1000:.0f} ms')
