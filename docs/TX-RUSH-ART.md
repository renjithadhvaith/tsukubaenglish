# 🚆 Tsukuba Express Rush — painted art (Google Flow)

**Done 8 Dec 2026:** all 13 slots are painted and in the game (made in Flow from these prompts). To redo one, make it again, cut it out the same way, overwrite the file.

The game started with drawn stand-ins. Each painting below replaces one of them. Put the finished files in
`public/txrush/art/` with **exactly these names**, then add the slot name to `ART_HAVE` at the top of the script
in `public/txrush/index.html` (or ask Claude to do it and check it).

## One look for every picture

Paste this **style block** at the end of every prompt, so all pieces match:

> Hand-painted animated-film background art, gouache and watercolour on paper, soft visible brush strokes, rich
> but gentle colours, warm sunlight, soft atmospheric haze, nostalgic Japanese countryside feeling, simple
> confident shapes with fine painted detail. No people, no text, no letters, no logos, no watermark.

For **cut-outs** (everything except the skies) also add:

> One single object, centred, the whole object visible with space around it, on a perfectly plain flat pure white
> background. No ground, no shadow on the background, no frame.

Claude removes the white background and saves them as transparent WebP. Don't name a film studio in the prompt:
describe the look instead (it keeps the art original and avoids blocked prompts).

## The slots

| Slot (`ART_HAVE` name) | File | Shape | Prompt (before the style block) |
|---|---|---|---|
| `sky1` | `sky-morning.webp` | 16:9, sky only | A wide summer morning sky over flat farmland, huge soft white cumulus clouds piled high, clear blue above fading to pale warm cream at the horizon, the horizon line at the very bottom edge of the picture, only sky and clouds visible |
| `sky2` | `sky-golden.webp` | 16:9, sky only | The same wide sky late in the afternoon: tall cumulus clouds lit gold and peach on their sunny side with lilac shadows, blue sky turning warm, glowing horizon at the very bottom edge, only sky and clouds |
| `sky3` | `sky-dusk.webp` | 16:9, sky only | The same wide sky at dusk: deep indigo above, bands of rose, coral and orange near the horizon, a few clouds lit pink from below, first stars, the horizon at the very bottom edge, only sky |
| `mountain` | `mt-tsukuba.webp` | wide cut-out | Mount Tsukuba seen from far across rice fields: a gentle, broad mountain with two soft rounded peaks of almost equal height and a shallow saddle between them, covered in dark forest, blue-green with distance haze, wide and low |
| `treeline` | `treeline.webp` | very wide strip | A long, low, distant line of round tree tops and bamboo groves, the kind seen at the edge of rice fields, flat along the bottom, much wider than tall |
| `tree1` | `tree-1.webp` | cut-out | One big round leafy tree like a camphor tree, full canopy painted with light on the top left |
| `tree2` | `tree-2.webp` | cut-out | One cherry tree in full pink blossom (spring) — or a red maple for autumn |
| `tree3` | `tree-3.webp` | cut-out | One tall Japanese cedar tree, dark green, slim and pointed |
| `house1` | `house-1.webp` | cut-out | One small old Japanese farmhouse with a dark blue-grey tiled roof with curved eaves, white plaster walls and wooden doors, seen from the front-side |
| `house2` | `house-2.webp` | cut-out | One modern small two-storey Japanese family house, cream walls, grey roof, a balcony with a futon hanging |
| `house3` | `house-3.webp` | cut-out | One tiny countryside shop with a red tin roof and a vending machine beside it (no writing on it) |
| `city` | `akihabara-skyline.webp` | wide cut-out | A dense Tokyo electric-town skyline at dusk seen from far: tall and short buildings, many lit windows, colourful glowing signs made of shapes only (no letters), very wide and low |
| `train` | `train-rear.webp` | cut-out | An original modern commuter train seen exactly from behind and a little above, the rear end facing the viewer, white rounded body with a navy stripe and a thin red stripe, a big dark rear window, two red tail lights, no logo, no numbers |

## Tips for Flow

- Make 2–4 versions of each and keep the best; the three skies must feel like the same place at three times of day.
- Ask for the largest size Flow offers. Claude will resize: skies about 2560 px wide, cut-outs about 1200–2000 px.
- If a cut-out comes back with ground or a shadow, add "floating, isolated, no ground" and try again.
