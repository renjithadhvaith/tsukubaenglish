#!/usr/bin/env python3
"""
🐶 Critter sounds generator  (python3 scripts/make-critter-sounds.py)

Makes ~180 short, cute, natural-ish sound clips for the tap-to-hear town characters:
  public/sfx/critters/<key>.mp3  +  public/sfx/critters/index.json

No internet, no samples: animals are built from a tiny "vocal tract" model (a buzzing source pushed through
moving vowel filters, like a real throat/mouth), objects from bells / noise / clicks.
Needs: python3, numpy, scipy, ffmpeg.

REAL RECORDINGS: any clip can be replaced by a real recording. Save it as public/sfx/critters/<key>.mp3
(same name, mono, under ~3 s) and the app plays yours instead. Run this script with --keep-existing
so it never overwrites a file you replaced:   python3 scripts/make-critter-sounds.py --keep-existing
"""
import json, os, subprocess, sys, tempfile, wave
import numpy as np
from scipy import signal

SR = 48000          # synthesis rate (exported at 24 kHz, same as the app's audio engine)
OUT_SR = 24000
rng = np.random.default_rng(2026)

# ------------------------------------------------------------------ basics
def N(d): return max(1, int(round(d * SR)))
def T(n): return np.arange(n) / SR
def noise(n): return rng.standard_normal(n)
def K(vals, n, geo=False):
    v = np.asarray(vals, float)
    if v.size == 1: return np.full(n, float(v[0]))
    x = np.linspace(0, 1, v.size); xi = np.linspace(0, 1, n)
    return np.exp(np.interp(xi, x, np.log(v))) if geo else np.interp(xi, x, v)
def _sos(kind, fc, o):
    return signal.butter(o, fc, kind, fs=SR, output='sos')
def lp(x, fc, o=2): return signal.sosfilt(_sos('low', min(fc, SR / 2 - 200), o), x)
def hp(x, fc, o=2): return signal.sosfilt(_sos('high', fc, o), x)
def bp(x, lo, hi, o=2): return signal.sosfilt(_sos('band', [lo, min(hi, SR / 2 - 200)], o), x)
def lpn(n, fc):
    x = lp(noise(n), fc, 2); return x / (np.std(x) + 1e-9)
def dec(n, tau): return np.exp(-T(n) / tau)
def ar(n, a=0.01, r=0.05):
    e = np.ones(n); na = min(N(a), n // 2); nr = min(N(r), n // 2)
    if na > 1: e[:na] = np.linspace(0, 1, na)
    if nr > 1: e[-nr:] *= np.linspace(1, 0, nr)
    return e
def rms(x): return float(np.sqrt(np.mean(x ** 2)) + 1e-12)
def nrm(x): return x / rms(x)
def osc(f, kind='sine'):
    ph = np.cumsum(f) / SR
    if kind == 'sine': return np.sin(2 * np.pi * ph)
    if kind == 'saw': return 2 * (ph % 1) - 1
    if kind == 'square': return np.where((ph % 1) < 0.5, 1.0, -1.0)
    if kind == 'tri': return 2 * np.abs(2 * (ph % 1) - 1) - 1
def mix(parts, total=None):
    L = max(N(t0) + len(s) for t0, s in parts)
    out = np.zeros(N(total) if total else L)
    for t0, s in parts:
        i = N(t0); e = min(len(out), i + len(s))
        if e > i: out[i:e] += s[:e - i]
    return out

def reson(x, F, bw):
    """moving 2-pole resonator (unity peak gain); F = Hz (number or per-sample array)"""
    n = len(x); F = np.broadcast_to(np.asarray(F, float), (n,))
    y = np.zeros(n); zi = np.zeros(2); B = 64
    for i in range(0, n, B):
        f = float(np.clip(F[min(i + B // 2, n - 1)], 60, SR / 2 - 600))
        r = np.exp(-np.pi * bw / SR); th = 2 * np.pi * f / SR
        y[i:i + B], zi = signal.lfilter([(1 - r * r) * np.sin(th)], [1, -2 * r * np.cos(th), r * r], x[i:i + B], zi=zi)
    return y

# ------------------------------------------------------------------ the "throat": source + vowel filters
V = dict(a=(800, 1250, 2600), o=(500, 900, 2500), u=(320, 800, 2400), i=(300, 2300, 3000), e=(520, 1900, 2600),
         ae=(780, 1700, 2500), er=(480, 1350, 1700), m=(260, 900, 2200), ng=(280, 1000, 2300))
def F3(*names, scale=1.0):
    return [[V[n][k] * scale for n in names] for k in range(3)]

def voice(dur, f0, forms, bw=(90, 120, 170), amps=(1, .7, .4), vib=None, jit=0.005, breath=0.0, am=None,
          tilt=4500, env=None, extra_low=0.0):
    n = dur if isinstance(dur, int) else N(dur); t = T(n)
    f = K(f0, n, geo=True)
    if vib: f = f * (1 + vib[1] * np.sin(2 * np.pi * vib[0] * t))
    if jit: f = f * (1 + jit * lpn(n, 40))
    x = lp(2 * ((np.cumsum(f) / SR) % 1) - 1, tilt, 1)
    if breath: x = x * (1 - breath) + breath * 0.6 * bp(noise(n), 600, 7000)
    y = sum(amps[k] * reson(x, K(forms[k], n), bw[k]) for k in range(len(forms)))
    if extra_low: y = y + extra_low * lp(x, 350, 2)
    y = nrm(y)
    if am: y = y * (1 - am[1] + am[1] * (0.5 + 0.5 * np.sin(2 * np.pi * am[0] * t)))
    return y * (env if env is not None else ar(n, 0.015, 0.05))

def burst(dur, lo, hi, tau, level=1.0):
    n = N(dur); return level * nrm(bp(noise(n), lo, hi)) * dec(n, tau) * ar(n, 0.001, 0.003)

# ------------------------------------------------------------------ instruments / metal / clicks
def bell(f, dur, ratios=(0.5, 1, 1.19, 1.56, 2, 2.51, 3.0, 4.1), amps=(.5, 1, .45, .5, .35, .25, .15, .1), tau=0.8):
    n = N(dur); t = T(n); y = np.zeros(n)
    for r, a in zip(ratios, amps):
        y += a * np.sin(2 * np.pi * f * r * t + rng.uniform(0, 6.28)) * np.exp(-t / (tau / (1 + 0.35 * r)))
    return nrm(y) * ar(n, 0.0005, 0.02)
def piano(f, dur=0.5, gain=1.0):
    n = N(dur); t = T(n); y = np.zeros(n)
    for k, a in enumerate((1, .7, .4, .22, .12, .07), 1):
        y += a * np.sin(2 * np.pi * f * k * (1 + 0.0004 * k * k) * t) * np.exp(-t / (0.9 / (0.6 + 0.5 * k)))
    y = nrm(y) * ar(n, 0.002, 0.04)
    return gain * (y + 0.25 * lp(noise(n), 1500) * dec(n, 0.012))
def xylo(f, dur=0.3):
    n = N(dur); t = T(n)
    return nrm(np.sin(2 * np.pi * f * t) * np.exp(-t / 0.16) + 0.35 * np.sin(2 * np.pi * f * 3.9 * t) * np.exp(-t / 0.04)) * ar(n, 0.0005, 0.03)
def pluck(f, dur=0.8):
    n = N(dur); t = T(n); y = np.zeros(n)
    for k in range(1, 12): y += (1 / k) * np.sin(2 * np.pi * f * k * t + rng.uniform(0, 6)) * np.exp(-t / (0.9 / (0.5 + 0.55 * k)))
    return nrm(y) * ar(n, 0.001, 0.06)
def brass(f, dur, vibr=True, f_from=None):
    n = N(dur); t = T(n); ff = K([f_from or f, f], n) if f_from else np.full(n, f)
    if vibr: ff = ff * (1 + 0.012 * np.sin(2 * np.pi * 5.5 * t) * np.minimum(1, t / 0.25))
    x = osc(ff, 'saw'); y = lp(x, 1400, 2) * 0.7 + lp(x, 3500, 2) * 0.5 * np.minimum(1, t / 0.08)
    return nrm(y) * ar(n, 0.025, 0.09)
def violin(f, dur, f_from=None):
    n = N(dur); t = T(n); ff = K([f_from or f * 0.97, f], n) * (1 + 0.009 * np.sin(2 * np.pi * 5.6 * t) * np.minimum(1, t / 0.2))
    x = osc(ff, 'saw'); y = reson(x, 500, 150) + 0.8 * reson(x, 1500, 300) + 0.4 * reson(x, 3000, 500)
    return nrm(y) * ar(n, 0.09, 0.12)
def flute(f, dur):
    n = N(dur); t = T(n); ff = f * (1 + 0.006 * np.sin(2 * np.pi * 5 * t) * np.minimum(1, t / 0.15))
    y = np.sin(2 * np.pi * np.cumsum(ff) / SR) + 0.12 * np.sin(4 * np.pi * np.cumsum(ff) / SR) + 0.05 * bp(noise(n), 2500, 6000)
    return nrm(y) * ar(n, 0.02, 0.05)
def click(lo=2000, hi=6000, tau=0.006, tone=None, dur=0.05):
    n = N(dur); y = nrm(bp(noise(n), lo, hi)) * dec(n, tau)
    if tone: y = y + 0.8 * np.sin(2 * np.pi * tone * T(n)) * dec(n, tau * 1.6)
    return y * ar(n, 0.0003, 0.004)
def thump(f0=160, f1=60, dur=0.25, tau=0.07):
    n = N(dur); return np.sin(2 * np.pi * np.cumsum(K([f0, f1], n, True)) / SR) * dec(n, tau) * ar(n, 0.001, 0.01)
def sweep(f0, f1, dur, kind='sine', harm=0.0, vib=None):
    n = N(dur); f = K([f0, f1], n, True)
    if vib: f = f * (1 + vib[1] * np.sin(2 * np.pi * vib[0] * T(n)))
    y = osc(f, kind)
    if harm: y = y + harm * osc(2 * f, 'sine')
    return y
def chirp_bird(pts, dur, harm=0.25):
    n = N(dur); f = K(pts, n); ph = np.cumsum(f) / SR
    return (np.sin(2 * np.pi * ph) + harm * np.sin(4 * np.pi * ph)) * ar(n, 0.008, 0.02) * np.hanning(n) ** 0.5

# ------------------------------------------------------------------ the sounds (each returns a SR-rate array)
S = {}      # key -> function
META = {}   # key -> (label, category)
def snd(key, label, cat):
    def deco(fn): S[key] = fn; META[key] = (label, cat); return fn
    return deco

def bark(f0, F, dur=0.22, rough=0.22):
    n = N(dur); t = T(n)
    v = voice(dur, f0, F, bw=(110, 130, 180), amps=(1, .8, .4), am=(75, rough), breath=0.14, tilt=5200, extra_low=0.35,
              env=np.minimum(1, t / 0.006) * np.exp(-t / (dur * 0.42)) * ar(n, 0.001, 0.03))
    return v + np.pad(0.35 * burst(0.05, 900, 3500, 0.02), (0, max(0, n - N(0.05))))[:n]

# ---- animals
@snd('dog', 'Woof woof! (dog)', 'animal')
def _():
    F = [[450, 740, 620], [900, 1150, 1000], [2500, 2500, 2500]]
    return mix([(0, bark([430, 350, 240], F)), (0.26, bark([450, 370, 250], F, 0.24))]) 
@snd('puppy', 'Yip yip! (puppy)', 'animal')
def _():
    F = [[600, 800, 700], [1700, 1900, 1800], [2800, 2800, 2800]]
    return mix([(i * 0.17, bark([900 + i * 80, 1150 + i * 80, 800], F, 0.11, 0.1)) for i in range(3)])
@snd('cat', 'Meow! (cat)', 'animal')
def _():
    return voice(0.78, [480, 620, 720, 660, 430], [[330, 520, 850, 720, 450], [2300, 2100, 1500, 1250, 1000], [3000, 2900, 2700, 2600, 2500]],
                 bw=(90, 130, 200), vib=(6, 0.018), breath=0.07, tilt=3800, env=ar(N(0.78), 0.07, 0.2) * np.hanning(N(0.78)) ** 0.35)
@snd('kitten', 'Mew mew! (kitten)', 'animal')
def _():
    a = voice(0.34, [850, 1100, 920], [[380, 700, 480], [2600, 2200, 1500], [3300, 3100, 2800]], vib=(7, 0.02), breath=0.08, tilt=4200, env=ar(N(0.34), 0.05, 0.12))
    return mix([(0, a), (0.42, 0.85 * voice(0.3, [800, 1050, 880], [[380, 700, 480], [2600, 2200, 1500], [3300, 3100, 2800]], vib=(7, 0.02), breath=0.08, env=ar(N(0.3), 0.05, 0.12)))])
@snd('cow', 'Moooo! (cow)', 'animal')
def _():
    n = N(1.55)
    return voice(1.55, [118, 140, 152, 138, 100], [[300, 420, 450, 410, 320], [700, 800, 760, 720, 620], [2300, 2300, 2300, 2300, 2200]],
                 bw=(80, 110, 170), vib=(5, 0.014), breath=0.05, am=(30, 0.12), tilt=3000, extra_low=0.5, env=ar(n, 0.18, 0.35))
@snd('pig', 'Oink oink! (pig)', 'animal')
def _():
    def oink(sc, d):
        n = N(d)
        return voice(d, [240 * sc, 170 * sc, 120 * sc, 105 * sc], [[560, 480, 330, 300], [1000, 1500, 1300, 1200], [2500, 2500, 2400, 2300]],
                     bw=(100, 150, 200), jit=0.05, am=(65, 0.45), breath=0.1, env=ar(n, 0.01, 0.06) * dec(n, 0.4))
    return mix([(0, oink(1.0, 0.36)), (0.5, oink(1.12, 0.32))])
@snd('lion', 'Roar! (lion)', 'animal')
def _():
    n = N(1.5)
    return voice(1.5, [100, 150, 125, 90, 62], [[550, 800, 700, 600, 500], [900, 1200, 1000, 900, 800], [2400, 2400, 2400, 2400, 2400]],
                 bw=(140, 200, 300), am=(42, 0.55), breath=0.35, jit=0.04, tilt=2600, extra_low=0.7, env=ar(n, 0.1, 0.5) * (0.6 + 0.4 * np.hanning(n)))
@snd('tiger', 'Rawr! (tiger)', 'animal')
def _():
    n = N(0.9)
    return voice(0.9, [210, 190, 150, 105], [[420, 800, 700, 520], [1300, 1100, 1000, 900], [1800, 2400, 2400, 2400]], bw=(120, 180, 250),
                 am=(48, 0.5), breath=0.28, jit=0.035, extra_low=0.6, env=ar(n, 0.08, 0.3))
@snd('horse', 'Neigh! (horse)', 'animal')
def _():
    n = N(1.55); t = T(n)
    v = voice(1.3, [650, 1050, 1250, 950, 640, 440, 380], [[700, 900, 900, 800, 700, 600, 550], [1500, 1700, 1700, 1500, 1300, 1200, 1100], [2800] * 7],
              bw=(120, 160, 220), vib=(17, 0.06), breath=0.15, am=(17, 0.25), env=ar(N(1.3), 0.04, 0.25))
    brr = lp(noise(N(0.4)), 900) * (0.5 + 0.5 * np.sin(2 * np.pi * 26 * T(N(0.4)))) * ar(N(0.4), 0.03, 0.15) * 0.6
    return mix([(0, v), (1.2, nrm(brr) * 0.5)])
@snd('sheep', 'Baa baa! (sheep)', 'animal')
def _():
    def baa(f, d):
        n = N(d); return voice(d, [f, f * 1.1, f * 0.95], [[800, 850, 700], [1300, 1350, 1200], [2500] * 3], bw=(110, 150, 220), vib=(27, 0.07),
                               am=(27, 0.35), breath=0.1, tilt=3500, env=ar(n, 0.05, 0.1))
    return mix([(0, baa(340, 0.85)), (1.0, baa(370, 0.65))])
@snd('goat', 'Meh-eh-eh! (goat)', 'animal')
def _():
    n = N(0.85)
    return voice(0.85, [520, 560, 500, 430], [[700, 750, 650, 600], [1500, 1550, 1400, 1300], [2600] * 4], bw=(100, 150, 220), vib=(34, 0.09),
                 am=(34, 0.45), breath=0.1, env=ar(n, 0.04, 0.15))
@snd('mouse', 'Squeak squeak! (mouse)', 'animal')
def _():
    def sq(f, d): n = N(d); return sweep(f, f * 1.25, d, harm=0.3, vib=(40, 0.02)) * ar(n, 0.004, 0.04) * np.hanning(n) ** 0.4
    return mix([(0, sq(2900, 0.1)), (0.17, sq(3100, 0.09)), (0.5, sq(3300, 0.13))])
@snd('monkey', 'Ooh ooh ah ah! (monkey)', 'animal')
def _():
    def sy(vw, f, d):
        n = N(d); return voice(d, f, [[V[vw][k]] * 2 for k in range(3)], vib=(8, 0.02), breath=0.1, env=ar(n, 0.02, 0.05) * np.hanning(n) ** 0.3)
    return mix([(0, sy('u', [350, 540], 0.2)), (0.26, sy('u', [380, 580], 0.2)), (0.62, sy('a', [700, 520], 0.2)), (0.88, sy('a', [760, 560], 0.24))])
@snd('bee', 'Bzzzz! (bee)', 'animal')
def _():
    n = N(1.3); t = T(n)
    f = 205 * (1 + 0.05 * np.sin(2 * np.pi * 6 * t) + 0.02 * lpn(n, 12)) * K([1.1, 1.0, 0.9], n)
    x = osc(f, 'saw'); y = reson(x, 900, 200) + 0.7 * reson(x, 1800, 300) + 0.3 * reson(x, 3500, 400)
    return nrm(y) * (0.8 + 0.2 * np.sin(2 * np.pi * 150 * t)) * np.sin(np.pi * np.linspace(0, 1, n)) ** 0.6 * ar(n, 0.1, 0.2)
@snd('snake', 'Sssss! (snake)', 'animal')
def _():
    n = N(1.2); t = T(n)
    h = nrm(bp(noise(n), 3500, 9500)) * (0.8 + 0.2 * np.sin(2 * np.pi * 13 * t)) * ar(n, 0.18, 0.4)
    rat = np.zeros(N(0.5))
    for i in range(18): rat = mix([(0, rat), (i * 0.026, burst(0.012, 4000, 9000, 0.004))])
    return mix([(0, h * 0.9), (0.85, rat * 0.5)])
@snd('elephant', 'Paoooo! (elephant)', 'animal')
def _():
    n = N(1.35)
    return voice(1.35, [340, 470, 640, 620, 520, 380], [[600, 800, 900, 800, 700, 600], [1200, 1400, 1500, 1400, 1200, 1100], [2200] * 6], bw=(150, 220, 300),
                 vib=(7, 0.03), am=(62, 0.22), breath=0.18, tilt=7000, env=ar(n, 0.07, 0.4))
@snd('rooster', 'Cock-a-doodle-doo! (rooster)', 'animal')
def _():
    def sy(f, F, d, vib=None, a=0.01, r=0.05):
        n = N(d); return voice(d, f, F, vib=vib, breath=0.06, env=ar(n, a, r) * np.hanning(n) ** 0.2)
    parts = [
        (0.00, sy([520, 600], F3('o', 'o'), 0.15)),
        (0.17, sy([700, 780], F3('a', 'a'), 0.09)),
        (0.30, sy([800, 1000], F3('u', 'i'), 0.30, vib=(14, 0.05))),
        (0.62, sy([1000, 1040], F3('o', 'o'), 0.11)),
        (0.78, sy([1050, 980, 800, 560, 420], F3('u', 'o', 'o', 'u', 'u'), 0.85, vib=(8, 0.03), a=0.03, r=0.25)),
    ]
    return mix(parts)
@snd('chicken', 'Cluck cluck! (chicken)', 'animal')
def _():
    def ck(f, d): n = N(d); return voice(d, [f, f * 0.65], [[700, 520], [1300, 1000], [2500, 2400]], bw=(120, 150, 200), jit=0.03, breath=0.1, env=ar(n, 0.004, 0.02) * dec(n, 0.05))
    big = voice(0.4, [440, 540, 400], F3('ae', 'ae', 'e'), am=(80, 0.3), jit=0.03, breath=0.1, env=ar(N(0.4), 0.02, 0.1))
    return mix([(0, ck(380, 0.09)), (0.14, ck(400, 0.09)), (0.28, ck(390, 0.09)), (0.46, big)])
@snd('duck', 'Quack quack! (duck)', 'animal')
def _():
    def qk(f, d):
        n = N(d); return voice(d, [f, f * 0.8], [[900, 800], [1700, 1500], [2700, 2600]], bw=(70, 90, 140), am=(95, 0.35), breath=0.12, tilt=6000,
                               env=ar(n, 0.005, 0.04) * dec(n, 0.16))
    return mix([(0, qk(340, 0.2)), (0.28, qk(310, 0.2)), (0.56, qk(290, 0.24))])
@snd('frog', 'Ribbit! (frog)', 'animal')
def _():
    def rib(sc):
        a = voice(0.14, [110 * sc, 150 * sc], [[450, 600], [1000, 1400], [2400, 2400]], bw=(100, 150, 200), am=(80, 0.7), jit=0.03, env=ar(N(0.14), 0.01, 0.03))
        b = voice(0.2, [150 * sc, 180 * sc, 140 * sc], [[600, 450, 400], [1500, 2000, 1900], [2600] * 3], bw=(100, 150, 200), am=(70, 0.6), jit=0.03, env=ar(N(0.2), 0.01, 0.07))
        return mix([(0, a), (0.17, b)])
    return mix([(0, rib(1.0)), (0.55, rib(1.12))])
@snd('bird', 'Tweet tweet! (bird)', 'animal')
def _():
    return mix([(0, chirp_bird([3200, 4600, 3900], 0.12)), (0.17, chirp_bird([3400, 4900, 4000], 0.11)), (0.40, chirp_bird([3000, 4200, 3600, 4400], 0.2)),
                (0.66, chirp_bird([3300, 4700, 3800], 0.12)), (0.82, chirp_bird([3500, 5000, 4100], 0.12))])
@snd('owl', 'Hoo hoo! (owl)', 'animal')
def _():
    def hoo(f, d): n = N(d); return voice(d, [f, f * 1.08, f * 0.92], [[320, 340, 300], [700, 720, 680], [2400] * 3], bw=(60, 100, 160), breath=0.15, tilt=2200, env=ar(n, 0.07, 0.12))
    return mix([(0, hoo(340, 0.5)), (0.75, hoo(330, 0.28)), (1.1, hoo(320, 0.4))])
@snd('fox', 'Yap yap! Wooo! (fox)', 'animal')
def _():
    F = [[650, 800, 700], [1500, 1800, 1600], [2700] * 3]
    w = voice(0.6, [430, 760, 700, 520], [[330, 420, 420, 360], [700, 800, 800, 700], [2400] * 4], breath=0.1, vib=(6, 0.02), env=ar(N(0.6), 0.06, 0.2))
    return mix([(0, bark([760, 980, 700], F, 0.12, 0.1)), (0.18, bark([800, 1020, 720], F, 0.12, 0.1)), (0.55, w)])
@snd('bear', 'Grrr! (bear)', 'animal')
def _():
    n = N(1.0)
    return voice(1.0, [110, 100, 90, 78], [[500, 600, 550, 450], [900, 1000, 900, 800], [2400] * 4], bw=(150, 200, 300), am=(52, 0.5), breath=0.26, jit=0.04, tilt=2500, extra_low=0.8, env=ar(n, 0.12, 0.35))
@snd('wolf', 'Aoooo! (wolf)', 'animal')
def _():
    n = N(2.2); t = T(n)
    return voice(2.2, [280, 520, 650, 650, 600, 480, 330], [[340, 380, 400, 420, 420, 400, 380], [700, 760, 820, 860, 860, 800, 740], [2400] * 7], bw=(60, 100, 160),
                 vib=(5.5, 0.018), breath=0.1, tilt=3000, env=ar(n, 0.3, 0.7))
@snd('dolphin', 'Eee-eee-click! (dolphin)', 'animal')
def _():
    w = lambda a, b, c, d: sweep(a, b, d, harm=0.15, vib=(25, 0.01)) * ar(N(d), 0.01, 0.05) * np.hanning(N(d)) ** 0.3
    cl = mix([(i * 0.035, click(2500, 9000, 0.004, dur=0.02)) for i in range(10)])
    return mix([(0, w(2500, 6000, 0, 0.32)), (0.38, w(5800, 3000, 0, 0.28)), (0.75, 0.6 * cl), (1.15, w(2800, 6200, 0, 0.3))])
@snd('whale', 'Whale song (whale)', 'animal')
def _():
    n = N(2.6)
    a = voice(1.3, [150, 360, 280, 170], [[300, 420, 380, 320], [600, 780, 700, 650], [1200] * 4], bw=(50, 80, 120), vib=(3.2, 0.05), breath=0.03, tilt=1500, env=ar(N(1.3), 0.25, 0.4))
    b = voice(1.0, [380, 220, 330, 200], [[300, 380, 340, 300], [700, 640, 700, 620], [1200] * 4], bw=(50, 80, 120), vib=(3.5, 0.06), breath=0.03, tilt=1500, env=ar(N(1.0), 0.2, 0.4))
    return mix([(0, a), (1.4, b)])
@snd('seal', 'Arf arf! (seal)', 'animal')
def _():
    F = [[600, 850, 700], [1100, 1300, 1100], [2400] * 3]
    return mix([(i * 0.3, bark([300 - i * 10, 250, 170], F, 0.2, 0.5)) for i in range(3)])
@snd('crow', 'Caw caw! (crow)', 'animal')
def _():
    def caw(f, d):
        n = N(d); return voice(d, [f, f * 0.95, f * 0.7], [[900, 950, 800], [1400, 1500, 1300], [2600] * 3], bw=(110, 150, 220), am=(120, 0.5), breath=0.28, tilt=5500, env=ar(n, 0.01, 0.1) * np.hanning(n) ** 0.4)
    return mix([(0, caw(560, 0.34)), (0.5, caw(540, 0.34)), (1.0, caw(520, 0.4))])
@snd('dove', 'Hoo-hoo-hoo (dove)', 'animal')
def _():
    def coo(f, d): n = N(d); return voice(d, [f, f * 1.25, f * 1.1, f * 0.9], [[320, 340, 330, 310], [700, 730, 710, 690], [2400] * 4], bw=(60, 100, 150), breath=0.12, tilt=2200, env=ar(n, 0.07, 0.1))
    return mix([(0, coo(330, 0.28)), (0.34, coo(380, 0.5)), (0.95, coo(330, 0.3))])
@snd('cricket', 'Chirp chirp (cricket)', 'animal')
def _():
    n = N(1.4); t = T(n); y = np.zeros(n)
    for c in range(4):
        for p in range(3):
            i = N(c * 0.3 + p * 0.032); m = N(0.02)
            y[i:i + m] += np.sin(2 * np.pi * 4400 * T(m)) * np.hanning(m) + 0.3 * np.sin(2 * np.pi * 8800 * T(m)) * np.hanning(m)
    return y
@snd('donkey', 'Hee-haw! (donkey)', 'animal')
def _():
    hee = voice(0.55, [380, 700, 900, 980], F3('i', 'e', 'e', 'e'), am=(40, 0.3), breath=0.2, tilt=6000, env=ar(N(0.55), 0.03, 0.05))
    haw = voice(0.6, [900, 640, 420, 300], F3('a', 'a', 'o', 'o'), am=(36, 0.35), breath=0.15, env=ar(N(0.6), 0.02, 0.2))
    return mix([(0, hee), (0.55, haw), (1.3, 0.8 * hee), (1.85, 0.8 * haw)])
@snd('turkey', 'Gobble gobble! (turkey)', 'animal')
def _():
    n = N(1.1); t = T(n)
    return voice(1.1, [780, 700, 620, 500], [[700, 800, 600, 550], [1300, 1400, 1200, 1100], [2500] * 4], bw=(100, 150, 220), vib=(22, 0.14), am=(22, 0.6), breath=0.1, env=ar(n, 0.02, 0.2))
@snd('penguin', 'Honk honk! (penguin)', 'animal')
def _():
    def hk(f, d): n = N(d); return voice(d, [f, f * 1.3, f * 1.1], [[900, 1000, 950], [1500, 1600, 1500], [2700] * 3], am=(55, 0.25), breath=0.12, tilt=5000, env=ar(n, 0.02, 0.07))
    return mix([(0, hk(460, 0.3)), (0.4, hk(500, 0.36))])
@snd('rabbit', 'Thump thump! (rabbit)', 'animal')
def _():
    sq = sweep(3200, 3900, 0.08, harm=0.3) * ar(N(0.08), 0.004, 0.03)
    return mix([(0, thump(110, 55, 0.2, 0.06)), (0.18, thump(100, 50, 0.2, 0.06)), (0.52, 0.5 * sq)])
@snd('giraffe', 'Hmm-hmm (giraffe)', 'animal')
def _():
    def hm(d): n = N(d); return voice(d, [120, 140, 120], [[260, 320, 280], [900, 950, 900], [2200] * 3], bw=(70, 120, 180), vib=(5, 0.02), tilt=1800, env=ar(n, 0.1, 0.15))
    leaf = nrm(bp(noise(N(0.5)), 2000, 7000)) * (0.5 + 0.5 * lpn(N(0.5), 20)) * 0.25 * ar(N(0.5), 0.1, 0.2)
    return mix([(0, hm(0.5)), (0.65, hm(0.5)), (1.3, leaf)])
@snd('camel', 'Bleh-uh (camel)', 'animal')
def _():
    def gr(f, d): n = N(d); return voice(d, [f, f * 0.8, f * 0.65], F3('e', 'a', 'o'), am=(34, 0.55), jit=0.05, breath=0.2, env=ar(n, 0.03, 0.15))
    return mix([(0, gr(160, 0.6)), (0.8, gr(150, 0.7))])
@snd('croc', 'Growl & CHOMP! (crocodile)', 'animal')
def _():
    g = voice(0.6, [90, 80, 70], [[450, 500, 450], [850, 900, 800], [2300] * 3], bw=(130, 180, 260), am=(40, 0.5), breath=0.3, extra_low=0.8, env=ar(N(0.6), 0.1, 0.2))
    ch = mix([(0, click(700, 3000, 0.03, tone=300, dur=0.12)), (0.03, thump(180, 70, 0.15, 0.04) * 0.6)])
    return mix([(0, g), (0.75, ch), (1.05, 0.8 * ch)])
@snd('shark', 'Swoosh, CHOMP! (shark)', 'animal')
def _():
    sw = nrm(bp(noise(N(0.6)), 300, 3500)) * np.sin(np.pi * np.linspace(0, 1, N(0.6))) ** 2
    ch = mix([(0, click(700, 3000, 0.03, tone=300, dur=0.12)), (0.03, thump(180, 70, 0.15, 0.04) * 0.6)])
    return mix([(0, 0.5 * sw), (0.55, ch), (0.8, 0.8 * ch)])
@snd('bubbles', 'Blub blub blub! (fish)', 'animal')
def _():
    parts = []
    for i, f in enumerate([380, 520, 450, 640, 560, 760]):
        d = 0.09; n = N(d); parts.append((i * 0.13 + rng.uniform(0, 0.02), sweep(f, f * 2.2, d) * dec(n, 0.045) * ar(n, 0.002, 0.02)))
    return mix(parts)
@snd('crab', 'Snip snip! (crab)', 'animal')
def _():
    return mix([(i * 0.09 + (0.12 if i > 3 else 0), click(2500, 7000, 0.004, tone=2600 + 150 * (i % 2), dur=0.03)) for i in range(8)])
@snd('butterfly', 'Flutter~ ✨ (butterfly)', 'animal')
def _():
    n = N(1.2); t = T(n)
    fl = nrm(lp(noise(n), 600)) * (0.5 + 0.5 * np.sin(2 * np.pi * 11 * t)) ** 2 * 0.25 * ar(n, 0.2, 0.3)
    tw = mix([(0.3 + i * 0.1, bell(f, 0.5, ratios=(1, 2.01, 3.0), amps=(1, .3, .1), tau=0.3)) for i, f in enumerate([1568, 1976, 2349, 3136])])
    return mix([(0, fl), (0, 0.45 * tw)])
@snd('bug', 'Tip-tap skitter (spider, ant)', 'animal')
def _():
    parts = []
    for g in range(4):
        for i in range(7): parts.append((g * 0.3 + i * 0.022, click(3000, 8000, 0.003, dur=0.012) * (0.5 + 0.5 * rng.random())))
    return mix(parts)
@snd('grasshopper', 'Zzt-zzt! (grasshopper)', 'animal')
def _():
    parts = []
    for b in range(3):
        for p in range(8):
            n = N(0.012); parts.append((b * 0.42 + p * 0.026, np.sin(2 * np.pi * 5200 * T(n)) * np.hanning(n) + 0.4 * bp(noise(n), 4000, 9000) * np.hanning(n)))
    return mix(parts)
@snd('gorilla', 'Chest drum! Hoo! (gorilla)', 'animal')
def _():
    d = [(i * 0.085, nrm(lp(noise(N(0.06)), 300)) * dec(N(0.06), 0.02) * (0.7 + 0.3 * (i % 2))) for i in range(10)]
    hoo = voice(0.4, [140, 120], F3('u', 'o'), breath=0.2, env=ar(N(0.4), 0.05, 0.15))
    return mix([(0, mix(d)), (1.0, hoo)])
@snd('koala', 'Grunt grunt (koala)', 'animal')
def _():
    def g(d): n = N(d); return voice(d, [75, 60], F3('o', 'o'), bw=(120, 180, 250), am=(45, 0.7), jit=0.07, breath=0.3, env=ar(n, 0.04, 0.1))
    return mix([(0, g(0.4)), (0.55, g(0.45)), (1.15, 0.8 * g(0.5))])
@snd('panda', 'Munch munch bamboo (panda)', 'animal')
def _():
    p = []
    for i in range(5):
        for j in range(6): p.append((i * 0.3 + j * 0.011, burst(0.012, 1500, 6000, 0.004) * (0.5 + 0.5 * rng.random())))
        p.append((i * 0.3, thump(200, 90, 0.08, 0.03) * 0.4))
    return mix(p)

# ---- vehicles & things
@snd('beep', 'Beep beep! (car)', 'thing')
def _():
    def b(d): n = N(d); x = osc(np.full(n, 440), 'square') + osc(np.full(n, 554), 'square'); return lp(nrm(x), 2600) * ar(n, 0.004, 0.02)
    return mix([(0, b(0.16)), (0.24, b(0.16))])
@snd('honk', 'Honk honk! (bus / truck)', 'thing')
def _():
    def h(d): n = N(d); x = osc(np.full(n, 196), 'saw') + osc(np.full(n, 247), 'saw'); return lp(nrm(x), 1800) * ar(n, 0.01, 0.05)
    return mix([(0, h(0.35)), (0.5, h(0.5))])
@snd('train', 'Choo choo! Toot toot! (train)', 'thing')
def _():
    ch = [(t0, nrm(bp(noise(N(0.16)), 500, 2800)) * dec(N(0.16), 0.05) * ar(N(0.16), 0.004, 0.03)) for t0 in (0, 0.3, 0.57, 0.8, 1.0, 1.18)]
    def wh(d): n = N(d); t = T(n); f = 700 * (1 + 0.012 * np.sin(2 * np.pi * 6 * t)); return nrm(osc(f, 'sine') + 0.8 * osc(f * 1.5, 'sine') + 0.2 * osc(f * 2, 'sine')) * ar(n, 0.01, 0.06)
    return mix(ch + [(1.45, 0.7 * wh(0.3)), (1.85, 0.7 * wh(0.6))])
@snd('plane', 'Vrooom! (airplane)', 'thing')
def _():
    n = N(2.0); t = T(n); f = 90 * K([1.25, 1.0, 0.72], n); x = osc(f, 'saw')
    y = nrm(lp(x, 700) * 0.6 + bp(noise(n), 300, 2500) * 0.9) * np.sin(np.pi * np.linspace(0, 1, n)) ** 1.5
    return y
@snd('rocket', 'Rocket launch! (rocket)', 'thing')
def _():
    n = N(2.4); t = T(n); e = np.linspace(0, 1, n) ** 1.2
    rum = (nrm(lp(noise(n), 450)) * (1 - e) + nrm(lp(noise(n), 1400)) * e) * (0.4 + 0.6 * e) + 0.6 * nrm(bp(noise(n), 1000, 6000)) * e ** 2
    wh = nrm(sweep(300, 2400, 2.4, 'sine')) * 0.12 * e
    return (rum + wh) * ar(n, 0.3, 0.5)
@snd('bike', 'Ring ring! (bicycle)', 'thing')
def _():
    def r(): n = N(0.5); return bell(2300, 0.5, ratios=(1, 2.4, 4.1, 6.2), amps=(1, .6, .3, .15), tau=0.35) * (0.6 + 0.4 * (0.5 + 0.5 * np.sin(2 * np.pi * 26 * T(n))))
    return mix([(0, r()), (0.42, r())])
@snd('bell', 'Ding dong! (bell)', 'thing')
def _():
    return mix([(0, bell(659, 1.3)), (0.7, bell(494, 1.6))])
@snd('clock', 'Tick tock! (clock)', 'thing')
def _():
    p = []
    for i in range(4): p.append((i * 0.5, click(1000, 4500, 0.012, tone=1500 if i % 2 == 0 else 1050, dur=0.08)))
    return mix(p)
@snd('phone', 'Ring ring! (phone)', 'thing')
def _():
    def r():
        n = N(0.45); t = T(n); x = np.sin(2 * np.pi * 1318 * t) + np.sin(2 * np.pi * 1760 * t); return nrm(x) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 20 * t))) * ar(n, 0.005, 0.02)
    return mix([(0, r()), (0.65, r())])
@snd('drum', 'Boom boom! (drum)', 'thing')
def _():
    def tom(f): n = N(0.4); return (thump(f * 1.6, f, 0.4, 0.12) + 0.3 * nrm(bp(noise(n), 300, 2500)) * dec(n, 0.02)) * ar(n, 0.001, 0.05)
    return mix([(0, tom(110)), (0.32, tom(95)), (0.75, tom(120)), (0.95, tom(100))])
@snd('splash', 'Splash! (water)', 'thing')
def _():
    n = N(0.9); sp = nrm(bp(noise(n), 400, 6000)) * dec(n, 0.12) * ar(n, 0.002, 0.1)
    bub = [(0.05 + i * 0.07, sweep(500 + 150 * i, 1100 + 200 * i, 0.07) * dec(N(0.07), 0.03) * 0.25) for i in range(5)]
    return mix([(0, sp)] + bub)
@snd('bounce', 'Boing boing! (ball)', 'thing')
def _():
    p = []; t0 = 0; amp = 1.0; gap = 0.4
    for i in range(7):
        p.append((t0, thump(260, 150, 0.12, 0.04) * amp)); t0 += gap; gap *= 0.7; amp *= 0.82
    return mix(p)
@snd('yum', 'Nom nom nom! Mmm! (food)', 'thing')
def _():
    def nom(f, d): n = N(d); return voice(d, [f, f * 1.2, f * 1.0], [[400, 500, 330], [1000, 1100, 900], [2300] * 3], bw=(90, 130, 180), tilt=1800, breath=0.04, env=ar(n, 0.015, 0.04))
    smack = lambda: click(800, 3500, 0.01, dur=0.04) * 0.5
    p = []
    for i in range(3): p += [(i * 0.28, nom(260 + 20 * i, 0.15)), (i * 0.28 + 0.15, smack())]
    p.append((0.95, voice(0.6, [250, 310, 270], F3('m', 'm', 'm'), bw=(70, 100, 150), vib=(5.5, 0.02), tilt=1500, env=ar(N(0.6), 0.06, 0.2))))
    return mix(p)
@snd('whoosh', 'Whooosh! (wind / fly)', 'thing')
def _():
    n = N(0.8); t = T(n); x = noise(n); c = K([500, 3500, 700], n, True); y = np.zeros(n)
    y = reson(x, c, 500) + 0.4 * reson(x, c * 1.7, 700)
    return nrm(y) * np.sin(np.pi * np.linspace(0, 1, n)) ** 1.6
@snd('fire', 'Crackle crackle (fire)', 'thing')
def _():
    n = N(1.7); base = nrm(lp(noise(n), 450)) * 0.35 * ar(n, 0.1, 0.3) + nrm(bp(noise(n), 800, 3000)) * 0.1 * lpn(n, 8).clip(0, 3)
    p = [(0, base)]
    for i in range(34): p.append((rng.uniform(0, 1.55), burst(rng.uniform(0.008, 0.03), 1200, 7000, 0.006) * rng.uniform(0.3, 1.0)))
    return mix(p)
@snd('snore', 'Zzzzz... (sleep)', 'thing')
def _():
    def sn():
        n = N(0.95); t = T(n)
        inh = nrm(bp(noise(n), 300, 1600)) * np.sin(np.pi * np.clip(np.linspace(0, 1.1, n), 0, 1)) ** 2 * (0.6 + 0.4 * np.sin(2 * np.pi * 70 * t))
        return inh * ar(n, 0.15, 0.2)
    zz = voice(0.55, [58, 52], [[350, 300], [800, 700], [2200] * 2], bw=(120, 200, 300), am=(70, 0.8), jit=0.08, breath=0.15, tilt=900, env=ar(N(0.55), 0.1, 0.25))
    return mix([(0, 0.7 * sn()), (0.55, 0.9 * zz), (1.4, 0.7 * sn()), (1.95, 0.9 * zz)])
@snd('siren', 'Nee-naw nee-naw! (police / ambulance)', 'thing')
def _():
    p = []
    for i in range(4):
        n = N(0.45); x = osc(np.full(n, 960 if i % 2 == 0 else 770), 'square'); p.append((i * 0.45, lp(nrm(x), 3000) * ar(n, 0.01, 0.03)))
    return mix(p)
@snd('firetruck', 'Toot toot! Ding ding! (fire truck)', 'thing')
def _():
    def h(f, d): n = N(d); x = osc(np.full(n, f), 'saw') + osc(np.full(n, f * 1.26), 'saw'); return lp(nrm(x), 1700) * ar(n, 0.01, 0.04)
    d = [(1.05 + i * 0.17, bell(1400, 0.3, ratios=(1, 2.7, 5.1), amps=(1, .5, .2), tau=0.18)) for i in range(5)]
    return mix([(0, h(220, 0.3)), (0.4, h(220, 0.5))] + d)
@snd('camera', 'Click-chik! (camera)', 'thing')
def _():
    return mix([(0, click(1500, 6000, 0.01, tone=900, dur=0.08)), (0.07, 0.8 * click(1500, 5000, 0.012, tone=700, dur=0.09)), (0.35, 0.5 * sweep(1000, 3000, 0.15) * ar(N(0.15), 0.01, 0.1) * dec(N(0.15), 0.1))])
@snd('knock', 'Knock knock! (door)', 'thing')
def _():
    k = lambda: mix([(0, thump(320, 150, 0.14, 0.03)), (0, 0.4 * click(300, 1800, 0.02, dur=0.08))])
    return mix([(0, k()), (0.2, k()), (0.4, 0.9 * k())])
@snd('clap', 'Clap clap clap! (clap)', 'thing')
def _():
    c = lambda: burst(0.12, 900, 5000, 0.035) * ar(N(0.12), 0.001, 0.02)
    return mix([(t0, c()) for t0 in (0, 0.28, 0.56, 0.78, 0.98)])
@snd('cheer', 'Yaaay! (cheer)', 'thing')
def _():
    p = []
    for i in range(4):
        sc = rng.uniform(0.9, 1.2); n = N(0.55)
        p.append((i * 0.03, 0.6 * voice(0.55, [430 * sc, 600 * sc, 540 * sc], [[330, 750, 700], [2300, 1600, 1500], [3000, 2600, 2500]], breath=0.1, vib=(6, 0.02), env=ar(n, 0.03, 0.18))))
    cl = [(0.5 + i * 0.07, burst(0.08, 900, 5000, 0.03) * 0.5) for i in range(10)]
    return mix(p + cl)
@snd('typing', 'Tap-tap-tap! (keyboard)', 'thing')
def _():
    p = []; t0 = 0
    for i in range(14): p.append((t0, click(2000, 6000, 0.006, tone=rng.choice([1200, 1500, 900]), dur=0.04) * rng.uniform(0.5, 1))); t0 += rng.uniform(0.06, 0.13)
    return mix(p)
@snd('scissors', 'Snip snip! (scissors)', 'thing')
def _():
    sn = lambda: mix([(0, burst(0.07, 3500, 9000, 0.02)), (0, 0.35 * np.sin(2 * np.pi * 3300 * T(N(0.05))) * dec(N(0.05), 0.02))])
    return mix([(0, sn()), (0.2, sn()), (0.5, sn())])
@snd('scribble', 'Scribble scribble (pencil)', 'thing')
def _():
    p = []
    for i in range(6):
        n = N(0.14); p.append((i * 0.15, nrm(bp(noise(n), 2500, 7000)) * (0.5 + 0.5 * np.sin(2 * np.pi * 30 * T(n))) * ar(n, 0.02, 0.04) * 0.6))
    return mix(p)
@snd('page', 'Flip! (page)', 'thing')
def _():
    n = N(0.3); f = lambda: nrm(bp(noise(n), 1200, 7000)) * dec(n, 0.08) * (0.7 + 0.3 * lpn(n, 60).clip(-1, 1)) * ar(n, 0.01, 0.05)
    return mix([(0, f()), (0.5, 0.8 * f())])
@snd('piano', 'Plinkety-plink! (piano)', 'thing')
def _():
    return mix([(i * 0.2, piano(f, 0.9)) for i, f in enumerate([523.25, 659.25, 783.99, 1046.5])])
@snd('guitar', 'Strum! (guitar)', 'thing')
def _():
    return mix([(i * 0.03, pluck(f, 1.2)) for i, f in enumerate([98, 147, 196, 247, 294, 392])])
@snd('violin', 'Sweet violin (violin)', 'thing')
def _():
    return mix([(0, violin(440, 0.5)), (0.5, violin(659.25, 0.5)), (1.0, violin(880, 0.8, 784))])
@snd('xylophone', 'Ting-ting-ting! (xylophone)', 'thing')
def _():
    return mix([(i * 0.12, xylo(f)) for i, f in enumerate([523.25, 587.33, 659.25, 698.46, 783.99, 880, 987.77, 1046.5])])
@snd('recorder', 'Toot-toot (recorder / harmonica)', 'thing')
def _():
    seq = [659.25, 587.33, 523.25, 587.33, 659.25, 659.25, 659.25]
    return mix([(i * 0.26, flute(f, 0.24 if i < 6 else 0.5)) for i, f in enumerate(seq)])
@snd('castanets', 'Clack clack! (castanets)', 'thing')
def _():
    return mix([(t0, click(1500, 5000, 0.01, tone=1300 + 200 * (i % 2), dur=0.05)) for i, t0 in enumerate([0, 0.14, 0.28, 0.42, 0.62, 0.76])])
@snd('sing', 'La la la~ (singing)', 'thing')
def _():
    def la(f, d): n = N(d); return voice(d, [f * 0.96, f], [[420, 800], [1200, 1250], [2600, 2600]], vib=(5.5, 0.02), breath=0.05, env=ar(n, 0.03, 0.08))
    return mix([(0, la(523.25, 0.3)), (0.34, la(659.25, 0.3)), (0.68, la(783.99, 0.5))])
@snd('popcorn', 'Pop pop pop! (popcorn)', 'thing')
def _():
    p = []
    for i in range(24):
        t0 = 0.05 + 1.5 * (i / 24) ** 0.8 + rng.uniform(0, 0.03); f = rng.uniform(250, 520)
        p.append((t0, burst(0.03, 600, 4000, 0.01) * 0.7))
    return mix(p)
@snd('fizz', 'Psssh! Fizzz (soda)', 'thing')
def _():
    n = N(1.2); y = nrm(hp(noise(n), 5000)) * dec(n, 0.5) * 0.7 * ar(n, 0.02, 0.2)
    p = [(0, click(1500, 6000, 0.02, tone=700, dur=0.08)), (0.05, y)] + [(0.1 + rng.uniform(0, 0.9), burst(0.012, 3000, 9000, 0.004) * 0.4) for _ in range(25)]
    return mix(p)
@snd('pour', 'Glug glug! (drink)', 'thing')
def _():
    n = N(1.3); t = T(n); st = nrm(bp(noise(n), 800, 4500)) * 0.35 * ar(n, 0.05, 0.3)
    gl = [(0.1 + i * 0.16, sweep(300 + 40 * i, 520 + 60 * i, 0.12) * dec(N(0.12), 0.06) * ar(N(0.12), 0.01, 0.03) * 0.6) for i in range(7)]
    return mix([(0, st)] + gl)
@snd('crunch', 'Crunch crunch! (apple)', 'thing')
def _():
    p = []
    for b in range(3):
        for j in range(9): p.append((b * 0.42 + j * 0.008, burst(0.015, 1500, 7000, 0.005) * rng.uniform(0.4, 1.0)))
        p.append((b * 0.42, thump(220, 100, 0.07, 0.03) * 0.5))
    return mix(p)
@snd('sizzle', 'Ssssss! (cooking)', 'thing')
def _():
    n = N(1.5); y = nrm(hp(noise(n), 3000)) * 0.5 * ar(n, 0.1, 0.4) * (0.7 + 0.3 * lpn(n, 40).clip(-1, 1))
    return mix([(0, y)] + [(rng.uniform(0, 1.4), burst(0.01, 1500, 7000, 0.004) * rng.uniform(0.3, 1)) for _ in range(30)])
@snd('rain', 'Pitter-patter (rain)', 'thing')
def _():
    n = N(2.2); y = nrm(bp(noise(n), 1500, 7000)) * 0.3 * ar(n, 0.4, 0.5)
    p = [(0, y)]
    for _ in range(45): f = rng.uniform(1500, 3800); p.append((rng.uniform(0, 2.0), sweep(f, f * 1.3, 0.025) * dec(N(0.025), 0.008) * rng.uniform(0.2, 0.7)))
    return mix(p)
@snd('thunder', 'Rumble boom! (thunder)', 'thing')
def _():
    n = N(2.4); t = T(n)
    r = nrm(lp(noise(n), 220)) * np.exp(-t / 0.9) * (0.6 + 0.4 * lpn(n, 3).clip(-1, 1)) * ar(n, 0.05, 0.4)
    return mix([(0, burst(0.2, 800, 6000, 0.05) * 0.7), (0.05, r * 1.3)])
@snd('wind', 'Whoooo~ (wind)', 'thing')
def _():
    n = N(2.2); t = T(n); x = noise(n)
    y = reson(x, K([420, 760, 520, 700, 450], n), 130) + 0.6 * reson(x, K([900, 1500, 1100, 1400, 950], n), 260)
    return nrm(y) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.9 * t)) * ar(n, 0.4, 0.6)
@snd('waves', 'Shhh~ (waves)', 'thing')
def _():
    n = N(2.6); t = T(n); e = (0.5 + 0.5 * np.sin(2 * np.pi * 0.42 * t - np.pi / 2)) ** 1.5
    return (nrm(lp(noise(n), 900)) * e + 0.4 * nrm(bp(noise(n), 1500, 6500)) * e ** 3) * ar(n, 0.3, 0.5)
@snd('whistle', 'Peeep! (whistle)', 'thing')
def _():
    def w(d): n = N(d); t = T(n); f = 2900 * (1 + 0.02 * np.sin(2 * np.pi * 42 * t)); return (np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.15 * bp(noise(n), 2500, 6000)) * ar(n, 0.01, 0.05)
    return mix([(0, w(0.3)), (0.42, w(0.65))])
@snd('kiss', 'Mwah! (kiss)', 'thing')
def _():
    m = voice(0.12, [230, 250], F3('m', 'm'), tilt=1400, env=ar(N(0.12), 0.03, 0.03))
    sm = mix([(0, burst(0.03, 800, 3500, 0.012)), (0.005, sweep(900, 1700, 0.05) * dec(N(0.05), 0.02) * 0.6)])
    ah = voice(0.2, [340, 260], F3('a', 'a'), breath=0.1, env=ar(N(0.2), 0.01, 0.1))
    return mix([(0, m), (0.12, sm), (0.18, ah * 0.6)])
@snd('giggle', 'Hee hee hee! (laugh)', 'thing')
def _():
    p = []
    for i in range(5):
        d = 0.1; n = N(d); sc = 1 + 0.03 * (i % 2)
        p.append((i * 0.125, (1 - 0.12 * i) * voice(d, [560 * sc, 640 * sc, 560 * sc], F3('i', 'e', 'i'), breath=0.3, env=ar(n, 0.008, 0.03) * dec(n, 0.07))))
    return mix(p)
@snd('heart', 'Lub-dub lub-dub (heartbeat)', 'thing')
def _():
    p = []
    for i in range(3):
        t0 = i * 0.72; p += [(t0, thump(80, 48, 0.16, 0.05)), (t0 + 0.19, 0.75 * thump(95, 55, 0.14, 0.045))]
    return mix(p)
@snd('sparkle', 'Twinkle twinkle ✨ (magic)', 'thing')
def _():
    notes = [1046.5, 1318.5, 1568, 2093, 2637, 3136]
    return mix([(i * 0.07, bell(f, 0.7, ratios=(1, 2.0, 3.01), amps=(1, .35, .12), tau=0.35)) for i, f in enumerate(notes)])

# ---- generic cute pops (used when a word has no special sound)
@snd('pop', 'Pop! 🫧', 'pop')
def _():
    n = N(0.1); return mix([(0, burst(0.04, 600, 5000, 0.01)), (0, sweep(900, 220, 0.1) * dec(n, 0.04) * 0.9)])
@snd('boing', 'Boing! 🌀', 'pop')
def _():
    n = N(0.7); t = T(n); f = K([220, 620, 330], n) * (1 + 0.06 * np.sin(2 * np.pi * 16 * t) * dec(n, 0.3))
    return nrm(osc(f, 'sine') + 0.3 * osc(2 * f, 'sine')) * dec(n, 0.28) * ar(n, 0.003, 0.05)
@snd('tada', 'Ta-da! 🎺', 'pop')
def _():
    return mix([(0, brass(392, 0.16)), (0.2, brass(523.25, 0.8)), (0.2, 0.7 * brass(659.25, 0.8)), (0.2, 0.2 * burst(0.8, 5000, 11000, 0.4))])
@snd('zing', 'Zing! ✨', 'pop')
def _():
    n = N(0.6); s = sweep(600, 3600, 0.25, harm=0.3) * ar(N(0.25), 0.005, 0.05)
    return mix([(0, s), (0.22, bell(3600, 0.45, ratios=(1, 2.01, 3.02), amps=(1, .4, .15), tau=0.25))])
@snd('ding', 'Ding! 🔔', 'pop')
def _():
    return bell(1318.5, 0.9, ratios=(1, 2.0, 2.76, 5.4), amps=(1, .35, .25, .1), tau=0.55)
@snd('wow', 'Wow! 😲', 'pop')
def _():
    n = N(0.6)
    return voice(0.6, [330, 430, 410, 300], [[300, 760, 700, 380], [700, 1200, 1000, 800], [2400] * 4], vib=(5.5, 0.02), breath=0.05, env=ar(n, 0.04, 0.2))
@snd('yay', 'Yay! 🎉', 'pop')
def _():
    n = N(0.5)
    v = voice(0.5, [500, 680, 620], [[330, 800, 760], [2300, 1600, 1500], [3000, 2600, 2500]], vib=(6, 0.02), breath=0.08, env=ar(n, 0.04, 0.15))
    return mix([(0, v), (0.12, 0.35 * bell(2093, 0.6, ratios=(1, 2.0, 3.0), amps=(1, .3, .1), tau=0.3))])

# ---- batch 2: nature & weather
@snd('cicada', 'Miiin-miin-miin! (cicada / summer)', 'nature')
def _():
    n = N(2.2); t = T(n)
    car = np.sin(2 * np.pi * np.cumsum(K([5200, 5700, 5200], n)) / SR) + 0.5 * bp(noise(n), 4200, 8000)
    pulse = lp(0.55 + 0.45 * np.sign(np.sin(2 * np.pi * 95 * t)), 900, 1)
    env = np.zeros(n)
    for i in range(3):
        s = N(0.1 + i * 0.7); d = min(N(0.62), n - s)
        env[s:s + d] = np.sin(np.pi * np.linspace(0, 1, d)) ** 1.5 * (0.7 + 0.15 * i)
    return nrm(car) * pulse * env
@snd('leaves', 'Crunch-rustle (autumn leaves)', 'nature')
def _():
    n = N(1.3)
    bed = nrm(bp(noise(n), 1200, 6000)) * 0.3 * (0.4 + 0.6 * lpn(n, 14).clip(0, 3) / 3) * ar(n, 0.05, 0.3)
    p = [(0, bed)] + [(rng.uniform(0, 1.2), burst(rng.uniform(0.01, 0.03), 1500, 8000, 0.007) * rng.uniform(0.3, 1.0)) for _ in range(26)]
    return mix(p)
@snd('drip', 'Drip drip plink (humid)', 'nature')
def _():
    p = []
    for t0, f in [(0, 1400), (0.45, 1250), (0.8, 1500), (1.3, 1350)]:
        n = N(0.25); p.append((t0, sweep(f, f * 1.6, 0.25) * dec(n, 0.05) * ar(n, 0.002, 0.05))); p.append((t0, 0.2 * burst(0.02, 2000, 8000, 0.006)))
    return mix(p)
@snd('echo', 'Yoo-hoo~ (mountain echo)', 'nature')
def _():
    def sy(f, F, d, vib=None):
        n = N(d); return voice(d, f, F, vib=vib, breath=0.05, env=ar(n, 0.03, 0.08) * np.hanning(n) ** 0.3)
    call = mix([(0, sy([420, 640], F3('u', 'u'), 0.28)), (0.3, sy([760, 980, 900], F3('o', 'o', 'o'), 0.45, vib=(6, 0.02)))])
    return mix([(0, call), (0.75, 0.45 * lp(call, 3000, 2)), (1.5, 0.22 * lp(call, 1800, 2))])
@snd('brr', 'Brrr! (cold)', 'nature')
def _():
    n = N(0.95)
    v = voice(0.95, [190, 170, 160], F3('u', 'o', 'u'), bw=(120, 160, 220), am=(26, 0.85), breath=0.18, jit=0.03, vib=(9, 0.03), tilt=3000, env=ar(n, 0.05, 0.2))
    return mix([(0, v)] + [(0.95 + i * 0.05, 0.6 * click(2500, 6500, 0.004, tone=2200, dur=0.02)) for i in range(9)])
@snd('sunny', 'Sunny strum (sunny / warm)', 'nature')
def _():
    notes = [392, 494, 587, 784, 988]
    return mix([(i * 0.09, pluck(f, 0.9)) for i, f in enumerate(notes)] + [(0.45, 0.35 * bell(2349, 0.8, ratios=(1, 2.0, 3.01), amps=(1, .3, .1), tau=0.4))])
@snd('hot', 'Pheeew! (hot)', 'nature')
def _():
    th = sweep(500, 2600, 0.55, harm=0.2, vib=(7, 0.02)) * ar(N(0.55), 0.02, 0.05)
    st = nrm(bp(noise(N(0.7)), 2500, 9000)) * dec(N(0.7), 0.25) * ar(N(0.7), 0.01, 0.1)
    return mix([(0, 0.6 * th), (0.5, 0.7 * st)])
@snd('sprout', 'Sprinkle & grow! (plant)', 'nature')
def _():
    n = N(0.6); sp = nrm(hp(noise(n), 4000)) * 0.3 * ar(n, 0.05, 0.2) * (0.7 + 0.3 * lpn(n, 30).clip(-1, 1))
    g = sweep(300, 1400, 0.35) * ar(N(0.35), 0.02, 0.08) * dec(N(0.35), 0.3) * 0.6
    tw = [(0.5 + i * 0.09, 0.5 * bell(f, 0.5, ratios=(1, 2.0, 3.0), amps=(1, .3, .1), tau=0.3)) for i, f in enumerate([1568, 1976, 2637])]
    return mix([(0, sp), (0.25, g)] + tw)
@snd('forest', 'Tweet-cuckoo (forest)', 'nature')
def _():
    n = N(2.0); bed = nrm(lp(noise(n), 700)) * 0.12 * ar(n, 0.3, 0.4) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.8 * T(n)))
    cu = lambda: mix([(0, voice(0.16, [700, 560], F3('u', 'u'), breath=0.05, env=ar(N(0.16), 0.02, 0.05))), (0.24, voice(0.22, [560, 450], F3('u', 'u'), breath=0.05, env=ar(N(0.22), 0.02, 0.08)))])
    return mix([(0, bed), (0.1, chirp_bird([3300, 4700, 3900], 0.12)), (0.3, 0.9 * chirp_bird([3500, 5000, 4100], 0.11)), (0.55, cu()),
                (1.05, 0.8 * chirp_bird([3300, 4700, 3900], 0.12)), (1.25, 0.9 * chirp_bird([3000, 4200, 3600, 4400], 0.2)), (1.5, 0.85 * cu())])
@snd('recycle', 'Crinkle-whirl-ding! (recycle)', 'nature')
def _():
    n = N(0.5); cr = nrm(bp(noise(n), 2500, 9000)) * (0.3 + 0.7 * np.abs(lpn(n, 90)).clip(0, 2) / 2) * ar(n, 0.01, 0.1) * 0.5
    sw = [(0.5 + i * 0.17, 0.6 * sweep(500 * 1.26 ** i, 900 * 1.26 ** i, 0.16) * ar(N(0.16), 0.01, 0.05)) for i in range(3)]
    return mix([(0, cr)] + sw + [(1.05, 0.8 * bell(1568, 0.7, ratios=(1, 2.0, 3.0), amps=(1, .3, .1), tau=0.4))])
@snd('switch', 'Click-bzzt-ting! (light / energy)', 'nature')
def _():
    ck = click(1500, 6000, 0.008, tone=1100, dur=0.06)
    hum = lp(nrm(osc(np.full(N(0.5), 100), 'saw')), 600) * 0.3 * ar(N(0.5), 0.02, 0.2)
    return mix([(0, ck), (0.06, hum), (0.12, 0.6 * bell(2093, 0.6, ratios=(1, 2.0, 3.0), amps=(1, .3, .1), tau=0.3))])

# ---- batch 3: feelings, body, senses, speech
@snd('sad', 'Wah wah wah wahhh (sad)', 'feeling')
def _():
    def tb(f, d, f_from=None, vib=False):
        n = N(d); t = T(n); ff = K([f_from or f, f], n)
        if vib: ff = ff * (1 + 0.02 * np.sin(2 * np.pi * 6 * t) * np.minimum(1, t / 0.3))
        x = osc(ff, 'saw'); y = reson(x, K([500, 1400, 800], n), 250) + 0.5 * lp(x, 700)
        return nrm(y) * ar(n, 0.03, 0.08)
    p = []; t0 = 0
    for f, d, fr, v in [(233, .3, None, False), (220, .3, None, False), (208, .3, None, False), (196, .95, 208, True)]:
        p.append((t0, tb(f, d, fr, v))); t0 += d + 0.03
    return mix(p)
@snd('grumpy', 'Grrr... hmph! (angry)', 'feeling')
def _():
    g = voice(0.6, [160, 140, 120], F3('o', 'o', 'o'), bw=(130, 180, 250), am=(38, 0.55), breath=0.25, jit=0.04, tilt=2800, extra_low=0.5, env=ar(N(0.6), 0.05, 0.15))
    puff = nrm(bp(noise(N(0.35)), 1500, 7000)) * dec(N(0.35), 0.1) * ar(N(0.35), 0.01, 0.1)
    wh = sweep(1800, 1300, 0.4, harm=0.1, vib=(9, 0.02)) * ar(N(0.4), 0.03, 0.15)
    return mix([(0, g), (0.7, 0.7 * puff), (0.72, 0.35 * wh)])
@snd('sneeze', 'Ah-ah-ACHOO! (sick)', 'feeling')
def _():
    def ah(f0, f1, d): n = N(d); return 0.6 * voice(d, [f0, f1], F3('a', 'a'), breath=0.25, tilt=3500, env=ar(n, 0.04, 0.05))
    cho = mix([(0, burst(0.1, 1000, 7000, 0.04)), (0.02, voice(0.28, [700, 420], F3('u', 'u'), breath=0.3, env=ar(N(0.28), 0.005, 0.12)))])
    return mix([(0, ah(500, 640, 0.28)), (0.4, ah(540, 700, 0.3)), (0.85, 1.2 * cho)])
@snd('sniff', 'Sniff sniff! (nose)', 'body')
def _():
    p = []
    for i, (t0, d) in enumerate([(0, .12), (0.2, .12), (0.42, .3)]):
        n = N(d); p.append((t0, 0.8 * nrm(bp(noise(n), 700 + 200 * i, 4000)) * np.hanning(n) ** 0.7))
    hm = voice(0.35, [250, 310, 280], F3('m', 'm', 'm'), bw=(70, 100, 150), vib=(6, 0.02), tilt=1500, env=ar(N(0.35), 0.05, 0.15))
    return mix(p + [(0.8, 0.7 * hm)])
@snd('blink', 'Blink-blink! (eye)', 'body')
def _():
    def bl(): n = N(0.09); return sweep(900, 2400, 0.09) * dec(n, 0.04) * ar(n, 0.003, 0.02)
    return mix([(0, 0.7 * bl()), (0.1, 0.4 * burst(0.01, 2000, 8000, 0.004)), (0.3, 0.7 * bl()), (0.4, 0.4 * burst(0.01, 2000, 8000, 0.004)),
                (0.62, 0.5 * bell(3136, 0.5, ratios=(1, 2.0, 3.01), amps=(1, .3, .1), tau=0.25))])
@snd('brush', 'Scrub-scrub-ting! (teeth)', 'body')
def _():
    n = N(1.0); t = T(n)
    sc = 0.8 * nrm(bp(noise(n), 2500, 8500)) * (0.35 + 0.65 * (0.5 + 0.5 * np.sin(2 * np.pi * 7 * t)) ** 1.5) * ar(n, 0.02, 0.08)
    return mix([(0, sc), (1.0, 0.8 * bell(2637, 0.7, ratios=(1, 2.0, 3.01), amps=(1, .3, .1), tau=0.35))])
@snd('comb', 'Zzzip-zzzip (comb / hair)', 'body')
def _():
    def run():
        p = []; t0 = 0
        for i in range(18): p.append((t0, 0.8 * click(3000 + i * 90, 9000, 0.003, dur=0.012))); t0 += 0.022 - i * 0.0005
        return mix(p)
    return mix([(0, run()), (0.55, 0.9 * run())])
@snd('bonk', 'Bonk! tweet-tweet (head)', 'body')
def _():
    bk = mix([(0, thump(420, 150, 0.2, 0.06)), (0, 0.6 * click(500, 3000, 0.01, tone=600, dur=0.05))])
    return mix([(0, bk)] + [(0.35 + i * 0.15, 0.5 * chirp_bird([3600 + 300 * i, 4800, 4000], 0.1)) for i in range(3)])
@snd('footsteps', 'Pitter-patter steps (walk)', 'body')
def _():
    p = []
    for i in range(8):
        f = 240 if i % 2 == 0 else 200; a = 1.0 if i % 2 == 0 else 0.85
        p.append((i * 0.22, a * mix([(0, thump(f, f * 0.5, 0.09, 0.03)), (0, 0.5 * burst(0.04, 500, 3000, 0.015))])))
    return mix(p)
@snd('yuck', 'Blech! (yucky / bitter)', 'feeling')
def _():
    v = voice(0.7, [300, 260, 200], [[600, 500, 450], [1700, 1400, 1100], [2600, 2500, 2400]], bw=(110, 150, 220), am=(30, .5), breath=0.2, jit=0.04, vib=(7, 0.03), env=ar(N(0.7), 0.04, 0.2))
    n = N(0.45); ra = lp(noise(n), 1800) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 28 * T(n)))) * ar(n, 0.03, 0.12)
    return mix([(0, v), (0.55, 0.6 * nrm(ra))])
@snd('sour', 'Pucker-zing! (sour)', 'feeling')
def _():
    s = sweep(2600, 700, 0.38, harm=0.25, vib=(14, 0.03)) * ar(N(0.38), 0.01, 0.1)
    smack = mix([(0, click(800, 4000, 0.008, tone=900, dur=0.05)), (0.04, 0.6 * sweep(500, 1200, 0.06) * dec(N(0.06), 0.03))])
    return mix([(0, 0.7 * s), (0.4, smack), (0.6, 0.6 * voice(0.35, [900, 700], F3('i', 'i'), breath=0.2, env=ar(N(0.35), 0.02, 0.15)))])
@snd('spicy', 'Fwoosh! Pheeeee! (spicy)', 'feeling')
def _():
    fw = nrm(bp(noise(N(0.5)), 300, 3500)) * np.sin(np.pi * np.linspace(0, 1, N(0.5))) ** 1.2 * ar(N(0.5), 0.04, 0.2)
    wh = sweep(1400, 2100, 0.9, harm=0.15, vib=(8, 0.025)) * ar(N(0.9), 0.15, 0.2)
    st = nrm(bp(noise(N(0.9)), 3000, 9000)) * 0.15 * ar(N(0.9), 0.1, 0.3)
    return mix([(0, 0.8 * fw), (0.35, 0.6 * wh), (0.35, st)])
@snd('shake', 'Shake-shake-shh (salt)', 'feeling')
def _():
    p = [(i * 0.13, burst(0.07, 4000, 10000, 0.025) * (0.7 + 0.3 * (i % 2))) for i in range(6)]
    p.append((0.9, 0.6 * nrm(hp(noise(N(0.5)), 5000)) * dec(N(0.5), 0.2)))
    return mix(p)
@snd('squish', 'Squish-splorp (soft / glue)', 'feeling')
def _():
    n = N(0.55); y = nrm(reson(noise(n), K([250, 900, 450], n, True), 150)) * np.sin(np.pi * np.linspace(0, 1, n)) ** 0.8
    bl = sweep(180, 520, 0.12) * dec(N(0.12), 0.05) * ar(N(0.12), 0.005, 0.03)
    return mix([(0, 0.8 * y), (0.5, 0.8 * bl)])
@snd('aww', 'Awwww~ (family / kind)', 'feeling')
def _():
    n = N(0.95)
    v = voice(0.95, [380, 470, 500, 430], F3('a', 'o', 'o', 'o'), vib=(5.5, 0.025), breath=0.06, tilt=3000, env=ar(n, 0.08, 0.3) * np.hanning(n) ** 0.3)
    return mix([(0, v)] + [(0.75 + i * 0.1, 0.4 * bell(f, 0.6, ratios=(1, 2.0, 3.0), amps=(1, .3, .1), tau=0.35)) for i, f in enumerate([1568, 1976])])
@snd('hello', 'Heh-lo! (hi / hello)', 'feeling')
def _():
    a = voice(0.18, [420, 500], F3('e', 'e'), breath=0.08, env=ar(N(0.18), 0.02, 0.05))
    b = voice(0.55, [560, 700, 640], [[600, 520, 450], [1500, 1000, 950], [2600, 2500, 2500]], vib=(6, 0.02), breath=0.06, env=ar(N(0.55), 0.03, 0.2))
    return mix([(0, a), (0.2, b), (0.6, 0.4 * bell(2093, 0.6, ratios=(1, 2.0, 3.0), amps=(1, .3, .1), tau=0.3))])
@snd('oops', 'Whoops! (oops / trouble)', 'feeling')
def _():
    sl = sweep(1700, 300, 0.5, kind='tri', harm=0.2, vib=(9, 0.03)) * ar(N(0.5), 0.02, 0.08)
    bk = mix([(0, thump(300, 120, 0.15, 0.05)), (0, 0.4 * click(600, 3000, 0.01, tone=500, dur=0.05))])
    return mix([(0, 0.6 * sl), (0.5, bk)])
@snd('alarm', 'Beep-beep-beep! (danger)', 'feeling')
def _():
    def b():
        n = N(0.1); x = osc(np.full(n, 1800), 'square') + 0.5 * osc(np.full(n, 2700), 'square'); return lp(nrm(x), 4000) * ar(n, 0.003, 0.01)
    return mix([(g * 0.55 + i * 0.14, b()) for g in range(2) for i in range(3)])
@snd('buzzer', 'Uh-uh! (no / not)', 'feeling')
def _():
    def z(f, d):
        n = N(d); x = osc(np.full(n, f), 'square') + 0.4 * osc(np.full(n, f * 1.5), 'saw'); return lp(nrm(x), 1800) * ar(n, 0.01, 0.03)
    return mix([(0, z(220, 0.2)), (0.26, z(165, 0.35))])
@snd('listen', 'Ping... ping (listen / hear)', 'feeling')
def _():
    pg = lambda g: g * bell(1760, 0.7, ratios=(1, 2.0), amps=(1, .2), tau=0.4)
    hush = nrm(bp(noise(N(0.9)), 500, 2500)) * 0.07 * ar(N(0.9), 0.2, 0.4)
    return mix([(0, hush), (0.05, pg(1)), (0.55, pg(.5)), (0.95, pg(.25))])
@snd('chatter', 'Blah-blah-blah! (talk / speak)', 'feeling')
def _():
    p = []; t0 = 0; vs = ['a', 'e', 'o', 'u', 'i', 'ae']
    for i in range(9):
        d = rng.uniform(.07, .13); f = rng.uniform(300, 560); n = N(d); vw = vs[int(rng.integers(len(vs)))]
        p.append((t0, 0.8 * voice(d, [f, f * rng.uniform(.9, 1.15)], [[V[vw][k]] * 2 for k in range(3)], breath=0.06, env=ar(n, 0.01, 0.025))))
        t0 += d + rng.uniform(.01, .05)
    return mix(p)
@snd('idea', 'Ting! Bzzt-ding! (idea / think)', 'feeling')
def _():
    wh = 0.5 * sweep(400, 2200, 0.3, harm=0.2) * ar(N(0.3), 0.02, 0.05)
    return mix([(0, wh), (0.28, bell(3136, 0.8, ratios=(1, 2.0, 3.01), amps=(1, .35, .12), tau=0.4)), (0.28, 0.4 * burst(0.02, 3000, 9000, 0.006))])

# ---- batch 4: school, shops, jobs, things
@snd('chalk', 'Tap-scritch-scritch (chalk / teacher)', 'school')
def _():
    tp = click(1500, 5000, 0.01, tone=900, dur=0.05)
    def scr(d):
        n = N(d); return 0.6 * nrm(bp(noise(n), 2500, 7500)) * (0.4 + 0.6 * np.abs(np.sin(2 * np.pi * 55 * T(n)))) * ar(n, 0.02, 0.03)
    sw = 0.4 * nrm(lp(noise(N(0.35)), 1500)) * np.sin(np.pi * np.linspace(0, 1, N(0.35)))
    return mix([(0, tp), (0.1, scr(0.25)), (0.45, scr(0.2)), (0.75, tp), (0.9, 0.8 * tp), (1.15, sw)])
@snd('stapler', 'Ka-chunk! (stapler)', 'school')
def _():
    k = lambda g: g * mix([(0, thump(260, 110, 0.12, 0.035)), (0, click(1000, 5000, 0.008, tone=2200, dur=0.05)), (0.05, 0.6 * bell(3300, 0.25, ratios=(1, 2.3), amps=(1, .3), tau=0.08))])
    return mix([(0, k(1.0)), (0.5, k(0.9))])
@snd('peel', 'Pssst-pat! (sticker)', 'school')
def _():
    n = N(0.35); pl = nrm(bp(noise(n), 2000, 9000)) * K([.4, 1, .6], n) * dec(n, 0.25) * ar(n, 0.01, 0.06) * (0.6 + 0.4 * np.abs(np.sin(2 * np.pi * 70 * T(n))))
    return mix([(0, 0.8 * pl), (0.45, 0.8 * thump(280, 150, 0.1, 0.03)), (0.45, 0.4 * click(800, 4000, 0.01, dur=0.05))])
@snd('cards', 'Fwrrrrp-tap! (cards)', 'school')
def _():
    p = []; t0 = 0
    for i in range(22): p.append((t0, 0.8 * burst(0.012, 2500, 9000, 0.003))); t0 += 0.026 - 0.0006 * i
    sl = lambda g: g * mix([(0, thump(300, 160, 0.08, 0.03)), (0, 0.6 * burst(0.04, 800, 4000, 0.012))])
    return mix(p + [(0.55, sl(1.0)), (0.75, sl(0.8))])
@snd('stamp', 'Ka-thunk! (stamp)', 'school')
def _():
    s = lambda g: g * mix([(0, thump(200, 80, 0.15, 0.04)), (0, 0.6 * burst(0.05, 600, 3500, 0.015)), (0.02, 0.3 * sweep(900, 500, 0.06) * dec(N(0.06), 0.02))])
    return mix([(0, s(1.0)), (0.45, s(0.9))])
@snd('register', 'Cha-ching! (cash register)', 'school')
def _():
    ck = click(1500, 6000, 0.008, tone=1200, dur=0.07)
    b = bell(2637, 0.9, ratios=(1, 2.76, 5.4), amps=(1, .5, .2), tau=0.6); b2 = bell(3520, 0.8, ratios=(1, 2.76, 5.4), amps=(1, .5, .2), tau=0.5)
    coins = [(0.25 + i * 0.04, 0.35 * bell(rng.uniform(4000, 6500), 0.15, ratios=(1, 2.4), amps=(1, .4), tau=0.06)) for i in range(6)]
    return mix([(0, ck), (0.12, b), (0.2, 0.8 * b2)] + coins)
@snd('flush', 'Flush-whirl-gurgle (restroom)', 'school')
def _():
    n = N(1.6)
    sw = nrm(reson(noise(n), K([400, 1800, 900, 500], n, True), 600)) * np.sin(np.pi * np.clip(np.linspace(0, 1.1, n), 0, 1)) ** 0.7
    gl = [(1.0 + i * 0.1, 0.3 * sweep(300 + 30 * i, 600, 0.09) * dec(N(0.09), 0.04)) for i in range(5)]
    return mix([(0, 0.8 * sw)] + gl)
@snd('chair', 'Scrrrape-thunk (chair)', 'school')
def _():
    n = N(0.45); sc = 0.7 * nrm(bp(noise(n), 200, 2200)) * (0.5 + 0.5 * np.abs(lpn(n, 40)).clip(0, 2) / 2) * K([.5, 1, .4], n) * ar(n, 0.03, 0.06)
    th = mix([(0, thump(180, 90, 0.15, 0.045)), (0, 0.4 * burst(0.05, 300, 2000, 0.02))])
    return mix([(0, sc), (0.45, th), (0.52, 0.5 * th)])
@snd('zip', 'Zzzzip! (bag / zipper)', 'school')
def _():
    p = []; t0 = 0
    for i in range(26): p.append((t0, 0.8 * click(2500 + i * 100, 9000, 0.002, dur=0.01))); t0 += 0.026 - 0.0003 * i
    return mix(p + [(0, 0.12 * sweep(1500, 3500, t0)), (t0 + 0.02, 0.5 * thump(300, 180, 0.08, 0.025))])
@snd('keys', 'Jingle-jangle! (keys)', 'school')
def _():
    p = [(i * 0.055 + rng.uniform(0, .02), rng.uniform(.4, 1) * bell(rng.uniform(3000, 6500), 0.3, ratios=(1, 2.1, 3.3), amps=(1, .5, .25), tau=0.12)) for i in range(9)]
    return mix(p + [(0.65, click(1200, 6000, 0.008, tone=1500, dur=0.06))])
@snd('rustle', 'Fwip-rustle (clothes)', 'school')
def _():
    n = N(0.9); y = 0.6 * nrm(bp(noise(n), 800, 5000)) * (0.25 + 0.75 * np.abs(lpn(n, 12)).clip(0, 2.5) / 2.5) * ar(n, 0.03, 0.2)
    return mix([(0, y)] + [(rng.uniform(0, .8), 0.4 * burst(0.03, 1000, 4500, 0.01)) for _ in range(5)])
@snd('tractor', 'Put-put-put! (tractor / farm)', 'school')
def _():
    p = []; t0 = 0
    for i in range(10):
        n = N(0.1); eng = nrm(lp(osc(np.full(n, 70), 'saw'), 500)) * dec(n, 0.04) + 0.6 * nrm(lp(noise(n), 350)) * dec(n, 0.03)
        p.append((t0, eng * ar(n, 0.003, 0.02) * (1.0 if i % 3 == 0 else 0.8))); t0 += 0.13 + 0.01 * (i % 2)
    toot = 0.5 * lp(nrm(osc(np.full(N(0.25), 330), 'saw') + osc(np.full(N(0.25), 415), 'saw')), 1500) * ar(N(0.25), 0.01, 0.05)
    return mix(p + [(1.45, toot)])
@snd('lab', 'Bloop-bloop bubbling! (science)', 'school')
def _():
    base = 0.15 * nrm(lp(noise(N(1.4)), 500)) * ar(N(1.4), 0.1, 0.3); p = [(0, base)]
    for i in range(9):
        f = rng.uniform(250, 500); n = N(0.1); p.append((0.05 + i * 0.14 + rng.uniform(0, .04), 1.5 * sweep(f, f * 2.2, 0.1) * dec(n, 0.05) * ar(n, 0.003, 0.03)))
    p.append((1.2, 0.45 * bell(2093, 0.6, ratios=(1, 2.0, 3.0), amps=(1, .3, .1), tau=0.3)))
    return mix(p)
@snd('gears', 'Chug-whirr-clank (machine)', 'school')
def _():
    n = N(1.4); wh = lp(0.25 * nrm(osc(K([180, 320, 260], n), 'saw')), 1200) * ar(n, 0.1, 0.2)
    return mix([(0, wh)] + [(i * 0.11, 0.7 * click(600, 3500, 0.012, tone=400 + 60 * (i % 3), dur=0.07)) for i in range(11)])
@snd('hammer', 'Tok-tok-tok! Ting! (build)', 'school')
def _():
    tk = lambda g: g * mix([(0, thump(500, 200, 0.12, 0.03)), (0, click(800, 4500, 0.008, tone=800, dur=0.06)), (0.01, 0.3 * bell(2800, 0.3, ratios=(1, 2.4), amps=(1, .4), tau=0.1))])
    return mix([(0, tk(1.0)), (0.28, tk(.9)), (0.56, tk(.9)), (0.9, 0.5 * bell(1760, 0.8, ratios=(1, 2.0, 3.0), amps=(1, .3, .1), tau=0.4))])
@snd('oven', 'Tick-tick-DING! (bakery)', 'school')
def _():
    tk = [(i * 0.18, 0.7 * click(1200, 5000, 0.008, tone=1300, dur=0.05)) for i in range(4)]
    return mix(tk + [(0.8, bell(1568, 1.0, ratios=(1, 2.0, 2.76), amps=(1, .35, .2), tau=0.7)), (1.3, 0.7 * bell(1568, 1.0, ratios=(1, 2.0, 2.76), amps=(1, .35, .2), tau=0.7))])
@snd('broom', 'Swish-swish (sweep / clean)', 'school')
def _():
    def sw():
        n = N(0.35); return 0.7 * nrm(bp(noise(n), 1500, 7000)) * np.sin(np.pi * np.linspace(0, 1, n)) ** 1.3 * (0.7 + 0.3 * np.abs(np.sin(2 * np.pi * 60 * T(n))))
    return mix([(0, sw()), (0.42, sw()), (0.84, 0.9 * sw()), (1.26, 0.8 * sw())])
@snd('wake', 'Brrring! (wake up)', 'school')
def _():
    p = []
    for g in range(2):
        for i in range(14): p.append((g * 0.75 + i * 0.04, bell(2100 if i % 2 == 0 else 2750, 0.1, ratios=(1, 2.1, 3.4), amps=(1, .5, .3), tau=0.05)))
    return mix(p)
@snd('mic', 'Tap-tap, test! (microphone)', 'school')
def _():
    tp = lambda g: g * mix([(0, thump(130, 70, 0.08, 0.03)), (0, 0.6 * burst(0.03, 200, 2500, 0.01))])
    fb = 0.25 * sweep(1800, 3000, 0.5, harm=0.1) * np.sin(np.pi * np.linspace(0, 1, N(0.5))) ** 2
    return mix([(0, tp(1)), (0.2, tp(1)), (0.4, tp(.9)), (0.8, fb)])
@snd('arcade', 'Bip-boop-coin! (play / game)', 'school')
def _():
    def sq(f, d): n = N(d); return lp(nrm(osc(np.full(n, f), 'square')), 3500) * ar(n, 0.002, 0.01)
    p = [(a, 0.6 * sq(f, .08)) for a, f in [(0, 523), (0.09, 659), (0.18, 784), (0.27, 1046)]]
    return mix(p + [(0.5, 0.7 * sq(988, .07)), (0.58, 0.7 * sq(1319, .3))])
@snd('crack', 'Crack! (bat / hit)', 'school')
def _():
    hit = mix([(0, click(1500, 7000, 0.01, tone=1100, dur=0.08)), (0, thump(700, 300, 0.1, 0.025)), (0.02, 0.5 * bell(1800, 0.3, ratios=(1, 2.3), amps=(1, .4), tau=0.08))])
    wh = 0.3 * nrm(bp(noise(N(0.4)), 600, 4000)) * np.sin(np.pi * np.linspace(0, 1, N(0.4))) ** 1.5
    return mix([(0, hit), (0.05, wh)])
@snd('thwap', 'Thwap! (glove / catch)', 'school')
def _():
    wh = 0.5 * nrm(bp(noise(N(0.25)), 500, 3500)) * np.sin(np.pi * np.linspace(0, 1, N(0.25)))
    th = mix([(0, thump(220, 100, 0.14, 0.04)), (0, 0.8 * burst(0.06, 400, 3000, 0.02)), (0.01, 0.4 * click(1000, 5000, 0.006, dur=0.04))])
    return mix([(0, wh), (0.25, th)])
@snd('skate', 'Shhhk-clack! (ice / skate)', 'school')
def _():
    n = N(0.6); sh = 0.7 * nrm(bp(noise(n), 2500, 9000)) * K([.3, 1, .6], n) * ar(n, 0.05, 0.1) * np.sin(np.pi * np.linspace(0, 1, n)) ** 0.6
    ck = mix([(0, click(1200, 6000, 0.012, tone=1500, dur=0.08)), (0, 0.8 * thump(350, 160, 0.1, 0.03))])
    return mix([(0, sh), (0.62, ck), (0.78, 0.7 * ck)])

# ---- batch 5: numbers, ordinals, colours, shapes, directions, size
PENTA = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.5, 1568.0, 1760.0]
def _reg_num(k):
    @snd(f'num{k}', f'{k} ding{"s" if k > 1 else ""}! (number {k})', 'number')
    def _():
        return mix([(i * 0.16, xylo(PENTA[i], 0.35)) for i in range(k)])
for _k in range(1, 11): _reg_num(_k)
@snd('num0', 'Bwoop... (zero)', 'number')
def _():
    n = N(0.5)
    return mix([(0, sweep(900, 200, 0.35) * dec(N(0.35), 0.15) * ar(N(0.35), 0.005, 0.05)), (0.3, 0.35 * bell(660, 0.5, ratios=(1, 2.0), amps=(1, .2), tau=0.3))])
@snd('numup', 'Rrrrip-ding! (big numbers)', 'number')
def _():
    sc = [523.25 * 2 ** (s / 12) for s in [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28, 31]]
    return mix([(i * 0.06, xylo(f, 0.2)) for i, f in enumerate(sc)] + [(0.9, 0.8 * bell(3136, 0.8, ratios=(1, 2.0, 3.01), amps=(1, .3, .1), tau=0.4))])
@snd('ladder', 'Do-mi-sol-DING! (1st 2nd 3rd...)', 'number')
def _():
    ns = [523.25, 659.25, 783.99, 1046.5]
    return mix([(i * 0.13, xylo(f, 0.3)) for i, f in enumerate(ns)] + [(0.52, 0.7 * bell(2093, 0.8, ratios=(1, 2.0, 3.0), amps=(1, .3, .1), tau=0.4))])
@snd('paint', 'Swish-bloop! (colours)', 'number')
def _():
    n = N(0.5); sw = 0.5 * nrm(bp(noise(n), 600, 5000)) * np.sin(np.pi * np.linspace(0, 1, n)) ** 1.2
    bl = lambda f0, f1, d, tau: sweep(f0, f1, d) * dec(N(d), tau) * ar(N(d), 0.004, 0.03)
    return mix([(0, sw), (0.45, 0.9 * bl(300, 900, 0.14, 0.07)), (0.62, 0.7 * bl(400, 1200, 0.12, 0.06)), (0.8, 0.5 * bell(1760, 0.5, ratios=(1, 2.0, 3.0), amps=(1, .3, .1), tau=0.3))])
@snd('shape', 'Pop-pip-pop! (shapes)', 'number')
def _():
    pop = lambda f0: mix([(0, burst(0.03, 600, 5000, 0.01)), (0, 0.9 * sweep(f0, f0 * .25, 0.1) * dec(N(0.1), 0.04))])
    return mix([(i * 0.15, pop(f)) for i, f in enumerate((900, 1200, 1500))])
@snd('compass', 'Tick-tick-ding! (compass)', 'number')
def _():
    p = []; t = 0
    for i in range(10): p.append((t, 0.7 * click(2000, 7000, 0.004, tone=2400, dur=0.02))); t += 0.05 + 0.012 * i
    return mix(p + [(t + 0.1, bell(1760, 0.9, ratios=(1, 2.4, 4.1), amps=(1, .4, .15), tau=0.5))])
@snd('blinker', 'Tick-tock tick-tock (turn signal)', 'number')
def _():
    ti = lambda: click(1200, 5000, 0.01, tone=1900, dur=0.05); to = lambda: click(800, 4000, 0.012, tone=1300, dur=0.06)
    return mix([(i * 0.22, ti() if i % 2 == 0 else to()) for i in range(6)])
@snd('rise', 'Wheeeep! up (up / high)', 'number')
def _():
    return mix([(0, 0.7 * sweep(500, 2400, 0.6, harm=0.15, vib=(8, 0.02)) * ar(N(0.6), 0.02, 0.08)), (0.5, 0.4 * bell(2400, 0.5, ratios=(1, 2.0, 3.0), amps=(1, .3, .1), tau=0.3))])
@snd('fall', 'Wheeeop! down (down / low)', 'number')
def _():
    return 0.7 * sweep(2400, 500, 0.6, harm=0.15, vib=(8, 0.02)) * ar(N(0.6), 0.02, 0.08)
@snd('stomp', 'Boom! stomp! (big)', 'number')
def _():
    st = lambda: mix([(0, thump(90, 40, 0.35, 0.12)), (0, 0.6 * burst(0.12, 100, 1200, 0.05)), (0, 0.3 * click(300, 1500, 0.02, dur=0.06))])
    return mix([(0, st()), (0.5, st()), (0.52, 0.2 * nrm(lp(noise(N(1.0)), 150)) * dec(N(1.0), 0.35))])
@snd('tiny', 'Tink-tink-tink! (small)', 'number')
def _():
    return mix([(i * 0.1, 0.8 * bell(f, 0.25, ratios=(1, 2.3), amps=(1, .3), tau=0.08)) for i, f in enumerate([4186, 4699, 5274, 6272])])
@snd('slow', 'Wooo-oop... (slow)', 'number')
def _():
    n = N(1.4); t = T(n); f = K([520, 380, 140], n, True) * (1 + 0.04 * np.sin(2 * np.pi * 3 * t))
    return nrm(lp(osc(f, 'saw'), 900)) * ar(n, 0.05, 0.3)
@snd('fanfare', 'Ta-ta-ta-TAAA! (castle / king)', 'number')
def _():
    return mix([(0, brass(392, 0.14)), (0.16, brass(392, 0.14)), (0.32, brass(392, 0.14)), (0.5, brass(523.25, 0.9)), (0.5, 0.6 * brass(659.25, 0.9)), (0.5, 0.4 * brass(784, 0.9))])

# ---- batch 6: second takes ("B") of the weakest clips, to audition next to the originals. Not mapped to words.
@snd('cow_b', 'Moooo, take B (cow)', 'alt')
def _():
    n = N(1.8)
    return voice(1.8, [92, 120, 165, 150, 118, 80], [[250, 330, 520, 560, 500, 360], [850, 950, 1000, 950, 900, 780], [2300] * 6], bw=(70, 100, 160), vib=(4.5, 0.015),
                 jit=0.015, breath=0.05, am=(26, 0.12), tilt=2600, extra_low=0.6, env=ar(n, 0.2, 0.5) * (0.75 + 0.25 * np.hanning(n)))
@snd('pig_b', 'Oink! snort! take B (pig)', 'alt')
def _():
    def oink(sc, d):
        n = N(d)
        return voice(d, [210 * sc, 330 * sc, 260 * sc, 150 * sc], [[520, 540, 420, 330], [1100, 1200, 1500, 1300], [2500] * 4], bw=(100, 150, 200), jit=0.03,
                     am=(90, 0.6), breath=0.12, tilt=4500, env=ar(n, 0.01, 0.05) * dec(n, 0.45))
    sn = burst(0.12, 500, 4000, 0.05) * ar(N(0.12), 0.005, 0.04)
    return mix([(0, oink(1, 0.3)), (0.3, 0.5 * sn), (0.5, oink(1.1, 0.28)), (0.8, 0.5 * sn)])
@snd('horse_b', 'Neigh! take B (horse)', 'alt')
def _():
    sq = voice(0.38, [650, 1000, 1450], [[700, 850, 950], [1500, 1700, 1900], [2800] * 3], bw=(120, 160, 220), vib=(11, 0.04), breath=0.12, am=(60, 0.2), tilt=6000, env=ar(N(0.38), 0.03, 0.02))
    wb = voice(0.85, [1350, 1100, 1250, 900, 1000, 700, 560], [[900, 850, 900, 800, 800, 700, 650], [1800, 1700, 1800, 1500, 1500, 1300, 1200], [2800] * 7],
               bw=(120, 160, 220), vib=(14, 0.05), breath=0.18, am=(24, 0.4), tilt=5500, env=ar(N(0.85), 0.01, 0.2))
    fl = nrm(lp(noise(N(0.5)), 700) * (0.5 + 0.5 * np.sin(2 * np.pi * 22 * T(N(0.5)))) * ar(N(0.5), 0.03, 0.2))
    return mix([(0, sq), (0.36, wb), (1.25, 0.5 * fl)])
@snd('elephant_b', 'Trumpet! take B (elephant)', 'alt')
def _():
    n = N(1.5)
    tr = voice(1.5, [280, 520, 680, 700, 640, 560, 430], [[700, 900, 1000, 1000, 950, 900, 800], [1300, 1500, 1700, 1700, 1600, 1500, 1300], [2400] * 7], bw=(90, 130, 200),
               vib=(8, 0.03), am=(55, 0.35), breath=0.16, jit=0.015, tilt=8000, extra_low=0.2, env=ar(n, 0.05, 0.35))
    return mix([(0, 0.6 * burst(0.18, 800, 6000, 0.08)), (0.02, tr)])
@snd('lion_b', 'ROAR! take B (lion)', 'alt')
def _():
    g = voice(0.45, [75, 95, 110], [[450, 550, 600], [800, 900, 1000], [2400] * 3], bw=(140, 200, 300), am=(30, 0.6), breath=0.35, jit=0.05, tilt=2400, extra_low=0.7, env=ar(N(0.45), 0.1, 0.1))
    r = voice(1.0, [150, 190, 160, 120, 85, 65], [[700, 850, 800, 700, 600, 500], [1100, 1300, 1200, 1000, 900, 800], [2400] * 6], bw=(150, 220, 320), am=(28, 0.6), breath=0.4, jit=0.05,
              tilt=2600, extra_low=0.6, env=ar(N(1.0), 0.05, 0.45))
    gr = lambda: voice(0.18, [100, 70], F3('o', 'o'), bw=(140, 200, 300), am=(40, 0.7), breath=0.35, jit=0.06, env=ar(N(0.18), 0.01, 0.06))
    return mix([(0, 0.8 * g), (0.4, r), (1.45, 0.8 * gr()), (1.68, 0.7 * gr()), (1.9, 0.6 * gr())])
@snd('rooster_b', 'Cock-a-doodle-doo! take B (rooster)', 'alt')
def _():
    def sy(f, F, d, vib=None, am=None, a=0.01, r=0.05):
        n = N(d); return voice(d, f, F, vib=vib, am=am, breath=0.1, tilt=6000, env=ar(n, a, r) * np.hanning(n) ** 0.15)
    return mix([
        (0.00, sy([600, 900], [[700, 800], [1500, 1800], [2700, 2800]], 0.17)),
        (0.22, sy([900, 1150], [[750, 800], [1700, 1900], [2800, 2900]], 0.10)),
        (0.36, sy([1000, 1350, 1700], [[500, 600, 700], [2000, 2100, 2200], [3000, 3000, 3000]], 0.32, vib=(16, 0.04))),
        (0.74, sy([1450, 1500], [[650, 650], [1900, 1900], [2900, 2900]], 0.16)),
        (0.95, sy([1650, 1500, 1100, 800, 600], [[700, 700, 650, 600, 550], [1800, 1700, 1500, 1300, 1100], [2800] * 5], 0.95, vib=(10, 0.04), am=(55, 0.25), a=0.03, r=0.3)),
    ])

# ------------------------------------------------------------------ export
def finish(x):
    x = x - np.mean(x); x = hp(x, 45, 2)
    pk = np.max(np.abs(x)) + 1e-9; x = x / pk
    act = np.abs(x) > 0.05; r = rms(x[act]) if act.any() else rms(x)
    x = x * (0.2 / r)                                                        # even loudness for every clip (by RMS)
    a = np.abs(x); knee = 0.5                                                 # soft limiter: keeps clicks round, never clips
    x = np.where(a > knee, np.sign(x) * (knee + 0.3 * np.tanh((a - knee) / 0.3)), x)
    x = x * 0.9
    n = len(x); fi = N(0.003); fo = N(0.03)
    x[:fi] *= np.linspace(0, 1, fi); x[-fo:] *= np.linspace(1, 0, fo)
    x = np.concatenate([x, np.zeros(N(0.06))])
    y = signal.resample_poly(x, 1, SR // OUT_SR)
    return np.clip(y, -1, 1).astype(np.float32)

def write_mp3(y, path):
    with tempfile.NamedTemporaryFile(suffix='.wav', delete=False) as f: tmp = f.name
    with wave.open(tmp, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(OUT_SR); w.writeframes((y * 32767).astype('<i2').tobytes())
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', tmp, '-codec:a', 'libmp3lame', '-b:a', '56k', '-ac', '1', path], check=True)
    os.unlink(tmp)

def mp3_ms(path):
    try:
        r = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path], capture_output=True, text=True, check=True)
        return int(float(r.stdout.strip()) * 1000)
    except Exception:
        return 0

def main():
    keep = '--keep-existing' in sys.argv
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'sfx', 'critters'); os.makedirs(out, exist_ok=True)
    only = [a for a in sys.argv[1:] if not a.startswith('--')]
    index = {}
    for key, fn in S.items():
        if only and key not in only: continue
        p = os.path.join(out, key + '.mp3')
        if keep and os.path.exists(p): index[key] = {'label': META[key][0], 'cat': META[key][1], 'file': key + '.mp3', 'ms': mp3_ms(p), 'kept': True}; continue
        y = finish(fn()); write_mp3(y, p)
        index[key] = {'label': META[key][0], 'cat': META[key][1], 'file': key + '.mp3', 'ms': int(len(y) / OUT_SR * 1000)}
        print(f'{key:12s} {len(y) / OUT_SR:4.2f}s  {os.path.getsize(p) // 1024:3d} KB  {META[key][0]}')
    if not only:
        with open(os.path.join(out, 'index.json'), 'w', encoding='utf8') as f: json.dump({'v': 1, 'made': 'synth', 'clips': index}, f, ensure_ascii=False, indent=1)
        print(len(index), 'clips ->', os.path.normpath(out))

if __name__ == '__main__':
    main()
