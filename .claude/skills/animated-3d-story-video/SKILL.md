---
name: "animated-3d-story-video"
description: "Make short vertical 3D-world story animations with expressive 2D cartoon characters (Remotion + three.js). Use when the user uploads this skill package with a voice-over and narration (build the whole video, every language version, thumbnail and titles without stopping), or asks for a new story video from a topic or idea."
---

# Animated 3D story video (house style + acting kit)

This skill makes a 40-65 s vertical (9:16, 1080x1920) story video in one fixed house style: every location is a real 3D world (painted flat-colour models with ink outlines), expressive 2D cartoon characters act inside it, and the camera always moves. It is all code (Remotion + three.js), so no image or model files are needed.

The package ships a working starter project (`starter/`) built for "Apa yang terjadi kalau Bumi tiba-tiba berhenti berputar? / What if Earth suddenly stopped spinning?" (Indonesian + English) in the current house style. New videos reuse its kit and replace only the story files. `example/bumi-berhenti-berputar/style_reference.png` shows the approved character look; `example/sejarah-uang/` is the older first video (its story source is in `source/`).

## Hard rules
- Never ask the user for reference videos, examples or a style. The style, acting rules and rulebook are in this file.
- Do the technical work yourself. Ask the user only the questions in the flows below, or when an input is missing and cannot be derived (for example no narration text and no audio).
- Keep approved things fixed: script / the user's narration, timing, facts, characters, ink colour #351f22.
- Be honest about what was checked (stills versus the full video) and list known problems at the end.
- Render the full video yourself, directly. Never hand over a render.bat or ask the user to render.
- Commit and push the project, story files and final videos to the session branch as you go (the container is temporary).

## Package layout (what the user uploads)
```
animated-3d-story-video/
  SKILL.md                  this file
  starter/                  complete Remotion project (copy to the repo root)
    package.json            pinned: remotion/@remotion/cli/@remotion/three 4.0.545, three 0.170.0, @react-three/fiber 8.18.0, react 18.3.1
    src/lighting.js         REUSE: LOOK_PRESETS (dawn, day, noon, goldenHour, sunset, dusk, night, overcast, storm, winter, desert,
                                   interiorWarm, interiorCool, candle, underground, underwater), MOODS, keyed looks, grade shader
    src/vfx.js              REUSE: sparks, smoke, dust, debris, lightning, flame, fireLight (frame-driven, seeded)
    src/kit.js              REUSE: toon materials, painted wear textures, ink hull + edge lines, signs, pop/easing helpers
    src/char.js             REUSE: base character, EXPRESSIONS, POSES, actions, act() timeline
    src/props.js            REUSE: facade, house, stall, sack, crate, barrel, tree, goat, chicken, fish, basket, coin, chalkboard,
                                   chalk doodles, signpost, banner, boat, water, anvil, hammer, phone, room, boot, hills, sky dome
    src/timing.js           REUSE (generic) + per story: EV word table and LABELS per language
    src/shots.js            REUSE warpU/buildCameras/camAt + per story: SHOT_PLAN
    src/world.js            PER STORY: locations, characters, acting cues, on-word events, LOOK per location (LOOK_PRESETS: day,
                            sunset, night with moon, interiorWarm, interiorNight), storyFx() flashes + camera shakes
    src/Video.jsx           REUSE renderer/post (DOF, vignette, dips, word captions, flashes, camera shake, moon, audio) + per story: cues() SFX sheet, DIPS, Thumb texts/camera
    src/index.jsx           compositions per language + thumbnails + CharSheet test sheets
    src/CharSheet.jsx       test sheet of every expression / pose
    src/data/               sentence_times_<lang>.json (generated)
    public/sfx/             sound-effect library + README (what each sound is for)
    public/vo/              voiceover_<lang>.wav (user audio)
    tools/                  align.py, gaps.py, stills.sh, render.sh, contact_sheet.py, vo_pdf.py
  example/bumi-berhenti-berputar/  current worked example (story of the starter) + style_reference.png (approved look)
  example/sejarah-uang/     first video: script.md, camera_plan.md, narration_<lang>.txt, judul.md, source/ (old story files)
```

## Install (first thing, every new session)
1. Unzip the upload into its own scratch folder, read SKILL.md, then copy `animated-3d-story-video/` (without `starter/` and `example/` if size matters) to `.claude/skills/animated-3d-story-video/` in the repo.
2. If the repo has no Remotion project yet, copy `starter/*` to the repo root. Otherwise reuse the project that is there.
3. `npm install` (registry.npmjs.org must be reachable). Chromium is preinstalled; pass `--browser-executable=/opt/pw-browsers/chromium_headless_shell-*/chrome-headless-shell-linux64/chrome-headless-shell` (tools default to it; override with `BROWSER=`).
4. Each new story goes in `videos/<slug>/` (script, narration, timing, camera plan, PDFs, final mp4s, thumbnails, titles).

## Flow A — fast path: the user uploads the package + audio + narration (default)
Do everything without stopping; ask nothing unless an input is missing.
1. **Inputs.** One voice-over per language (wav/mp3/m4a) and the narration text for each (pasted, .txt, .md, .pdf or .docx). Convert audio: `ffmpeg -i in.mp3 -ac 1 -ar 24000 voiceover_<lang>.wav` into `public/vo/` and `videos/<slug>/`. If only audio is given with no text and nothing in the upload contains it, ask once for the text (there is no speech recognition here).
2. **Shots.** Split the narration into 9-12 shots by sentence (one location per shot), following the beats in the rulebook where the text allows (But / Then / complaint / "You see" pivot / "So" consequence / closing). Never rewrite the user's narration; only note rule misses in `script.md`. Write `videos/<slug>/narration_<lang>.txt` as `shot | sentence` lines; write numbers as spoken words.
3. **Facts.** Search the web to check each factual claim; list doubtful ones in `script.md` ("wording to watch") and tell the user at the end. Do not change the audio.
4. **Timing.** `python3 -I tools/align.py public/vo/voiceover_<lang>.wav videos/<slug>/narration_<lang>.txt src/data/sentence_times_<lang>.json` for every language. Check that each sentence length is close to its prediction; if the tool says there are too few pauses, lower the threshold in `gaps.py` (-44 dB / 0.12 s by default) or merge sentences.
5. **Design** (write `camera_plan.md`, including the lighting plan and the VFX plan): locations (x offsets 0, 40, 80, …), cast (palettes in `char.js`; add palettes, never new body shapes), in-world labels per language (`LABELS`), the word events (`EV`: `[sentenceIndex, word]` per language), acting cues per character, on-word props (pop-ins, doodles, coins…), SFX cue sheet.
6. **Build** the story files (`world.js`, `SHOT_PLAN` in `shots.js`, `EV`/`LABELS` in `timing.js`, `cues()`/`DIPS`/thumbnail in `Video.jsx`, compositions in `index.jsx`). Reuse kit/props; build new props in `props.js` with the same helpers.
7. **Check stills** (stage F) for every language, fix, repeat until clean.
8. **Render** every language (`tools/render.sh CompA CompB`, run in the background; about 1 s per frame on 4 cores, so a 60 s video takes about 30 min), check with ffprobe and a contact sheet of one frame per shot.
9. **Thumbnail + titles**: a `Thumb<LANG>` composition (frozen scene moment + 2-3 bold ink-bordered text blocks + small tag), title + 2 alternatives + description + hashtags per language in `videos/<slug>/judul.md`.
10. **Deliver**: send the mp4s, thumbnails and voice-over PDFs (`tools/vo_pdf.py`) to the user, commit and push, and report what was checked and what is still wrong.

## Flow B — from an idea (when there is no narration yet)
1. **Ideas** (start here, do not ask questions first): 5 true, surprising stories where something physically big changes. For each: title, visual hook, escalation (but / then / so), 2-3 hard numbers or names, confirmed by web search (drop single-source details). Ask: "Which one should I write?"
2. **Script** by the rulebook; show the shot table and the voice-over text; ask "Do you want me to make the video from this script?" Offer other language versions if the user writes in a non-English language.
3. On yes: the voice-over is the user's file (ask for it), a connected text-to-speech tool, or estimated timing (3.35 words/s English, about 2.7 words/s Indonesian) with a warning that cuts need re-timing. Then Flow A steps 4-10.

## Script rules (rulebook)
- First word at t=0, no intro, premise in the first sentence. Hook 5-23 words (aim 16), ends at about 4-5 s.
- 9-12 shots, one location per shot, about 140-150 words for about 43-48 s in English. Total 39-65 s.
- Beats: But (shot 4), Then (shot 5), the complaint or conflict (shot 6), a pivot "You see" at 53-87% of the runtime (shot 7), "So..." consequence at 80-93% (shot 9), closing line 5-19 words. A closing question to the viewer ("…? Tell me in the comments") is allowed when the user asks for engagement.
- Simple words, one idea per sentence, concrete numbers and names. Every claim has a source.
- Output: `script.md` (shot table, rulebook check, fact map, left out on purpose, wording to watch) and a voice-over PDF per language: "Chapter N - Title (start time)" followed by one paragraph, 2-3 chapters.

## Channel feel (learned from a reference "true story cartoon short", 59 s, 1080x1920)
General traits to follow. Never copy another channel's characters, costumes, logos or scenes; our characters stay our base design.
- **Word-by-word captions** are always on: 1-2 words at a time, heavy white type with a thick dark (#351f22) stroke and a drop shadow, centred at about 63% of the frame height, popping in (scale 1.18 → 1 in 0.12 s) on each word (`Captions` in `Video.jsx`, prop `captions`). In-world labels are still used for names, places and numbers.
- **Fast cutting:** a new framing every 1.5-3 s (about 20-25 framings per minute). Several shots can share one location: hard cuts or continuous moves inside a location, the cream dip only when the location changes. Split long sentences across two framings (wide → close).
- **Close-ups carry the emotion:** face close-ups where the head fills 40-60% of the frame width for every reaction beat, low angles looking up at a character, over-the-shoulder two-shots, and macro shots of the key prop (a coin, a fuse, a sack) with the background blurred.
- **Big readable reactions:** wide round eyes with tiny pupils for shock, one raised brow + smirk for scheming, sweat drop when nervous, huge open laugh, deadpan half-lidded stare for comedy, a whole crowd reacting together on the payoff.
- **Props and VFX sell the moment:** sparks on fuses and strikes, smoke from fires, dust on landings, debris on impacts, lightning, a warm/white flash on the climax, camera shake on every impact (`vfx.js`, `storyFx()`).
- **Mood lighting:** night scenes with a big glowing moon and warm firelight are welcome (`LOOK_PRESETS.night`, `fireLight`, `flame`); keep characters bright and readable against dark backgrounds.
- **Endings land on a big visual** (an explosion of light, a crowd cheer, a reveal) right on the last line.

## Art style (fixed)
- One ink colour for every outline: #351f22. Models built in code with real depth (extruded walls, window reveals and sills, door panels, awnings, cornices, chimneys…). Textures are painted flat colours with wear (stains, chips, scratches). Outline = inverted hull plus edge lines.
- Toon shading with a 3-band gradient; one key light (upper left by default) with shadows, hemisphere fill, vignette and a colour grade; fog, sky and light colours per location and per beat from the lighting plan (`LOOK`, `lighting.js`).
- Depth: blurred foreground object near the lens, sharp midground with characters, softly blurred background (Bokeh pass focused at the look-at distance).
- Labels live inside the world (painted signs, banners on two poles, names on sacks/crates, chalkboards, plaques), in the language of each version. The only screen text is the word-by-word caption track (no floating pills, titles or info boxes).
- No flat sky or ground strips, no side-on cardboard buildings. Cuts: 0.4 s dip to cream at location changes; continuous camera moves where one shot flows into the next.

## Character look (approved by the user — keep it in every video)
Learned from the user's reference ("cartoon true story" short with lit 2D characters) and approved step by step. See `example/bumi-berhenti-berputar/style_reference.png`.
- **Lit, rounded characters, not flat stickers.** Every part (head, hair, hat, torso, limbs) is painted with light from the upper left and a soft core shadow on the lower right (`paintShade`). The head leaves a soft shadow on the chest.
- **Clothes look 3D:** a clear white vertical sheen band on the left third of the torso (keep the original strength: peak about 0.5 white, not softer), a small bright glint high on the chest, **dark shading along both edges of the body** (left edge about 0.7, right edge about 0.85 of the shade colour — the user asked twice for these to be darker), fine vertical weave lines. Arms and legs: dark rims on both sides with a thin white highlight left of centre. Hair has a glossy white streak.
- **Real cast shadows** on floors and walls (characters cast through `customDepthMaterial` with the texture alpha) plus the contact blob.
- **Scene light tint:** `CHAR_TINT` mixes the hemisphere sky and key colour into every character each frame (cool at night, warm at sunset), so they sit inside the light.
- **No red circles on faces:** no pink cheek ovals, no blush ovals, no red ring anger mark (`cheeks: false` in every design).
- **Anger = manga vein:** angry / annoyed faces show the four-arc red vein (ink-outlined) on the forehead plus thick V brows.
- **Teeth:** use the teeth-showing expressions (grimace, nervous, toothy, cheesy, scream, gritted, irritated, scheming, chatter) for most strong reactions.
- **Long body:** torso about 0.14-0.16 m longer than the original base (`torsoExtra`), long thin stick legs; cameras aimed at faces rise automatically (`headLift`, framings with `lift: false` for unusual poses such as a body held horizontally).
- **A different character design every video** (see below). The look above stays; the head shape, hair, proportions and palettes change.

## Characters and acting (expressive cartoon style)
**A new character design for every video (user rule).** `char.js` has `DESIGNS` (`classic`, `egg`, `bean`, `pill`; add more) and `DESIGN_HISTORY` (designs already used, newest last). Pick a design that is not the last entry (prefer one never used, or make a new preset), then append it to `DESIGN_HISTORY` in `char.js` in both the project and this skill's `starter/`. **Face shape is fixed (user rule): every design uses the round head and face of the no-sleep video (`head: 'round'`) — never change the head shape between videos.** Designs differ by: body length (`torsoExtra`, `legExtra`; cameras aimed at faces rise with `headLift`), hair style (fringe / side / tuft), skin, brow weight, limb thickness, leg length, painted shading and cast shadows. Each story sets `CHAR_DESIGN` and a `CAST` palette table in `world.js` (`setCharDesign` is called at the top of `buildWorld`). Never reuse the previous video's design: pick a different preset or make a new one, and record it in `camera_plan.md`. Keep the shading look: every part has painted light from the upper left with a soft core shadow on the lower right, clothes read as round 3D cloth (a clear white sheen band on the left, a chest glint, dark shading along both body edges, darker right edge, fine weave lines; arms and legs get a thin highlight), hair has a glossy streak, the head leaves a shadow on the chest, characters cast real shadows on floors and walls (`customDepthMaterial` with the texture alpha), and `CHAR_TINT` tints them with the scene light each frame. (The base body described below is the `classic` preset; all presets share the approved look above.)

Base design (never redesign): large round pale head, calm half-lidded eyes, tiny smile, hair fringe, white collar, tie, small pear-shaped two-tone torso with pocket patch, thin tapered stick limbs (two-segment arms), dark disc hands, wobbly hand-drawn ink band. Variants by design preset, palette, hat (top hat, bowler, cap, none), hair style and glasses. Painted shading (see Character look), cast shadow + contact blob, limited yaw toward camera (±0.7 rad).

**Dialogue lip-sync (user rule):** whenever the narration contains a spoken line (quoted dialogue), the speaking character must move its mouth and change faces through the line. `align.py` timing is followed by a pass that stores `voiced` segments per sentence (`python3 -I tools/voiced.py public/vo/voiceover_<lang>.wav src/data/sentence_times_<lang>.json`, pauses at -40 dB / 0.08 s); in `world.js` call `speak(char, sentenceIndex, [[fraction, expr, pose?], ...])`, which adds `talk` actions only while the voice is audible and 3-5 expression (and pose) changes spread over the line. Keep the speaker on screen and facing the camera during its line.

Acting API (`char.js`): `c.act([{t, expr?, pose?, action?, dur?}, ...])` — expr/pose persist until the next cue; actions run for `dur` seconds.
- **Expressions** (`EXPRESSIONS`): neutral, happy, laugh, excited, surprised, shocked, annoyed, angry, furious, sad, cry, worried, confused, tired, smug, thinking, proud, determined, disgusted, plus teeth-showing faces: grimace (scared, clenched teeth), nervous (small nervous teeth grin), toothy (big laugh with upper teeth), cheesy (wide-eyed toothy smile), scream (open mouth, both rows of teeth), gritted (angry or freezing, teeth clenched), scheming (sly teeth smirk). Use the teeth faces often for strong reactions. Anger and annoyance (annoyed, angry, furious, gritted, irritated) carry the manga anger vein: four bulging red arcs with an ink outline on the forehead, plus thick V brows; chatter = teeth clenched from cold, no vein. Built from eyes (calm/open/wide/closed/blink/angry/sad/tired/squint), brows, mouth (smile/grin/laugh/open/shout/frown/flat/wavy/smirk/talk/teeth/teethSmall/teethSmirk/toothy/scream) and extras (sweat, tear, vein, shock lines, question mark, sparkle, gloom; blush and the old ring anger mark are switched off by `cheeks: false`). Automatic blinking; a head "take" pop on every expression change.
- **Poses** (`POSES`): idle, limp, wave, point, pointUp, present, presentBoth, shrug, hips, armsUp, cheer, facepalm, think, chin, cross, headHold, carry, carryBoth, hold, give, stop, hammerUp, hammerDown, tap, beg. Pose changes ease with overshoot (0.32 s).
- **Actions**: jump (anticipation squash → stretch → landing squash), hop, shake (head no), nod, tremble, slump, lean, talk (mouth flaps), walk, run, spinIn, popIn.
- Acting rules:
  - Every character on screen reacts at least once per shot, timed to the words (use `EV` times; react 0.1-0.2 s after the word).
  - "But…" / refusal → annoyed or angry + cross/hips + head shake (and the denied-buzz SFX); the listener answers with shocked + tremble.
  - Surprise or bad news → shocked + jump (a double take) or headHold; worry → worried + sweat + tremble; tiredness → tired + slump + limp; failure → cry + facepalm.
  - Success / "So…" → happy/laugh/excited + cheer or armsUp + jump; showing something → present/point + smug or proud; asking the viewer → shrug + confused, then point + excited.
  - At most one big action per character per second; keep faces in frame and unblocked during reactions.
  - Check new poses or expressions with the `SheetExpr` / `SheetPose` compositions before using them.
- Size: body 40-60% of frame height in medium shots, 70%+ in close shots; three people side by side need the camera about 4 m away.

## Camera
- `SHOT_PLAN` keys: `{at: 'start' | 'end' | <EV name>, pos, look}` in location-local coordinates; keys land 0.15 s after their word; monotone cubic time warp (`warpU`), ease in/out, no wobble.
- Net travel in every shot (about 10% of frame width per second); mix push (about half), crane (a third), sideways track (a fifth); carry the camera from subject to subject; end every move at rest.
- Pacing: plan 18-25 framings for a 60 s video. A `SHOT_PLAN` entry is one framing; several entries may share a location and a narration shot (cut inside a sentence on a word with `at` keys, or use continuous moves).
- Frame reactions in close-up (camera 0.9-1.3 m from the face, look at head height 1.4 m); establish each new location with one wide or crane move first.
- 80° vertical FOV at 9:16: frame width at the subject = 0.93 × distance, frame height = 1.68 × distance.
- **Vary angles and moves (user rule: no monotone camera).** Inside one location use 2-3 framings of different kinds: low tracking shot beside a walking character, high crane down, overhead on a prop, orbit/arc around the subject, low angle looking up at an authority figure, high angle down on a small or defeated character, handheld-style truck. Keys also take `roll` (dutch angle, radians, ±0.06-0.14 for tension or comedy) and `fov` (70-74 tele for close drama or a planet, 84 wide for crane-ups and reveals; default 80). `camAt` eases roll and fov between keys; the thumbnail ignores both.
- **Characters walk when the story moves them** (entering a room, arriving at a stall, running to a reunion). Use `walkPath(c, [[t, x, z], …], {run})` in `world.js`: it adds walk/run leg actions for each moving segment and an updater that moves the body and turns it into the walking direction (yaw clamps ±1.1, 0.2 s ramp), then back to its rest yaw. Track the walker with a low side camera, and end the walk before the first reaction cue. Helper (put it next to the other helpers in `buildWorld`; it needs `updaters`):
```js
  const walkPath = (c, keys, o = {}) => {
    const rest = c.state.yaw0;
    for (let i = 0; i < keys.length - 1; i++) {
      const [a, x0, z0] = keys[i], [b, x1, z1] = keys[i + 1];
      if (b - a > 0.05 && Math.hypot(x1 - x0, z1 - z0) > 0.2) c.act([{t: a, action: o.run ? 'run' : 'walk', dur: b - a}]);
    }
    updaters.push((t) => {
      let i = 0; while (i < keys.length - 1 && t >= keys[i + 1][0]) i++;
      const [a, x0, z0] = keys[i], [b, x1, z1] = keys[Math.min(i + 1, keys.length - 1)];
      const u = b > a ? Math.max(0, Math.min(1, (t - a) / (b - a))) : 1;
      c.group.position.x = x0 + (x1 - x0) * u; c.group.position.z = z0 + (z1 - z0) * u;
      const moving = b - a > 0.05 && t > a && t < b && Math.hypot(x1 - x0, z1 - z0) > 0.2;
      const dir = Math.max(-1.1, Math.min(1.1, Math.atan2(x1 - x0, Math.abs(z1 - z0) + 0.001)));
      const ramp = moving ? Math.min(1, (t - a) / 0.2, (b - t) / 0.2) : 0;
      c.state.yaw0 = rest + (dir - rest) * ramp;
    });
  };
```
- **Props held at an angle** (a long pole tapping a window, a pea shooter aimed at a target): do not parent them to the hand; aim them in world space each frame from the hand position after the characters update (`rod()` in the knocker-upper `world.js`: `post` updaters run after `c.update`, after `world.updateMatrixWorld(true)`). Keep the rod tip off faces: aim at a window corner, lean carried poles away from the face.
- **Characters in upper windows**: stand them just behind the wall (wall front z - 0.3) and drop them below the sill to hide; no mullion in front of a face (`facade(..., {bars: false})`). Low cameras see less of a recessed figure, so check stills from the real framing.
- Tie on-screen events to words (labels and props pop on their noun, doodles draw on their word, ticks appear on the payoff word). A word at the very end of a sentence leaves little screen time: start the event earlier or extend the key.

## Lighting (`lighting.js`) — comes from the story
**Light every location from what the narration says, not from a default.** Write a "lighting plan" table in `camera_plan.md`: location → time of day, weather, light sources, mood per beat → preset + keys. Read the narration for clues: explicit times ("at sunrise", "that night", "by noon"), weather ("storm", "winter", "fog"), places (desert, cave, ship, palace, prison), light sources (torches, candles, lanterns, fire, moon, lightning, screens) and the emotional arc (hope, danger, loss, triumph). When the text gives no clue, choose what the real event most likely looked like (historical season, place and hour) and stay consistent between shots that happen at the same moment.
- Start from a preset: `{...LOOK_PRESETS.night, keyPos: [...]}`. Presets: dawn, day, noon, goldenHour, sunset, dusk, night (moon on), overcast, storm, winter, desert, interiorWarm, interiorCool, candle, underground, underwater. Each sets fog, sky gradient, key light colour/intensity/direction, hemisphere fill and a colour grade (saturation, contrast, tint, vignette).
- Let the light change with the story: a LOOK entry can be `{keys: [{at, ...look}, ...]}` where `at` is seconds, an EV word or `'cutN'`; everything is interpolated (sun setting during "half a day", lights going out on "the lamps died", dawn breaking on "by morning", lightning-lit storm).
- Spread a mood on a beat: `MOODS.tense | sad | joyful | danger | mystery | nostalgic` (grade only), for example `{...LOOK_PRESETS.day, ...MOODS.sad}` on the failure beat, `joyful` on the payoff.
- Practical lights must exist in the world: torches/candles/fires get `FX.flame` + `FX.fireLight`; night scenes need at least one warm source near the characters so faces read; storms pair with `FX.lightning` + flashes.
- Characters are unlit flat drawings and stay bright: never make a scene so dark that faces or labels stop reading; use the grade (tint, vignette), not black.
- Check lighting in the stills: same moment → same light across cuts; key light from the upper left of the frame unless a story light source says otherwise.

## VFX (`vfx.js`) and screen effects
**Effects come from the story, never from a fixed list.** Before building, write a "VFX plan" table in `camera_plan.md`: beat (word) → what physically happens in the story → effect. Every effect must be motivated by something in the narration or on screen; a story with no fire gets no sparks, a calm story gets few effects. Match weather, era and place (rain for a storm, snow for winter, dust for deserts and roads, embers for battles, splashes for rivers and ports, confetti only for celebrations).

| Story event | Effect |
|---|---|
| explosion, cannon, bomb, gunpowder | flame + sparks + debris + smoke, white/orange flash 0.4 s, shake 0.04-0.05 |
| hammer, strike, minting, forging | sparks + dust, short warm flash, shake 0.03 |
| fire, torch, campfire, furnace | `flame` + `fireLight` + slow `smoke` (every 0.35 s) |
| storm, thunder, magic power | `lightning` + white flash + shake, `rain` |
| rain / winter / ash / petals | `rain` / `snow` / `fall` with a fitting colour |
| fall, landing, stomp, run on dirt | `dust` at the feet |
| collapse, crash, breaking | `debris` + dust + shake |
| water: drop, boat, wave | `splash` |
| idea, discovery, treasure, sparkle | `glints` |
| celebration, win, crowd cheer | `confetti` (+ chime SFX) |
| money, gold appearing | `glints` + small warm flash |
Pair each visual effect with a matching SFX from `public/sfx/` and keep it to the beat (no effect running through dialogue unless it is ambient: fire, rain, snow, smoke).

Available primitives (all frame-driven and seeded; add `obj` to the location group and push `update` to `updaters`; write new ones in the same style when the story needs something else, such as bubbles, feathers, coins raining or steam):
- `FX.sparks(pos, t0, {n, speed, repeat})`, `FX.smoke(pos, t0, {every})`, `FX.dust(pos, t0)`, `FX.debris(pos, t0)`, `FX.lightning(a, b, t0, {dur})`, `FX.flame(pos)`, `FX.fireLight(pos)`, `FX.rain(area)`, `FX.snow(area)`, `FX.fall(area, {color})`, `FX.confetti(pos, t0)`, `FX.splash(pos, t0)`, `FX.glints(pos, t0)`.
- `storyFx(T, EVt)` in `world.js` returns `{flashes: [{t, dur, color, strength}], shakes: [{t, dur, amp}]}`; time them to the impact words. Shake amp 0.02-0.05, flash 0.25-0.5 s.
- Add dust when a character lands from a jump and sparks/dust/shake on every hit.

## Sound
- The voice-over is the composition audio; SFX come from `public/sfx/` (see its README) in `cues()`: whooshes on dips, pops on items, buzz on refusals, ticks on numbers/time, riser into the pivot, boom on the big reveal, ding on success, chime on the closing line, one click on "comment". Volumes 0.18-0.45, no more than one accent per second.
- **Vary the sound (user rule).** Besides the library files, `public/sfx/synth/` has procedural sounds made by `tools/synth_sfx.py` (numpy only; re-run to regenerate): footsteps_walk / footsteps_run / cane_shuffle (trim each to the walk with the 4th cue field), boing, slide_whistle_up/down, thud, swish, heart_pop, sparkle, ka_ching, party_horn, punch_clock, clock_tick, page_flips, creak, crowd_murmur / crowd_angry / crowd_cheer, applause, birds, frying, rumble, tada, uh_oh, glass_tap / glass_tap3 (knock on a window), pea_tik, puff, alarm_bell (twin-bell clock), phone_alarm, snooze_tap, steam_whistle (factory), snore, coin_drop, stamp. Add a new procedural sound to the script when a story needs one (append at the end so earlier sounds stay identical). Rotate the four whooshes across location changes, lay a quiet ambience per location (birds outside, clock_tick in an office, frying at a food stall, rumble in space, 0.08-0.15), and pick a different accent for each comic beat instead of repeating pop. Cue format: `[file, t, vol, trimSeconds?]`. These are synthesized: check levels with `ffmpeg -af volumedetect` and keep the voice clearly on top.
- Final mix is loudness-normalised to -14 LUFS (`tools/render.sh`).

## Check it (stills)
`tools/stills.sh <Comp> <prefix> t1 t2 …` (bundles once, about 5-10 s per still, writes `out/<prefix>_sheet.png`). Look for: objects hiding a name, face or label; characters cropped at the frame edge; props behind heads; poles crossing the subject; anything passing through the lens; black polygons or empty openings; camera inside a wall; wrong fact on screen; reactions that happen off-screen. Fix by moving objects or keys; repeat until clean. Never edit `src/` while a render is bundling.

## Known gotchas (this environment)
- No speech recognition: YouTube, Hugging Face and model hosts are blocked; `align.py` uses pauses + the known text. Word times inside a sentence are proportional estimates (±0.3 s).
- In `useFrame`, add the world to the scene and create the fog there too (a still renders a single frame before `useEffect` runs).
- GLSL `#include` lines must start on their own line.
- `pop()` with an undefined event time gives NaN scale (invisible object): check `EV` names.
- Characters do not cast real shadows (flat planes); the blob is their shadow. Props attached to characters should not cast shadows either.
- Render: `--gl=angle --concurrency=4 --image-format=jpeg --jpeg-quality=92 --crf=17`; stills: `--gl=swangle --scale=0.5`.

## After rendering
`ffprobe` (1080x1920, 30 fps, duration, audio present), one frame per shot in a contact sheet, then deliver mp4s, thumbnails, titles and PDFs; say what was checked, what is still wrong, and offer one next step.

## Notes from "Uang seratus ribu" (a banknote's day)
- **Object narrators:** `makeChar('hero', {bill: {color, dark, value, short}, lower: dark, scale})` builds a banknote character: paper body (own design, never a copy of real money), the same round face in a cream oval (skin colour kept), stick arms/legs, every expression, pose and lip-sync. Use the same idea for other talking objects.
- **Passing a small character from hand to hand:** a `route(g, obj, keys)` helper in `post` (after `world.updateMatrixWorld`) moves it on short arcs between fixed points and hands (`{t, c, i}` follows `c.hand(i)` every frame). See `videos/uang-seratus-ribu/source/world.js`.
- **Word timing inside sentences** now uses the voiced segments: `letterTime(s, letters)` puts each punctuation-separated phrase into its own voiced segment when the counts match (pauses skipped), so on-word events and captions stay on the words after "..." pauses. Run `tools/voiced.py` after `align.py`.
- **When align.py mis-snaps** (fast TTS lines make the letter-rate model wrong): list the pauses (`gaps.py`) and look at where the fricatives (s, c, j, sh) fall in each voiced segment (high zero-crossing bursts) to match sentences by hand; write the start/end into the json and note the uncertain sentences in `script.md`.
- `ownMats(obj)` before recolouring or fading a prop: `toon()` materials are cached and shared.
- New sounds: atm_beep, cash_dispense, kiss, whistle_prit, scooter, espresso, paper_flutter, velcro, fly_buzz, horn, slot_drop.

## Notes from "Gaji lima juta" (one-language video)
- **One language only:** the user may send just one voice-over. Keep `sentence_times_en.json` as a copy of the id file (timing.js imports both), mirror the EV table (`EV_ID` mapped to `{id, en}`), register only the `<Name>ID` and `ThumbID` compositions.
- **Comparison stories (same thing in N places):** open and close on a line-up of all N people (city signs above heads, a result row at their feet), one location per person in between, each person with a spoken line.
- New design `brisk`, new hat `caping`; new props `coconutPalm` (`open: true` keeps the camera side free of fronds for shots up in the tree), `tower`, `noodleBowl`, `nasiBungkus`, `angkringan`, `villageHouse`, `gardenRows`. The thumbnail takes an optional third block (`bot`) near the bottom when the scene leaves the lower half empty.
- **When the user sends a storyboard with "teks layar" (screen text):** follow it — show each scene title as an on-screen block at the top (a `TITLES` list keyed to the first narration shot of each scene, emoji via Noto Color Emoji), keep the word captions too, and fit the storyboard's times to the voice-over. A video-call ending: a dark panel with window holes (ExtrudeGeometry with holes), each person standing behind their window with a coloured backdrop.
- **Outfits (char.js):** palette option `outfit`: 'shirt' (default, collar + tie), 'tshirt' (`print`, `print2`), 'hoodie' (`hood`), 'hawaii' (floral beach shirt), 'boss' (open dark shirt, `collar`), 'farmer' (collarless, buttons). Accessories: `chain` (gold necklace), `lanyard` (office ID, colour), `towel` (round the neck), `shades` (sunglasses), `legs` (leg colour, e.g. skin for shorts). Dress people for their place when the story moves them (user request in "Gaji lima juta").
- **Collage thumbnail ("foto yang digabung"):** render square scene photos with the `PhotoID` composition (`--props` with t, loc, pos, look) into `public/thumbparts/`, then `ThumbCollageID` lays them out as tilted polaroids with tape and labels under the title blocks (see `videos/gaji-lima-juta/source/Video.jsx`). Re-bundle after writing the photos (public files are copied at bundle time).

## Notes from "Misi beli telur" (game-style story)
- When the narration is built like a video game (mission, levels, boss, lives, game over), add a HUD overlay: level titles from a `TITLES` list, hearts lost on chosen words (`LOSS` times), a goal counter, and a full-screen GAME OVER (see `videos/misi-beli-telur/source/Video.jsx`). One location per level with a cream dip between levels.
- A silent "..." line in the user's text is not a sentence for align.py (it has no letters): leave it out of narration_<lang>.txt and show the pause visually.
- New design `gamer`; new props `shelfRow`, `priceTag`, `shopBag`, `eggTray`, `sausagePlate`, `candyRack`.
- Retro game look on request: titles in "JetBrains Mono" (installed) with a dark block and yellow pixel border and a stepped pop, a hook overlay with scanlines, a pixel frame and blinking START, and chiptune sounds from `synth_sfx.py`: chip_start, chip_coin, chip_levelup (every level change), chip_hurt (life lost), chip_error, chip_gameover. Titles may carry two lines split on " | " (e.g. a level name and the hearts).

## Notes from "Menjual Menara Eiffel" (historical true story, Paris 1925)
- **Period costume kit:** design `dapper`; outfit `suit` (shirt V, tie, lapels via `lapel`, buttons, pocket square), `mustache: 'thin' | 'thick'`, `sash: true` (tricolour official sash + medal), pose `read` (both hands in front of the chest for a newspaper or letter). A disguise is a second character with the same palette plus a different hat/sash, swapped with `showWhen` behind a smoke puff.
- **Landmarks and period props** (`props.js`): `eiffelTower(h)` (lattice beams, arches, platforms, open-lattice upper shaft), `newspaper(head, sub)` (front page facing the camera, the reader's head above it), `kiosk`, `cafeTable`, `awning`, `chandelier`, `easel(towerPlan(...))`, `rubberStamp`, `trainCar(label)`. `P.terrace()` returns `{group, ...}` — add `.group`.
- **Hook → flashback → payoff:** open on the final moment (the money changes hands), rewind on "Kita mundur…" (a VHS overlay `Rewind` in Video.jsx + `tape_rewind.wav`, and the handed-over prop goes back), then return to the same place and framing when the story reaches that moment again.
- **One character in several places:** make one instance per location and show it only in its shots (`showWhen(c.group, t => inShots(t, a, b))`); props held with `held()` go in the hand that is not raised by the pose (a suitcase in the left hand when the right hand gestures).
- **Fog for landmarks far away:** raise `near`/`far` in the location's LOOK (e.g. 24/110) so a tower 40-80 m away stays visible; emoji: use the user's emoji in storyboard titles as given (🗼 is technically the Tokyo Tower; pick 🇫🇷 only for your own texts).
- New synth sounds: `tape_rewind.wav`, `latch.wav` (suitcase clicks), `train_chuff.wav` (steam train), `tense_drone.wav` (6 s tense music bed with a heartbeat).
- **Storyboard titles keyed to words:** `TITLES = [[EV name or 'cutN', text], ...]` (each stays until the next, '' hides it) lets a title start mid-shot on the word where that scene begins.
- **Seated people behind a table:** lower the character group (y -0.4) once they reach their place; the table hides the legs and a chair back behind them sells it.
- **Finger to the lips (`shh`):** the near arm folds up to the chin (`L: [2.1, -3.75]`); arm angles are screen-plane: first = shoulder (0 down, + outward, ±π up), second = elbow bend relative to it.

## Notes from "Kalau emak-emak jadi presiden" (comedy, Indonesian everyday life)
- **Indonesian character kit:** `hairStyle: 'hijab'` (+ `hijab` colour, `brooch`), `hat: 'peci'` (always pass `hatColor: '#1f1d24'`, the palette default is yellow), outfit `batik` (`print`, `print2`, `round`, `pin`), the flowery `hawaii` outfit doubles as a daster; `hat: 'crown'` sits on a hijab.
- **Props:** `flag()` (waving red-white, `{group, update}`), `podium(label)`, `muterScreen(title)`, `chiliStall()` (`setPrice(text)`), `biscuitTin()` (`open(u)` shows money), `cartoonBook(title)`, `foldedBag()`, `calendar(title, {crossed})`, `cookPot()`, `remote()`, `ladle()`, `calculator()`, `stoveCounter()`. `P.wallet()` and `P.tv()` return `{group, ...}`.
- **A book or paper lying on a desk:** tilt the near edge up (`rx` negative) and lift it, or its lower half sinks into the desk.
- **When the audio and the text disagree:** look for missing lines with pauses + pitch (quotes in the character voice are higher) + sibilant/plosive maps; leave unspoken lines out of the timing file (keep them in `narration_id.txt`), say so in `script.md` and tell the user.

## Notes from "Pizza Bitcoin" (money story, 103 s)
- **Props:** `pizza(r, {slice, wedge})`, `pizzaSlice`, `pizzaBox()` (`open(u)`), `glassDome`, `goldBar`, `crtMonitor(lines)` (readable forum post for a macro shot), `barChart(heights)` (`show(u, crash)` for "meroket" and "anjlok"), `rocket`, `gorengan(kind)` (stack 200+ for a tower into the clouds), `cloud`. A coin with any face: `P.coin(r, {tex})`.
- **A crane shot:** a third key in the middle (`{at: <word>, ...}`) then the end key high up; the tower grows by showing more pieces over time.
- **Signs cast shadows on the back wall:** put wall signs close to the wall, or the shadow reads as a stray black box.
- **Money claims tied to a live price** ("lebih dari sepuluh triliun"): note in `script.md` the price at which the claim holds.

## Notes from "Tidak bisa bohong 24 jam" (comedy sketch chain, 85 s)
- **A day in time slots:** one location per "jam ..." line; a small digital board with the hour (`P.digitalBoard(text, w, h, {color})`) pops in on the hour word in every location (`clock(g, txt, x, y, z, word)` helper in `world.js`). A big board in a studio counts from 24:00:00 to 00:00:00 for the open and close.
- **Props:** `ginghamTex`, `clothTable` (tablecloth), `watermelon(r, {cut})`, `chair`, `chatPhone(title, [[text, mine], ...], {w, badge})` (a big readable group chat; build several versions with more lines and switch them on words), `pelaminan` (wedding stage with flower arch and bench), `digitalBoard`.
- **Outfit option `check`:** a gingham print over the whole torso and skirt (the wife's dress matches the tablecloth for the joke).
- **Lying down:** set `c.group.rotation.z = Math.PI / 2` and the body height on a sofa each frame (the character update never writes the group rotation); frame it from the front.
- **Lip-sync from a word:** `speak(c, sentence, exprs, fromTime)` clips the talk segments to start at a word (for "Bos bertanya, \"Ada pertanyaan?\"").
- **Prop return shapes:** `wallClock` → `{group, set(h, m)}`, `wallet` → `{group, open(u)}`, `tv` → `{group, update(t)}`.
- **Long renders:** `tools/render_chunks.sh Comp 4` renders in frame chunks kept on disk (a container restart or a background time limit only loses the unfinished chunk), then the audio, then joins and normalises. Run it in the background with the longest timeout.

## Notes from "Roy Sullivan, disambar petir 7 kali" (true story, 91 s)
- **Character state changes** (burnt, no eyebrows): make a second CAST entry for the same person and swap instances on the event frame with `showWhen`. Options: `soot: true` (grey smudges on the face), `noBrows: true` (eyebrows gone, singed dots), `hairStyle: 'frazzle'` (burnt hair standing up in spikes), `hat: 'ranger'` (park-ranger campaign hat).
- **A strike:** `FX.lightning` from the sky to the head + sparks + smoke, a white screen flash and shake (`storyFx`), boom + rumble, then a counter sign ("SAMBARAN n/7") and a sign naming the injury. For a thumbnail, pick a frame where the bolt flicker is on (0.0-0.08 s or 0.13-0.2 s after the strike).
- **A character inside a rotated group (a car) turns edge-on** (the face planes keep the parent's rotation): keep the character in the location group and move it with the car in an updater instead.
- **Props:** `lookoutTower`, `bucket`, `bear()` (`{group, legs}`), `fishingRod`, `rangerHat({burnt})`, `cloud(s, seed, color)` (dark storm clouds; add white eye balls and slanted brows for a cloud that "follows" someone).
- **Close cameras:** a medium shot of one standing character needs the camera about 2.5-3 m away (fov 80); 4 m reads small on a phone.

## Notes from "Kalau semua serangga punah" (what-if, 90 s)
- **A character asleep in bed (user feedback: "tenggelam ke dalam kasur"):** never lie a character on its side behind a thick blanket seen from the front — it reads as sinking into the mattress. Lay it on its back on top of the mattress: `c.group.rotation.set(-Math.PI / 2, 0, 0)`, body height just above the mattress, option `noFace: true` (no turning toward the camera), `scale` ~0.85 to fit the bed, head on the pillow, a thin blanket (`box`, 0.04 m) over the legs and chest only, `P.bed({noBlanket: true})`, and a high camera looking down (about 2.3 m above the mattress, 1.3 m in front).
- **Insects:** `P.bee()`, `butterfly(color)`, `ant(color)`, `mosquito()`, `beetle(color)` return `{group, wings, flap(t)}` (about 1 m long at scale 1; use 0.2-0.5). `cape(color)` for hero insects. Animals: `bird`, `frog`, `lizard` (+ `fish`). Others: `cacaoTree`, `fruit(kind)`, `leafPile`, `poop`, `mosquitoCoil`, `chainTower(labels)` (`fall(u)`).
- **A wish / magic text in the world:** a purple sign with a gold frame and `sub` line, popping with gold glints.

## Notes from "Kalau suhu Bumi turun 30 derajat" (what-if, 94 s)
- **Props:** `monas(h)`, `thermometer(h)` (`set(v)`, the column turns blue below 5 °C; the glass tube is see-through so the column shows), `riceCooker(s)` (with a warm glow), `fan()` (`userData.blades`), `paddy(n)` (`freeze(u)`), `sunRays(r)`, `arrow(L, color, w)`.
- **Snow:** `FX.fall` with white flakes (size 0.09, speed 1.2, sway) plus a white ground cover box that rises in over ~2 s; switch both with the shots (snowy vs hot) and grade the location `winter` / hot `noon`.
- **Freeze into ice:** a pale blue transparent box (opacity 0.3) that grows up around the character (`scale.y` from 0 to 1) with white glints; the character in `chatter` / `shocked` stays still inside.
- **Growing ice caps on a globe:** two `SphereGeometry` caps (top and bottom) whose theta length grows with the narration.
- **Outfit option `sarung`:** a checked cloth below the waist (any colour).

## Notes from "Permen karet tertelan" (myth or fact, 77 s)
- **A prop as a character:** `P.gum()` returns `{group, mouth, eyes}`; a `gumChar(g, scale, pos(t), vis(t), {talk})` helper moves it, squashes it (5th value of pos) and opens the mouth on the voiced parts of a sentence (`talkOf(si)`). Accessories (hat, sunglasses, camera, suitcase) are children switched on per shot.
- **Inside the body:** `P.stomachSet(r)` (pink dome seen from inside, folds, green acid pool) and `P.gutTube(len, r)` (a tube open toward +z so a camera in front sees inside, with travelling squeeze rings: `update(t)`). Keep the camera inside the dome (not on its edge) or the back face clips into a flat pink plane. When the camera tracks along the tube, drive the prop with the same eased curve so it stays in frame.
- **Long titles:** the title font drops to 46 px when a line is longer than 25 characters.

## Notes from "Tes umur" (90s nostalgia list, 94 s)
- **A numbered list story:** a score sign per item ("0/6" … "6/6") placed inside each memory's first framing; with a storyboard the screen titles carry "#1 … #6".
- **Props:** `cardboardBox(label)`, `cassette`, `pencil`, `crtTV()` (`update(t)` static "semut", `setClear(u)` for a clear picture), `antenna`, `homePhone(color)`, `wartelBooth`, `mosque`, `kite(color)` (with a string drawn from the hand each frame).
- **A character on a roof:** stand it on the ridge (the roof slopes hide anything placed below the ridge height) and give it its own framing from just below the eaves.
- **A coin turns into a mountain of snacks:** 60 small boxes/balls/cylinders popping in fast around one point (0.012 s apart), heights falling off with the distance.
- **Audio peaks:** if `volumedetect` shows max above −1 dB after the render, re-mux the audio with `alimiter=limit=0.84:level=disabled` (video copied).

## Notes from "Tubuhmu bukan tubuh yang sama" (body science, 81 s)
- **A reflection that moves on its own:** a second, smaller copy of the character (scale ~0.55) standing just in front of a pale blue mirror box on the wall, acting separately (waving with a sly face) while the real one is shocked.
- **Cells as workers:** `P.cell(color, {tired})` (face, nucleus; grey tired old cells vs pink new ones) + `P.hardHat()` for mini workers; `conveyor(len, w)` (`update(t)` moves the belt) with old cells turning into new ones past a gate; a lining shown as a carpet strip that keeps being rolled out (`scale.x` loop) by a worker.
- **Other props:** `skinSlab`, `bone`, `trafficCone`, `broom`, `redCell`, `partyHat`; a sunbeam is an open `CylinderGeometry` with low opacity plus slow `FX.fall` dust.
- **Recolouring a reused prop:** traverse it and set `material.color` (e.g. the pink gut tube tinted red for a blood vessel).

## Notes from "Kalau HP bisa ngomong jujur" (talking object, 89 s)
- **An object as a talking character:** `P.talkPhone({w})` returns `{group, set(mood, open)}`; the screen face is a canvas per mood ('neutral', 'angry', 'sad', 'dying' with X eyes, 'soft') and `open` shows the mouth. Drive `open` from the voiced segments of the object's lines (`talking(t)`), and pick the mood by story beat.
- **Brow direction on drawn faces:** angry = the inner end (near the nose) LOW and the outer end high; sad / soft = the inner end HIGH. Check an angry face in a still before the render — a wrong slant reads as pleading.
- **Two characters + signs:** for a man talking to a big object, use one wide two-shot (camera centred between them, ~4 m back) and put the signs above the object, inside the frame, instead of beside it.
- **Re-render only what changed:** delete the affected `out/chunks_<Comp>/part_N.mp4*` (and `audio.wav`) and run `tools/render_chunks.sh` again; finished chunks are kept.
- **Props:** `talkPhone`, `selfieGrid`, `cart`.

## Notes from "Kenapa laut asin" (science explainer, 95 s)
- **Swimming in the sea:** lower the character into the water (`group.position.y ≈ -0.45` with a small bob) — the opaque ground plane under the thin sea box hides the legs; frame it low (camera ~0.9 m high).
- **Things with faces:** `P.saltCrystal(s)` and `P.droplet(s)` (cute face via a shared helper; the mouth arc must not be rotated or it reads as a frown). Add a tiny stick arm (`cyl` + ball, rotating) when a prop has to wave.
- **A time-lapse of years:** a row of signs ('−1 MILIAR TAHUN' … 'SEKARANG') popping one after another over the sentence.
- **Huge scales:** a mountain of salt (`P.mountain` recoloured white, scaled up to ~50 m) next to a 58 m tower, seen from 60-70 m away; put big signs (14 × 3.6 m) in front of it.
- **Props:** `saltCrystal`, `droplet`, `mountain(h, r, {volcano, color})`, `raft`; `P.sack(label)` for a labelled sack.

## Notes from "Mata kedutan" (myth vs science, 78 s)
- **An eye twitch on a character:** alternate 'sleep' (closed eyes) and 'neutral' every 0.09-0.16 s with a `twitch(a, b, step)` list of act() cues, plus small "DUG!" signs; faster for more stress. A closed-eye frame reads as sleepy in a thumbnail, so pick another moment for it.
- **Thought bubbles:** `P.cloud(0.25)` + two small balls trailing to the head, with a prop inside (`coinPile`, `tinyPerson`, `droplet`), popping in on each speaker's line.
- **A big eye model:** `P.eyeModel({s})` (`setLid(u)`: −0.6 rad open → closed) with a lid muscle and a nerve that sparks; the lid covers the pupil when half closed, so avoid it for close thumbnails.
- **A week counter:** calendar signs 'MINGGU 1…4' popping one after another.
- **Script check:** fast quoted lines in the audio can be under a second each; keep their signs short and accept the aligner when the pauses say so.

## Notes from "Gali lubang tembus Bumi" (science what-if, 95 s)
- **A cut-away planet:** `P.earthCut(R)` (rings facing +z: crust, a swirling mantle, a flowing outer core, a glowing inner core; `update(t)`). Never put a ground plane (`under()`) in that location — a floor at y 0 slices the lower half of the disc to black; use a dark back wall instead. A shaft is a thin dark box that grows down; a small character (scale ~0.9) climbs/falls along it.
- **A prop beside a big disc can vanish behind the half-sphere behind it:** keep comparison props (the Sun) in front of the disc's radius, toward the camera.
- **Undressing in the heat:** swap three copies of the character (hoodie → tee → bare torso with the tee colour = skin) and throw a box "jacket"/"shirt" off on a curve.
- **Thumbnails:** a big diagram at a distance renders dark and empty at the bottom; a bright character moment (the hero with his shovel) reads better.
- **A character looking out of a house window (user feedback: "mengambang di jendela"):** never stand them in front of the facade with a raised y — the legs float. Put them inside the wall opening: z between the facade front and its back (house z − 0.15), y ≈ 0.1, scale ~0.85, so only the head and shoulders show through the window and the wall hides the rest. Deeper than the facade they vanish inside the house body.

## Notes from "Kenapa burung nggak kesetrum" (science explainer, 104 s)
- **`at()` overwrites rotation:** `at(obj, x, y, z, ry, rx, rz)` sets the rotation too, so a horizontal wire made with `w.rotation.z = π/2` and then `at(w, …)` stands vertical. Pass the rotation to `at()` instead (`at(w, 0, y, z, 0, 0, Math.PI / 2)`).
- **Wires and birds:** two wires 4 m up between two poles; birds (`P.bird`, scale ~0.45) sit at the wire height; a talking bird bobs, a sleeping one gets a "Zzz", one holds a phone like a selfie; at the end the birds shake their heads (rotation.y wobble).
- **Electricity as characters:** yellow-recoloured `P.droplet` sparks that sleep until a word, then flow along a glass pipe or race down a striped "toll road".
- **A shocked bird:** wings (flattened balls) spread across two wires, lightning + sparks + smoke, the body puffs up and a ring of spikes (cones) shows standing feathers.

## Notes from "Kenapa pesawat bisa terbang" (science explainer, 85 s)
- **No sitting pose yet:** never raise a character onto a seat (y > 0) — it reads as standing on the chair. Stand them on the floor in front of the seat (y 0) instead.
- **Props:** `airliner()` (~10 m, nose at +x), `airfoil(chord)` (curved-top wing section), `bigScale(w)` (+ a coloured platform box so it shows from afar), `elephant(s)`.
- **Four forces:** short vertical arrows (≤1.7 m) so the down arrow stays above the ground; horizontal arrows 3 m; wobble each a little like a tug of war; raise the plane (~2.6 m) for that shot.
- **Airflow over a wing:** rows of small balls moving left to right, faster and arched above the airfoil, slower below, turning down behind it.
- **Portrait framing:** horizontal view ≈ 50° at fov 80 — a 10 m object needs the camera ~15 m away.

### Notes: "Kenapa cuma aku yang digigit nyamuk" (nyamuk-favorit)
- Design `sprout` (round head, side hair, long torso). Mosquito swarm: `swarm(g, n, s, target(t), seed)` with `P.mosquito()` — a cloud of mosquitoes orbiting a moving target; switch the target on a word (swarm moves from Raka to Dodi on "pindah" for the closing gag).
- Science "radar" beats in one dark lab location with stations every 10 m (breath CO2 smoke, thermal glow person, aroma + menu sign); keep the wall/floor wide enough for the outermost station.
- 3M Plus checklist: ✓ labels stacked beside the subject, each popping on its word.
