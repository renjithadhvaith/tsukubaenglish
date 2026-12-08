# Making Hub voices without Colab (kokoro-onnx)

Use this when Colab's zip can't be downloaded. It uses the same Kokoro v1.0 weights and af_heart voice, but has no word timing, so lines made this way have no word highlights.

1. Run `pip install --ignore-requires-python kokoro-onnx soundfile librosa "misaki[en]>=0.9.4"`, then install the `en_core_web_sm` wheel from the spaCy models' GitHub releases.
2. Put `kokoro-v1.0.onnx` and `voices-v1.0.bin` (from the thewh1teagle/kokoro-onnx GitHub release `model-files-v1.0`) in this folder.
3. Copy `voicepack_maker.py` out of `scripts/colab/Learning_Hub_Voices.ipynb` (cell 2, without the `%%writefile` line) into this folder.
4. From the repo root, run `python3 scripts/voice-onnx/run.py <out dir> scripts/colab/voice-batches/<list>.tsv`. It makes only the lines that `public/voice/index.json` doesn't have yet.
5. Copy the new packs into `public/voice/`, add their lines to `index.json` (same merge as the Colab zip), then run `python3 scripts/voice-trims.py`.
