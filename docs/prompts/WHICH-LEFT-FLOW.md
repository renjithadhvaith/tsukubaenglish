# "Which Left?" (Grade 5 clay comic): Google Flow prompts, stills and moving panels

Flow project "Dec 10 - 20:39" (renbol2025). Same recipe as "The Kanto?" for the stills, plus one short muted loop per
panel (the first comic with moving panels). Checked against Google's Flow help pages on Dec 13 2026: Veo 3.1 Fast and
Veo 3.1 Quality left Flow on Dec 5 2026; the video models now are **Veo 3.1 Lite** (text, frames to video with a first
frame or a first and last frame, 4, 6 or 8 s, 720p, no extend) and **Omni Flash 1.2** (3 to 10 s, or 15 s on a paid
plan; frames to video on the web only; 360p costs a third of 720p; extend on a paid plan). Nano Banana Pro leaves Flow on
Dec 22 2026, so make the stills with the same image model as the last comics, or Nano Banana 3 / 2.1 if it is gone.

## A. The stills (p1–p10)

Ingredients on EVERY panel: the cast sheet ("Seven claymation characters…"), Tsunagi-L-nose.png, Tsunagi-badge.png.
Add a 4th ingredient to keep each set the same:
- zoo gate (p1, p10): for p10, add this comic's p1;
- zoo path (p2, p3, p7): for p3 and p7, add this comic's p2;
- panda house (p4, p5, p6): for p5 and p6, add this comic's p4;
- stage (p8) and bus (p9): no 4th ingredient.
Settings: image, 16:9. Save each panel into `public/tsunagi/days/which-left/` as pN.webp (1376×768, quality 80) and
pN-lite.webp (960×536).

Start every still prompt with this, then add the panel's scene:

> Panel N of the same claymation comic, Mary and Max stop-motion style, same clay characters as the reference sheet:
> hand-made plasticine figures with fingerprints, a miniature handmade set, warm light. Tsunagi is small, chubby and
> bright blue, with her short L-shaped nose and the cream medallion on her chest, exactly as in her reference picture.
> Characters stand in the lower 60% of the frame; leave empty space at the top for speech bubbles. No text, letters,
> numbers, logos, arrows or signs anywhere, not even on the zoo map, the gate, the photo, the stage or the bus.

The sets:
- Zoo gate: a small hand-made clay zoo entrance with a wooden arch (no writing on it), round green bushes and a big
  friendly clay panda statue beside the gate. Sunny afternoon.
- Zoo path: a winding clay path with small trees, a low wooden fence and soft green grass. A crossroads further along.
- Panda house: a grassy clay enclosure with a low wooden fence, bamboo and a little wooden climbing frame, seen from the
  path. A round black-and-white clay panda sits on the RIGHT side of the picture, eating bamboo. (The friends face us, so
  the picture's right is their left: "The panda is on my left!" The 💡 card points this out.)
- Mayor Kame is the old grey land tortoise with stumpy legs, a high round shell and his mayor sash.

1. Zoo gate. Left: Mayor Kame holds a small folded clay zoo map (pictures of animals only, no writing). Centre: Tsunagi smiles happily, looking around. Right: Kitsune, the orange fox girl, points ahead along the path, confident.
2. Zoo path. Left: Kitsune points ahead confidently, giving directions. Centre: Usagi, the shy white rabbit girl with a pink bow, holds up an orange clay carrot in her LEFT hand (the hand on the picture's right side as she faces us), looking at it. Right: Tsunagi tilts her head, puzzled.
3. Zoo path. Left: Professor Hoot, the brown owl with round wire glasses, sits on the low wooden fence and raises one wing like a teacher. Centre: Usagi looks at the carrot held inside her closed left hand. Right: Kitsune covers her mouth with one paw, a little embarrassed.
4. Panda house, the friends facing us. Right: the panda eats bamboo behind the low fence. Left: Mayor Kame raises one finger and smiles. Centre: Gama-chan, the green toad in a red knitted scarf, points with his left arm towards the panda (the picture's right). Centre-right: Tsunagi has turned her head towards the panda and smiles.
5. Panda house, the panda on the right. Centre: Kitsune has turned around, her back to us, and looks back over her shoulder with a cheeky smile. Left: Usagi and Gama-chan watch her.
6. Panda house fence behind them (no panda in sight). Left: Usagi holds up a big wooden-framed clay photo with both hands, facing us: inside the photo a little panda sits on the left and a little koala on the right (no writing). Centre: Kitsune turns around, looking back over her shoulder. Right: Professor Hoot raises one wing.
7. A crossroads on the zoo path; a eucalyptus tree with a sleepy grey clay koala on the left of the path further along. Left: Professor Hoot looks at Kitsune. Centre: Kitsune points straight ahead with one paw. Right: Usagi claps.
8. The zoo's little wooden show stage with a red curtain, seen from the seats. A warm spotlight. Shiba, the tan shiba inu, dances on the LEFT half of the stage. In the front row, seen from behind, Gama-chan (centre) and Tsunagi (right) sit and clap. Keep the top of the stage free for bubbles.
9. Seen from behind and a little above: a small round clay bus with big windows drives away from us along the LEFT side of a quiet country road (the left lane, a white edge line, no writing), green fields and round trees on both sides. Mayor Kame's shell and head can be seen at the wheel through the back window. Tsunagi (left window) and Usagi (right window) lean out of the side windows and smile back at us.
10. Zoo gate at sunset, golden light, long soft shadows. All seven friends stand in a row and wave. Left: Tsunagi smiles. Right: Mayor Kame raises one finger and smiles.

If a medallion comes out plain: edit that panel with Tsunagi-badge.png as an ingredient,
"change only the cream badge… pillar with three little figures, ring of letters".
If the map, the gate, the photo, the stage or the bus shows letters, edit it: "remove all letters, keep everything else".
The bubbles in `data/clayComics.ts` expect the speakers where these prompts put them (left / centre / right).

## B. The moving panels (pN.mp4)

Make each still first (A). Then for each panel:
1. Save the finished still (the 1376×768 picture) into the Flow project, so it can be picked as a frame.
2. Prompt box: model **Veo 3.1 Lite** → Video → **Frames**. Drag the still onto "+ Add start frame" AND onto
   "+ Add end frame" (the same picture at both ends makes a loop with no jump). Settings: landscape 16:9, length **4 s**,
   1 output.
3. Prompt: the shared start below, then the panel's motion line. Generate. At most 3 tries per panel.
4. Check: the first and last frame look like the still, nobody moves to a new place (the bubbles point at them), no
   text, Tsunagi still has her L nose and medallion. If Flow will not take the same end frame, or the loop jumps, use the
   start frame only and the ping-pong encode in step 6.
5. Download it as a video file (not GIF: Flow's GIF is 270p). Don't commit the Flow original.
6. Encode it small (H.264 MP4 plays on every iPad, Chromebook and Windows tablet; no sound):
   ```
   ffmpeg -y -i pN-flow.mp4 -an -t 4 -vf "fps=24,scale=960:540:flags=lanczos,crop=960:536" -c:v libx264 -profile:v main -level 3.1 -pix_fmt yuv420p -crf 28 -preset slow -movflags +faststart public/tsunagi/days/which-left/pN.mp4
   ```
   Ping-pong (forward, then backward: always loops, from a start-frame-only clip):
   ```
   ffmpeg -y -i pN-flow.mp4 -an -filter_complex "[0:v]trim=0:3,setpts=PTS-STARTPTS,fps=24,scale=960:540:flags=lanczos,crop=960:536,split[a][b];[b]reverse[r];[a][r]concat=n=2:v=1:a=0[v]" -map "[v]" -c:v libx264 -profile:v main -level 3.1 -pix_fmt yuv420p -crf 28 -preset slow -movflags +faststart public/tsunagi/days/which-left/pN.mp4
   ```
   960×536, 24 fps, 4–6 s, no audio track, usually 150–450 KB. The test fails above 600 KB: then encode again with
   -crf 30 (or 32). A panel that will not come out right: remove `motion: true` from that panel in clayComics.ts
   and it simply stays a still.

Start every motion prompt with this, then add the panel's motion:

> Animate this exact claymation picture as a gentle, seamless stop-motion loop, about 12 frames per second. The camera
> stays completely still: no zoom, no pan, no cut. Every character stays in the same place, the same size and the same
> pose at the start and at the end; only small, slow movements. Keep the clay look, the fingerprints, the colours and the
> light exactly. Mouths stay closed or smiling: nobody talks. No text, letters, numbers or signs. No new characters or
> objects. Tsunagi stays bright blue with her short L-shaped nose and the cream medallion. Every character keeps exactly
> the same body outline and the same number of arms and legs in every frame: no extra lumps, bumps or arms appear.

Each motion shows the panel's point, so a child can see the grammar before reading the bubbles:
1. Kame lifts the little map a bit and lowers it again. Tsunagi keeps her waving paw raised the whole time and only waves it gently from side to side; her body does not bend or bounce. Kitsune's pointing paw bobs and her tail swishes. Leaves flutter. (Dec 13 reroll: the first loop let Tsunagi lower her waving arm, and it turned into a blue hump on her back.)
2. Usagi lifts the carrot in her left hand a little higher and wiggles it, then lowers it. Kitsune's pointing paw bobs. Tsunagi tilts her head to one side and back. (in = inside her hand)
3. Usagi's fingers close softly around the carrot, so it is inside her left hand, then open again. Hoot taps the carrot once with his wing tip. Kitsune peeks out from behind her paw. (in = inside)
4. A soft trail of small glowing blue dots flows out from Tsunagi's chest towards her left (the picture's right), like a dotted arrow, and ends in a soft glow around the panda; then the dots fade and the glow stays around the panda for a moment before it fades too. Tsunagi turns her head a little further towards the panda and back. The panda chews bamboo. (to your left = an arrow from your body; on your left = where the panda is)
5. Kitsune slowly turns all the way around on the spot (to face us, then back to where she started). A small soft glow sits on her left hand the whole time, so you can see her left side move round with her. The panda stays still on the right. (your left turns with you)
6. A soft warm glow lights only the left half of the framed photo, where the little panda is. Kitsune turns around on the spot and back; the glow stays on the photo's left the whole time. (the photo has its own left)
7. Small glowing paw prints appear one by one on the path: straight ahead from Kitsune, then turning left at the crossroads, ending beside the koala's tree; then they fade. The koala lifts one paw and waves. Usagi claps. (Go straight. Turn left. You can see it on your left.)
8. The spotlight lights only the left half of the stage, where Shiba dances and hops; the right half stays dim. Gama-chan and Tsunagi clap. (on the left of the stage)
9. The bus bounces gently on the left side of the road and its wheels turn. A soft glow runs along the left lane under the bus. Clouds drift. Tsunagi and Usagi wave out of the windows. (cars drive on the left in Japan)
10. Everyone waves slowly. The golden sunset light flickers softly. Kame raises his finger a little higher and lowers it.
