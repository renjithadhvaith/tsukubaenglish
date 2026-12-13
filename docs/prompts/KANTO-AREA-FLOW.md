# "The Kanto?" (Grade 6 clay comic): Google Flow prompts

Flow project "Dec 10 - 20:39" (renbol2025). Same recipe as "One Plastic?".
Ingredients on EVERY panel: the cast sheet ("Seven claymation characters…"), Tsunagi-L-nose.png, Tsunagi-badge.png.
This comic has four sets, so add one more ingredient to keep each set the same:
- classroom (p1, p2, p3, p9, p10): from p2 on, add this comic's p1 as the 4th ingredient;
- top of Mt. Tsukuba (p4, p5, p8): for p5 and p8, add this comic's p4;
- beach (p6): add `public/tsunagi/days/cup-of-sea/p1.webp` (the same clay beach as the sea turtle comics; it is in
  Ibaraki, on the Pacific Ocean);
- river (p7): no 4th ingredient.
Settings: Nano Banana, 16:9. Save each panel into `public/tsunagi/days/kanto-area/` as pN.webp (1376×768, quality 80)
and pN-lite.webp (960×536).

Start every prompt with this, then add the panel's scene:

> Panel N of the same claymation comic, Mary and Max stop-motion style, same clay characters as the reference sheet:
> hand-made plasticine figures with fingerprints, a miniature handmade set, warm light. Tsunagi is small, chubby and
> bright blue, with her short L-shaped nose and the cream medallion on her chest, exactly as in her reference picture.
> Characters stand in the lower 60% of the frame; leave empty space at the top for speech bubbles. No text, letters,
> numbers, logos or signs anywhere, not even on the map, the speech cards, the flag or the photo.

The sets:
- Classroom: a cosy small clay classroom, wooden desks, a dark green blackboard with nothing written on it, a window,
  and on the wall a big hand-made clay map of the Kanto area: soft green land, a blue lake, a winding blue river, blue
  sea along the right and bottom edges, a little bump for a mountain. No writing or names on the map.
- Top of Mt. Tsukuba: a rocky clay mountain top with two little peaks, a few small pine trees and a wooden fence.
  Far below: a very wide, flat green plain with tiny fields and towns, a big shining lake, a thin river, a tiny city
  with tall towers far away, and a tiny snowy Mt. Fuji on the horizon. Clear blue sky. This is a memory of the trip.
- Mayor Kame is the old grey land tortoise with stumpy legs, a high round shell and his mayor sash. On the trip he is
  the tour guide and holds a small plain triangle flag on a stick (no writing).

1. Classroom. Left: Usagi, the shy white rabbit girl with a pink bow, holds a small photo album. Centre: Tsunagi smiles happily. Right: Kitsune, the orange fox girl, waves a small blank speech card. The clay map of the Kanto area is on the wall behind them.
2. Classroom. Left: Kitsune stands at the front of the room and proudly reads her blank speech card, chest out. Centre: Usagi, one hand on her cheek, looks unsure. Right: Tsunagi tilts her head, puzzled.
3. Classroom. Left: Kitsune points at the big clay map of the Kanto area on the wall and grins cheekily. Right: Tsunagi scratches her head, puzzled.
4. Top of Mt. Tsukuba, the big view behind them. Left: Mayor Kame holds up his little tour flag. Centre: Professor Hoot, the brown owl with round wire glasses, points down at the plain with one wing. Right: Tsunagi raises her hand, excited.
5. Top of Mt. Tsukuba, the big view behind them. Left: Gama-chan, the green toad in a red knitted scarf, raises one hand and explains. Centre: Usagi opens her arms wide towards the view. Right: Tsunagi smiles, happy.
6. The sunny clay beach with big blue clay waves and white foam. Left: Usagi points at the sea, happy. Centre: Professor Hoot smiles. Right: Kitsune is soaking wet from a big wave, water dripping from her ears and tail, a funny grumpy face.
7. A wide, slow clay river with soft green banks, reeds and a small wooden boat, under a pale blue sky. Left: Mayor Kame points at the river with his flag. Centre: Gama-chan holds up one finger. Right: Tsunagi thinks; above her head floats a small round thought cloud with a tiny blue clay ocean wave inside it.
8. Top of Mt. Tsukuba, looking down at the big shining lake far below. Left: Kitsune, puzzled, points down at the lake. Centre: Professor Hoot raises one wing like a teacher. Right: Usagi smiles at the lake.
9. Classroom. Centre: Kitsune proudly reads her new blank speech card. Left: Usagi claps and cheers. Tsunagi claps too. Right: Shiba, the tan shiba inu, jumps happily. Behind: Professor Hoot and Gama-chan clap.
10. Classroom at sunset, golden light through the window. All seven hold up a big wooden frame with a clay photo of the whole group standing on top of Mt. Tsukuba (no writing). Left: Tsunagi smiles. Right: Mayor Kame raises one finger and smiles.

If a medallion comes out plain: edit that panel with Tsunagi-badge.png as an ingredient,
"change only the cream badge… pillar with three little figures, ring of letters".
If the map, a card, the flag or the photo shows letters or names, edit it: "remove all letters and names, keep
everything else".
The bubbles in `data/clayComics.ts` expect the speakers where these prompts put them (left / centre / right).
