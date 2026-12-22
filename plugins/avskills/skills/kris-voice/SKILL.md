---
name: kris-voice
description: Kris Hermans' own voice in Dutch (Flemish) and English, for written course text and for spoken text such as narration and voice-overs, with the AI-slop patterns to avoid. Use when writing or reviewing text that Kris will publish or read out loud, when a project's CLAUDE.md names this voice, or when Kris has corrected a text and the voice should learn from it ("leer van mijn correcties"). Not for other authors.
---

# kris-voice

The central place for Kris' voice. Other skills and projects refer to these files and do not keep their own copy.

## Files

| File in `references/` | What | Read for |
|---|---|---|
| `voice-nl.md`, `voice-en.md` | traits, register, corrections by the author | all text in that language |
| `slop-nl.md`, `slop-en.md` | patterns that read as AI text, and what is allowed anyway | all text in that language |
| `spoken.md` | how speech differs from writing | narration, voice-over, any text read out loud |

The voice and slop files were written for the course .NET Essentials. Paths and commands in them (`.claude/rules/...`, `/validate-chapter`, `docs/voice/`, `h26.docx`) belong to that course repository. Outside it, skip what depends on them.

## Write

1. Read the voice and slop file of the language, plus `spoken.md` for spoken text. Each language has its own files: never translate, and never carry examples over.
2. Write towards the traits. When rules disagree: the author's corrections win, then `spoken.md` (spoken text only), then `voice-<lang>.md`, then `slop-<lang>.md`.
3. Check your own text against the hard bans and the review checklist, and fix the hits the "Allowed" section does not cover.
4. In text the author wrote or approved, report hits and leave the sentences alone. Rewriting them flattens the voice.

## Learn from corrections

1. Compare the author's version with the draft. Keep edits about style; factual corrections and typos are not voice.
2. Propose, per edit: an example of an existing trait, a new slop pattern, an exception to a pattern, or a hypothesis. A new trait needs two edits that point the same way. If an edit contradicts a trait, ask.
3. Quote the pair literally, before → after, with date and source. A correction to spoken text goes in `spoken.md`, unless the author says it also holds for writing.
4. Write only what the author approves, in the AVSkills repository and not in an installed plugin copy, which the next update overwrites. This repository is public: leave out pairs that contain names of students or colleagues, or other confidential content.
