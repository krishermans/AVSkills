# Screen recordings

A scene can show a screen recording the author made: without sound, at their own pace. The engine cuts and retimes it to the voice, for every language and again at every rebuild. You add zoom, click highlights and frames in `anim.js`.

## 1. In the storyboard

Mark the scenes that need a recording and write the steps. A scene like this builds before the recording exists (placeholder in the clip) and gives the author `recording-<lang>.md`:

```js
{ id: "s2", soort: "opname",
  tekst: { nl: "We klikken op File en kiezen een nieuw project. …", en: "We click File and choose a new project. …" },
  opname: {
    stappen: { nl: ["Klik op File, dan op New project", "…"], en: ["Click File, then New project", "…"] },
    koppel: [{ op: { nl: "File", en: "File" } }, { op: { nl: "nieuw", en: "new" } }],   // `bij` comes later
  } },
```

`html.s2` is optional; a header (`c.kop("s2", …)`) goes there. Ask the author for: notifications off, nothing private on screen, larger text than usual, the mouse still for a second before and after a click, and the system's own "show mouse clicks" off (the clip draws the clicks).

## 2. The files

`<clip-folder>/opname/scene-02.mov` serves all languages; `opname/<lang>/scene-02.mov` wins for one language. The number is the position of the scene, as with the voice. Also `.mp4`, `.mkv`, `.webm`, `.m4v`. `opname/` stays out of git.

## 3. Look at the recording

`node engine/clip.mjs <clip-folder> <lang> frames` lists every moment the picture changes, and writes full-size stills just before and after each to `out/frames/<lang>-<scene>/`, named after their second in the recording:

```
s2: opname/scene-02.mov, 3840x2160, 16.534 s, 7 changes, 15 stills in …
    1.0 -   2.0 s  movement  [128, 52, 1716, 1624]
    3.0 -   3.0 s  jump      [40, 100, 548, 244]
```

A `jump` is usually the answer to a click: the click is at that second, where the pointer stands in the still before it. The numbers are the changed area `[x, y, width, height]` in pixels of the recording. A `movement` is a moving pointer, typing or a progress bar; a click whose answer moves at once is the start of a movement. Open the stills and check: this is a hint, not a click log. You may see a still scaled down; convert to pixels of the recording. For one more moment: `ffmpeg -i <recording> -vf "fps=20:start_time=0,select='eq(n,248)'" -frames:v 1 still.png` (248 = 12.4 s x 20; plain `-ss` can give a later picture, because a recording has no frames while nothing moves).

Look for private things here too.

## 4. Tie it to the words (`clip.mjs`)

| Field of `opname` | |
|---|---|
| `koppel: [{ op, bij }]` | At the word `op`, the recording is at second `bij`. In order; each word is searched after the previous one, and the times go up |
| `van`, `tot` | First and last second to use. With `tot` the recording reaches that second at the end of the scene; without it, it plays on at normal speed after the last anchor |
| `knip: [[12.5, 16]]` | Cut these seconds out (waiting, mistakes) |
| `vervaag: [{ vak: [x, y, w, h], van, tot }]` | Make an area unreadable, always or between two seconds of the recording. It happens in the file, so the original never reaches the video |
| `weergave` | `"venster"` (default: a card, with room for a header) or `"vol"` (full screen) |
| `maxSnelheid` | Warn above this speed (default 4) |
| `bestand` | Another file, relative to the clip folder. Several scenes can share one long recording: give each the same `bestand` with its own `van` and `tot` |
| `maat` | `[w, h]` of the placeholder |
| `stappen` | Steps for the recording script |

Every value may differ per language: `bij: { nl: 5.5, en: 6.1 }`. Needed when the languages have their own recording.

Between two anchors the recording plays at normal speed. If it is too long it speeds up; if it is too short the picture holds just before the next anchor. Put an anchor on every click the voice mentions, and cut waiting instead of racing through it.

## 5. Zoom and marks (`anim.js`)

Places are pixels of the recording: a point `[x, y]` or an area `[x, y, w, h]`, also per language. The build stops when a place lies outside the picture.

| Helper | Does |
|---|---|
| `beeld(sid, sec)` | time in the clip at which the recording shows second `sec`; use it for everything that happens in the picture |
| `camera(sid, area \| null, t, duration = 0.9, maxZoom = 4)` | zoom to an area, `null` = back to everything. Call in order of time |
| `klik(sid, [x, y], t)` | click: a dot and a ring |
| `kader(sid, area, t, tOut?)` | frame that draws itself |
| `spot(sid, area, t, tOut?, strength = 0.55)` | dim the rest |
| `toets(sid, "Cmd+S", t, tOut = t + 1.8)` | shortcut at the bottom of the window (`["Ctrl", "+"]` for a plus) |

```js
klik("s2", [130, 50], beeld("s2", 3));
camera("s2", [1320, 680, 1200, 640], beeld("s2", 5.5) + 0.3);
kader("s2", [1380, 840, 1080, 88], beeld("s2", 7), beeld("s2", 9.5));
camera("s2", null, beeld("s2", 11.5) + 0.6);
```

Zoom in after the click that opens something, not during it, and zoom out before the action moves elsewhere. One camera move per idea; let the picture rest between two. Lines keep their thickness when the camera zooms. The marks use the accent; a theme can set `--opname-merk` when the accent disappears against the recorded program, and `--opname-achtergrond` for full screen.

## 6. Check

`stills` adds a still half a second after every anchor: the picture has to match the word there. Check that click rings sit on the pointer and that text is legible when zoomed. Then make a draft with `render` and let the author judge the pace.

Without word times from the voice recording, the engine estimates when a word falls from its position in the text. With a voice recording a click can therefore be a little off its word; shift it by changing `bij` or choosing another word.
