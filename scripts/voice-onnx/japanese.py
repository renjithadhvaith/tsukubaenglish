"""🗾 Japanese words in a Japanese voice (9 Dec 2026).
af_heart is an American voice, so "Itadakimasu" came out as "Eye-ta-da-ki-mah-soo". The few Japanese words the app says
are made here with Kokoro's Japanese voice jf_alpha, from kana, and replace the American clips under the same keys.

Setup (once): uv pip install --python <venv python> pyopenjtalk-plus fugashi unidic-lite jaconv mojimoji
Run from the repo root:
  python3 scripts/voice-onnx/japanese.py <out dir>
Then copy the new pack into public/voice/, merge its lines into index.json (they replace the old keys), and run
python3 scripts/voice-trims.py."""
import sys, os, json, datetime
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
os.chdir(HERE); sys.path.insert(0, HERE)
import voicepack_maker as vm
from misaki import ja
from kokoro_onnx import Kokoro
vm.SYNTH_TAG = '|jf_alpha'
g2p = ja.JAG2P(); kok = Kokoro('./kokoro-v1.0.onnx', './voices-v1.0.bin')
# key (as the app looks it up) -> what to say, in kana
WORDS = {
    'itadakimasu': 'いただきます！',
    'gochisosama': 'ごちそうさまでした。',
    'gochisousama': 'ごちそうさまでした。',
    'gochisosamadeshita': 'ごちそうさまでした。',
    'ittekimasu': 'いってきます！',
    'oyasumi': 'おやすみ。',
    'oyasuminasai': 'おやすみなさい。',
    'tadaima': 'ただいま！',
    'ittekimasu ittekimasu': 'いってきます！',
}
def synth(kana):
    ps, _ = g2p(kana)
    a, sr = kok.create(ps, voice='jf_alpha', speed=0.95, is_phonemes=True)
    assert sr == vm.SR
    return np.asarray(a, np.float32), None
out = sys.argv[1]
rows = [{'key': k, 'pack': 'japanese', 'text': k, 'speech': v} for k, v in WORDS.items() if k != 'ittekimasu ittekimasu']
idx = {'v': 1, 'voice': 'kokoro-jf_alpha', 'made': datetime.date.today().isoformat(), 'packs': [], 'lines': {}}
vm.make_pack(rows, synth, out, 'jf_alpha', old_index=idx, made=idx['made'])
