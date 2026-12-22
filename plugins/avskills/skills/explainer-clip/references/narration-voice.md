# Narration in the author's voice

The author reads the narration out loud, so it has to sound like something they would say.

## Find the voice

1. The project's `CLAUDE.md` names a voice: a skill (such as `kris-voice` in this plugin) or files. Load the skill, or read the files for each language of the clip.
2. Otherwise look for `voice/voice-<lang>.md` and `voice/slop-<lang>.md` in the project.
3. Neither: ask the author. `kris-voice` is Kris Hermans' personal voice; do not use it for someone else. Offer to set up `voice/voice-<lang>.md` from one or two texts the author wrote or spoke themselves: a handful of traits, each with a literal quote. Never derive a voice from AI text.

If the named voice cannot be found, say so. Do not silently go on without it. When you present the storyboard, say which voice you used.

## Check before showing the text

Per language, on the storyboard text and after every rewrite:

1. Read it as speech: one thought per sentence, in one breath, nothing that only works on paper.
2. Listen to the row: several sentences with the same length or opening sound like a list being read out.
3. Check it against the voice's own bans, patterns and corrections. Fix hits in text you just wrote. In text the author wrote or approved, report them and leave the sentence alone.

## When the author corrects the narration

Put their wording literally in `tekst` and update the hook words (`op(...)`) that changed. Do the same when a recording says something else than the script. Then propose the before/after pairs for the voice, following its own procedure if it has one. Write to the voice files only after approval.
