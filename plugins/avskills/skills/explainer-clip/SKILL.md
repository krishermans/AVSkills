---
name: explainer-clip
description: Make a short explainer video (1920x1080, about 2.5 minutes, 5 at most, several languages) from source material such as a course chapter, article or documentation, as HTML + GSAP rendered to mp4 with HyperFrames. Storyboard first, then a build per language, with subtitles, a narration script, optional voice recordings and optional screen recordings (screencasts) with zoom, click highlights and frames; every animation step hangs on a spoken word. Use whenever the user wants an explainer clip, knowledge clip, explainer video, "kennisclip" or "uitlegvideo", wants a screencast or screen recording edited into such a clip, or wants to adapt, rebuild, re-time, translate or render one that already exists in the project (a folder with clip.mjs and anim.js).
---

# explainer-clip

Short explainer videos from source material. A clip is two small files (`clip.mjs`: scenes, text per language, html per scene; `anim.js`: animation), and an engine that builds them per language, times everything to the spoken words, and renders with HyperFrames.

Part of [AVSkills](https://github.com/krishermans/AVSkills). The engine derives from the HyperFrames engine in [TimsSkills](https://github.com/timdams/TimsSkills) by Tim Dams (MIT), see `NOTICE.md` in the repository root.

## Files

| Path (relative to this skill) | What |
|---|---|
| `scripts/init.mjs` | Copies `engine/` into a project and sets up `package.json` and `.gitignore`. Also the way to update the engine in a project. |
| `engine/` | The engine: `clip.mjs` (build and render), `html.mjs` (scene building blocks), `opname.mjs` (screen recordings), `ondertitels.mjs` (subtitle chunks), `runtime.js` (timeline helpers), `assets/` (base stylesheet), `themes/default/` |
| `references/clip-format.md` | The contract of `clip.mjs` and `anim.js`, the helpers, themes, and a glossary of the engine's (Dutch) vocabulary. **Read before writing a clip.** |
| `references/screen-recordings.md` | Screencast scenes: the recording script, finding the clicks, tying the recording to the words, zoom and marks. **Read before planning or building a scene with a screen recording.** |
| `references/narration-voice.md` | How to write narration in the author's own voice: finding the voice, the checks, handling corrections. **Read before writing any narration, so before the storyboard.** |
| `references/timsskills/` | Tim Dams' reference documents, verbatim: the visualisation catalogue, the motion techniques and the golden rules. Read `visualisaties.md` before building a new kind of scene and `technieken.md` for movements. |

## Set up a project (once)

1. Work from the project folder that will hold the clips. Check for an existing `engine/` folder: if it exists, the project is set up and `engine/VERSION` tells you which version.
2. Run `node <this-skill>/scripts/init.mjs .`. It copies the engine, creates or extends `package.json`, and extends `.gitignore`. It reports a missing Node.js (22 or newer), ffmpeg or ffprobe; tell the user what to install, do not install system programs without asking.
3. `npm install`, then once `npx hyperframes browser ensure` (the browser the renderer uses).
4. Clips go in `clips/<group>/<clip>/`, for example `clips/08-collections/06-equality-and-hashing/`. Follow the folder layout of the source material if it has one.
5. A **theme** gives the clip its look (colours, fonts, logo). Without a choice the clip uses `engine/themes/default`. A project theme lives in `thema/<name>/` (copy `engine/themes/default` and edit; see `references/clip-format.md`). If the user has a house style, ask for its tokens and build the theme from them; never invent brand colours or logos.

## Make a clip

1. **Source first.** Read the chapter or document the clip explains. The clip follows the source, never the reverse. Take code literally from the source's own examples; if an example the clip needs is missing, ask for it instead of inventing code.
2. **Voice.** Follow `references/narration-voice.md`: find the author's voice for every language of the clip and read it. The storyboard already contains spoken text, so this comes first.
3. **Storyboard.** Propose a table: per scene what is seen and what the voice says. 6 to 8 scenes, one idea per scene, preferably about 2.5 minutes in total and never more than 5 (a project's `CLAUDE.md` may set another length), a prediction question about halfway (the viewer thinks, then the answer). Mark the scenes that need a screen recording, with the steps to record. Say what you add that is not in the source (an illustration, an invented number). **Do not build before the author agrees.**
4. **Text in every language.** Write each language's narration directly in that language, in the author's voice for that language; do not translate. Run the checks of `references/narration-voice.md` before you show it. Spoken language, short sentences, and never read code out loud (say what it does).
5. **Build.** Write `clip.mjs` and `anim.js` (see `references/clip-format.md`), then:
   `node engine/clip.mjs <clip-folder> <lang> stills`
   and look at `out/<lang>/stills/contact-sheet.jpg` (many stills: `contact-sheet-1.jpg`, `-2.jpg`, …) and the individual stills. Done when every scene is right in every language: nothing overlaps or falls off screen, and every element appears on its word.
6. **Render.** `node engine/clip.mjs <clip-folder> <lang> high` writes `out/<lang>/<name>-<lang>.mp4`, a cover and a `.srt`. It takes about twice the length of the clip. Use `render` instead of `high` for a quick draft.
7. **Voice recordings.** Every build rewrites `narration-<lang>.md` in the clip folder: one block per scene. The author records each block and saves it as `<clip-folder>/stem/<lang>/raw/scene-01.m4a` (also `.wav` or `.mp3`), one per scene that has text. **Always clean them with the skill `voice-master` before you build**: load that skill, then run its `scripts/master.mjs <clip-folder>/stem/<lang>/raw --update`. It writes `stem/<lang>/scene-01.wav`, handles only new and changed recordings, and its warnings (clipping, noise) go to the author. The build uses the cleaned files, reports recordings that still need cleaning, trims the silence at both ends and hangs the timing on the real durations. Without recordings the clip runs at reading speed with subtitles.
   - Recordings the author put in `stem/<lang>/` itself: an `.m4a` or `.mp3` with no counterpart in `raw/` is most likely raw. Move it to `raw/`, say so, and clean it. For a `.wav` ask whether it is already finished; finished audio stays where it is.
   - Let the author listen to the first cleaned scene before you render. Use the same options for all scenes of a clip.
8. **Screen recordings.** For a scene with an `opname` field every build writes `recording-<lang>.md`; the author records (no sound) and saves `<clip-folder>/opname/scene-03.mov`. Until then the scene shows a placeholder. Then follow `references/screen-recordings.md`.

## Rules the engine does not enforce

- **Every step hangs on a word**: `op("s3", { nl: "never", en: "never" })`. The build stops when a hook word is not in the text. When you change the text, change the hook words too.
- **The author's wording stays.** Do not polish narration the author wrote or approved; report what you would change.
- **Seek-safe.** Only `zet`/`fromTo` and `tl.set` at absolute times. No `Math.random`, `Date.now`, CSS animations or `repeat: -1`: the renderer jumps to arbitrary times with several workers. See the golden rules in `references/timsskills/hyperframes-motor.md`.
- **All local.** Fonts, images and scripts live in the theme or the engine; the render has no network. Never link Google Fonts or a CDN.
- **Code width in `em`.** JetBrains Mono is 0.6 em wide and `ch` is wrong for it. `typ` and `markeer` already do this; use `ADV` when you measure code yourself.
- **Diagram colours.** Objects get a warm-neutral border, gold (the theme accent) is the highlight. Do not add colours the theme does not have.
- **Credits.** A clip made with AI says so: keep the credits scene (what was made with which tool) and the "made with AI" label unless the author explicitly removes them.
- **Look for private things in a screen recording** (names, mail, keys, notifications, open tabs) before you build, tell the author, and hide them with `vervaag` or a cut.
- **Do not publish.** Never upload a video. Tell the author where the mp4 is; they put it on YouTube, Canvas, or wherever it belongs.
- **Keep the engine and Tim's references untouched** in a project; changes go in a theme, `clip.css`, or the clip's own files. Update the engine with `init.mjs`.

## When something goes wrong

- `voice (<lang>): not cleaned yet, or newer …`: run `voice-master` as in step 7 and build again. Do not render a final video while this message is there.
- `recording of s3: …` or `recordings: …`: an anchor, area or helper does not fit the recording; the message names it. See `references/screen-recordings.md`.
- `hook words not found in the text (<lang>)`: a word in an `op(...)` is not in that language's narration. Fix the hook word or the text.
- `language "<x>" is not in the titel of clip.mjs`: add that language to `titel` and to each scene's `tekst`.
- `theme "<x>" not found`: the theme folder needs a `thema.css`; names resolve to `<project>/thema/<name>`, then `engine/themes/<name>`.
- A lint error like `missing_local_asset`: a scene refers to a file the theme or clip does not provide (a logo the default theme lacks, for example).
- Elements overlap or fall off screen in stills: adjust the scene's html or `px`/`breedte`; do not shrink fonts below legibility.
