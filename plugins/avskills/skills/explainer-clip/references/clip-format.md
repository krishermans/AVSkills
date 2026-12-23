# Clip format

A clip is a folder with `clip.mjs` and `anim.js` (plus optional `clip.css` and your own `.mjs` helpers). The engine imports `clip.mjs`, builds `out/<lang>/index.html`, and appends `anim.js` inline between `runtime.js` and `runtime-end.js`.

The engine inherits its Dutch internals from TimsSkills: scene fields, helper names and CSS class names. They are kept so Tim's reference documents (`references/timsskills/`) apply as written. Glossary at the end.

## clip.mjs

```js
import * as ex from "./my-blocks.mjs";            // optional: building blocks for this clip only

export const thema = "pxl";                        // optional: theme name or folder, default "default"
export const naam = "equals-hashcode";             // file name of the video: <naam>-<lang>.mp4
export const titel = { nl: "…", en: "…" };         // the languages of the clip are the keys of titel

export const SCENES = [
  { id: "s0", soort: "titel", min: 3.2, tekst: { nl: "…", en: "…" } },
  { id: "s2", soort: "voorspel", pauze: 6.2, notitie: { nl: "…", en: "…" }, tekst: { … } },
  { id: "s8", soort: "slot", min: 5 },             // no tekst = no voice (title and credits)
];

export const html = {                              // one function per scene id, returns the inner html
  s0: (c) => `…`,
};
```

Scene fields: `id` (`s0`, `s1`, …), `soort` (class `scene-<soort>` on the scene div), `tekst` (narration per language; every language in `titel` needs one when the scene has text), `min` (minimum seconds), `pauze` (extra seconds after the voice, for example thinking time), `notitie` (a remark for the person recording, per language), `opname` (a screen recording, see `screen-recordings.md`; `html[id]` is then optional).

`html[id](c)`: `c` holds `taal`, `L(obj)` (pick the current language from `{nl, en}`), `metStem` (number of scenes with a recording) and everything exported by `html.mjs`: `esc`, `kleur`, `codeblok(sid, file, lines, {px, breedte, rechts, types, keywords})`, `kop(sid, title)`, `wis(id, a, b)`, `aiLabel(text)`. Ids follow the pattern `s3`, `s3-kop`, `s3-r2`: `anim.js` finds everything through them.

Scene kinds that `assets/motor.css` styles: `titel`, `code`, `beeld`, `kerncijfer`, `personage`, `weegschaal`, plus the layout classes of the catalogue (`references/timsskills/visualisaties.md`). Other kinds (`opsomming`, `voorspel`, `slot`, …) are styled by the scene's own classes, the theme and `clip.css`.

## anim.js

Runs inside the page with these in scope: `tl` (paused GSAP timeline), `T`, `S` (= `T.scenes`: per scene `t0`, `beurt`, `stemEind`, `woorden`), `$`, `r`, `ADV`, and the helpers of `runtime.js`:

| Helper | Does |
|---|---|
| `op(sid, "word" \| {nl, en}, after?)` | time of the first matching word of the scene; **every step hangs on it** |
| `zet(sel, from, to, t)` | first tween on an element (`fromTo`), later ones keep the state (`immediateRender:false`) |
| `inkomend`, `plop`, `weg`, `puls`, `schok` | enter, pop in, fade out, pulse, shake |
| `typ(sid, tA, tB)`, `markeer(sid, line, token, t, tOut?)` | code types itself; circle a token |
| `plaats`, `vlieg`, `kaartIn` | place a card on a point, fly it along an arc, pop it in |
| `wissel(id, t)`, `streep(sel, t)` | swap a `wis` value, draw a strike-through |
| `beeld`, `camera`, `klik`, `kader`, `spot`, `toets` | screen recordings only, see `screen-recordings.md` |

Only absolute times, no randomness, no `Date.now`, no CSS animations, no `repeat:-1` (seek-safe).

Before building, the engine runs `anim.js` once with stubs to check every `op(...)`; stub names are `tl $ zet later inkomend plop weg puls schok typ markeer plaats vlieg kaartIn wissel streep beeld camera klik kader spot toets`; `runtime.js` also uses `merk merkNr camStand perTaal`. Do not redeclare those in `anim.js`; declare your own helpers (like a point function for a layout) with other names.

## clip.css

Optional. Styles for this clip only (a layout that no other clip uses). Linked after the theme.

## Themes

A theme is a folder with `thema.css`, the files it refers to (fonts, images; relative `url(...)`), and optionally `theme.json`:

```json
{ "footerLogo": "logo.svg" }
```

`footerLogo` is placed (class `.thema-voet`, styled by the theme) in every scene except `titel` and `slot`. `thema.css` overrides the variables of `engine/assets/motor.css` (`--accent`, `--font-titel`, `--code-*`, …); see `engine/themes/default/thema.css` for a complete example. Everything must be a local file.

Resolution of the `--theme=` flag or `export const thema`: a folder relative to the clip folder, else `<project>/thema/<name>`, else `engine/themes/<name>`.

## Output

`out/<lang>/` holds `index.html` (generated; do not edit), the subtitles `<naam>-<lang>.srt`, `stills/` (with `contact-sheet.jpg`), and after `render` or `high` the mp4 and a cover. `narration-<lang>.md` is written next to `clip.mjs`, and `recording-<lang>.md` when a scene has a screen recording.

## Glossary

| Engine word | Meaning |
|---|---|
| `tekst` | narration text |
| `soort` | scene kind |
| `pauze` | extra pause after the voice |
| `min` | minimum scene length |
| `notitie` | note for the voice |
| `titel` | title (per language) |
| `naam` | clip name |
| `opname` | screen recording |
| `koppel`, `bij` | anchors: at this word, the recording is at this second |
| `knip`, `vervaag` | cut out, make unreadable |
| `vak`, `kader`, `spot`, `toets` | area, frame, spotlight, key |
| `thema` | theme |
| `zet`, `later` | set (first tween), later tween |
| `op` | at (the time of a word) |
| `typ`, `markeer` | type, mark |
| `inkomend`, `weg`, `puls`, `schok` | incoming, away, pulse, shock |
| `kop`, `codeblok`, `coderegel`, `wis` | heading, code block, code line, swappable value |
| `stem` | voice |
| `beurt` | the scene's turn (its length on the timeline) |
