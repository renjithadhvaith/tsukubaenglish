# "Bring or Take?" (Grade 8 clay comic): Google Flow prompts

Flow project "Dec 10 - 20:39" (renbol2025). Same recipe as "The Kanto?" and the stills of "Which Left?" (this comic has
still panels only, no loops). Nano Banana Pro leaves Flow on Dec 22 2026, so use the same image model as the last
comics, or Nano Banana 3 / 2.1 if it is gone.

Ingredients on EVERY panel: the cast sheet ("Seven claymation characters…"), Tsunagi-L-nose.png, Tsunagi-badge.png.
Add a 4th ingredient to keep each set the same:
- Mayor Kame's front door (p1, p6, p7, p10): for p6, p7 and p10, add this comic's p1;
- classroom (p2, p3, p4, p5): for p3, p4 and p5, add this comic's p2;
- Usagi's kitchen (p8) and the party inside Kame's cottage (p9): add this comic's p1 for p9 (same cottage), none for p8.
Settings: image, 16:9. Save each panel into `public/tsunagi/days/bring-take/` as pN.webp (1376×768, quality 80) and
pN-lite.webp (960×536).

Start every prompt with this, then add the panel's scene:

> Panel N of the same claymation comic, Mary and Max stop-motion style, same clay characters as the reference sheet:
> hand-made plasticine figures with fingerprints, a miniature handmade set, warm light. Tsunagi is small, chubby and
> bright blue, with her short L-shaped nose and the cream medallion on her chest, exactly as in her reference picture.
> Characters stand in the lower 60% of the frame; leave empty space at the top for speech bubbles. No text, letters,
> numbers, logos, arrows or signs anywhere, not even on the box, the envelope, the letter, the cake boxes or the door.

The sets:
- Mayor Kame's front door: a little round-roofed clay cottage with a round green wooden door, a brass door knob, a small
  lantern, flower pots and a low wooden fence around a tiny front garden. Sunny afternoon.
- Classroom: a cosy small clay classroom, wooden desks, a dark green blackboard with nothing written on it, a window,
  and at the back a tall wooden shelf with plain boxes.
- Usagi's kitchen: a small warm clay kitchen, a wooden table with a plate of round cookies, a window with curtains and an
  old-fashioned clay telephone with a curly cord.
- Inside Kame's cottage: a warm living room with a long wooden table, clay food (onigiri, cookies, a round cake), paper
  lanterns (no writing) and a round window.
- Mayor Kame is the old grey land tortoise with stumpy legs, a high round shell, his mayor sash and his giant brass key.

1. Mayor Kame's front door. Left: Mayor Kame stands in his open round door, holding his giant brass key in one hand and waving with the other. Centre: Tsunagi jumps with joy. Right: Usagi, the shy white rabbit girl with a pink bow, holds her paws together, happy.
2. Classroom. Far back on the left: Gama-chan, the green toad in a red knitted scarf, stands by the tall wooden shelf holding a big plain cardboard box in both arms, looking puzzled. Centre: Tsunagi tilts her head, puzzled. Right, near us: Kitsune, the orange fox girl, stands at a table with party things and waves Gama-chan over to her with one paw.
3. Classroom. Left: Professor Hoot, the brown owl with round wire glasses and his tiny book, sits on a desk and raises one wing like a teacher. Centre: Kitsune scratches her head. Right: Gama-chan holds the big plain box and listens.
4. Classroom. Left: Gama-chan, now standing next to Kitsune, raises one hand and explains. Centre: Kitsune hugs the big plain box, happy. Right: Tsunagi has a bright idea face, one finger up.
5. Classroom, by the open door. Left: Kitsune holds out a small plain white envelope (no writing). Centre: Tsunagi takes it with both hands, ready to run. Right: Usagi points out of the window, far away.
6. Mayor Kame's front door. Left: Tsunagi, a little out of breath, holds out the plain white envelope. Right: Mayor Kame stands in his doorway and smiles, very pleased. Keep the space above and between them free.
7. Mayor Kame's tiny front garden with flowers and the low fence. Left: Professor Hoot sits on a fence post with his tiny book. Centre: Tsunagi holds up one finger, thinking hard. Right: Mayor Kame holds the opened letter (a plain sheet, no writing) and nods.
8. Usagi's kitchen. Left: Usagi talks happily into the old-fashioned clay telephone, holding the receiver to her long ear. Centre: Tsunagi looks surprised. Right: Gama-chan raises one finger and explains. The plate of cookies is on the table.
9. Inside Kame's cottage, a warm party. Left: Mayor Kame raises a small cup, happy. Centre: Kitsune proudly holds up a plate of onigiri. Right: Usagi laughs as Shiba, the tan shiba inu, runs back to her with a red ball in his mouth. Tsunagi, Gama-chan and Professor Hoot sit at the long table behind them.
10. Mayor Kame's front door at evening, golden light, long soft shadows. Left: Mayor Kame holds out small plain white cake boxes. Usagi, next to him, takes one with a little bow. All seven friends stand together and wave goodbye; Tsunagi on the right smiles.

If a medallion comes out plain: edit that panel with Tsunagi-badge.png as an ingredient,
"change only the cream badge… pillar with three little figures, ring of letters".
If the box, the envelope, the letter or the cake boxes show letters, edit it: "remove all letters, keep everything else".
The bubbles in `data/clayComics.ts` expect the speakers where these prompts put them (left / centre / right).
