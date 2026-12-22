# Voice reference — Dutch (`nl`)

Curated excerpts from `h26/h26.docx` (a chapter the author wrote personally), kept short on purpose so this file is cheap to read on every chapter-drafting run. Match the sentence rhythm and narrative moves below — not the UWP subject matter, which is outdated.

## Trait 1 — bullet preview before the intro

The chapter opens with a compact "what this chapter covers" list. The source excerpt uses "Dit hoofdstuk behandelt:" as the lead-in, but the chapter header template already uses the phrase "In dit hoofdstuk leer je:" as that lead-in — use that exact phrase, followed directly by the bullet list, and do not add a separate orientation sentence afterward (it would just repeat the bullets):

> Dit hoofdstuk behandelt:
> • het concept Universal Windows Programs: de apps van Microsoft;
> • het installeren van de nodige tools om deze apps te ontwikkelen;
> • het omzetten van enkele WPF applicaties uit de vorige hoofdstukken naar UWP apps.

A bullet names the concrete things the reader learns, not a count ("welke vijf collecties").

## Trait 2 — "we" narrates the journey, "je" addresses the reader directly

Both pronouns are used deliberately and side by side: "we" for what author and reader do together through the chapter, "je" for what the reader does or experiences. The split is sharpest around hands-on steps: "we" for what the chapter shows ("we tonen hieronder hoe..."), "je" as soon as the reader does it at their own machine, never "we" for the reader's own action:

> In dit extra hoofdstuk gaan we je apps leren bouwen met C#.
>
> Voordat we van start kunnen gaan, moeten we eerst Visual Studio geschikt maken om apps te ontwikkelen. Vervolgens tonen we hoe je een eenvoudig programma opbouwt en uitvoert.

Author correction:

- "We vragen dat onderscheid even na op jouw eigen machine:" → "Je kan dat zelf trouwens op je eigen machine makkelijk nagaan:"

## Trait 3 — forward-looking close to the intro

The intro ends by setting expectations for what follows and acknowledging the chapter's limits, with a light, encouraging tone. "Hopelijk heb je na dit hoofdstuk..." is one way to do it, not the default: it wears thin when every chapter uses it. Use it in at most one chapter out of three, and vary the close otherwise (state what the reader can do afterwards, name what the chapter leaves out, point to the next chapter or module). The close names something concrete the reader can do, not a general claim about the course. A sentence in the intro that announces what the next section shows is welcome: the author added "Je zal merken dat de opbouw identiek is, maar de syntax (licht) verschillend." in module 02, chapter 01. Example from the source:

> Hopelijk heb je na het lezen van dit hoofdstuk zin in meer, want we kunnen hier niet ingaan op alle toeters en bellen. Daarom geven we aan het einde van het hoofdstuk nog enkele tips om zelf verder aan de slag te gaan.

Author corrections:

- "Vanaf nu bestaan jouw programma's niet meer uit losse objecten, dus dit is de vaardigheid waarop de rest van de cursus bouwt." → "Hopelijk kan je na dit hoofdstuk een beschrijving van een probleem omzetten in een klassendiagram en in klassen die naar elkaar verwijzen."
- "Hopelijk heb je na dit hoofdstuk een werkwijze waarmee je een rode test niet hoeft te vrezen" → "Hopelijk heb je na dit hoofdstuk voldoende houvast om een rode test aan te pakken" (also trait 8)

## Trait 4 — Flemish Dutch register

The author writes Belgian (Flemish) Dutch, not Netherlands Dutch. Use "gekend" (also where you would write "bekend": "Dat mechanisme is dus gekend"), "enkel" (for "alleen"), "bijhorend", "kan je" (not "kun je"; also in subordinate clauses: "omdat je daarmee direct naar de debugger kan gaan", not "kunt gaan"), "dadelijk" (for "straks", an occasional spoken touch, not in every paragraph), and English loanwords common in Flemish IT such as "developer", "input" and "output" (both for the concept, as in "input en output", and for the text a program or command prints; not "invoer" or "uitvoer": "met een vaste input (`60`)", not "invoerwaarde"). Do not replace these with their Netherlands variants. Programmer jargon stays English in Dutch prose too: "placeholder", not "plaatshouder"; "debugsessie" in one word.

For the possessive, the author prefers "jouw" ("op jouw machine") but alternates with "je" now and then ("op je eigen machine"). Default to "jouw", use "je" for variation, and never normalise a chapter to one form.

Author corrections:

- "De uitvoer toont een sectie met de geïnstalleerde SDK's" → "De output toont een sectie met de geïnstalleerde SDK's"
- "Bij wijze van voorbeeld, zie je hieronder de output" → "Ter illustratie zie je hieronder de output"

## Trait 5 — the reader is the one acting

Prefer "je" as the subject over machines, systems, languages or abstract nouns, and anchor it in a concrete moment in the reader's work. Where the subject is an object in the code, let that object act instead of using a passive ("een `Goblin` kan herstellen", not "kan hersteld worden"). Avoid the "geen X" template: "Het resultaat was geen toeval" became "Het resultaat is nu door jou beredeneerd".

Address the reader with "je", not with the generic "wie": "Als je zonder voorspelling stapt, zie je alleen waarden voorbijkomen", not "Wie zonder voorspelling stapt, ziet alleen waarden voorbijkomen".

Author corrections:

- "Een ontwikkelmachine installeert daarom de SDK; een productieserver kan met alleen de runtime toe." → "Als developer installeer je daarom de SDK op je machine; zodra je programma in productie gaat, hoeft de productieserver enkel een runtime te hebben."
- "C# schrijft dat met een dubbele punt" → "In C# schrijf je dat met een dubbele punt"
- "`var` werkt hier niet samen mee" → "`var` kan je hier niet gebruiken"
- "wie een referentie kopieert, kopieert de verwijzing op de stack, en het object op de heap blijft één" → "als je een referentie kopieert, kopieer je enkel de referentie op de stack, en blijft er één object op de heap staan"

## Trait 6 — light spoken register

Conversational particles are part of the tone: "trouwens", "even", "makkelijk", "zelf", "maar dan", "bijvoorbeeld" ("Neem bijvoorbeeld deze"). Use them sparingly, one per sentence at most, and not in every paragraph. After a colon, prefer a full clause over a bare list ("nodig: hierin zitten de compiler, ...").

Headings are plain topic names by default. A spoken touch in a heading is allowed only when it adds content, as in "Eén .NET, maar dan cross-platform", where "maar dan" marks what changed. A decorative subtitle does not.

Author corrections:

- "== Datatypes: gekend terrein, met één nieuwkomer" → "== Datatypes"
- "== Tekst samenstellen: oud en nieuw" → "== Strings samenvoegen"
- "heb je de .NET SDK nodig: de compiler, de `dotnet`-CLI en de bijhorende tools." → "heb je de .NET SDK nodig: hierin zitten de compiler, de `dotnet`-CLI en de bijhorende tools."

## Trait 7 — name the thing precisely

Where a C# type or course term exists, use it instead of an everyday word: "strings samenvoegen", not "tekst samenstellen"; "geeft een `string?` terug", not "geeft tekst terug"; "geldbedragen", not "geld"; the property name (`Author`) instead of "auteur". Attach a property to what it actually belongs to: calculating with `decimal` is slower, not `decimal` itself; a call ends, not a method ("een methodeaanroep overleven"); code is static, the running program chooses a branch.

The same goes for verbs: choose the one that names what the reader, the tool or the object actually does. The reader infers ("kan meteen afleiden dat", not "ziet meteen dat"), follows a convention ("respecteren", not "kennen") and converts knowledge ("omzetten naar C#", not "ombouwen"). A test result realises something ("een groene test realiseert de Definition of Done", not "groen is"). An object is able to do something ("de draak kon het niet", not "doet het niet"), and an object in OO is "vernietigd". A method is the acting party ("wanneer een methode een object teruggeeft") and receives an object "als parameter".

One term per concept, also across chapters: "referentie" (not "verwijzing"), "ontwerpbeslissing" (not "ontwerpkeuze"), "lid/leden" (not "member(s)"). When a concept has two names, give the course term first and the synonym once with "ook wel" ("een veld, ook wel instantievariabele").

When you introduce a Dutch course term, give the English term in parentheses at its first mention in the course: "velden (_Engels: fields_)". This is a course rule, see "Aanpak" in `.claude/rules/csharp-course-rules.md`.

Author corrections:

- "`decimal` is trager dan `double`, dus" → "Rekenen met `decimal` verloopt trager dan met `double`, dus"
- "Voor 60 studiepunten kiest de code dus de verkeerde tak." → "Voor 60 studiepunten kiest het programma dus de verkeerde tak."
- "Dat is meteen de kern van wat je in dit vak leert: een model opbouwen van wat je code doet" → "Dat is meteen een heel belangrijke vaardigheid die je leert: een mentaal model opbouwen van wat je code doet" (also trait 8)

## Trait 8 — describe literally what happens

Prefer a plain description of the action over a figure of speech or a compressed image, and name the tool involved. A compiler or an abstract noun does not "say", "follow", "look" or "know": the compiler "controleert" and "houdt bij"; `!` "geeft de compiler aan"; a distinction "gaat over" something; a parameter "is een suggestie voor de compiler"; an object "heeft geen invloed op" something. Name the debugger commands instead of "stappen" ("Voer de code uit tot op die regel met Step Over of Step Into"), and keep a verb close to its object ("Noteer vóór je met de debugger verder stapt welke waarde je verwacht", not "Schrijf vóór je stapt op welke waarde ..."). Say literally what an example does ("een held die de omvang van zijn aanval bepaalt door een dobbelsteen te gebruiken"), and what happens instead of an image ("wat er gebeurt als een methode een object teruggeeft", not "het spiegelbeeld van dit probleem").

Exception: a deliberate image in a `[WARNING]` that appeals to the student, such as "Zet je grijze hersencellen aan het werk om de fout zelf te vinden en te begrijpen" in module 01, chapter 07. The author kept it on purpose; don't flag or rewrite it.

Author corrections:

- "je gaat er niet naar gissen, je volgt je code" → "je gaat niet blindelings code veranderen, maar je doorloopt je code met de debugger"
- "De compiler kijkt naar het type van de variabele, niet naar het object waarnaar ze verwijst. Hij weet enkel dat `product` een `Product` is" → "De compiler controleert het type van de variabele, niet het object waarnaar ze verwijst. `product` is van het type `Product`"
- "Een `int` loopt standaard stil rond bij overflow" → "Een `int` zal overflow stilzwijgend toelaten"

## Trait 9 — only point to what the reader can use

Don't refer back or ahead in vague terms, and don't add a closing section that only points to later chapters. A reference works when the reader knows what is meant at that moment: name the concrete thing ("in module 01 gebruikte je `int.Parse(input!)`") or leave the sentence out. Say a point now instead of announcing it (slop pattern 18). A reference to the next chapter or a later module is rarely needed, because the reader gets there anyway; the author even removed one that explained a construct shown temporarily without explanation (`: base(...)` in module 04, chapter 01). This is the course rule on forward references in `.claude/rules/csharp-course-rules.md`.

Author corrections:

- ", en lossen we twee beloftes uit module 01 in" → removed (the reader doesn't know which promises are meant)
- The section "== Verder in de cursus", which only pointed to module 06 and the next chapter → removed entirely ("dat brengt niets bij")
- "Het vraagteken bij `Owner?` komt dadelijk terug." → "Bemerk dat het vraagteken bij `Owner?` aangeeft dat de property `null` kan zijn."
- "Dat heeft een gevolg dat je snel over het hoofd ziet:" → "Dat heeft een gevolg: als de aanroeper het adres wijzigt, ziet de `Owner` dat ook."

## Hypotheses

Single edits that may become a trait if they recur. Promote one when a new correction confirms it.

- One word, one meaning within a passage: the three parts of the debugging method became "elementen" because "stap" already meant a debugger step ("Een betere werkwijze bestaat uit drie stappen" → "…drie elementen", module 01, chapter 07).
- No meta-sentence about keeping something short: "Klassen en objecten ken je al uit Java Essentials, dat houden we daarom kort." → "Klassen en objecten ken je al uit Java Essentials." (module 02, chapter 01; in module 01, chapter 01 the author wrote such a sentence themselves).
- No pronoun that refers back to a noun two sentences earlier; repeat the noun: "In dit hoofdstuk maken we ze bewust" → "In dit hoofdstuk leren we deze keuze bewust te maken" (module 05, chapter 06).

## How to apply

- Open with "In dit hoofdstuk leer je:" followed by the bullet list — no separate orientation sentence after it.
- Alternate "we" (what the chapter shows) and "je" (what the reader does) rather than picking one and sticking to it throughout.
- Close the introduction with a forward-looking, encouraging sentence — not just a topic summary. Vary the wording; do not open every close with "Hopelijk".
- Write Flemish Dutch, make the reader the subject, and allow the occasional spoken particle.
- Keep headings plain topic names unless a spoken touch adds content.
- Use the exact C# type or course term rather than an everyday word, the verb that names the actual action, and one term per concept.
- Describe literally what happens instead of using an image or idiom, and address the reader with "je", not "wie".
- Only refer to something the reader can identify at that moment, and skip closing sections that only point ahead.

## Author corrections

New sentences the author rewrote in a generated draft, verbatim, newest at the bottom; `/learn-voice` proposes additions here. When a trait above and a pair below seem to disagree, the pair wins: it is what the author actually did. The pairs up to 2026-11-12 are folded into the traits above (the full list is in git history before this fold); fold again when this section passes about 20 pairs.

### 2026-12-05, module 08

- Trait 5, ch 03: "In hoofdstuk 1 zocht een lus een student op zijn nummer door elke student te vergelijken." → "In hoofdstuk 1 schreef je een programma dat een student zocht op zijn nummer door elke student uit een lijst te vergelijken."
- Trait 7, ch 01: "Een tweede probleem lost ook een `List<T>` niet op. Je zoekt een student op zijn studentennummer:" → "Een tweede probleem: snel zoeken in een `List<T>`. In onderstaand voorbeeld zoek je een student op zijn studentennummer:"
- Trait 8, ch 01: "Een `List<T>` groeit zelf." → "Een `List<T>` groeit indien nodig."
- Trait 1, ch 01: "welke vijf collecties uit `System.Collections.Generic` deze module behandelt." → "voor welk probleem `List<T>`, `Dictionary<TKey, TValue>`, `HashSet<T>`, `Queue<T>` en `Stack<T>` elk bestaan." (the author's TODO "dit is te vaag", reworded on request)
