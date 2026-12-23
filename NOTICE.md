# Notice: origin and third-party material

## TimsSkills by Tim Dams (MIT)

The `explainer-clip` skill builds on the HyperFrames engine of
[TimsSkills](https://github.com/timdams/TimsSkills) by **Tim Dams** (MIT licence, Copyright (c) 2026 Tim Dams). His
licence text is in
[`plugins/avskills/skills/explainer-clip/references/timsskills/LICENSE-TimsSkills.txt`](plugins/avskills/skills/explainer-clip/references/timsskills/LICENSE-TimsSkills.txt)
and must stay with every copy of the parts listed here. This is an independent derivative: Tim Dams is not involved in
AVSkills and does not endorse it.

Source: `plugins/tims-skills/skills/filmpje-maken/motoren/hyperframes/`, commit `b4ce9df5e5466daf7775c914a2eb8e053b50f49e`.

| In this repo | Relation to Tim's work |
|---|---|
| `references/timsskills/hyperframes-motor.md`, `technieken.md`, `visualisaties.md` | **Verbatim copies** of his `MOTOR.md`, `references/technieken.md` and `references/visualisaties.md` |
| `engine/assets/ai-label.svg` | **Verbatim copy** of his `stijl/ai-label.svg` |
| `engine/assets/motor.css` | **Derived**: his `assets/startkit/motor.css`, with two lines changed (`z-index` on `.ondertitels` and `.voortgang`, so subtitles and progress bar sit above all scenes) and the block for screen recordings (`.opname-*`) added at the end |
| `engine/runtime.js`, `engine/runtime-end.js` | **Derived** from the script in his startkit `index.html`: the `later`, `inkomend`, `plop` and `cirkel` helpers and the scene-transition setup come from there. The helpers `zet`, `schok`, `op`, `typ`, `markeer`, `plaats`, `vlieg`, `wissel`, `streep`, the subtitles, the progress bar and the helpers for screen recordings (`beeld`, `camera`, `klik`, `kader`, `spot`, `toets`) are additions |
| The vocabulary: scene kinds, class names, helper names | **Inherited** from his engine (Dutch), so his reference documents keep applying |

Original work of Kris Hermans: `engine/clip.mjs` (building from `clip.mjs` and `anim.js`, several languages, voice
recordings and timing, subtitles, narration script, hook-word check, themes), `engine/html.mjs`, `engine/opname.mjs` (screen recordings), `scripts/init.mjs`, the
workflow in `SKILL.md`, `references/clip-format.md`, `references/narration-voice.md`, the default theme, and the
`kris-voice` skill. Its `slop-en.md` was distilled from `humanizer` (softaworks/agent-toolkit),
`writing-clearly-and-concisely` (Strunk) and `no-ai-slop` (petergyang, MIT), as stated in that file.

## Fonts (SIL Open Font License 1.1)

`engine/themes/default/fonts/` contains Inter and JetBrains Mono, each with its licence text next to it
(`LICENSE-Inter.txt`, `LICENSE-JetBrainsMono.txt`).

## DeepFilterNet (downloaded by `voice-master`, not included)

`voice-master/scripts/master.mjs --setup` downloads the `deep-filter` 0.5.6 binary of
[DeepFilterNet](https://github.com/Rikorose/DeepFilterNet) by Hendrik Schröter from its GitHub releases (licensed MIT or
Apache-2.0, at your option) and checks it against a fixed SHA-256. The script itself is original work of Kris Hermans.

## Runtime dependencies (installed by `npm`, not included)

[HyperFrames](https://www.npmjs.com/package/hyperframes) (renders the HTML to video) and
[GSAP](https://gsap.com/) (animation; see its own licence before using it commercially).
