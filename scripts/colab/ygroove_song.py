# 🎵 Y Groove song (Dec 2026): a sung kids' pop song with ACE-Step 1.5 (MIT; diffusers AceStepPipeline, XL SFT),
# 3 takes, then faster-whisper word timings for the karaoke. Colab, T4 GPU, one cell (fresh session):
#   !pip -q install -U "diffusers>=0.39" transformers accelerate soundfile faster-whisper
#   !wget -q -O /content/s.py https://raw.githubusercontent.com/renjithadhvaith/tsukubaenglish/main/scripts/colab/ygroove_song.py
#   !for i in 1 2 3; do YG_STAGE=gen YG_TAKE=$i python /content/s.py; done; YG_STAGE=out python /content/s.py
# Each take runs in its own process and is saved at once (Colab's 12 GB RAM ran out when 3 takes shared one process;
# loading through the CPU and decoding next to the DiT on the GPU also ran out). Output: /content/ygsong.zip
# (take1-3.mp3 + take1-3.json word timings). Lyrics must match LYRICS in src/arcade/games/ygroove.tsx.
import subprocess, os, json, zipfile, gc
import torch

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
REPO = "ACE-Step/acestep-v15-xl-sft-diffusers"
SEEDS = {1: 7, 2: 21, 3: 42}
OUT = "/content/ygsong"; os.makedirs(OUT, exist_ok=True)
STAGE = os.environ.get("YG_STAGE", "gen")

if STAGE == "gen":  # one take → latents on disk
    from diffusers import AceStepPipeline
    i = int(os.environ.get("YG_TAKE", "1")); f = f"{OUT}/take{i}.pt"
    if os.path.exists(f): print("take", i, "already made"); raise SystemExit(0)
    pipe = AceStepPipeline.from_pretrained(REPO, torch_dtype=torch.bfloat16,  # fp16 gave NaN latents on the T4
                                            low_cpu_mem_usage=True, device_map="cuda")
    x = pipe(prompt=PROMPT, lyrics=LYRICS, audio_duration=72.0, vocal_language="en", bpm=112, keyscale="C major",
             timesignature="4", num_inference_steps=32, guidance_scale=7.0, output_type="latent",
             generator=torch.Generator("cpu").manual_seed(SEEDS[i])).audios
    x = x.float().cpu(); bad = torch.isnan(x).float().mean().item()
    print("🎶 take", i, "made", tuple(x.shape), "nan share", bad, "max", torch.nan_to_num(x).abs().max().item())
    if bad == 0: torch.save(x, f)

else:  # decode with the VAE only, mp3, word timings, zip
    import soundfile as sf
    from diffusers import AutoencoderOobleck
    vae = AutoencoderOobleck.from_pretrained(REPO, subfolder="vae", torch_dtype=torch.float32).to("cuda")  # fp16 overflowed: the takes came out as flat full-scale noise
    SR = 48000; SPF = SR // 25

    @torch.no_grad()
    def decode(x):  # x: (1, T, D) at 25 latents a second; 15 s pieces with a 1.3 s crossfade
        z = x.to("cuda", torch.float32).transpose(1, 2); print("latents nan:", bool(torch.isnan(z).any()), "max", float(z.abs().max())); T = z.shape[-1]; C, O = 375, 32; out = None; pos = 0
        while pos < T:
            a0 = max(0, pos - O); piece = vae.decode(z[..., a0:min(T, pos + C)]).sample.float().cpu()
            if out is None: out = piece
            else:
                ov = (pos - a0) * SPF; w = torch.linspace(0, 1, ov)
                out[..., -ov:] = out[..., -ov:] * (1 - w) + piece[..., :ov] * w; out = torch.cat([out, piece[..., ov:]], -1)
            pos += C; torch.cuda.empty_cache()
        out = out[0]; print("audio peak", float(out.abs().max()), "rms", float(out.pow(2).mean().sqrt()))
        return out / max(1.0, float(out.abs().max()) / 0.95)

    takes = [i for i in SEEDS if os.path.exists(f"{OUT}/take{i}.pt")]
    for i in takes:
        if os.path.exists(f"{OUT}/take{i}.wav"): os.remove(f"{OUT}/take{i}.wav")
        wav = f"{OUT}/take{i}.wav"; sf.write(wav, decode(torch.load(f"{OUT}/take{i}.pt")).T.numpy(), SR)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", wav, "-ac", "2", "-b:a", "128k", f"{OUT}/take{i}.mp3"], check=True)
        print("✅ take", i, "decoded")
    del vae; gc.collect(); torch.cuda.empty_cache()
    from faster_whisper import WhisperModel
    from scipy.signal import resample_poly
    import numpy as np
    wm = WhisperModel("small.en", device="cpu", compute_type="int8")  # Colab's ctranslate2 had no libcublas; the file reader (av) also broke
    for i in takes:
        a, sr = sf.read(f"{OUT}/take{i}.wav"); a = resample_poly(a.mean(1), 1, 3).astype(np.float32)
        segs, _ = wm.transcribe(a, word_timestamps=True, beam_size=1, condition_on_previous_text=False, language="en", initial_prompt=LYRICS.replace("\n", " "))
        words = [{"w": w.word.strip(), "s": round(w.start, 2), "e": round(w.end, 2)} for s in segs for w in s.words]
        json.dump(words, open(f"{OUT}/take{i}.json", "w"))
        print("take", i, ":", " ".join(x["w"] for x in words)[:400])
    with zipfile.ZipFile("/content/ygsong.zip", "w") as z:
        for f in sorted(os.listdir(OUT)):
            if f.endswith((".mp3", ".json")): z.write(f"{OUT}/{f}", f)
    print("📦 /content/ygsong.zip ready")
