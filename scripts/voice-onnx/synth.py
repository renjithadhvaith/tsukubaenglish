import re, numpy as np, sys
sys.path.insert(0, __import__("os").path.dirname(__import__("os").path.abspath(__file__)))
import voicepack_maker as vm
from misaki import en, espeak
from kokoro_onnx import Kokoro
vm.SYNTH_TAG = '|carrier3h-onnx'
g2p = en.G2P(trf=False, british=False, fallback=espeak.EspeakFallback(british=False))
kok = Kokoro('./kokoro-v1.0.onnx', './voices-v1.0.bin')
VOICE, SPEED, SHORT_WORDS, CARRIER = 'af_heart', 0.9, 3, 'Next.'
def _american(st):
    ps, _ = g2p(st)
    a, sr = kok.create(ps, voice=VOICE, speed=SPEED, is_phonemes=True)
    assert sr == vm.SR
    return np.asarray(a, np.float32), None
def is_short(text): return len(re.sub(r"\[([^\]]*)\]\(/[^/]*/\)", r"\1", text).split()) <= SHORT_WORDS
def american(text):
    """Same idea as the notebook's SHORT_LINE_FIX (carrier3): a line of 1-3 words is said as "Next. <line>." and cut where the
    silence after the carrier ends. The ONNX model gives no word timing, so the silence is found from the sound alone."""
    st = vm.letter_markup(text.replace('’', "'").replace('‘', "'"))
    if is_short(st):
        tail = '' if re.search(r"[.!?…]\)?$", st) else '.'
        a, _ = _american(CARRIER + ' ' + st + tail)
        win = int(0.005 * vm.SR); n = a.size // win
        lev = np.array([np.sqrt(np.mean(a[j * win:(j + 1) * win] ** 2)) + 1e-9 for j in range(n)])
        quiet = lev < np.max(np.abs(a)) * 10 ** (-45 / 20)
        lo, hi = int(0.2 * vm.SR / win), min(n, int(1.1 * vm.SR / win))
        best, run, start = (0, 0), 0, lo                      # the longest quiet stretch = the pause after "Next."
        for j in range(lo, hi):
            if quiet[j]:
                if run == 0: start = j
                run += 1
                if run > best[0]: best = (run, start)
            else: run = 0
        end = best[1] + best[0]                                # first sound of the word
        if best[0] * win >= 0.04 * vm.SR and (a.size - end * win) >= 0.18 * vm.SR:
            out = a[end * win:].copy(); f = min(out.size, int(0.006 * vm.SR)); out[:f] *= np.linspace(0, 1, f)
            return out, None
        print('  carrier cut not found for', repr(text), '- made without the carrier')
    return _american(st)
