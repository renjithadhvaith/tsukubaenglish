# 👂 Voice check (Dec 2026): listen to every NEW clip with Whisper and flag any whose words differ from its line.
# Catches what the ear check catches: a leftover carrier word ("next"), a lost first sound, an extra "a".
# Run in Learning_Hub_Voices after step 7:  !pip -q install faster-whisper   then   %run scripts/voice_check.py <lines.tsv>
import sys, re, json, os
import numpy as np, librosa
from faster_whisper import WhisperModel

LINES = sys.argv[1] if len(sys.argv) > 1 else 'voice-lines.tsv'
PACKDIR = sys.argv[2] if len(sys.argv) > 2 else '/content/out/voice'
idx = json.load(open(os.path.join(PACKDIR, 'index.json'), encoding='utf-8'))
want = {}
for line in open(LINES, encoding='utf-8'):
    p = line.rstrip('\r\n').split('\t')
    if len(p) >= 3 and p[0] and p[0] != 'key':
        want[p[0]] = p[2]
NUM = {'0': 'zero', '1': 'one', '2': 'two', '3': 'three', '4': 'four', '5': 'five', '6': 'six', '7': 'seven', '8': 'eight', '9': 'nine', '10': 'ten'}
def words(s):
    s = s.lower().replace('-', ' ').replace('’', "'")
    s = re.sub(r"[^a-z0-9' ]", ' ', s)
    return [NUM.get(w, w) for w in s.split() if w not in ('hmm', 'hm', 'mm', 'mmm', 'um', 'uh')]

model = WhisperModel('small.en', device='cpu', compute_type='int8')  # CPU: Colab's CUDA libraries don't match faster-whisper's (libcublas.so.12)
cache, bad, ok = {}, [], 0
for k, text in want.items():
    e = idx['lines'].get(k)
    if not e:
        bad.append((k, text, '(no clip)')); continue
    pack = idx['packs'][e[0]]
    if pack not in cache:
        cache[pack] = librosa.load(os.path.join(PACKDIR, pack), sr=16000)[0]
    a = cache[pack][int(e[1] * 16):int((e[1] + e[2]) * 16)]
    a = np.pad(a, (4000, 4000))
    segs, _ = model.transcribe(a, language='en', beam_size=5, initial_prompt='Kids vehicle game: dump truck, bulldozer, excavator, crane, tow truck.')
    heard = ' '.join(s.text for s in segs).strip()
    if words(heard) == words(text):
        ok += 1
    else:
        bad.append((k, text, heard))
print(f'✅ {ok} clips say exactly their line;  ⚠️ {len(bad)} to look at:')
for k, t, h in bad:
    print(f'   {t!r:45} heard {h!r}')
json.dump([{'key': k, 'text': t, 'heard': h} for k, t, h in bad], open('/content/voice_check.json', 'w'), indent=1)
