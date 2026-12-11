"""🗾 Clay Grammar Comics, Japanese lines (Dec 2026): Kokoro's Japanese voice jf_alpha, as in japanese.py.
Run from the repo root:  python3 scripts/voice-onnx/claycomics_ja.py <out dir>
Reads scripts/colab/voice-batches/claycomics-ja.tsv (made by bun scripts/voice-claycomics.ts); speech column = what is said.
Then copy the pack into public/voice/, merge its lines into index.json, run python3 scripts/voice-trims.py."""
import sys, os, datetime
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
TSV = os.path.join(ROOT, 'scripts/colab/voice-batches/claycomics-ja.tsv')
out = os.path.abspath(sys.argv[1])
os.chdir(HERE); sys.path.insert(0, HERE)
import voicepack_maker as vm
from misaki import ja
from kokoro_onnx import Kokoro
vm.SYNTH_TAG = '|jf_alpha'
g2p = ja.JAG2P(); kok = Kokoro('./kokoro-v1.0.onnx', './voices-v1.0.bin')
def synth(kana):
    ps, _ = g2p(kana)
    a, sr = kok.create(ps, voice='jf_alpha', speed=0.95, is_phonemes=True)
    assert sr == vm.SR
    return np.asarray(a, np.float32), None
rows = []
for l in open(TSV, encoding='utf-8').read().splitlines()[1:]:
    k, pack, text, speech = l.split('\t')
    rows.append({'key': k, 'pack': pack, 'text': text, 'speech': speech})
idx = {'v': 1, 'voice': 'kokoro-jf_alpha', 'made': datetime.date.today().isoformat(), 'packs': [], 'lines': {}}
vm.make_pack(rows, synth, out, 'jf_alpha', old_index=idx, made=idx['made'])
