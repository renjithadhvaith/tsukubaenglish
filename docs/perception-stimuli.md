# 🔬 Perception stimuli (R / O letter names) — 18 Dec 2026

Made by Antigravity on Renjith's PC with Kokoro (`kokoro==0.9.4`, `hexgrad/Kokoro-82M`, `lang_code="a"`, American voices only — Renjith's choice).
Text "R." "O." (+ fillers "A." "K." "S." "T."), phonemes R = ˈɑɹ, O = ˈO (oʊ). Trimmed (−40 dB, 30 ms pad), 10 ms fades, −20 LUFS, mono 44.1 kHz MP3 160 kbps.

**Checked without listening** (Renjith had no time): loudness and peaks (pyloudnorm), formants of the vowel's first vs second part (Praat/parselmouth;
American R must show F3 falling = r-colouring, O must show F2 falling = the rounding glide), and faster-whisper large-v3-turbo on each clip
(Whisper often adds a consonant to a lone vowel — "Though", "Okay" — so it is a cross-check only).

**Kept:** one voice × speed set shared by EVERY letter, so voice or speed can never give away the answer:
af_heart 1.0 / 1.08 and am_michael 0.92 / 1.0 / 1.08 → 5 recordings per letter, 30 clips in public/perception/, list in src/arcade/lib/perception/stimuli.json.
To add voices later: make them with the same pipeline, run the same checks, and add the SAME voice × speed for R and for O.

| clip | ms | LUFS | peak | Whisper heard | formants (start → end) | decision |
|---|---|---|---|---|---|---|
| R-af_heart-0.92 | 447 | -20.4 | 0.35 | R. | F3 3114→2204, F2 1232→2069 | ❌ O barely glides (heard "So") |
| R-af_heart-1.0 | 396 | -20.7 | 0.62 | R. | F3 2998→2286, F2 1244→2140 | ✅ kept |
| R-af_heart-1.08 | 370 | -20.7 | 0.61 | R. | F3 2838→2315, F2 1243→2177 | ✅ kept |
| R-af_bella-0.92 | 397 | -20.7 | 0.63 | R. | F3 3238→2019, F2 1172→1560 | ❌ O starts too open (heard "Out"/"Though") |
| R-af_bella-1.0 | 359 | -20.7 | 0.42 | R. | F3 3246→2068, F2 1222→1607 | ❌ O starts too open (heard "Out"/"Though") |
| R-af_bella-1.08 | 329 | -20.8 | 0.66 | R. | F3 3160→2087, F2 1228→1509 | ❌ O starts too open (heard "Out"/"Though") |
| R-am_michael-0.92 | 503 | -20.4 | 0.55 | R. | F3 2578→1770, F2 917→1519 | ✅ kept |
| R-am_michael-1.0 | 503 | -20.4 | 0.57 | R | F3 2477→2113, F2 920→1497 | ✅ kept |
| R-am_michael-1.08 | 451 | -20.4 | 0.61 | are | F3 2387→2064, F2 918→1463 | ✅ kept |
| R-am_fenrir-0.92 | 441 | -20.4 | 0.56 | Ari. | F3 2608→2407, F2 1271→1917 | ❌ weak r-colouring / extra vowel (heard "Ari") |
| R-am_fenrir-1.0 | 422 | -20.4 | 0.63 | Ari. | F3 2546→2447, F2 1267→1931 | ❌ weak r-colouring / extra vowel (heard "Ari") |
| R-am_fenrir-1.08 | 401 | -20.7 | 0.65 | Ari. | F3 2333→2631, F2 1352→2084 | ❌ weak r-colouring / extra vowel (heard "Ari") |
| O-af_heart-0.92 | 344 | -20.7 | 0.44 | So, | F3 2973→2870, F2 2091→1851 | ❌ O barely glides (heard "So") |
| O-af_heart-1.0 | 301 | -20.7 | 0.55 | Oh. | F3 2768→3230, F2 1968→1330 | ✅ kept |
| O-af_heart-1.08 | 357 | -20.7 | 0.65 | Oh. | F3 2851→3180, F2 1918→1164 | ✅ kept |
| O-af_bella-0.92 | 292 | -20.7 | 0.49 | Though. | F3 3144→2996, F2 1943→1671 | ❌ O starts too open (heard "Out"/"Though") |
| O-af_bella-1.0 | 253 | -20.8 | 0.43 | Out. | F3 3241→2973, F2 2385→1046 | ❌ O starts too open (heard "Out"/"Though") |
| O-af_bella-1.08 | 335 | -20.8 | 0.58 | Out. | F3 2725→2941, F2 1903→1025 | ❌ O starts too open (heard "Out"/"Though") |
| O-am_michael-0.92 | 373 | -20.7 | 0.63 | Though. | F3 2447→2469, F2 1411→903 | ✅ kept |
| O-am_michael-1.0 | 345 | -20.7 | 0.62 | Though. | F3 2375→2469, F2 1396→917 | ✅ kept |
| O-am_michael-1.08 | 333 | -20.8 | 0.57 | No. | F3 2413→2563, F2 1288→767 | ✅ kept |
| O-am_fenrir-0.92 | 441 | -20.4 | 0.47 | Oh. | F3 2698→2784, F2 1697→918 | ❌ weak r-colouring / extra vowel (heard "Ari") |
| O-am_fenrir-1.0 | 410 | -20.6 | 0.48 | Oh. | F3 2696→2785, F2 1695→939 | ❌ weak r-colouring / extra vowel (heard "Ari") |
| O-am_fenrir-1.08 | 354 | -20.8 | 0.53 | Oh. | F3 2687→2782, F2 1647→996 | ❌ weak r-colouring / extra vowel (heard "Ari") |
| A-af_heart-0.92 | 315 | -20.6 | 0.45 | Say |  | ❌ O barely glides (heard "So") |
| A-af_heart-1.0 | 356 | -20.8 | 0.74 | Hey. |  | ✅ kept |
| A-af_heart-1.08 | 318 | -20.8 | 0.64 | A. |  | ✅ kept |
| A-af_bella-0.92 | 270 | -20.7 | 0.45 | Aye. |  | ❌ O starts too open (heard "Out"/"Though") |
| A-af_bella-1.0 | 254 | -20.8 | 0.4 | Aye. |  | ❌ O starts too open (heard "Out"/"Though") |
| A-af_bella-1.08 | 315 | -20.7 | 0.47 | Bye. |  | ❌ O starts too open (heard "Out"/"Though") |
| A-am_michael-0.92 | 358 | -20.7 | 0.71 | Lay. |  | ✅ kept |
| A-am_michael-1.0 | 338 | -20.8 | 0.72 | They |  | ✅ kept |
| A-am_michael-1.08 | 311 | -20.7 | 0.68 | Hey. |  | ✅ kept |
| A-am_fenrir-0.92 | 456 | -20.4 | 0.48 | Hey. |  | ❌ weak r-colouring / extra vowel (heard "Ari") |
| A-am_fenrir-1.0 | 406 | -20.6 | 0.43 | Bye. |  | ❌ weak r-colouring / extra vowel (heard "Ari") |
| A-am_fenrir-1.08 | 377 | -20.7 | 0.47 | Bye. |  | ❌ weak r-colouring / extra vowel (heard "Ari") |
| K-af_heart-0.92 | 438 | -20.4 | 0.42 | Okay. |  | ❌ O barely glides (heard "So") |
| K-af_heart-1.0 | 412 | -20.5 | 0.41 | Okay. |  | ✅ kept |
| K-af_heart-1.08 | 385 | -20.7 | 0.4 | Okay. |  | ✅ kept |
| K-af_bella-0.92 | 388 | -20.7 | 0.45 | Okay. |  | ❌ O starts too open (heard "Out"/"Though") |
| K-af_bella-1.0 | 371 | -20.7 | 0.38 | Okay. |  | ❌ O starts too open (heard "Out"/"Though") |
| K-af_bella-1.08 | 346 | -20.7 | 0.36 | Okay. |  | ❌ O starts too open (heard "Out"/"Though") |
| K-am_michael-0.92 | 453 | -20.4 | 0.58 | Okay. |  | ✅ kept |
| K-am_michael-1.0 | 445 | -20.4 | 0.61 | Okay. |  | ✅ kept |
| K-am_michael-1.08 | 434 | -20.4 | 0.66 | Okay. |  | ✅ kept |
| K-am_fenrir-0.92 | 497 | -20.5 | 0.4 | Kay. |  | ❌ weak r-colouring / extra vowel (heard "Ari") |
| K-am_fenrir-1.0 | 459 | -20.4 | 0.42 | Okay. |  | ❌ weak r-colouring / extra vowel (heard "Ari") |
| K-am_fenrir-1.08 | 439 | -20.4 | 0.45 | Okay. |  | ❌ weak r-colouring / extra vowel (heard "Ari") |
| S-af_heart-0.92 | 494 | -20.4 | 0.44 | S. |  | ❌ O barely glides (heard "So") |
| S-af_heart-1.0 | 461 | -20.4 | 0.68 | S. |  | ✅ kept |
| S-af_heart-1.08 | 421 | -20.4 | 0.72 | S. |  | ✅ kept |
| S-af_bella-0.92 | 466 | -20.4 | 0.42 | S. |  | ❌ O starts too open (heard "Out"/"Though") |
| S-af_bella-1.0 | 431 | -20.4 | 0.51 | S. |  | ❌ O starts too open (heard "Out"/"Though") |
| S-af_bella-1.08 | 395 | -20.7 | 0.57 | S. |  | ❌ O starts too open (heard "Out"/"Though") |
| S-am_michael-0.92 | 486 | -20.4 | 0.59 | Yes. |  | ✅ kept |
| S-am_michael-1.0 | 443 | -20.4 | 0.6 | S |  | ✅ kept |
| S-am_michael-1.08 | 427 | -20.4 | 0.63 | S |  | ✅ kept |
| S-am_fenrir-0.92 | 529 | -20.4 | 0.49 | S |  | ❌ weak r-colouring / extra vowel (heard "Ari") |
| S-am_fenrir-1.0 | 469 | -20.4 | 0.72 | S. |  | ❌ weak r-colouring / extra vowel (heard "Ari") |
| S-am_fenrir-1.08 | 445 | -20.4 | 0.63 | S. |  | ❌ weak r-colouring / extra vowel (heard "Ari") |
| T-af_heart-0.92 | 519 | -20.4 | 0.38 | See? |  | ❌ O barely glides (heard "So") |
| T-af_heart-1.0 | 473 | -20.4 | 0.37 | T |  | ✅ kept |
| T-af_heart-1.08 | 420 | -20.4 | 0.37 | Tear. |  | ✅ kept |
| T-af_bella-0.92 | 463 | -20.4 | 0.37 | tea. |  | ❌ O starts too open (heard "Out"/"Though") |
| T-af_bella-1.0 | 441 | -20.4 | 0.34 | tea. |  | ❌ O starts too open (heard "Out"/"Though") |
| T-af_bella-1.08 | 393 | -20.7 | 0.38 | tea. |  | ❌ O starts too open (heard "Out"/"Though") |
| T-am_michael-0.92 | 565 | -20.4 | 0.51 | T |  | ✅ kept |
| T-am_michael-1.0 | 499 | -20.4 | 0.47 | to you. |  | ✅ kept |
| T-am_michael-1.08 | 449 | -20.4 | 0.51 | T |  | ✅ kept |
| T-am_fenrir-0.92 | 463 | -20.4 | 0.45 | Tea. |  | ❌ weak r-colouring / extra vowel (heard "Ari") |
| T-am_fenrir-1.0 | 434 | -20.4 | 0.46 | T. |  | ❌ weak r-colouring / extra vowel (heard "Ari") |
| T-am_fenrir-1.08 | 408 | -20.6 | 0.45 | Day. |  | ❌ weak r-colouring / extra vowel (heard "Ari") |
