# 🔤 Phonics sounds (Dec 2026), step 1 of 2: raw recordings in the American voice (Kokoro af_heart).
# Run in Learning_Hub_Voices.ipynb after Step 2 (it uses `pipe`), then download /content/phonics_raw.zip:
#   !wget -q -O phonics_sounds.py <raw url of this file>
#   %run -i phonics_sounds.py
# Step 2 is scripts/phonics_cut.py (run on a computer): it cuts each single sound at edges measured in the audio
# with Praat (voicing, loudness, hiss), because the voice model's own phoneme timing is too loose for single sounds
# (v1 cut there and got "ta" for /t/, a voiced /f/, and an /ɪ/ drifting toward "ee").
import os, json, shutil, soundfile as sf
os.makedirs('/content/phraw', exist_ok=True); meta = {}
TX = ["Next. [a](/ˈæ/).", "Next. [e](/ˈɛ/).", "Next. [i](/ˈɪ/).", "Next. [o](/ˈɑ/).", "Next. [u](/ˈʌ/).", "Next. at.", "Next. apple.",
      "Next. egg.", "Next. Ed.", "Next. bed.", "Next. it.", "Next. in.", "Next. on.", "Next. odd.", "Next. up.", "Next. us.",
      "Next. [s](/sss/).", "Next. [m](/mmm/).", "Next. [n](/nnn/).", "Next. if.", "Next. off.", "Next. box.", "Next. fox.",
      "Next. cat.", "Next. kit.", "Next. top.", "Next. tap.", "Next. pig.", "Next. pan.", "Next. hat.", "Next. hop.",
      "Next. bat.", "Next. dog.", "Next. dad.", "Next. got.", "Next. gum."]
for i, t in enumerate(TX):
    r = list(pipe(t, voice=globals().get("AMERICAN_VOICE", "af_heart"), speed=globals().get("SPEED", 0.9)))[0]
    sf.write(f'/content/phraw/{i:02d}.wav', r.audio.cpu().numpy(), 24000)
    meta[i] = {'text': t, 'ph': r.phonemes, 'dur': r.pred_dur.cpu().numpy().tolist()}
json.dump(meta, open('/content/phraw/meta.json', 'w'), ensure_ascii=False)
shutil.make_archive("/content/phonics_raw", "zip", "/content", "phraw")
print("✅ saved", len(meta), "raw lines → /content/phonics_raw.zip (download it, then run scripts/phonics_cut.py)")
