# AVSkills

Public repo with Kris Hermans' Claude Code skills for audio and video. Language of skills and docs: English (clips themselves can be in any language).

## Layout

```
.claude-plugin/marketplace.json     marketplace "avskills"
plugins/avskills/                   the plugin
  .claude-plugin/plugin.json        raise `version` with every change, or updates do not arrive
  skills/<name>/SKILL.md            one folder per skill
LICENSE, NOTICE.md                  MIT for Kris; origin and third-party licences
```

## Rules

- **Attribution stays honest.** Material from TimsSkills is listed in `NOTICE.md` as verbatim, derived or inherited. When you copy or derive more, add it there and keep `LICENSE-TimsSkills.txt` with it. The files in `references/timsskills/` stay byte-identical to Tim's; compare before changing anything near them.
- **Public repo**: no PXL or other employer material (logos, house styles, internal documents), no keys. Themes for a specific organisation live in the project that uses them. Exception, chosen by Kris: his own voice files live in `skills/kris-voice/`, the central place for them. Keep confidential content out of the examples.
- **Fonts and images are local** and come with their licence text.
- A skill is tested by running it in a scratch project: `node scripts/init.mjs <dir>`, then build a clip with `node engine/clip.mjs <clip> <lang> stills`.

## Releasing a change

1. `claude plugin validate .` and `claude plugin validate ./plugins/avskills`
2. Raise `version` in `plugins/avskills/.claude-plugin/plugin.json` (and `engine/VERSION` when the engine changed)
3. Commit and push.
