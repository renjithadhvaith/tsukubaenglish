---
name: isometric-moonlit-world
description: Project conventions for the Moonlit River (Paper Boat River) isometric 3D diorama world in Phaser 4.2.1 — camera framing, coordinate projection, Y-depth sorting, floating-island cliff geometry, water caustics, lighting, animation phases, and WebP asset budgets.
---

# Isometric Moonlit World — Project Skill

## 1. Camera & Coordinate Conventions
- **Gameplay simulation space**: `WORLD_W = 1600`, `WORLD_H = 900` (`riverLayout.ts`, `waterPhysics.ts`, `missionTracker.ts`, `window.game`). Never change logical coordinates or collision radii without verifying all 11 mission types.
- **Visual diorama pitch**: Elevated three-quarter isometric view (~30° dimetric pitch). Peripheral sky, distant Mt. Tsukuba peaks, and southern foreground banks extend across `[-360..1960] × [-220..1120]` so no viewport (iPad `1180×820`, wide phones `915×412`/`844×390`, small phone `740×360`, or ultrawide desktop) shows black letterbox/pillarbox bars or clipped horizon seams.
- **Camera setup**: `cameras.main` renders the world with `zoom = Math.min(vw / WORLD_W, vh / WORLD_H)` centered on `(WORLD_W / 2, WORLD_H / 2)`; dedicated `hudCam` renders screen-space HUD at `scroll(0, 0)` and `zoom = 1`.

## 2. Depth Sorting (`IsometricDepthSorter`)
Use a consistent depth formula so every object overlaps naturally in 3/4 view:
- **Sky & Mt. Tsukuba horizon**: `depth 0–8`
- **Water base, caustics, reflections, shoreline foam**: `depth 10–24`
- **Dynamic water effects (ripples, wake, currents, mission rings)**: `depth 25–27`
- **Y-sorted world layer** (`depth = 30 + y * 0.04 + layerBias`):
  - Floating islands & cliff faces (`layerBias = 0`)
  - Landmarks (dock, frog lily pad, koi, stone lantern, mossy rocks, mechanical water wheel & sluice gate) (`layerBias = 0.5`)
  - Paper boat shadow/glow/hull/L-R tags (`layerBias = 1.0–1.5`)
  - Individual vegetation clusters (grass tufts, flowers, reeds, cattails) (`layerBias = 0.8`)
- **Overhead architecture** (arched vermilion bridge, water torii crossbar): `depth 80–84` (so the boat visibly glides underneath and through)
- **Foreground corner willow fronds & framing reeds**: `depth 90`
- **Atmosphere particles (fireflies, falling leaves, sparkles, sky lanterns)**: `depth 92–96`
- **HUD camera layer**: `depth 100+` (ignored by `cameras.main`)

## 3. Terrain, Water & Mechanical Language
- **Floating islands**: Organically scalloped grassy tops (`#2E7D4F`, `#45A05E`, `#68BD6E`) with scattered wildflowers (`#FFF6D6`, `#FF9EB5`, `#9AD8FF`) and **layered vertical rocky cliff faces** (`#3B4D5C`, `#2A3947`, `#1B2836`) with top grass lip overhang and shoreline white foam rings.
- **Waterways**: Sapphire-to-turquoise depth gradient (`#0D2E4A` → `#175978` → `#247E96`), dual-layer scrolling stylized caustic web (`#B8F2FF`), shimmering warm lantern reflections (`#FFCC66`), and crisp foam rings around every cliff and boulder.
- **Mechanical landmarks**: Painted red metal (`#D13D2E`), dark iron frame (`#232C38`), brushed steel (`#A8B8C8`), cobalt blue accents (`#2F7DE1`), and warm glowing status lamp (`#FFD166`). React subtly to mission completion (faster wheel spin, brighter indicator, celebratory splash).

## 4. Animation & Reduced Motion
- Every animation is delta-time (`dt`) driven so 30/60/120 fps behave identically.
- Vegetation clusters each use distinct phase & period offsets — never sway in unison.
- Respect `window.matchMedia('(prefers-reduced-motion: reduce)')` by dampening ambient sway/caustic speed while keeping gameplay cues crisp.
- **Snowball sentence animation**: Word chunks enter with staggered `Back.easeOut` overshoot, active keyword pulses inside a warm golden lantern halo, 65 ms hit-stop + sparkle burst on step/mission completion, completed words snap to jade-gold (`#9BE7A8`).

## 5. Asset & Performance Rules
- Total `public/paperboat/` package must stay **< 6 MB** (textures ≤ 2048 px, WebP q82–90, MP3 112k).
- Never use `.png` or `.wav` in `game.js` (`paperboat.test.ts` enforces WebP/MP3 only and zero external URLs).
- Pool particles/ripples; avoid allocating new objects inside `stepSimulation()`.
