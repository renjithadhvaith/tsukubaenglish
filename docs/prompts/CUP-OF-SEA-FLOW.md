# "A Cup of the Sea?" (Grade 8 clay comic): Google Flow prompts

Flow project "Dec 10 - 20:39" (renbol2025). Same recipe as "The Empty Plate" and "The Wish That Couldn't".
Ingredients on EVERY panel: the cast sheet ("Seven claymation characters…"), Tsunagi-L-nose.png, Tsunagi-badge.png.
From panel 2 on, also add panel 1 (once you like it) as an ingredient, so the beach and the sea turtle stay the same.
Settings: Nano Banana, 16:9. Save each panel into `public/tsunagi/days/cup-of-sea/` as pN.webp (1376×768, quality 80)
and pN-lite.webp (960×536).

Start every prompt with this, then add the panel's scene:

> Panel N of the same claymation comic, Mary and Max stop-motion style, same clay characters as the reference sheet:
> hand-made plasticine figures with fingerprints, a miniature handmade set, warm bright sunny-day light. Tsunagi
> is small, chubby and bright blue, with her short L-shaped nose and the cream medallion on her chest, exactly as in
> her reference picture. Characters stand in the lower 60% of the frame; leave empty space at the top for speech
> bubbles. No text, letters, numbers or signs anywhere, not even in the sketchbook.

The set (the same in every panel): a small handmade clay beach on a sunny day, soft pale sand, gentle blue clay waves
with white foam, a few round rocks and a little tide pool, a pale blue sky. When the sea turtle is in the picture, it is
the same big, friendly green clay sea turtle with flippers and a patterned shell (a sea turtle, not a tortoise).
Mayor Kame is different: an old grey land tortoise with stumpy legs, a high round shell and his mayor sash.

1. The big green sea turtle swims in the waves near the shore, its head out of the water. Left: Kitsune, the orange fox girl, holds a sketchbook and a pencil, excited. Centre: Usagi, the shy white rabbit girl with a pink bow, looks at the sea. Right: Tsunagi points at the turtle, very excited.
2. Left: Kitsune proudly holds up her open sketchbook towards Usagi; on the page are simple drawings of a sea turtle and a bird, with no writing. Centre: Usagi, one hand on her cheek, looks unsure. Right: Tsunagi tilts her head, puzzled.
3. Left: Kitsune, hands on her hips, argues with a big cheeky grin. Right: Tsunagi scratches her head, puzzled. The blue sea fills the back of the picture.
4. At the edge of the waves. Left: Professor Hoot, the brown owl with round wire glasses, holds up a small clay cup full of seawater in one wing. Right: Tsunagi leans in and looks into the cup, surprised.
5. Left: Gama-chan, the green toad in a red knitted scarf, holds a small bowl of white rice and explains, one hand raised. Centre: Usagi opens her arms wide towards the big sea behind her. Right: Tsunagi smiles, happy.
6. Centre: Professor Hoot stands on a round rock, one wing pointing up at two clay seagulls in the sky, the other wing pointing down at a small green sprout growing in the ground. Left: Shiba, the tan shiba inu, happily digs a hole in the sand. Right: Kitsune writes in her sketchbook.
7. On the sand. Left: Mayor Kame, the old grey land tortoise with his mayor sash, laughs. Behind, in the shallow water, the big green sea turtle swims. Right: Tsunagi points from the sea turtle to Mayor Kame, curious.
8. Left: Tsunagi, hand on her chin, thinks hard. Centre: Gama-chan hops proudly out of the little tide pool onto the sand, splashing. Right: Usagi raises one finger, smiling, like a teacher.
9. Left: Professor Hoot holds up a small clay sailboat model. Far out on the sea, a little clay sailing ship. Right: Kitsune listens, holding her sketchbook.
10. Sunset on the beach, golden light. Tiny clay baby sea turtles crawl across the sand towards the waves. Centre: Kitsune reads her sketchbook. Right: Tsunagi waves goodbye to the baby turtles. Around them, all watching happily: Professor Hoot, Gama-chan, Usagi, Mayor Kame and Shiba.

If a medallion comes out plain: edit that panel with Tsunagi-badge.png as an ingredient,
"change only the cream badge… pillar with three little figures, ring of letters".
If the sea turtle comes out with legs like a tortoise, edit that panel: "change only the turtle: flippers, flat
patterned shell, a sea turtle".
The bubbles in `data/clayComics.ts` expect the speakers where these prompts put them (left / centre / right).
