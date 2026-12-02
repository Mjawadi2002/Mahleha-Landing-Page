# Paste everything below this line into Claude chat (claude.ai) or Cowork, with the Higgsfield connector on

You are generating visuals for the website and Instagram of **Braziliana (Βραζιλιάνα)**, an all-day café bar at Arkadon 4, Plateia Merkouri, Ano Petralona, Athens. Use the **Higgsfield** connector.

## Rules
- Pay for every generation with my **unlimited trial**: set `use_unlim: true` on every generate call. If a call is refused, stop and tell me; never fall back to credits.
- First create a Higgsfield project named **Braziliana website** and put every generation in its default folder (`folder_id`).
- Stay faithful to the real venue. The reference photos are already uploaded (IDs below). Never invent rooms, people, faces, food photos or text other than what is asked.
- No people in any image or video. Videos: `generate_audio: false`.
- Work through the list in order. When a step needs an earlier result, use that job's ID as the media value.
- At the end, list every job ID with its step number.

## Reference photos (already uploaded media IDs)
- `NEON` = 8628d7d0-957a-48b5-a86e-efab4a1c9794 (pink neon script sign "Βραζιλιάνα" on a cobalt wall, red light-bulb arrow sign)
- `TABLE` = c52c502b-acb0-46c3-be8a-cd412961ad60 (long wooden table, benches, hanging Edison bulbs, green-framed windows with bougainvillea)
- `BOOTH` = f61cca5d-d46c-41f2-8aab-902fd3be0f0f (photo booth with maroon curtain, PHOTOS bulb sign)
- `NOOK` = 436cbc53-a925-4edb-9324-2a7890290ed2 (reading corner under the stairs: red, blue, black and white tiles, bookshelf, round table)
- `FOOS` = 140bb282-840a-4d50-a452-d42551a631d5 (foosball table by a blue wall)
- `LOGO` = 72b1265d-624c-478c-8a43-77ca52de04c6 (green silhouette of a woman on a yellow circle)

## Shared style (append to every prompt)
"Soft clay-like 3D miniature render, tilt-shift depth of field, rounded edges, gentle global illumination. Palette: deep cobalt navy (#0c1435), neon pink (#ff3d6e), warm Edison amber, with touches of the logo's yellow and green. Clean, premium, no added text, no people."

## Images (model `nano_banana_pro`, resolution `2k`, unless noted)
1. **Hero diorama, landscape**: refs `TABLE`, `NEON`; aspect `16:9`. Prompt: "A tilt-shift miniature 3D diorama of the café interior shown in the references, seen from a high three-quarter angle like a dollhouse cut-away floating in cobalt darkness. Keep the long light-wood table with dark benches, black wires with hanging Edison bulbs, the green-framed front windows with pink bougainvillea outside, small framed paintings, and the cobalt wall with the pink neon script sign and the red bulb arrow. Warm morning light through the windows."
2. **Hero diorama, vertical**: same as 1 with aspect `9:16`, composed vertically.
3. **Booth miniature**: refs `BOOTH`, `NOOK`; aspect `9:16`. Prompt: "The photo booth from the reference as a miniature 3D model: maroon curtain half open, the red PHOTOS light-bulb arrow sign above, the colourful tiled reading corner beside it. Night mood, bulbs glowing."
4. **Foosball miniature**: ref `FOOS`; aspect `9:16`. Prompt: "The foosball table from the reference as a chunky clay miniature next to a cobalt wall, players in neon pink and logo green, a white ball mid-field, viewed from a low dramatic angle."
5. **Clay word**: model `gpt_image_2_6`, quality `high`, resolution `2k`, aspect `9:16`. Prompt: "The Greek word ΠΟΙΗΣΗ spelled in thick hand-sculpted letters of wet brown clay rising out of a smooth mud surface, glossy wet highlights, cobalt night background, soft neon pink rim light. Spell exactly: Π Ο Ι Η Σ Η."
6. **Menu object: coffee**: model `gpt_image_2_6`, quality `high`, resolution `2k`, aspect `1:1`. Prompt: "A single clay 3D cup of espresso on a saucer with soft steam, centred on a plain deep cobalt background, studio lighting, neon pink rim light."
7. **Menu object: brunch**: as 6, prompt: "a stack of clay pancakes with honey dripping and a few berries".
8. **Menu object: food**: as 6, prompt: "a clay plate with a club sandwich cut in half and a few fries".
9. **Menu object: cocktail**: as 6, prompt: "a clay caipirinha glass with lime wedges and crushed ice".
10. **Bia avatar**: model `gpt_image_2_6`, quality `high`, resolution `2k`, aspect `1:1`, ref `LOGO`. Prompt: "Turn the logo's green silhouette of a woman on a yellow circle into a soft 3D clay figure standing on a round yellow base, same pose and outline, centred on deep cobalt, friendly and premium."

## Videos (model `seedance_2_5`, mode `omni_reference`, resolution `720p`, `generate_audio: false`)
11. **Hero loop**: `start_image` = job 1; aspect `16:9`; duration 8. Prompt: "Very slow smooth orbit around the miniature café diorama. Morning light fades into night; the Edison bulbs switch on one by one; the pink neon sign flickers and glows; the red bulb arrow chases. No people, no text changes."
12. **Hero reel**: `start_image` = job 2; aspect `9:16`; duration 10. Same prompt as 11.
13. **Through the booth**: `start_image` = job 3; `image_references` = `NOOK`, `TABLE`, `FOOS`, `NEON`; aspect `9:16`; duration 10. Prompt: "The camera pushes slowly through the maroon curtain of the photo booth; a white camera flash; we emerge flying over the tiled reading corner, glide along the long table under the hanging bulbs, pass the foosball table and end facing the pink neon sign. One continuous smooth move."
14. **Neon switches on**: `start_image` = `NEON`; aspect `3:4`; duration 6. Prompt: "The pink neon script sign flickers and lights up stroke by stroke, the red light-bulb arrow lights in a chasing sequence, slow gentle push-in. Keep the wall, plants and everything else exactly as in the photo."
15. **Rematch**: `start_image` = job 4; aspect `9:16`; duration 6. Prompt: "The clay foosball players spin, a quick shot sends the ball into the goal, the table shakes a little, camera holds steady."
16. **Words from mud**: `start_image` = job 5; aspect `9:16`; duration 6. Prompt: "The clay letters slowly rise and settle out of the mud, wet surface ripples, the letters stay sharp and unchanged, soft pink light sweeps across."
17 to 20. **Menu loops**: one each with `start_image` = jobs 6, 7, 8, 9; aspect `1:1`; duration 4. Prompt: "Slow turntable rotation of the clay object, steam or condensation moving gently, seamless loop, background unchanged."
21. **Bia idle**: `start_image` = job 10; aspect `1:1`; duration 4. Prompt: "The clay figure gives a small friendly wave and a gentle bob, seamless loop, background unchanged."

When everything is done, reply with the list of steps and their job IDs.
