# "The Wish That Couldn't" (Grade 9 clay comic): Google Flow prompts

Flow project "Dec 10 - 20:39" (renbol2025). Same recipe as Whose Park panel 9.
Ingredients on EVERY panel: the cast sheet ("Seven claymation characters…"), Tsunagi-L-nose.png, Tsunagi-badge.png.
Settings: Nano Banana, 16:9. Save each panel straight into `public/tsunagi/days/wish-could/` as pN.webp (1376×768, quality 80) and pN-lite.webp (960×536).

Start every prompt with this, then add the panel's scene:

> Panel N of the same claymation comic, Mary and Max stop-motion style, same clay characters as the reference sheet:
> hand-made plasticine figures with fingerprints, a miniature handmade set, warm soft lamplight. Tsunagi is small,
> chubby and bright blue, with her short L-shaped nose and the cream medallion on her chest, exactly as in her
> reference picture. Characters stand in the lower 60% of the frame; leave empty space at the top for speech bubbles.
> No text, letters or writing anywhere, not even on the wooden plaques.

1. Winter evening at a small clay Shinto shrine at the foot of purple twin-peaked Mount Tsukuba, a rack of blank wooden wish plaques (ema) behind. Left: Kitsune, the orange fox girl, proudly holds up a wooden plaque and a brush. Centre: Usagi, the white rabbit girl with a pink bow, smiles at her. Right: Tsunagi, hand on her chin, puzzled.
2. Tsunagi's daydream: inside a big soft cloud filling the right two-thirds, Kitsune slumps over a school desk on a test paper, ears drooping, waving a tiny white flag. Bottom left, small Tsunagi looks up at the cloud, worried.
3. Back at the same shrine as panel 1. Left: Kitsune looks shocked, plaque in hand. Centre: Usagi raises one finger with an idea. Right: Tsunagi frowns.
4. Same shrine. Right: Professor Hoot, the brown owl with round wire glasses, sits on a stone lantern, one wing raised, asking a question. Left: Usagi, finger on her cheek, eyes wide as she understands. Centre: Kitsune watches.
5. Same shrine. Left of centre: Gama-chan, the green toad in a red knitted scarf, holds up a little clay moon on a long stick, far out of reach, explaining. Right: Kitsune listens, head tilted.
6. Same shrine. Left: Gama-chan points at a fresh blank wooden plaque. Centre: Kitsune writes on it with a big smile. Right: Tsunagi cheers with both fists up.
7. The shrine's stone steps. Left: Mayor Kame, the old grey tortoise with his mayor sash, sits on the steps holding an old dusty book, smiling a little sadly. Centre: Shiba, the tan shiba inu, sits beside him. Right: Kitsune listens, determined.
8. Spring at the same shrine under pink cherry blossoms. Centre: Kitsune jumps for joy, holding up her test paper marked only with a big red flower-shaped circle. Just right of her: Tsunagi cheers. Around them Usagi, Gama-chan, Professor Hoot, Mayor Kame and Shiba celebrate.

Added 12 Dec 2026 (New Year panels; files p9 and p10, shown 7th and 8th in the reader, between panel 6 and panel 7):

9. The same snowy shrine as panels 1 to 6, the same New Year's Day: a pine-and-bamboo kadomatsu and a rice-straw rope at the gate, everyone in warm scarves. Left: Usagi bows politely. Left of centre: Professor Hoot sits on a low stone lantern, bowing back. Centre-right: Kitsune raises one finger with an idea. Right: Tsunagi, head tilted, puzzled.
10. Same snowy New Year shrine. Left: Gama-chan, in his red scarf, explains with one hand raised. Centre: Professor Hoot holds up a small wrapped present with a red-and-white ribbon. Right: Tsunagi smiles, hands together, as she understands.

If a medallion comes out plain: edit that panel with Tsunagi-badge.png as an ingredient,
"change only the cream badge… pillar with three little figures, ring of letters".
The bubbles in `data/clayComics.ts` expect the speakers where these prompts put them (left / centre / right).
