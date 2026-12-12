# "One Plastic?" (Grade 6 clay comic): Google Flow prompts

Flow project "Dec 10 - 20:39" (renbol2025). Same recipe as "A Cup of the Sea?".
Ingredients on EVERY panel: the cast sheet ("Seven claymation characters…"), Tsunagi-L-nose.png, Tsunagi-badge.png.
Also add panel 1 of "A Cup of the Sea?" (`public/tsunagi/days/cup-of-sea/p1.webp`) as a 4th ingredient, so it is the
same beach and the same sea turtle. From panel 2 on, you can use this comic's panel 1 instead.
Settings: Nano Banana, 16:9. Save each panel into `public/tsunagi/days/one-plastic/` as pN.webp (1376×768, quality 80)
and pN-lite.webp (960×536).

Start every prompt with this, then add the panel's scene:

> Panel N of the same claymation comic, Mary and Max stop-motion style, same clay characters as the reference sheet:
> hand-made plasticine figures with fingerprints, a miniature handmade set, warm bright sunny-day light. Tsunagi
> is small, chubby and bright blue, with her short L-shaped nose and the cream medallion on her chest, exactly as in
> her reference picture. Characters stand in the lower 60% of the frame; leave empty space at the top for speech
> bubbles. No text, letters, numbers, logos or signs anywhere, not even on the posters, cards or bottles.

The set (the same in every panel): the same small handmade clay beach as the reference panel, soft pale sand, gentle
blue clay waves with white foam, a few round rocks, a pale blue sky. Clay beach trash is simple and clean-looking:
clear plastic bottles with no labels, a white plastic bag, colourful straws. When the sea turtle is in the picture, it
is the same big, friendly green clay sea turtle with flippers and a patterned shell (a sea turtle, not a tortoise).
Mayor Kame is different: an old grey land tortoise with stumpy legs, a high round shell and his mayor sash.

1. A white plastic bag floats in the waves right next to the big green sea turtle, whose head is out of the water. Left: Kitsune, the orange fox girl, holds a big rolled-up sheet of poster paper. Centre: Usagi, the shy white rabbit girl with a pink bow, holds a small woven basket for trash. Right: Tsunagi points at the bag, worried.
2. Left: Kitsune proudly holds up her poster towards Usagi; on it is a simple drawing of a sea turtle and a bottle, with no writing. Centre: Usagi, one hand on her cheek, looks unsure. Right: Tsunagi tilts her head, puzzled.
3. Left: Kitsune holds up one empty clear plastic bottle from the sand and grins cheekily. Right: Tsunagi scratches her head, puzzled. The blue sea fills the back of the picture.
4. Left: Professor Hoot, the brown owl with round wire glasses, stands next to a small neat pile of beach trash: clear plastic bottles, a white plastic bag, colourful straws, a plastic cup and a toy spade. He points at the pile with one wing. Right: Tsunagi looks at the pile and raises her hand, excited.
5. Left: Gama-chan, the green toad in a red knitted scarf, holds up one clear plastic bottle and explains, other hand raised. Centre: Usagi opens her arms wide towards the beach and the sea. Right: Tsunagi smiles, happy.
6. Left: Usagi holds up an empty green glass bottle. Centre: Professor Hoot holds up a clear drinking glass with water in it. Right: Kitsune looks very surprised, paws on her cheeks.
7. Lunch on a checked picnic mat on the sand. Left: Mayor Kame, the old grey land tortoise with his mayor sash, hands out sandwiches from a basket. Centre: Kitsune happily eats a sandwich. Right: Tsunagi sits and thinks; above her head floats a small round thought cloud with a tiny clay hen inside it.
8. Left: Usagi holds up three picture cards with no writing: a small pile of trash, a red hot planet Earth with a little thermometer, and a clear plastic bottle. Right: Mayor Kame raises one finger and smiles, like a kind teacher.
9. Centre: Kitsune proudly holds up her new poster with a drawing of a happy sea turtle and no writing. Left: Usagi raises a fist and cheers. Tsunagi raises a fist too. Right: Shiba, the tan shiba inu, jumps happily. Behind: Professor Hoot and Gama-chan clap.
10. Sunset on the clean beach, golden light, no trash anywhere. The big green sea turtle swims in clear water next to a small pink clay jellyfish. Left: Usagi holds up a cloth eco bag. Right: Tsunagi waves goodbye to the turtle. Around them, all watching happily: Kitsune, Professor Hoot, Gama-chan, Mayor Kame and Shiba.

If a medallion comes out plain: edit that panel with Tsunagi-badge.png as an ingredient,
"change only the cream badge… pillar with three little figures, ring of letters".
If the sea turtle comes out with legs like a tortoise, edit that panel: "change only the turtle: flippers, flat
patterned shell, a sea turtle".
If a bottle, poster or card shows letters or a logo, edit it: "remove all letters and logos, keep everything else".
The bubbles in `data/clayComics.ts` expect the speakers where these prompts put them (left / centre / right).
