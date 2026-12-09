# Google Flow (Nano Banana) Image Prompts — Clay Ocean Chain (G6) & Clay Clock Tower Day (G4)

Our built-in image generator hit its 5-hour quota (`RESOURCE_EXHAUSTED`, HTTP 429) after generating the first 3 assets. Following Section 3 of the build instructions (**"don't ship drawn stand-ins"**), here are all remaining prompts ready to paste into **Google Flow (Nano Banana)**.

Save the downloaded images into a local folder (e.g. `flow-raw/oceanchain/` and `flow-raw/clocktower/`) with the exact filenames below (`.png`, `.jpg`, or `.webp` all work), then run:

```bash
python scripts/process-oceanclock-art.py oceanchain flow-raw/oceanchain
python scripts/process-oceanclock-art.py clocktower flow-raw/clocktower
```

That script automatically splits every 2×2 sheet, chroma-keys (magenta for ocean, green for clock tower), fills interior holes up to 3,000 px (`ndimage.binary_fill_holes`), despills, solidifies inner edges, saves `.webp` files (~1600 px wide for photos, ~520–600 px tall for characters) into `public/oceanchain/art/`, `public/clocktower/art/`, and `public/clayart/howto/`, and generates black/white/photo verification contact sheets in `docs/concept-art/`.

---

## Already Generated & Keyed (do NOT regenerate)

These 9 files are already processed and saved in `public/oceanchain/art/`:
- `reef.webp` (sunlit coral reef underwater photo)
- `crab-idle.webp`, `crab-happy.webp`
- `octopus-idle.webp`, `octopus-happy.webp`
- `seal-idle.webp`, `seal-happy.webp`
- `orca-idle.webp`, `orca-happy.webp`

Verification contact sheet: `docs/concept-art/oceanchain/sprites-contact-sheet-part1.png`.

---

## Part 1: Clay Ocean Chain (`flow-raw/oceanchain/`)

### 1A. Remaining Underwater Photographs (16:9)

#### `open.png` (16:9)
> Vast open deep blue ocean mid-water underwater scene, big empty luminous blue mid-water space with subtle sunlit shafts from above, a few tiny far-off silver fish silhouettes in the deep distance, rich deep blue water color grade, photorealistic photograph, natural light, shallow depth of field, no people, no text, no logos, no watermark, 16:9

#### `polar.png` (16:9)
> Cold polar arctic sea seen from just below the water surface, dramatic glowing translucent blue-white ice floe edge floating overhead with soft sunlight filtering down through the ice into clear chilly ocean water, teal-white underwater color grade, photorealistic photograph, natural light, shallow depth of field, no people, no text, no logos, no watermark, 16:9

---

### 1B. Remaining Ocean Claymation 2×2 Sprite Sheets (1:1, SOLID FLAT MAGENTA `#FF00FF`)

> **Tip for character consistency:** If Flow drifts between cells, generate a single reference pose first and attach it as the reference image when generating the 2×2 sheet.

#### `diver-sheet.png` (1:1, 2×2 grid on `#FF00FF` magenta)
> A 2x2 grid of 4 poses of the SAME cute small child scuba diver wearing a bright orange wetsuit, yellow diving mask pushed up on forehead showing big friendly clay eyes and warm smile, small blue oxygen tank and flippers. Top-left: waving hello happily. Top-right: pointing to the right with an excited smile. Bottom-left: thinking with one hand on chin and curious expression. Bottom-right: cheering with both arms raised high. Handmade stop-motion claymation figure, plasticine with visible fingerprints and tiny tool marks, soft studio light, cute rounded proportions for young children, big friendly eyes, solid flat magenta (#FF00FF) background, wide margin around each figure, nothing touching the cell edges, no shadow on the background, no grid lines, no text.

#### `sheet-turtle-jellyfish.png` (1:1, 2×2 grid on `#FF00FF` magenta)
> A 2x2 grid of 4 claymation sea creatures on a solid flat magenta (#FF00FF) background. Top-left: cute loggerhead sea turtle (brown-olive patterned shell, warm sandy flippers, scarf-free, big friendly eyes) swimming calmly (idle). Top-right: the SAME loggerhead sea turtle looking super happy with a joyful smile and flippers raised excitedly (happy). Bottom-left: cute translucent pale-blue and white clay jellyfish with soft trailing tentacles floating gently (idle). Bottom-right: the SAME jellyfish glowing happily with smiling eyes and bouncy tentacles (happy). Handmade stop-motion claymation figure, plasticine with visible fingerprints and tiny tool marks, soft studio light, cute rounded proportions for young children, big friendly eyes, solid flat magenta (#FF00FF) background, wide margin around each figure, nothing touching the cell edges, no shadow on the background, no grid lines, no text.

#### `sheet-plankton-krill.png` (1:1, 2×2 grid on `#FF00FF` magenta)
> A 2x2 grid of 4 claymation sea creatures on a solid flat magenta (#FF00FF) background. Top-left: cute cluster of 5 tiny pastel green and yellow clay plankton specks huddled together with tiny dot eyes (idle). Top-right: the SAME cute cluster of tiny clay plankton specks bouncing happily with smiling eyes (happy). Bottom-left: cute small coral-orange clay krill shrimp with tiny antennae and big friendly dot eyes (idle). Bottom-right: the SAME clay krill looking happy and curled joyfully (happy). Handmade stop-motion claymation figure, plasticine with visible fingerprints and tiny tool marks, soft studio light, cute rounded proportions for young children, big friendly eyes, solid flat magenta (#FF00FF) background, wide margin around each figure, nothing touching the cell edges, no shadow on the background, no grid lines, no text.

#### `sheet-fish-squid.png` (1:1, 2×2 grid on `#FF00FF` magenta)
> A 2x2 grid of 4 claymation sea creatures on a solid flat magenta (#FF00FF) background. Top-left: a cute little school of three small silver-blue and yellow striped clay fish swimming together closely (idle). Top-right: the SAME little school of three small clay fish swimming happily with joyful smiles (happy). Bottom-left: cute soft cream-and-coral clay squid with big friendly eyes and rounded tentacles (idle). Bottom-right: the SAME clay squid looking super happy with a big smile and tentacles curled joyfully (happy). Handmade stop-motion claymation figure, plasticine with visible fingerprints and tiny tool marks, soft studio light, cute rounded proportions for young children, big friendly eyes, solid flat magenta (#FF00FF) background, wide margin around each figure, nothing touching the cell edges, no shadow on the background, no grid lines, no text.

#### `sheet-dolphin-penguin.png` (1:1, 2×2 grid on `#FF00FF` magenta)
> A 2x2 grid of 4 claymation sea creatures on a solid flat magenta (#FF00FF) background. Top-left: cute smooth sky-blue-grey clay dolphin with a gentle smile and big friendly eyes (idle). Top-right: the SAME clay dolphin arching joyfully with an excited happy grin (happy). Bottom-left: cute chubby black-and-white clay penguin with orange beak and feet, flippers at sides (idle). Bottom-right: the SAME clay penguin flapping its flippers happily with a joyful smile (happy). Handmade stop-motion claymation figure, plasticine with visible fingerprints and tiny tool marks, soft studio light, cute rounded proportions for young children, big friendly eyes, solid flat magenta (#FF00FF) background, wide margin around each figure, nothing touching the cell edges, no shadow on the background, no grid lines, no text.

#### `sheet-shark-bag.png` (1:1, 2×2 grid on `#FF00FF` magenta)
> A 2x2 grid of 4 claymation objects on a solid flat magenta (#FF00FF) background. Top-left: cute friendly rounded slate-blue clay shark with big kind eyes and a gentle closed-mouth smile, NOT scary at all (idle). Top-right: the SAME friendly clay shark looking super happy with a joyful smile and fins raised (happy). Bottom-left: a crumpled semi-translucent pale white-grey plastic grocery bag made of sculpted clay, floating like a jellyfish with two handles dangling down, NO face, NO eyes. Bottom-right: the SAME crumpled clay plastic bag squished into a neat bundle as if caught in a net, NO face, NO eyes. Handmade stop-motion claymation figure, plasticine with visible fingerprints and tiny tool marks, soft studio light, cute rounded proportions for young children, solid flat magenta (#FF00FF) background, wide margin around each figure, nothing touching the cell edges, no shadow on the background, no grid lines, no text.

### 1C. Ocean Chain How-To Guide Sheet (1:1, 2×2 claymation diorama scenes, NO text)

#### `howto-oceanchain.png` (1:1)
> A 2x2 grid of 4 square claymation diorama illustration scenes for a classroom how-to guide, warm pastel studio lighting, plasticine texture with visible fingerprints, no text, no letters: Top-left: cute clay diver kid in an orange wetsuit pointing at a clay sea turtle and clay jellyfish in a turquoise underwater diorama. Top-right: a glowing string of bubbles connecting a happy clay sea turtle to a clay jellyfish in an underwater claymation diorama. Bottom-left: clay diver kid catching a crumpled white plastic bag in a small net next to four colourful clay buttons in an underwater diorama. Bottom-right: happy clay sea creatures swimming together around a bright coral reef diorama.

---

## Part 2: Clay Clock Tower Day (`flow-raw/clocktower/`)

### 2A. 8 Real Scene Photographs (16:9)

#### `kitchen.png` (16:9)
> Sunny Japanese home kitchen and dining table in the bright morning, soft golden morning sunlight streaming through a window with sheer curtains, clean wooden table and warm domestic atmosphere, photorealistic photograph, natural light, shallow depth of field, no people, no text, no logos, no watermark, 16:9

#### `gate.png` (16:9)
> The welcoming entrance gate of a Japanese elementary school in the morning with blooming pink cherry blossom trees lining the path and clear blue sky visible above, photorealistic photograph, natural light, shallow depth of field, no people, no text, no logos, no watermark, 16:9

#### `classroom.png` (16:9)
> A bright Japanese elementary school classroom with neat wooden student desks, sunny windows on one side, and a clean green chalkboard at the front, photorealistic photograph, natural light, shallow depth of field, no people, no text, no logos, no watermark, 16:9

#### `lunch.png` (16:9)
> Japanese elementary school lunch neatly served on wooden classroom desks in warm midday light, small bowls and trays visible in soft focus, cheerful sunlit room, photorealistic photograph, natural light, shallow depth of field, no people, no text, no logos, no watermark, 16:9

#### `park.png` (16:9)
> A sunny Japanese neighborhood park playground in the bright afternoon, swings and climbing frame in soft focus, warm green trees and wide open sky above, photorealistic photograph, natural light, shallow depth of field, no people, no text, no logos, no watermark, 16:9

#### `living.png` (16:9)
> A cosy Japanese home living room in the warm golden evening, glowing floor lamp and warm wood table, evening twilight visible through the window, photorealistic photograph, natural light, shallow depth of field, no people, no text, no logos, no watermark, 16:9

#### `bath.png` (16:9)
> A cosy Japanese home bathroom (ofuro) with a deep warm bathtub filled with water, gentle rising steam, soft warm evening light on tiled walls and a wooden stool, photorealistic photograph, natural light, shallow depth of field, no people, no text, no logos, no watermark, 16:9

#### `bedroom.png` (16:9)
> A cosy Japanese child's bedroom at night with a soft futon bed, gentle blue-silver moonlight streaming through the window onto the floor, peaceful starry night atmosphere, photorealistic photograph, natural light, shallow depth of field, no people, no text, no logos, no watermark, 16:9

---

### 2B. Clock Tower Claymation 2×2 Sprite Sheets (1:1, SOLID FLAT GREEN `#00FF00`, ZERO GREEN ON CHARACTERS OR PROPS)

> **Reference workflow:** Generate `hana-sheet1.png` first, then pass it as the reference image for `hana-sheet2.png` so Hana stays identical. Pass `hana-sheet2.png` as the reference for `tokei-props-extra.png` so Tokei the cat stays identical.

#### `hana-sheet1.png` (1:1, 2×2 grid on `#00FF00` green)
> A 2x2 grid of 4 poses of the SAME cute Japanese elementary school girl named Hana (dark brown bob hair, coral-orange knit sweater, navy-blue skirt, white socks, red shoes — ZERO green anywhere). Top-left: waving hello happily. Top-right: eating happily holding a wooden spoon with rosy cheeks. Bottom-left: running joyfully wearing a red Japanese randoseru school backpack. Bottom-right: sitting and studying happily holding a yellow pencil and notebook. Handmade stop-motion claymation figure, plasticine with visible fingerprints and tiny tool marks, soft studio light, cute rounded proportions for young children, big friendly eyes, solid flat green (#00FF00) background, wide margin around each figure, nothing touching the cell edges, no shadow on the background, no grid lines, no text.

#### `hana-sheet2.png` (1:1, 2×2 grid on `#00FF00` green — attach `hana-sheet1.png` as reference)
> A 2x2 grid of 4 claymation figures on a solid flat green (#00FF00) background (ZERO green on any figure). Top-left: the SAME girl Hana from the reference (dark brown bob hair, coral-orange sweater, navy skirt, red shoes) yawning sleepily while stretching both arms up. Top-right: the SAME girl Hana in soft cream-and-pink pajamas sleeping peacefully with closed smiling eyes. Bottom-left: cute plump cream-and-ginger tabby clay cat named Tokei with a tiny red collar, sitting upright and smiling warmly (sit). Bottom-right: the SAME clay cat Tokei pointing one paw excitedly to the side with big friendly eyes (point). Handmade stop-motion claymation figure, plasticine with visible fingerprints and tiny tool marks, soft studio light, cute rounded proportions for young children, big friendly eyes, solid flat green (#00FF00) background, wide margin around each figure, nothing touching the cell edges, no shadow on the background, no grid lines, no text.

#### `tokei-props-extra.png` (1:1, 2×2 grid on `#00FF00` green — attach `hana-sheet2.png` as reference)
> A 2x2 grid of 4 claymation items on a solid flat green (#00FF00) background (ZERO green on any item). Top-left: the SAME cream-and-ginger tabby clay cat Tokei with tiny red collar cheering happily with both paws raised (happy). Top-right: a cute chubby butter-yellow sculpted clay crescent moon with soft smile and visible fingerprints. Bottom-left: a cute sculpted clay warm golden sun with chunky rounded rays and visible fingerprints. Bottom-right: a cute fluffy white-and-cream clay cloud puff. Handmade stop-motion claymation figure, plasticine with visible fingerprints and tiny tool marks, soft studio light, cute rounded proportions for young children, solid flat green (#00FF00) background, wide margin around each figure, nothing touching the cell edges, no shadow on the background, no grid lines, no text.

#### `props-sheet1.png` (1:1, 2×2 grid on `#00FF00` green)
> A 2x2 grid of 4 cute claymation props on a solid flat green (#00FF00) background (ZERO green on any prop). Top-left: a wooden tray with golden toast and a red-and-black bowl of miso soup (breakfast). Top-right: a shiny red Japanese randoseru elementary school backpack. Bottom-left: a chunky yellow wooden clay pencil with pink eraser. Bottom-right: a Japanese school lunch tray with a warm curry bowl, rice bowl and white milk carton. Handmade stop-motion claymation figure, plasticine with visible fingerprints and tiny tool marks, soft studio light, cute rounded proportions for young children, solid flat green (#00FF00) background, wide margin around each object, nothing touching the cell edges, no shadow on the background, no grid lines, no text.

#### `props-sheet2.png` (1:1, 2×2 grid on `#00FF00` green)
> A 2x2 grid of 4 cute claymation props on a solid flat green (#00FF00) background (ZERO green on any prop). Top-left: a classic red-and-white clay playground ball. Top-right: a cute golden-brown round dorayaki pancake snack with sweet red bean filling on a small white plate, no brand or text. Bottom-left: a cheerful bright yellow clay rubber duck with orange beak. Bottom-right: a plump cream-and-sky-blue striped clay bedtime pillow. Handmade stop-motion claymation figure, plasticine with visible fingerprints and tiny tool marks, soft studio light, cute rounded proportions for young children, solid flat green (#00FF00) background, wide margin around each object, nothing touching the cell edges, no shadow on the background, no grid lines, no text.

### 2C. Clock Tower How-To Guide Sheet (1:1, 2×2 claymation diorama scenes, NO text)

#### `howto-clocktower.png` (1:1)
> A 2x2 grid of 4 square claymation diorama illustration scenes for a classroom how-to guide, warm pastel studio lighting, plasticine texture with visible fingerprints, no text, no letters: Top-left: a big cosy clay clock tower with a cute cream-and-ginger clay cat pointing at the clock hands. Top-right: a cute clay Japanese schoolgirl in a coral-orange sweater eating breakfast in a sunny miniature kitchen diorama. Bottom-left: a clay clock tower under a glowing starry night sky with a yellow clay crescent moon and a sleeping clay girl. Bottom-right: a cheerful clay clock face showing 7 o'clock with warm golden morning light.
