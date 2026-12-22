# Voice reference — English (`en`)

There is no English sample chapter — the author has never written the course in English and is not a native speaker. This file states the same underlying traits found in `voice/voice-nl.md`, without verbatim excerpts (there is nothing to quote), plus one hard rule.

## Hard rule: write natively, don't translate

Do not draft in Dutch and translate, and do not carry over Dutch sentence structure, word order, or idiom. Write as a native English course author would. A reader should not be able to tell the source voice was Dutch. If a Dutch phrase or construction doesn't have a natural English equivalent, drop it and write the English sentence from scratch rather than translating it literally.

## Traits to carry over (in native English form)

1. **Bullet preview before the intro** — open with "In this chapter, you will learn:" (the "learn" is deliberate — it frames the bullets as the reader's learning achievement, not just a topic list) followed directly by the bullet list. Each bullet must read grammatically as a continuation of "you will learn" — start each one with "how to ..." (e.g. "how to write text to the console"), not a bare verb ("write text to the console"), since a bare verb after "learn:" doesn't read as correct English. Do not add a separate orientation sentence after the list — that would just repeat the bullets.
2. **Shared-journey narration alongside direct address** — use "we" for what author and reader work through together ("we'll set up...", "we'll build..."), and direct "you" for what the reader does or experiences. Mirror the Dutch we/je alternation rather than defaulting to one voice throughout.
3. **Forward-looking, encouraging close to the intro** — end the introduction by setting expectations for what's ahead, acknowledging the chapter's limits, in a light and encouraging tone — not a flat topic recap.
4. **Name the thing precisely** — where a C# type or course term exists, use it instead of an everyday word: "combining strings", not "combining text"; "returns a `string?`", not "returns text"; "amounts of money" where the Dutch author wrote "geldbedragen". Attach a property to what it actually belongs to: arithmetic with `decimal` is slower, not `decimal` itself. Likewise, code is static and doesn't choose: "the program picks the wrong branch", not "the code picks the wrong branch".

   The same goes for verbs: pick the one that names what the reader actually does or what the thing actually is. "You can see right away that" becomes "You can infer right away that" (the reader works it out); "you need to know it" (the order of `Assert.Equal`) becomes "you have to stick to it" (it is a convention you follow); "green is the Definition of Done" becomes "a green test fulfills the Definition of Done" (green is a test result, not a definition).

   Hypothesis, not yet a rule: one word, one meaning within a passage. In the debugging chapter "step" is both the debugger action and the parts of a method, so the Dutch author changed "three steps" to "three elements" (English: "three parts"). One edit so far; promote it to a rule if it recurs.
5. **The reader is the one acting** — make "you" the subject instead of a machine, a system, an abstract noun or a generic "whoever", and anchor it in a concrete moment in the reader's work. "Because it leads you straight into the debugger" becomes "because it lets you jump straight into the debugger"; "Whoever steps without a prediction sees only values going by" becomes "If you step without a prediction, all you see is values going by". Do not use "one", "whoever" or "those who" for the reader.
6. **Describe literally what happens** — prefer a plain description of the action over a figure of speech or a compressed image, and name the tool involved. "You don't guess, you follow your code" becomes "you don't change code blindly, you walk through your code with the debugger"; "you'll have a routine for the moment a test turns red" becomes "you'll know how to tackle a red test"; "you can run a test directly under the debugger" becomes "you can start a debug session straight from a failing test".

7. **Only point to what the reader can use** — don't refer back or ahead in vague terms, and don't add a closing section that only points to later chapters. A reference works when the reader knows what is meant at that moment: "and we pay off two promises from module 01" was dropped because the reader no longer knows which promises; name the concrete thing ("in module 01 you wrote `int.Parse(input!)`") or leave the sentence out. A section like "Further in the course" that only lists where the model returns adds nothing.

The numbers above are not the numbers in `voice-nl.md` (trait 7 here is trait 9 there). The Dutch traits that have no English counterpart (the Flemish register, trait 4 there, and the light spoken particles, trait 6 there) are left out on purpose. The examples come from module 01, chapter 07: the English sentences before and after the corrections the author made in the Dutch version. One "before" form is not an English sentence that was ever drafted: "Whoever steps without a prediction sees only values going by" is an English rendering of the Dutch "Wie zonder voorspelling stapt, ziet alleen waarden voorbijkomen". They illustrate the traits; they are not English written by the author.

## How to apply

- Draft directly in English against these traits; do not produce a Dutch draft first and translate it.
- Use American spelling: "behavior", not "behaviour".
- Keep sentences native in rhythm and idiom, even where that means restructuring rather than mirroring the Dutch version's sentence order.
- Use the exact C# type or course term, and the verb that names the actual action.
- Make the reader the subject ("you"), not "whoever" or a machine.
- Describe literally what happens and name the tool, instead of using an image or idiom.
- Only refer to something the reader can identify at that moment, and skip closing sections that only point ahead.
