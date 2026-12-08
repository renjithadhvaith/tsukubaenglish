"""🎧 Make voice lines with a listening check (8 Dec 2026).
Every clip is heard by Whisper (base.en, via sherpa-onnx) before it is kept. A short line is tried with the "Next." carrier,
then without it, then again; the take Whisper hears best is kept, and a take where it hears "next" loses half its score.
Why: before a vowel Kokoro runs "Next." into the line ("Nex-ta pizza"), so the carrier cut left "sta pizza" / "Next, a salad".

Setup (once): the README's steps, then
  pip install sherpa-onnx
  curl -L -o w.tar.bz2 https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/sherpa-onnx-whisper-base.en.tar.bz2 && tar xjf w.tar.bz2
  (put the sherpa-onnx-whisper-base.en folder in scripts/voice-onnx/)
Run from the repo root:
  python3 scripts/voice-onnx/checked.py <out dir> <batch.tsv> [redo.json]     # redo.json = list of keys to remake
  python3 scripts/voice-onnx/checked.py --audit <batch.tsv> <bad.json>        # only listen to the clips the site has
Then merge the pack like the README says. <out dir>/report.json lists what Whisper heard for every line; read the low scores
(Japanese words such as onigiri are often "misheard" as "Oni Gary": that is Whisper, not the clip)."""
import sys, os, re, json, difflib, subprocess, datetime
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE)); V = os.path.join(ROOT, 'public/voice/')
D = os.path.join(HERE, 'sherpa-onnx-whisper-base.en/')
import sherpa_onnx as so
rec = so.OfflineRecognizer.from_whisper(encoder=D + 'base.en-encoder.int8.onnx', decoder=D + 'base.en-decoder.int8.onnx', tokens=D + 'base.en-tokens.txt', num_threads=4)
def hear(a, sr=16000):
    s = rec.create_stream(); pad = np.zeros(int(sr * 0.3), np.float32); s.accept_waveform(sr, np.concatenate([pad, a.astype(np.float32), pad])); rec.decode_stream(s); return s.result.text.strip()
def clip(pack, start, dur, pre=0):
    raw = subprocess.run(['ffmpeg', '-v', 'quiet', '-ss', str(max(0, start - pre) / 1000), '-t', str((dur + pre) / 1000), '-i', pack, '-f', 's16le', '-ac', '1', '-ar', '16000', '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.int16).astype(np.float32) / 32768
NUM = {'one': '1', 'two': '2', 'three': '3', 'four': '4'}
def norm(t): t = t.lower().replace('’', "'"); t = re.sub(r"[^a-z0-9' ]", ' ', t); return ''.join(NUM.get(w, w) for w in t.split())
def score(text, heard): return difflib.SequenceMatcher(None, norm(text), norm(heard)).ratio()
def rows_of(tsv): return [l.rstrip('\n').split('\t') for l in open(tsv, encoding='utf-8')][1:]

if __name__ == '__main__' and sys.argv[1] == '--audit':
    I = json.load(open(V + 'index.json')); L = I['lines']; bad = []
    for k, _, text, *_ in rows_of(sys.argv[2]):
        if k not in L: continue
        p, st, d = L[k][:3]; h = hear(clip(V + I['packs'][p], st, d, 80)); sc = score(text, h)
        if sc < 0.9 or ('next' in h.lower() and 'next' not in text.lower()): bad.append([k, text, h, round(sc, 2)])
    json.dump(bad, open(sys.argv[3], 'w'), indent=0); print(len(bad), 'clips to listen to / remake'); sys.exit()

os.chdir(HERE); sys.path.insert(0, HERE)
import librosa, synth as S, voicepack_maker as vm
os.chdir(ROOT)
out, tsv = sys.argv[1], sys.argv[2]; redo = set(json.load(open(sys.argv[3]))) if len(sys.argv) > 3 else set()
IDX = json.load(open(V + 'index.json')); report = []
def checked(text):
    takes = []
    for how in ('carrier', 'plain', 'slow', 'fast'):  # Kokoro sometimes loops ("Is it is it is it…") at 0.9; 0.88 / 0.93 fixes it
        if how in ('slow', 'fast'):
            ps, _ = S.g2p(vm.letter_markup(text)); a, _ = S.kok.create(ps, voice=S.VOICE, speed=0.88 if how == 'slow' else 0.93, is_phonemes=True); a, w = np.asarray(a, np.float32), None
        else: a, w = S.american(text) if how == 'carrier' else S._american(vm.letter_markup(text))
        h = hear(librosa.resample(a, orig_sr=vm.SR, target_sr=16000)); sc = score(text, h) - (0.5 if 'next' in h.lower() and 'next' not in text.lower() else 0)
        takes.append((sc, how, a, w, h))
        if sc >= 0.95: break
    best = max(takes, key=lambda t: t[0]); report.append({'text': text, 'score': round(best[0], 3), 'take': best[1], 'heard': best[4]})
    if len(report) % 25 == 0: print(len(report), 'done', flush=True); json.dump(report, open(out + '/report.json', 'w'), indent=0)
    return best[2], best[3]
have = {k for k in IDX['lines'] if k not in redo}
need = [r for r in vm.read_lines(tsv) if r['key'] not in have]
print(len(need), 'lines to make', flush=True)
idx, files, failed = vm.make_pack(need, checked, out, 'af_heart', made=datetime.date.today().isoformat(), log=lambda *a: print(*a, flush=True))
json.dump(report, open(out + '/report.json', 'w'), indent=0); print('failed', failed)
