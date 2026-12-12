# 🎤 Learning Hub songs (Dec 2026): any sung song from a spec file, with ACE-Step 1.5 XL SFT (MIT, diffusers)
# + faster-whisper word timings for the karaoke. Same recipe that worked for Y Groove (ygroove_song.py):
#   Colab Pro, L4 or A100 (bfloat16; the free T4 gave NaN noise), one process per take, VAE decode in fp32,
#   Whisper on CPU from numpy (Colab's ctranslate2 had no libcublas).
# One cell:
#   !pip -q install -U "diffusers>=0.39" transformers accelerate soundfile faster-whisper
#   !wget -q -O /content/sing.py https://raw.githubusercontent.com/renjithadhvaith/tsukubaenglish/<commit>/scripts/colab/sing.py
#   !wget -q -O /content/spec.json https://raw.githubusercontent.com/renjithadhvaith/tsukubaenglish/<commit>/scripts/colab/songs/<song>.json
#   !for i in 1 2 3; do STAGE=gen TAKE=$i python /content/sing.py 2>&1 | grep -E "take|Error"; done
#   !STAGE=out python /content/sing.py 2>&1 | grep -E "take|zip|Error"
# Output: /content/<name>.zip with take1-3.mp3 + take1-3.json ([{w, s, e}] word timings).
import subprocess, os, json, zipfile, gc
import torch

S = json.load(open(os.environ.get("SPEC", "/content/spec.json")))
NAME, LYRICS, PROMPT = S["name"], S["lyrics"], S["prompt"]
REPO = "ACE-Step/acestep-v15-xl-sft-diffusers"
SEEDS = {i + 1: s for i, s in enumerate(S.get("seeds", [7, 21, 42]))}
OUT = f"/content/{NAME}"; os.makedirs(OUT, exist_ok=True)
STAGE = os.environ.get("STAGE", "gen")

if STAGE == "gen":
    from diffusers import AceStepPipeline
    i = int(os.environ.get("TAKE", "1")); f = f"{OUT}/take{i}.pt"
    if os.path.exists(f): print("take", i, "already made"); raise SystemExit(0)
    pipe = AceStepPipeline.from_pretrained(REPO, torch_dtype=torch.bfloat16, low_cpu_mem_usage=True, device_map="cuda")
    x = pipe(prompt=PROMPT, lyrics=LYRICS, audio_duration=float(S.get("duration", 90)), vocal_language="en",
             bpm=S.get("bpm", 100), keyscale=S.get("key", "C major"), timesignature="4",
             num_inference_steps=32, guidance_scale=7.0, output_type="latent",
             generator=torch.Generator("cpu").manual_seed(SEEDS[i])).audios
    x = x.float().cpu(); bad = torch.isnan(x).float().mean().item()
    print("🎶 take", i, "made", tuple(x.shape), "nan share", bad)
    if bad == 0: torch.save(x, f)
else:
    import soundfile as sf, numpy as np
    from scipy.signal import resample_poly
    from diffusers import AutoencoderOobleck
    vae = AutoencoderOobleck.from_pretrained(REPO, subfolder="vae", torch_dtype=torch.float32).to("cuda")
    SR = 48000; SPF = SR // 25

    @torch.no_grad()
    def decode(x):  # 25 latents a second; 15 s pieces with a 1.3 s crossfade
        z = x.to("cuda", torch.float32).transpose(1, 2); T = z.shape[-1]; C, O = 375, 32; out = None; pos = 0
        while pos < T:
            a0 = max(0, pos - O); piece = vae.decode(z[..., a0:min(T, pos + C)]).sample.float().cpu()
            if out is None: out = piece
            else:
                ov = (pos - a0) * SPF; w = torch.linspace(0, 1, ov)
                out[..., -ov:] = out[..., -ov:] * (1 - w) + piece[..., :ov] * w; out = torch.cat([out, piece[..., ov:]], -1)
            pos += C; torch.cuda.empty_cache()
        out = out[0]
        return out / max(1.0, float(out.abs().max()) / 0.95)

    takes = [i for i in SEEDS if os.path.exists(f"{OUT}/take{i}.pt")]
    for i in takes:
        wav = f"{OUT}/take{i}.wav"; sf.write(wav, decode(torch.load(f"{OUT}/take{i}.pt")).T.numpy(), SR)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", wav, "-ac", "2", "-b:a", "128k", f"{OUT}/take{i}.mp3"], check=True)
        print("✅ take", i, "decoded")
    del vae; gc.collect(); torch.cuda.empty_cache()
    from faster_whisper import WhisperModel
    wm = WhisperModel("small.en", device="cpu", compute_type="int8")
    plain = " ".join(l for l in LYRICS.splitlines() if l and not l.startswith("["))
    for i in takes:
        a, sr = sf.read(f"{OUT}/take{i}.wav"); a = resample_poly(a.mean(1), 1, 3).astype(np.float32)
        segs, _ = wm.transcribe(a, word_timestamps=True, beam_size=1, condition_on_previous_text=False, language="en", initial_prompt=plain[:800])
        words = [{"w": w.word.strip(), "s": round(w.start, 2), "e": round(w.end, 2)} for s in segs for w in s.words]
        json.dump(words, open(f"{OUT}/take{i}.json", "w"))
        print("take", i, ":", " ".join(x["w"] for x in words))
    with zipfile.ZipFile(f"/content/{NAME}.zip", "w") as z:
        for f in sorted(os.listdir(OUT)):
            if f.endswith((".mp3", ".json")): z.write(f"{OUT}/{f}", f)
    print(f"📦 /content/{NAME}.zip ready")
