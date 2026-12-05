# 🔤 Phonics sounds, step 2 of 2: cut each single sound out of the raw recordings (scripts/colab/phonics_sounds.py).
# Edges were measured with Praat (parselmouth) on the Dec 2026 recordings: stops end before the vowel's first voiced frame,
# /f/ and /s/ are held hiss (time-stretched), the short /ɪ/ comes from "pig". Re-measure the edges if the voice is remade.
# Usage: python scripts/phonics_cut.py <unzipped phraw folder> [out folder]   (needs soundfile librosa praat-parselmouth ffmpeg)
import json, numpy as np, soundfile as sf, librosa, subprocess, parselmouth, warnings; warnings.filterwarnings('ignore')
import sys
D = sys.argv[1] if len(sys.argv) > 1 else 'phraw'; OUT = sys.argv[2] if len(sys.argv) > 2 else 'public/voice/phonics'; SR = 24000
meta=json.load(open(f'{D}/meta.json')); idx={m['text']:int(k) for k,m in meta.items()}
def wav(text): y,_=sf.read(f'{D}/{idx[text]:02d}.wav'); return y.astype(np.float32)
# sound: (source line, start s, end s, kind, stretch-to seconds or None)
CUTS = {
  'a': ("Next. [a](/ˈæ/).", 1.180, 1.340, 'vowel', None),
  'e': ("Next. [e](/ˈɛ/).", 1.215, 1.430, 'vowel', None),
  'i': ("Next. pig.",        1.150, 1.310, 'vowel', None),   # true short /ɪ/ (the isolated one drifted toward "ee")
  'o': ("Next. [o](/ˈɑ/).", 1.220, 1.410, 'vowel', None),
  'u': ("Next. [u](/ˈʌ/).", 1.190, 1.385, 'vowel', None),
  's': ("Next. [s](/sss/).", 1.185, 1.400, 'hold', 0.30),
  'm': ("Next. [m](/mmm/).", 1.035, 1.320, 'hold', None),
  'n': ("Next. [n](/nnn/).", 1.015, 1.310, 'hold', None),
  'f': ("Next. off.",        1.100, 1.250, 'hold', 0.28),
  'x': ("Next. box.",        1.320, 1.512, 'hold', None),
  'k': ("Next. cat.",        1.018, 1.092, 'stop', None),
  't': ("Next. top.",        0.955, 1.030, 'stop', None),
  'p': ("Next. pig.",        1.042, 1.122, 'stop', None),
  'h': ("Next. hat.",        0.860, 0.942, 'stop', None),
  'b': ("Next. bat.",        0.925, 0.968, 'stop', None),
  'd': ("Next. dog.",        0.995, 1.045, 'stop', None),
  'g': ("Next. got.",        0.940, 1.000, 'stop', None),
}
for name,(src,a,b,kind,stretch) in CUTS.items():
    y=wav(src); seg=y[int(a*SR):int(b*SR)].copy()
    if stretch: seg=librosa.effects.time_stretch(seg, rate=len(seg)/SR/stretch).astype(np.float32)   # a hiss held longer, same sound
    fi=int(0.004*SR); fo=int({'stop':0.010,'vowel':0.035,'hold':0.05}[kind]*SR); fo=min(fo,len(seg)//3)
    seg[:fi]*=np.linspace(0,1,fi); seg[-fo:]*=np.linspace(1,0,fo)
    if kind=='vowel':                                  # same loudness for every vowel (RMS), others by peak
        seg=seg/ (np.sqrt(np.mean(seg**2))+1e-9) * 0.16
    else: seg=seg/(np.abs(seg).max()+1e-9)*(0.55 if kind=='stop' else 0.6)
    seg=np.clip(seg,-0.95,0.95)
    seg=np.concatenate([np.zeros(int(0.02*SR),np.float32),seg,np.zeros(int(0.04*SR),np.float32)])
    sf.write(f'/tmp/ph_{name}.wav',seg,SR)
    subprocess.run(['ffmpeg','-loglevel','error','-y','-i',f'/tmp/ph_{name}.wav','-ac','1','-b:a','64k',f'{OUT}/{name}.mp3'],check=True)
# ---- re-measure what was made
TG={'a':(669,2349),'e':(731,2058),'i':(483,2365),'o':(936,1551),'u':(753,1426)}
for name in CUTS:
    snd=parselmouth.Sound(f'/tmp/ph_{name}.wav'); d=snd.duration-0.06
    p=snd.to_pitch_ac(time_step=0.005,pitch_floor=100,pitch_ceiling=500,voicing_threshold=0.4)
    vf=np.mean([p.get_value_at_time(t)==p.get_value_at_time(t) for t in np.arange(0.025,snd.duration-0.04,0.005)])
    y,_=sf.read(f'/tmp/ph_{name}.wav'); cen=librosa.feature.spectral_centroid(y=y.astype(float),sr=SR).mean()
    extra=''
    if name in TG:
        fm=snd.to_formant_burg(time_step=0.005,max_number_of_formants=5,maximum_formant=5500); ts=np.linspace(0.02+d*0.3,0.02+d*0.7,9)
        f1=np.nanmedian([fm.get_value_at_time(1,t) for t in ts]); f2=np.nanmedian([fm.get_value_at_time(2,t) for t in ts]); extra=f'  F1,F2={round(f1)},{round(f2)}  target≈{TG[name]}'
    print(f"{name}: {CUTS[name][3]:5}  {d*1000:4.0f} ms  voiced {vf*100:3.0f}%  centroid {cen:5.0f} Hz{extra}")
