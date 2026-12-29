# AVSkills

Skills for Claude Code around audio and video. Each skill lives in `plugins/avskills/skills/<name>/`.

## Skills

| Skill | What it does |
|---|---|
| [`explainer-clip`](plugins/avskills/skills/explainer-clip/SKILL.md) | Short explainer videos (1920x1080, about 2.5 minutes, 5 at most) from source material, in several languages: storyboard, build per language, subtitles, narration script, optional voice recordings and screen recordings (cut to the voice, with zoom, click highlights and frames), render to mp4. Animations hang on spoken words. Narration follows your own voice files if you have them. |
| [`voice-master`](plugins/avskills/skills/voice-master/SKILL.md) | Turns raw voice recordings (Voice Memos, phone, laptop) into clean narration at podcast level: noise, clicks between phrases, tone, compression, loudness. Runs locally, never changes the timing, and fits straight into `explainer-clip`. |
| [`youtube-upload`](plugins/avskills/skills/youtube-upload/SKILL.md) | Uploads finished clips to YouTube in every language: title, description, thumbnail, place in the playlist, audience and visibility. Uses your own Google Cloud project ([setup](plugins/avskills/skills/youtube-upload/references/google-cloud-setup.md)). |
| [`kris-voice`](plugins/avskills/skills/kris-voice/SKILL.md) | Kris Hermans' own voice in Dutch and English, written and spoken, with the AI patterns to avoid. Personal: use it as an example for your own voice files. |

More skills for audio and video processing will follow.

## Install

In Claude Code:

```
/plugin marketplace add krishermans/AVSkills
/plugin install avskills@avskills
```

Then ask for what you want ("make an explainer clip of chapter 3") or run the skill by name. The skill sets up each project itself (`scripts/init.mjs`); you need Node.js 22 or newer and ffmpeg on your machine.

## Origin

`explainer-clip` builds on the HyperFrames engine of [TimsSkills](https://github.com/timdams/TimsSkills) by Tim Dams (MIT). His reference documents are included unchanged, and the engine files that derive from his are marked in [NOTICE.md](NOTICE.md). AVSkills is an independent project and is not affiliated with or endorsed by Tim Dams.

## Licence

MIT, see [LICENSE](LICENSE). Third-party parts keep their own licences ([NOTICE.md](NOTICE.md)).
