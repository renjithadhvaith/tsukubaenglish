# 🎵 Y Groove song (Dec 2026): a sung kids' pop song with ACE-Step 1.5 (MIT; diffusers AceStepPipeline),
# 3 takes, then faster-whisper word timings for the karaoke. Colab, T4 GPU, one cell:
#   import urllib.request as u; exec(u.urlopen("https://raw.githubusercontent.com/renjithadhvaith/tsukubaenglish/main/scripts/colab/ygroove_song.py").read())
# Output: /content/ygsong.zip (take1-3.mp3 + take1-3.json word timings). Lyrics also in src/arcade/games/ygroove.tsx.
import subprocess, sys, os, json, zipfile
if not os.environ.get("YG_CHILD"):
    subprocess.run([sys.executable, "-m", "pip", "install", "-q", "-U", "diffusers>=0.39", "transformers", "accelerate", "soundfile", "faster-whisper"], check=True)
    src = __import__("urllib.request").request.urlopen("https://raw.githubusercontent.com/renjithadhvaith/tsukubaenglish/main/scripts/colab/ygroove_song.py").read()
    open("/content/ygsong_run.py", "wb").write(src)
    r = subprocess.run([sys.executable, "/content/ygsong_run.py"], env={**os.environ, "YG_CHILD": "1"}, capture_output=True, text=True)
    print(r.stdout[-4000:]); print(r.stderr[-3000:] if r.returncode else "")
    raise SystemExit(0)
import torch, soundfile as sf
from diffusers import AceStepPipeline

LYRICS = """[verse]
Y, Y, what do you say?
Yes! Yellow! Yo-yo! Yay!
You and me, young and free,
Y slides in so easily!

[chorus]
Fly, fly, up in the sky,
My kite waves bye-bye!
Why, oh why? Try, try, try!
Y can fly up high!

[verse]
Happy, sunny, funny baby,
Candy, party, crazy daisy,
At the end, Y says "ee",
Happy, happy, you and me!

[outro]
Y, Y, three jobs today,
Yes! Fly! Happy! Hooray!"""
PROMPT = ("cheerful bouncy children's pop song, kids TV theme, bright friendly female vocal, very clear English diction, "
          "ukulele, hand claps, glockenspiel, playful bass, light drums, happy and catchy, sing-along")
OUT = "/content/ygsong"; os.makedirs(OUT, exist_ok=True)

# diffusers format exists only for XL; load it straight onto the T4 (loading via CPU ran out of Colab RAM)
pipe = AceStepPipeline.from_pretrained("ACE-Step/acestep-v15-xl-sft-diffusers", torch_dtype=torch.float16, low_cpu_mem_usage=True, device_map="cuda")
for i, seed in enumerate([7, 21, 42], 1):
    a = pipe(prompt=PROMPT, lyrics=LYRICS, audio_duration=72.0, vocal_language="en", bpm=112, keyscale="C major",
             timesignature="4", num_inference_steps=32, guidance_scale=7.0, generator=torch.Generator("cpu").manual_seed(seed)).audios
    wav = f"{OUT}/take{i}.wav"; sf.write(wav, a[0].T.cpu().float().numpy(), pipe.sample_rate)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", wav, "-ac", "2", "-b:a", "128k", f"{OUT}/take{i}.mp3"], check=True)
    print("✅ take", i)
del pipe; torch.cuda.empty_cache()

from faster_whisper import WhisperModel
wm = WhisperModel("small.en", device="cuda", compute_type="float16")
for i in (1, 2, 3):
    segs, _ = wm.transcribe(f"{OUT}/take{i}.wav", word_timestamps=True, initial_prompt=LYRICS.replace("\n", " "))
    words = [{"w": w.word.strip(), "s": round(w.start, 2), "e": round(w.end, 2)} for s in segs for w in s.words]
    json.dump(words, open(f"{OUT}/take{i}.json", "w"))
    print("take", i, ":", " ".join(x["w"] for x in words)[:300])
with zipfile.ZipFile("/content/ygsong.zip", "w") as z:
    for f in sorted(os.listdir(OUT)):
        if not f.endswith(".wav"): z.write(f"{OUT}/{f}", f)
print("📦 /content/ygsong.zip ready")
