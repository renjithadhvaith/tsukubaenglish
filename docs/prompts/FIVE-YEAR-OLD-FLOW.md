# "Five-Year-Old Shiba" (Grade 9 clay comic): panel picture prompts

Ten still panels for Google Flow (project "Dec 10 - 20:39", renbol2025), the same recipe as "Bring or Take?" and
"October Three?", with ONE big change: this is the first mixed comic. The clay characters stay exactly as they always
are, and everything else (the place, the furniture, the food, the bicycle, the light) is a real photograph.

This mixed look is harder for the picture model than all-clay. Plan on 2 or 3 tries per panel, sometimes more, and use
the fixes at the end of this page.

## Ingredients

On EVERY panel: the cast sheet ("Seven claymation characters…"), Tsunagi-L-nose.png, Tsunagi-badge.png.
Add a 4th ingredient so each place stays the same place:
- the park (p1, p8, p9, p10): for p8, p9 and p10, add this comic's finished p1;
- the bakery café (p2, p3, p4, p5, p7): for p3, p4, p5 and p7, add this comic's finished p2;
- the sidewalk outside the bakery (p6): add this comic's finished p2 (same shop, seen from outside) or none.

Best trick for this comic: use a real photo of your own as the 4th ingredient for p1 and p2 (a park bench and a café
table you photograph yourself, in Tsukuba or anywhere). The model then only has to add the clay figures, and the place
is real for sure. Pick photos with no people, no faces, no car number plates and no readable signs or menus.

Settings: image, 16:9. Nano Banana Pro leaves Flow on Dec 22 2026: use the same image model as the last comics, or
Nano Banana 3 / 2.1 if it is gone. Save each panel as `public/tsunagi/days/five-year-old/pN.webp` (1376×768,
quality 80) and `pN-lite.webp` (960×536).

## The style block (start EVERY prompt with this, word for word)

> Panel N of the same comic. A real photograph with stop-motion clay puppets in it, like toy photography: the
> characters are the hand-made plasticine puppets from the reference sheet, exactly as they are there (Mary and Max
> style clay, matte surface, visible fingerprints and tool marks, slightly lumpy hand-sculpted shapes, shiny button
> eyes), about 20 cm tall, standing in a REAL place. ONLY the characters are clay. Everything else is real and
> photographed, not made of clay: real places, real wood, real food, real plants, real fabric, with real textures
> (wood grain, bread crust, cloth weave, leaf veins) and true-to-life colours. Natural daylight, shot on a 50 mm lens at
> the puppets' eye level, close to them, shallow depth of field with a softly blurred real background. The puppets touch
> the real surfaces and cast soft real shadows on them. The characters are NOT realistic animals, have NO real fur or
> feathers, and are NOT 3D renders or plush toys: they stay clay. Tsunagi is small, chubby and bright blue clay, with her
> short L-shaped nose and the cream medallion on her chest, exactly as in her reference picture. Characters stand in the
> lower 60% of the frame; leave empty space at the top for speech bubbles. No text, letters, numbers, logos or signs
> anywhere, not even on the card, the shop window, the cake, the bicycle or the balloons.

Then add the place and the panel's scene.

## The places (real, photographed)

- The park: a real Japanese public park in late autumn, a weathered real wooden bench, real ginkgo trees with yellow
  leaves, a gravel path with fallen leaves, soft afternoon sun; far behind, a blurred real mountain.
- The bakery café: a real small Japanese bakery café, a real wooden table by a big window, a real white teacup, real
  coloured pencils and a plain cream-coloured folded card with nothing on it; behind, real bread and pastries on
  wooden shelves, softly blurred.
- The sidewalk: the real pavement in front of the same bakery, its big window behind (blurred, no writing), and a real
  red city bicycle (a Japanese mamachari with a front basket, no logo or sticker) parked there.
- Mayor Kame is the old grey clay land tortoise with stumpy legs, a high round shell, his mayor sash and his giant brass
  key. Shiba is the tan clay shiba inu.

## The ten panels

1. The park. The clay friends stand on the real wooden bench. Left: Usagi, the shy white rabbit girl with a pink bow, smiles and points at Shiba. Centre: Tsunagi jumps with joy, arms up. Right: Kitsune, the orange fox girl, holds up a real wooden pencil (as big as her arm), proud. In front of them on the bench, Shiba sits and wags his tail.
2. The bakery café table. Left: Kitsune holds up the plain cream folded card with both paws and reads it out proudly, eyes closed, chest out. Centre: Usagi peeks at the card, unsure, one paw on her cheek. Right: Tsunagi tilts her head, thinking. Real coloured pencils lie on the table.
3. The bakery café table. Left: Professor Hoot, the brown clay owl with round wire glasses and his tiny book, stands next to the real white teacup and raises one wing like a teacher. Centre: Kitsune looks at the card, surprised. Right: Gama-chan, the green clay toad in a red knitted scarf, raises one finger and explains.
4. The bakery café table. Left: Gama-chan points at Shiba. Centre: Tsunagi counts on her fingers. Right: Usagi claps, happy. Shiba sits on the table next to the plain card.
5. The real bakery counter: a real tray of small round cookies in front, real loaves of bread on the shelves behind. Left: Mayor Kame points at the tray of cookies. Centre: Kitsune holds one real tiny cookie in both paws, delighted (the cookie is real, not clay). Right: Tsunagi has a bright idea face, one finger up.
6. The sidewalk in front of the bakery, with the real red bicycle. Left: Usagi stands on the pavement and points up at the red bicycle. Centre: Professor Hoot sits in the bicycle's front basket and raises one wing. Right: Kitsune stands on the pavement and nods.
7. The bakery café table. Centre: Mayor Kame proudly stands behind a real round birthday cake with white cream and fresh strawberries on a real glass cake stand (no candles, no writing on it). Left: Gama-chan raises one hand and explains. Right: Tsunagi scratches her head, thinking.
8. The park, on the real wooden bench by the ginkgo trees. Left: Usagi holds up five fingers. Centre: Gama-chan smiles and raises one finger. Right: Tsunagi looks amazed, mouth in a small "oh". Shiba lies on the bench, happy.
9. A birthday picnic in the real park: a real red-and-white checked picnic blanket on real grass, three real balloons tied to the bench, the real strawberry cake from panel 7 on the blanket. Left: Kitsune gives Shiba the plain folded card. Centre: Shiba jumps with joy. Right: Usagi claps. Behind them on the blanket: Tsunagi, Gama-chan, Professor Hoot and Mayor Kame.
10. The real park at sunset, golden light low through the ginkgo trees, long soft shadows. All seven clay friends stand together in a row on the picnic blanket. Shiba wears a tiny paper party hat. Left: Tsunagi smiles. Right: Mayor Kame raises one finger and smiles.

## If it goes wrong

The same panel often needs a reroll or two. Fix one thing at a time with an edit, not a new prompt.

- The characters turn realistic (real fur, real feathers, a real fox or rabbit, glossy 3D look): edit that panel with
  the cast sheet as an ingredient: "change only the characters back to hand-made plasticine clay puppets exactly like
  the reference sheet, matte clay with fingerprints, no fur; keep the real photographed background exactly as it is".
- The scenery turns clay or miniature (clay bench, clay bread, toy-like trees, a tilt-shift model look): edit it with
  "keep the clay characters exactly as they are; make everything else a real unedited photograph: real wood, real bread,
  real trees, real light". Using your own real photo as the 4th ingredient (above) stops this best.
- The puppets float or look pasted on: add "they stand on the real surface with soft contact shadows under their feet".
- Food or objects come out clay (the cookie, the cake, the pencil): name them as real in the edit ("the cookie is a real
  baked cookie").
- A medallion comes out plain: edit that panel with Tsunagi-badge.png as an ingredient,
  "change only the cream badge… pillar with three little figures, ring of letters".
- The card, the window, the cake, the bicycle or the balloons show letters or numbers, or a sign appears: edit it,
  "remove all letters, numbers and logos, keep everything else". The comic's whole point is how the words are
  written, so writing in the picture would fight the bubbles.
- A real person or a real face appears in the background: reroll; don't keep it.

The bubbles in `FIVE_YEAR_OLD` expect the speakers where these prompts put them (left / centre / right). If Flow moves
someone, keep the picture and move the bubble in the Claude chat step.
