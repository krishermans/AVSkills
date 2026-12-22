# Slop checklist — English (`en`)

Patterns that make a chapter read as generic AI text. Distilled from `humanizer` (softaworks/agent-toolkit), `writing-clearly-and-concisely` (Strunk) and `no-ai-slop` (petergyang, MIT), filtered for course text. This list only catches defaults: `voice-en.md` and `.claude/rules/course-authoring.md` win when they disagree with it (see "Allowed in this course").

## Hard bans — apply while drafting

- Curly quotes (' ' " "): use straight quotes. Em dashes (—): use a comma, colon, parentheses or a new sentence. Do not swap in an en dash (–) as a workaround.
- Announcing the text instead of teaching: "In this section we will discuss...", "Why this is important:" (also as a heading: "Why this matters"), "Let's dive in", "Let's get started".
- Chatbot residue: "I hope this helps", "Great question", "Of course!", "Feel free to...".
- "It's important to note that", "It's worth mentioning that", "Needless to say": delete and state the fact.
- "It's not X, it's Y" and "Not only X, but also Y" as a sentence template, also in the shortened form "That result was no coincidence: ..." → "You reasoned your way to that result: ...".
- Emojis, and title case in headings (`=== Creating a class`, not `=== Creating A Class`).

## Review checklist — reported by `/validate-chapter`, never auto-rewritten

1. **Puffed-up vocabulary**: crucial, pivotal, essential, key (as adjective), seamless, robust, powerful, leverage, enhance, foster, delve, intricate, landscape, testament, showcase, underscore, "plays a vital role", "in today's world".
2. **Copula avoidance**: "serves as", "acts as", "stands as", "represents" where "is" works. Not every verb that replaces "is" is a hit: "a green test fulfills the Definition of Done" is correct, because green is a test result and not a definition (voice trait 4).
3. **Empty -ing tails**: ", highlighting the importance of...", ", ensuring that...", ", making it ideal for...".
4. **Weasel sources**: "experts agree", "it is widely known", "many developers" without naming who or linking a source.
5. **Colon reveals and dramatic fragments**: "The result: faster code." "That's it. That's the trick."
6. **Forced triplets**: three adjectives or three nouns in a row where one or two carry the meaning.
7. **Synonym cycling**: method / function / routine for the same thing. Pick the course term and repeat it. The same for "reference" and "pointer": the course term is "reference". This also holds across chapters: "design choice" in one chapter and "design decision" in the next is cycling too (the Dutch author unified such a pair in module 03).
8. **Stacked hedging**: "could potentially", "might possibly", "generally tends to".
9. **Wordiness (Strunk)**: "in order to" → "to", "due to the fact that" → "because", "is able to" → "can", "at this point in time" → "now".
10. **Passive where the actor matters**: "An object is created by the constructor" → "The constructor creates an object".
11. **Vague over concrete**: "handles the data" → say what it does to which data. This includes figurative verbs for a compiler, type or name: "the compiler is promised", "the object has nothing to say about it", "a name that says the behavior" → "is a hint to the compiler", "has no influence on it", "a name that suggests the behavior" (Dutch author pairs, module 03).
12. **Bold-header lists**: "**Term:** explanation" bullets, and bold scattered over terms that are not being defined.
13. **Generic close**: "Now you're ready to build amazing apps!", "The possibilities are endless."
14. **Generic "whoever" where "you" works**: "Whoever steps without a prediction sees only values going by" → "If you step without a prediction, all you see is values going by" (voice trait 5). The same for "one" and "those who" when they stand for the reader. In the Dutch chapter the author called the equivalent ("wie") AI slop.
15. **Teasers**: a sentence that announces a point instead of making it. "This has a consequence you easily overlook:" or "we will come back to this question mark shortly" → state the consequence or the point right there (voice trait 7, only point to what the reader can use). Different from the hard ban on announcing a section: this is part of a sentence, not a section preview.

## Allowed in this course — do not flag

- **"We" narrating a concrete step** ("we'll add a constructor", "next we run the tests"). Only the meta-announcement of what a section will discuss is banned.
- **One forward-looking close at the end of the intro** (voice trait 3), provided it names something concrete: what comes next, or what the chapter leaves out. Not at the end of the chapter; `== Summary` holds facts only.
- **A three-item bullet preview** when the chapter really covers three topics. Pattern 6 applies to prose, not to that list.
- **Deliberate repetition for learning**: the `== Summary` list, a one-sentence recall of prior knowledge, restating a definition when a later section relies on it.
- **Bold on a term at the point where it is defined.**
- **Passive for what the debugger or Visual Studio does** (pattern 10): in descriptions of the tool's behavior, where the acting party is the IDE and not the student. Examples from module 01, chapter 07, which the author kept deliberately in the Dutch version: "The line is highlighted in yellow", "whatever just changed is highlighted in red". Pattern 10 still applies to passives where the actor is known and relevant (the constructor, the compiler).
- **"not only X, but also Y" as a deliberate contrast** (hard ban): when the sentence sets two concrete things against each other that the reader must tell apart, and that difference is the point. Example from module 01, chapter 07, which the author kept deliberately in both languages: "That way you find out not only *that* a result is wrong, but also *where* it goes wrong." The hard ban still applies to the template as filler or as dramatic build-up without a real contrast.
