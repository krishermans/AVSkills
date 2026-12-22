---
name: hyperframes-kennisclip
description: Maak een kennisclip (liggende uitlegvideo, 1920x1080) met HyperFrames (HTML + CSS + GSAP, gerenderd naar mp4) in eender welk project, met de visuele woordenschat van de Kennisclip Generator. Beschrijft elke visualisatie (titel, opsomming, kerncijfer, prent die inkleurt, code die zich typt met omcirkeling en crash, geheugenbeeld, flowchart, tracetabel, voorspelvraag met timer, handgetekende schets, structuur met vallende blokken, weegschaal, reis van een pakket langs stations, personage dat onderbreekt) en de technieken erachter, met een startkit die meteen rendert. Gebruik dit bij elke vraag om met HyperFrames een kennisclip, uitlegfilmpje of geanimeerde uitleg te maken, een visualisatie daarvoor te kiezen of te bouwen, of een HyperFrames-compositie te debuggen. Voor Remotion of de hand-drawn Excalidraw-stijl: skill excalidraw-videoclip. Een clip die de student zelf bedient (stap voor stap, meerkeuzevragen, zonder stem): skill interactieve-kennisclip.
---

# Kennisclip met HyperFrames

HyperFrames rendert een gewone HTML-pagina frame per frame naar video. Een kennisclip is dus één
`index.html`: scènes als `<div>`'s met een begin en een duur, en één gepauzeerde GSAP-tijdlijn die
HyperFrames voor elk frame naar de juiste tijd zoekt (`seek`). Alles wat je in een browser kunt
tekenen, kan in beeld.

Deze skill is de draagbare versie van de motor van de **Kennisclip Generator**
(repo `timdams/kennisclip-generator`, map `server/`). Daar wordt de HTML gegenereerd uit een
`clip.json`; hier schrijf je ze zelf, of laat je een klein script ze schrijven. De look en de
bewegingen zijn dezelfde.

## 1. Eerst vragen

Stel in één AskUserQuestion wat je niet uit de vraag kunt afleiden:

1. **Stem**: geen stem (de tekst staat als ondertitel in beeld, leestempo), zelf ingesproken
   (mp3 per scène), of een AI-stem (ElevenLabs, betaald: vraag eerst toestemming).
2. **Accentkleur en fonts**: van de cursus of het project, anders de standaard (blauw, systeemfont).
3. **Bron**: welk bestand of welke sectie de clip uitlegt.

## 2. Werkwijze

1. **Script**: 4 tot 8 scènes, 1 tot 3 minuten. Per scène: wat de stem zegt (spreektaal, nooit
   code letterlijk voorlezen) en welke visualisatie het draagt. Kies uit de catalogus hieronder;
   wissel af, en laat de visualisatie het werk doen, niet de tekst.
2. **Kort voorleggen**: scènelijst met type en één zin per scène. Pas dan bouwen.
3. **Opzetten**: kopieer [assets/startkit/](assets/startkit/) naar de map van de clip, dan
   `npm install` en `npm run klaar` (kopieert GSAP lokaal). Zie [Startkit](#startkit).
4. **Bouwen**: scène per scène. HTML-opbouw en animatierecept per visualisatie in
   [references/visualisaties.md](references/visualisaties.md); de bouwstenen (pen die tekent,
   typen, scramble, camera, vlucht langs een boog, ...) in
   [references/technieken.md](references/technieken.md).
5. **Timing aan de stem hangen**: elke beweging valt op een woord. Zie [Timing](#timing).
6. **Nakijken**: `npm run check`, dan `npm run render` (draft), frames uithalen en bekijken
   (zie [Nakijken](#nakijken)). Pas daarna `npm run render:hoog`.

## 3. Catalogus van visualisaties

| Visualisatie | Wanneer | Kern van de animatie |
|---|---|---|
| **titel** | opening | kicker, grote titel, streep trekt zich, icoon of prent rechts |
| **opsomming** | 2 tot 4 kernpunten, samenvatting | punt verschijnt op zijn woord, is actief (ster in accent), vorige zakt naar grijs; op het einde weer allemaal even sterk |
| **kerncijfer** | één getal of woord dat moet blijven hangen | waarde springt op (back.out), label volgt |
| **beeld** | een metafoor of situatie | prent tekent zich (masker van links), eerst grijs, kleurt in op het kernwoord, trage zoom |
| **code** | code tonen en uitleggen | regels typen zich, regel licht op, token wordt omcirkeld, camera zoomt mee, ▶ en terminal; bij een crash rode kronkellijn, schok en flits |
| **geheugen** | variabelen, verwijzingen, arrays in het geheugen | variabelen links, blokken rechts, pijlen tekenen zich, waarde "rekent" (scramble) of vliegt van cel naar cel |
| **flowchart** | controleverloop (if, lussen) | knopen verschijnen, actieve knoop licht op, gevolgde pijl kleurt en een stip loopt erover |
| **tracetabel** | een lus stap voor stap | een kolom per variabele, een rij per ronde, cel krijgt nieuwe waarde |
| **naast code** | bij geheugen, flowchart, tracetabel: code links, paneel rechts | uitgevoerde regel licht op, ballon toont de evaluatie (`i < 5` → `3 < 5` → `true`) |
| **voorspel** | de kijker laten nadenken | vraag (en keuzes), timer met ring en aftellende cijfers in de stilte, dan het antwoord met vinkje |
| **schets** | begrippen en hun verbanden, handgetekend | rough.js-vormen tekenen zich trek na trek, tekst schrijft zich, lijnen na hun elementen, omcirkelen, arceren |
| **structuur** | opbouw of indeling (opleiding, architectuur, lagen) | groepen rollen uit, blokken vallen binnen (val, scheef, tik, zweef), accolades, pijlen met etiket, camerafocus op een groep |
| **weegschaal** | twee zaken afwegen | schommelt uit en komt tot rust op het woord van de uitspraak |
| **reis** | iets dat reist en onderweg verwerkt wordt (pakket door een netwerk, brief, keten) | vracht in lagen reist over lijnen, inzoomen op een station (stapel niveaus, tabel), lagen erbij of eraf, velden wijzigen, kopieën verspreiden |
| **personage** | een mascotte zegt iets | figuur komt op en ademt, ballon met typende bollen, dan tekst teken per teken |
| **onderbreking** | in elke scène: een student onderbreekt met een vraag | waas over de scène, personage schuift in, ballon, verteller antwoordt na de pauze |
| **sticker** | in elke scène: één icoon dat een woord kracht bijzet | springt rechtsboven in met een draai |

Vuistregels voor de keuze:
- **Eén idee per scène.** Twee visualisaties naast elkaar enkel als ze hetzelfde tonen (code + paneel).
- Een **voorspelvraag** halverwege houdt de kijker wakker; geef de stem dan een vraag en zwijg.
- **Opsomming** is voor het einde (samenvatting) of als het echt een lijst is; niet als standaard.
- Code? Laat ze **lopen** (geheugen, flowchart, tracetabel) in plaats van ze te beschrijven.
- Een clip eindigt op wat moet blijven hangen: kerncijfer of opsomming.

## 4. De compositie

```html
<div id="root" data-composition-id="main" data-start="0" data-duration="36.5" data-width="1920" data-height="1080">
  <div id="s0" class="clip scene scene-titel" data-start="0" data-duration="4.95" data-track-index="0">...</div>
  <div id="s1" class="clip scene scene-code"  data-start="4.5" data-duration="9.45" data-track-index="3">...</div>
  <div id="ondertitels" class="clip ondertitels" data-start="0" data-duration="36.5" data-track-index="1">...</div>
  <audio id="stem0" src="stem/s0.mp3" data-start="0.3" data-duration="3.8" data-volume="1"></audio>
</div>
<script>
  window.__timelines = window.__timelines || {};
  const tl = gsap.timeline({ paused: true });
  // ... alle tweens met absolute tijden ...
  tl.set({}, {}, 36.5);                 // tijdlijn even lang als de clip
  window.__timelines["main"] = tl;      // HyperFrames zoekt deze tijdlijn
</script>
```

- Elke scène is een `.clip` met `data-start` en `data-duration` (seconden). HyperFrames toont haar
  enkel binnen dat venster.
- **Overgang**: elke scène behalve de laatste duurt 0.45 s langer, zodat de volgende over haar heen
  komt. Overlappende clips mogen niet op dezelfde track: wissel scènes af tussen track 0 en 3;
  1 en 2 zijn ondertitels en voortgangsbalk.
- `<audio>` met `data-start`, `data-duration`, `data-volume` (en `data-playback-start` om later in
  het bestand te beginnen). Geluidseffecten net na hun woord, minstens 2 s uit elkaar.
- Stijl: [assets/startkit/motor.css](assets/startkit/motor.css) is de stylesheet van de motor, met
  alle klassen uit deze skill. Huisstijl in `thema.css` door enkel variabelen te overschrijven
  (`--accent`, `--accent-donker`, `--accent-licht`, `--font-titel`, `--font-tekst`, `--font-code`,
  `--font-hand`, `--code-*`, `--laag-*`). Scène-layout: `.scene` heeft padding `110px 150px 200px`
  (onderaan ruimte voor ondertitels).
- Lint-waarschuwingen `nested_structure_needs_subcomposition` mag je negeren; de motor werkt zo.

## 5. Gouden regels (anders loopt de render fout)

1. **Seek-veilig.** HyperFrames springt naar willekeurige tijden en rendert met meerdere workers.
   Enkel `tl.fromTo` en `tl.set` op absolute tijden. Geen `Date.now()`, `Math.random()`,
   `requestAnimationFrame`, CSS-animaties of `tl.to` zonder gekende beginstand. Iets
   willekeurigs? Vaste seed (zie scramble en rough.js in technieken).
2. **`immediateRender:false`** op elke tween die niet de eerste is op dat element. De eerste
   `fromTo` zet de beginstand meteen; doen latere dat ook, dan wint de laatste en staat alles fout
   bij de start. De startkit heeft er `later(sel, van, naar, t)` voor.
3. **Geen inline `transform`** op elementen die GSAP beweegt (lint: `gsap_css_transform_conflict`).
   Beginstand met `tl.set(...)` op tijd 0. Inline `opacity:0` mag wel.
4. **Geen netwerk.** GSAP, plugins, fonts, beelden en audio staan lokaal naast `index.html`.
   Nooit een CDN of Google Fonts-URL. Fonts als lokaal bestand met `@font-face`.
5. **Geen GSAP-plugins die toeval gebruiken** (ScrambleTextPlugin). MotionPathPlugin mag.
6. **SVG-lijn die zich tekent**: `pathLength="1"`, `stroke-dasharray:1`, tween `strokeDashoffset`
   van 1 naar 0 met **`autoRound:false`** (anders springt hij). Geen
   `vector-effect:non-scaling-stroke` (Chrome negeert dan `pathLength`). Geef een viewBox de echte
   verhouding van het element.
7. **Lay-out vooraf berekenen.** Posities van knopen, blokken en pijlen bereken je in JS bij het
   laden (dagre, vaste maten), niet met CSS-animaties. Zo kloppen pijlen altijd.
8. **Windows**: render in een korte map (padlimiet 260 tekens). Gebruik de headless Chrome van
   HyperFrames (`npx hyperframes browser ensure`), geen gewone `chrome.exe` in
   `HYPERFRAMES_BROWSER_PATH`. Commentaar met een `<audio>`-tag erin leest de lint ook.

## Timing

Alles hangt aan woorden. Per scène heb je een lijst `{ w, start, eind }` (seconden vanaf de clip):

- **Zonder stem**: schat 2 woorden per seconde (leestempo) en toon de zin als ondertitel.
- **Met stem**: 2.5 woorden per seconde als schatting tot de mp3 er is. ElevenLabs
  `/v1/text-to-speech/{voice}/with-timestamps` geeft per teken een tijd: groepeer tot woorden.
  Cache op een hash van tekst + voice + model; genereer nooit opnieuw zonder reden.
  Standaardmodel: `eleven_v4_turbo`. Het klinkt even goed als `eleven_v4` en is pak goedkoper.

Scèneduur = 0.3 s inloop + stemduur + eventuele pauze (denktijd, onderbreking) + 0.5 s uitloop,
minstens 2.5 s (titel 3.2 s). Een beweging die "op een woord" valt, start op `start` van dat woord;
vind je het woord niet, verdeel dan de stappen gelijk over de scène. Zoek bij herhaalde woorden pas
na het vorige stapmoment. Wat moet staan voor de stem erover praat (een getypte regel), plan je
terug vanaf dat woord.

Ondertitels: met stem korte stukjes (hooguit 7 woorden, knippen op zinseinde of komma) met het
gesproken woord onderlijnd; zonder stem een hele zin tegelijk, groter. Schrijf ook een `.srt`.

## Startkit

[assets/startkit/](assets/startkit/) rendert zoals ze is (36 s, vijf scènes: titel, opsomming,
code, weegschaal, kerncijfer, met ondertitels en voortgangsbalk).

```bash
npm install
npm run klaar          # gsap.min.js en MotionPathPlugin.min.js naast index.html
npm run check          # hyperframes lint
npx hyperframes preview  # studio in de browser, scrubben door de tijdlijn
npm run render         # draft naar out/clip.mp4
```

De tijden staan enkel in de HTML (`data-start`, `data-duration`, `data-t` per stap, `data-van`
en `data-tot` per ondertitel); het script leest ze. Bouw verder door scènes toe te voegen en per
scène een blok animatie te schrijven met de recepten uit de referenties. Wordt de clip groot of
komen er meer clips, schrijf dan een klein Node-script dat `index.html` genereert uit een JSON met
scènes, zoals de Kennisclip Generator doet (`server/compositie.ts`).

## Nakijken

```bash
for t in 3 12 20 30; do ffmpeg -loglevel error -y -ss $t -i out/clip.mp4 -frames:v 1 -vf scale=960:-2 f$t.jpg; done
```

Bekijk de frames met Read: tekst die afgesneden is of over elkaar staat, iets dat te vroeg of te
laat verschijnt, lijnen die al half zichtbaar zijn voor ze getekend worden. Kies tijden net na een
stap en net voor een scènewissel. `npx hyperframes snapshot` en `inspect` kunnen ook.

Kijk bij een codescène met uitvoer de scène met de **meeste uitvoerregels** en elke **foutmelding** na.
Passen code en terminal niet samen, dan krimpt de terminal; zonder `overflow: hidden` op `.uitregels`
schuiven de regels dan over de kopbalk "UITVOER" of "FOUT". De startkit knipt nu de bovenste regels weg
en laat een terminal met een fout niet krimpen. Reken bij de codegrootte een regel die afbreekt (een
compilerfout van 90 tekens is twee regels in 1620 px) als meerdere regels. Beide gemeld door een
student bij de kennisclips van Zie Scherp Scherper (H6).

## Waar het origineel staat

Elk recept komt uit de Kennisclip Generator. Zit je vast of wil je de volledige versie, lees daar:
`server/compositie.ts` (titel, beeld, code, geheugen, flowchart, tracetabel, voorspel, kerncijfer,
personage, opsomming, onderbreking, ondertitels, geluid), `server/schets.ts`,
`server/structuur.ts`, `server/weegschaal.ts`, `server/reis.ts`, `server/sjablonen/motor.css` en
het schema van elke scène in `server/schema.ts`.
