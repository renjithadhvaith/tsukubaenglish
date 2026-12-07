# ⛵ Paper Boat River — Art Bible

## Mood
A hushed, luminous summer lantern festival on a winding river at the foot of Mt. Tsukuba, where a single candle-lit origami paper boat glides through moonlit reflections, drifting fireflies, and storybook shrine landmarks (*Spiritfarer* × *Ori and the Will of the Wisps* × *Okami*).

## Palette (8 Colours)
| Role | Name | Hex | Usage |
|---|---|---|---|
| **Dark base** | Midnight Indigo | `#091326` | Deep night sky zenith, riverbed shadow, vignette edges |
| **Deep water** | Moonlit Teal | `#112B42` | Main river body, submerged shadows, cool depth haze |
| **Mid tone 1** | Misty Pine | `#1F4A47` | Mossy riverbanks, pine island foliage, foreground reeds |
| **Mid tone 2** | Twilight Slate | `#2B4C73` | Far Mt. Tsukuba silhouette, distant ridge, atmospheric mist |
| **Highlight / water** | Silver Moonwash | `#9BE2F5` | Flowing water ripples, curved swipe currents, boat wake |
| **Glow colour** | Warm Lantern Gold | `#FFCC66` | Paper lanterns, stone toro flame, boat inner candle, fireflies |
| **Accent 1** | Shrine Vermilion | `#D94B38` | Arched wooden bridge, water torii gate, koi accents |
| **Accent 2** | Paper Ivory | `#FFF6E5` | Origami paper boat, HUD typography, moonlit highlights |

## Light Source & Time of Day
- **Time of day**: Blue-hour dusk turning into starry summer night (around 8:00 PM during an August *toro nagashi* lantern evening in Tsukuba).
- **Primary cool light**: Soft crescent moon high in the upper-center sky (`#CFE8FF`), casting cool silver-blue rim light on the twin peaks of Mt. Tsukuba, shoreline stones, and ripples across the river.
- **Secondary warm lights**: Pools of amber-gold (`#FFCC66`) radiating from the riverside paper lanterns, the carved stone lantern (*toro*) on the north promontory, the dock lamp, and a tiny warm candle tucked inside the paper boat itself. Warm light reflects in elongated, gently undulating streaks on the dark indigo water.

## Depth Layers (Back to Front)
1. **Sky & Stars (`2048×1024`, full-bleed)**: Deep indigo gradient with painterly cloud wisps, twinkling constellations, and a softly glowing crescent moon with additive halo. Extends smoothly past `1600×900` so iPad and wide phones never show harsh letterbox bars.
2. **Far Horizon — Twin Peaks of Mt. Tsukuba & Valley Mist (`2048×1024`, subtle parallax)**: Soft blue-slate silhouette of Mt. Tsukuba's twin peaks (*Nantai-san* & *Nyotai-san*) with low glowing village lights and drifting horizontal mist bands separating sky from river.
3. **Midground — Riverbed, Flowing Water & Atmospheric Reflections**: Multi-layered scrolling water surface (deep teal base + gently drifting silver caustic shimmer + shimmering warm lantern water-reflections + twinkling starlight specks).
4. **Play Ground — Organic Mossy Riverbanks & Unified Storybook Landmarks**:
   - Hand-painted mossy stone north and south banks with wet shoreline pebbles, clover, reeds, and stone steps (no clipped polygonal corners).
   - Landmarks repainted in one consistent slightly-angled storybook top-down perspective with integrated water reflections: weathered wooden dock with warm lamp, carved mossy stone lantern, central pine-tree island with shoreline rocks, twin river boulders, lotus lily pad with resting green frog, and animated vermilion-and-white koi fish.
   - **Hero Paper Boat**: Ivory washi origami boat with a warm inner candle glow, soft water shadow, curved silk-ribbon wake, subtle squash/tilt banking on turns, and refined lantern-styled `L` / `R` badges during direction missions.
5. **Overhead Architecture & Foreground Framing**:
   - Vermilion arched wooden bridge and standing shrine *torii* gate rendered above the boat so the boat visibly glides underneath and through them, complete with soft contact shadows and reflected red shimmer on the water.
   - Dark, softly blurred foreground weeping-willow fronds and lakeside reeds framing the bottom and side corners (subtle parallax) to create deep storybook diorama framing without blocking play.
6. **Particles, Post-FX & Glassy HUD**:
   - Additive golden fireflies, curved swipe current ribbons, concentric pearlescent tap ripples, celebratory sky lanterns rising at the end of the voyage, and soft WebGL vignette + gentle bloom/glow on lantern pools.
   - Rounded glassy dark-indigo HUD pill with warm gold trim, spectral serif title, and **Snowball-inspired word-chunk motion** (see below).

## Living Details (That Move Continuously)
1. **Drifting River Mist & Moonlight Shimmer**: Soft translucent mist bands glide lazily across the foot of Mt. Tsukuba while layered water highlights and elongated golden lantern reflections ripple in sync with the current.
2. **Swaying Willows, Bobbing Lotus & Swimming Koi**: Foreground willow fronds and riverbank reeds sway gently on sine-eased wind cycles; the frog's lily pad bobs with tiny concentric ripples; the koi weaves smoothly along its curved open-water loop with a soft fin-wake.
3. **Breathing Fireflies & Flickering Lanterns**: Warm golden fireflies drift lazily above the banks with staggered sine pulse glow, and riverside lanterns gently flicker with matching shimmering pools on the water below.

## Motion, Boat Feel & Snowball-Style Sentence Animation
- **Smooth Boat Gliding & Curved Turns**: Delta-time-independent water physics with eased angular banking (subtle tilt/squash into turns so the boat feels like real folded paper riding a curve), silky curved spline-like swipe ribbons, and responsive tap wavefronts — zero jumps or stutter at 30/60/120 fps.
- **Snowball-Inspired Sentence Animation**: When each mission appears (e.g., *"Go under the bridge. Then stop next to the frog."*), word chunks fly/pop into the top banner with staggered spring overshoot (`Back.easeOut`, ~320 ms), the active keyword breathes inside a warm golden lantern halo, and when a step or mission completes:
  - 65 ms celebratory hit-stop + gentle camera breath
  - Golden sparkle burst from the boat + soft chime
  - Completed keyword hops and snaps into luminous jade-gold (`#9BE7A8`), then the next step's keyword illuminates with a spring pop.

## Technical & Asset Budget
- **Engine**: Keep existing vendored Phaser (`public/paperboat/vendor/phaser.min.js`) and esbuild IIFE bundle pattern.
- **Assets**: All backgrounds ≤ `2048×1024`, sprites native size, exported as **WebP** (quality 80–82 for backgrounds, 90 for sprites). Target total `public/paperboat/` size **< 5.5 MB** (currently 2.52 MB).
- **Audio & Voice**: Keep `AudioController`, `../voice/index.json`, `../voice/trims.json`, and existing Kokoro `af_heart` voice lines untouched.
- **Viewports**: Verified at `1180×820` (iPad), `915×412`, `844×390`, and `740×360` (landscape phones), plus portrait rotate overlay.
