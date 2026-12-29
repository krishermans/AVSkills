---
name: youtube-upload
description: Upload finished explainer clips to YouTube in every language, with title, description, thumbnail from the title slide, the right place in a per-language playlist, audience and visibility. Use whenever the user wants to publish, upload or put a clip (from a project with clip.mjs folders) on YouTube, or add clips to their YouTube playlists.
---

# youtube-upload

Uploads rendered clips of an `explainer-clip` project through the YouTube Data API v3. The script has no dependencies besides Node.js 22.

## What it does per clip and language

| Field | Value |
|---|---|
| Title | the number that `naam` starts with, then `titel` in that language (`02-03 From getter and setter to property`) |
| Description | `export const beschrijving = { <lang>: "..." }` in `clip.mjs` |
| Thumbnail | the title slide, rebuilt without the subtitle (`out/<lang>/thumbnail.png`) |
| Playlist | the one of that language; placed before the first video with a higher number |
| Audience, visibility | not made for kids, unlisted (both configurable) |
| Captions | none: the clips have subtitles burned in, so the `.srt` is not sent |

## Once

1. **Google Cloud project and sign-in**: follow [references/google-cloud-setup.md](references/google-cloud-setup.md). The user does these steps: creating projects, accepting terms and granting access are theirs, not yours.
2. **`youtube.config.json`** in the project folder:

```json
{
  "languages": {
    "nl": { "playlist": "My course (nl)" },
    "en": { "playlist": "My course (en)" }
  },
  "log": "youtube-log.json"
}
```

Optional: `privacy` (`unlisted`, `private`, `public`), `madeForKids`, `categoryId` (27 is Education), `title` (default `"{number} {title}"`), `channel` (channel title or handle; the script refuses another channel). The playlists must exist and use **manual** sorting.

## Upload

Run from the project folder, with `<skill>` the folder of this file:

```bash
node <skill>/scripts/upload.mjs plan clips/*/*/
node <skill>/scripts/upload.mjs upload clips/<group>/<clip>
```

1. Write missing `beschrijving` texts: two or three sentences about what the viewer learns, per language, written natively, in the author's voice if the project names one. Let the user read them.
2. Run `plan`. It changes nothing. Show the user titles, playlist positions, skipped clips and why.
3. Uploading publishes: do it only for what the user asked. For the first upload ever, do one clip in one language (`--lang=`), and let the user check it in YouTube Studio before the rest.
4. Commit the log file if the user commits: it prevents double uploads. If the project repository is public, the log exposes unlisted links; then add it to `.gitignore`.

## Good to know

- Clips without voice recordings in `stem/<lang>/` count as drafts and are skipped, as are videos older than `anim.js` or `clip.css`. `--force` overrides.
- A failed thumbnail or playlist step is retried by running `upload` again; the video is not sent twice.
- YouTube cannot replace a video file. `--replace` uploads a new video with a new link and swaps it in the playlist; the old one stays until the user deletes it. Old links break then.
- A change of title or description after the upload is not synchronised: edit it in YouTube Studio.
- Quota: 100 uploads per day per project.
