# 🎙️ One-cell voice batch (Dec 2026): runs the steps of Learning_Hub_Voices.ipynb (read fresh from GitHub) for ONE
# batch file in scripts/colab/voice-batches/, then serves /content so the zip can be saved from the desktop app's
# browser pane (Colab downloads are blocked there). Same settings as the notebook: American voice, ONLY_NEW_LINES,
# SHORT_LINE_FIX on, no Drive. Use it in a fresh Colab notebook (Runtime → T4 GPU), in ONE cell:
#   BATCH = "paperboat"
#   import urllib.request as u; exec(u.urlopen("https://raw.githubusercontent.com/renjithadhvaith/tsukubaenglish/main/scripts/colab/run-batch.py").read())
import json, os, shutil, datetime, subprocess, urllib.request
from IPython import get_ipython

REPO = "https://raw.githubusercontent.com/renjithadhvaith/tsukubaenglish/main/"
BATCH = globals().get("BATCH", "paperboat")
ip = get_ipython()
nb = json.loads(urllib.request.urlopen(REPO + "scripts/colab/Learning_Hub_Voices.ipynb").read())
C = ["".join(c["source"]) for c in nb["cells"]]


def run(i, src=None):
    r = ip.run_cell(src if src is not None else C[i])
    if r.error_before_exec or r.error_in_exec:
        raise SystemExit("❌ notebook cell %d failed; see the error above" % i)


run(1)  # Step 1 · settings (as saved in the repo)
run(2)  # %%writefile voicepack_maker.py
run(3)  # Step 2 · install Kokoro
run(8, C[8].replace('LINES_URL = ""', 'LINES_URL = "%sscripts/colab/voice-batches/%s.tsv"' % (REPO, BATCH)))  # Step 6
ip.run_cell("import os, shutil, datetime, json, urllib.request\nOUT = '/content/out'\nos.makedirs(OUT, exist_ok=True)")  # Step 6c without Drive
run(11, C[11].replace("files.download(", "print('zip ready:', "))  # Step 7

subprocess.Popen(["python3", "-m", "http.server", "8000", "--directory", "/content"])
from google.colab.output import eval_js
print("📦 SAVE THE ZIP FROM:", eval_js("google.colab.kernel.proxyPort(8000)"))
