---
name: voice-master
description: Turn a raw voice recording (Voice Memos / "dictafoon" on iPhone or Mac, phone, laptop mic) into clean, production-ready narration at podcast level, comparable in purpose to Adobe Podcast Enhance but fully local. Removes noise, softens clicks and breaths between phrases, corrects the tone, compresses and sets the loudness, without cutting silences or changing the timing. Use when the user wants to clean, enhance, denoise, master or level a spoken recording ("opname opkuisen", "ruis verwijderen", "maak dit podcastkwaliteit"), or has raw recordings for an explainer-clip.
---

# voice-master

One script takes a recording through a fixed chain and prints what it measured. Everything runs on the user's machine; never upload a voice recording to an online service.

## Run

```
node <this-skill>/scripts/master.mjs <file-or-folder>... [options]
```

It needs Node.js 22 or newer, ffmpeg, and the DeepFilterNet binary. If the script says DeepFilterNet is missing, tell the user it is a 28 MB download from github.com/Rikorose/DeepFilterNet, and after their yes run the script once with `--setup` (tested build: macOS on Apple Silicon; it is checked against a fixed checksum and stored in `~/.cache/avskills/`). On Windows, see below. On other systems the user downloads `deep-filter` 0.5.6 and sets `DEEP_FILTER` to its path. `--basic` works without it, but leaves more noise.

| Option | Default | What |
|---|---|---|
| `-o <file\|folder>` | see below | Output |
| `--ab` | off | Also writes `<name>-ab.wav`: the original at equal loudness, then the result |
| `--lufs <n>` | `-16` | Loudness; -16 is what the explainer-clip engine uses. Write `--lufs=-18` with the `=` |
| `--denoise <dB>` | `100` | Limit on noise reduction. Lower (12 to 24) keeps more room and sounds less processed |
| `--pause <dB>` | `18` | How much softer clicks, breaths and noise between phrases become. `0` is off |
| `--eq <0..1>` | `0.7` | How far the tone moves towards the target. `0` is off |
| `--basic` | off | ffmpeg's denoiser instead of DeepFilterNet |
| `--update` | off | Only recordings that have no output yet, or are newer than it |
| `--force` | off | Replace existing output |

Without `-o` the result is `<name>-master.wav` next to the source. From a folder called `raw/` it goes to the folder above, under the same name. A recording is never overwritten.

## Windows (x64)

Not tested yet; `--setup` does not work there, so the user sets it up once by hand. Do not install anything without asking.

1. Node.js 22 or newer and ffmpeg: `winget install OpenJS.NodeJS.LTS Gyan.FFmpeg`
2. Download `deep-filter-0.5.6-x86_64-pc-windows-msvc.exe` (27 MB) from the [DeepFilterNet 0.5.6 release](https://github.com/Rikorose/DeepFilterNet/releases/tag/v0.5.6) and put it in a permanent folder. Windows may warn about an unknown publisher.
3. Point the script to it, with the real path, and open a new terminal: `setx DEEP_FILTER "C:\Tools\deep-filter-0.5.6-x86_64-pc-windows-msvc.exe"`

After that the commands and options are the same. If DeepFilterNet does not run, `--basic` needs only Node.js and ffmpeg. On the first run, check that `length` is equal before and after, and let the user listen with `--ab`.

## For an explainer-clip

1. The raw recordings go in `<clip-folder>/stem/<lang>/raw/scene-01.m4a`, and so on.
2. `node <this-skill>/scripts/master.mjs <clip-folder>/stem/<lang>/raw --update` writes `stem/<lang>/scene-01.wav`, and so on. Process all scenes of a clip with the same options, so they sound alike; to change the options, run all of them again with `--force`.
3. If `stem/<lang>/` also holds an older `scene-01.m4a`, the build ignores it as long as the scene has a recording in `raw/`.
4. Build the clip as usual. This skill leaves all silences alone; the engine itself trims the silence before the first and after the last word of each scene, never the pauses in between.

## The chain

1. High-pass at 70 Hz against rumble, and a working level for the denoiser.
2. DeepFilterNet 3: noise, hum, some of the room.
3. Pauses: whatever lies outside speech (clicks, breaths, hiss) goes down 18 dB with fades. The pause keeps its length.
4. Equalizer: the spectrum of the speech is measured and moved towards a target curve, at most 5 dB per octave band. Then a light de-esser.
5. Compression in two gentle steps, first the phrases, then the peaks.
6. Loudness to -16 LUFS with a true-peak limiter. Output: 48 kHz, 24-bit, mono wav.

## Check the result

You cannot hear the result, so judge the report and let the user listen.

- `length` must be equal before and after, and `loudness` within 0.5 of the target.
- `speech above pauses` should go up. Below 20 dB in the original means a noisy recording.
- Pass on every `WARNING`. Clipping is not repairable: advise a new recording.
- For a first recording in a new room or with a new device, use `--ab` and ask the user to listen before processing the rest.

What to change after listening:

| The user hears | Try |
|---|---|
| Watery, metallic or lispy voice | `--denoise 18`, then `12` |
| Pauses too dead, or the start or end of a word fades | `--pause 8`, or `0` |
| Clicks or breaths still audible between phrases | `--pause 30` |
| Voice too bright or too thin, no longer like them | `--eq 0.3` |

Clicks and breaths in the middle of a phrase stay, because removing them would damage words. Strong echo stays partly audible too: unlike Adobe Podcast, this chain filters the recording and does not generate a new voice. The remedy is at the source: 15 to 20 cm from the microphone, slightly to the side, in a room with soft furnishings, and a second of silence before and after. In Voice Memos, set Audio Quality to Lossless.
