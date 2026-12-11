# "The Empty Plate" (Grade 9 clay comic): Google Flow prompts

Flow project "Dec 10 - 20:39" (renbol2025). Same recipe as "The Wish That Couldn't".
Ingredients on EVERY panel: the cast sheet ("Seven claymation characters…"), Tsunagi-L-nose.png, Tsunagi-badge.png.
Settings: Nano Banana, 16:9. Save each panel into `public/tsunagi/days/empty-plate/` as pN.webp (1376×768, quality 80) and pN-lite.webp (960×536).

Start every prompt with this, then add the panel's scene:

> Panel N of the same claymation comic, Mary and Max stop-motion style, same clay characters as the reference sheet:
> hand-made plasticine figures with fingerprints, a miniature handmade set, warm soft winter-afternoon light. Tsunagi
> is small, chubby and bright blue, with her short L-shaped nose and the cream medallion on her chest, exactly as in
> her reference picture. Characters stand in the lower 60% of the frame; leave empty space at the top for speech
> bubbles. No text, letters, numbers, signs or price tags anywhere.

The set (the same in every panel): a small wooden clay fruit stand by a school gate on a sunny winter afternoon, with
one basket of shiny red apples and one basket of round oranges, and bare winter trees behind.

1. Right: Tsunagi stands behind the fruit stand, arms open, offering fruit. Left: Kitsune, the orange fox girl, happily hugs one red apple and one orange. Centre: the two baskets on the stand.
2. Left: Usagi, the shy white rabbit girl with a pink bow, stands with her hands together, looking unsure. Right: Tsunagi, behind the stand, holds out an empty white plate.
3. Left: Usagi, teary-eyed, holds the empty plate. Centre: Kitsune points at Usagi, surprised. Right: Tsunagi, hand on her chin, puzzled.
4. Left: Professor Hoot, the brown owl with round wire glasses, sets out four round white plates in a row on the stand, one wing pointing at them. The four plates, left to right: one red apple and one orange; one red apple only; one orange only; empty. Right: Tsunagi counts them on her fingers.
5. Left: Gama-chan, the green toad in a red knitted scarf, explains with one hand raised. Centre: Usagi points happily at an orange. Right: Tsunagi, behind the stand, hands Usagi one orange, smiling.
6. Left: Mayor Kame, the old grey tortoise with his mayor sash, smiles and waves the fruit away with one hand. Next to him: Shiba, the tan shiba inu, sits wagging. Right: Tsunagi hands Kame an empty plate and a small steaming cup of green tea.
7. Left: Gama-chan shakes his head at the fruit and proudly holds up a tiny clay bug. Centre: Usagi nods eagerly, holding her orange. Right: Tsunagi, head tilted, puzzled.
8. Centre: Professor Hoot stands on a small wooden crate, one wing raised like a teacher. Left: Usagi claps, happy, holding her orange. Right: Gama-chan nods wisely.
9. Four friends in one row in front of the stand, evenly spaced. Left to right: Kitsune holds up a red apple, smiling; Tsunagi holds up a red apple, smiling; Gama-chan shakes his head; Usagi shakes her head, hugging her orange.
10. Sunset at the fruit stand, golden light. All seven clay friends sit together with their plates (Kitsune with an apple and an orange, Usagi with an orange, Mayor Kame with his cup of tea, Gama-chan with his bug, Shiba beside Kame). Left: Professor Hoot. Centre-right: Tsunagi holds out a red apple in one hand and an orange in the other towards Hoot.

If a medallion comes out plain: edit that panel with Tsunagi-badge.png as an ingredient,
"change only the cream badge… pillar with three little figures, ring of letters".
The bubbles in `data/clayComics.ts` expect the speakers where these prompts put them (left / centre / right).
