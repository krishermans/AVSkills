# Visualisaties: opbouw en animatie

Per visualisatie: wanneer, welke gegevens, de HTML (klassen uit `motor.css` van de startkit) en
het verloop in de tijd. De bewegingen zelf staan in [technieken.md](technieken.md).
`t0` = start van de scène, `t(woord)` = start van dat woord in de stem. Elke scène met een titel
begint met de kop (`.kop` met `.titel` en `.titel-streep`): kop binnen op t0 + 0.2, streep op t0 + 0.45.

Ids volgen een vast patroon: `s3` voor de scène, `s3-kop`, `s3-b0c2` (blok 0, cel 2). Zo vind je
alles terug vanuit de animatie.

## Inhoud

- [titel](#titel) · [opsomming](#opsomming) · [kerncijfer](#kerncijfer) · [beeld](#beeld)
- [code](#code) · [naast code](#naast-code-paneel-dat-de-code-doorloopt) · [geheugen](#geheugen) ·
  [flowchart](#flowchart) · [tracetabel](#tracetabel) · [voorspel](#voorspel)
- [schets](#schets) · [structuur](#structuur) · [weegschaal](#weegschaal) · [reis](#reis)
- [personage](#personage) · [onderbreking](#onderbreking) · [sticker](#sticker)

---

## titel

**Wanneer:** de eerste scène. Minstens 3.2 s.
**Gegevens:** kicker (vak · hoofdstuk), titel, ondertitel, optioneel icoon of prent.

```html
<div class="clip scene scene-titel" id="s0" ...>
  <div class="links" id="s0-links"><div class="kicker">Vak · Hoofdstuk</div><div class="titel">...</div>
    <div class="titel-streep"></div><div class="ondertitel">...</div></div>
  <div class="rechts"><img class="titel-icoon" id="s0-icoon" src="..."></div>   <!-- of een .beeldkaart -->
</div>
```

**Verloop:** `.links` binnen op t0 + 0.1; prent als kaart van rechts (`{opacity:0,x:40}`) op
t0 + 0.4 met de [prent-techniek](technieken.md#prent-die-zich-tekent-en-inkleurt); icoon ploppen op
t0 + 0.45 (t0 + 0.7 met prent). Een AI-prent krijgt een klein label "AI".

## opsomming

**Wanneer:** echte lijst of samenvatting op het einde. Hooguit 4 punten, kort, kernwoord vet.
**Gegevens:** per punt `tekst` (met `**vet**`), `opWoord`, optioneel `code` (kort stukje rechts) en `icoon`.

```html
<div class="punten">   <!-- met iconen: class="punten met-iconen" -->
  <div class="punt" id="s1-p0"><span class="pnr"><span class="ster">✱<span class="ster-aan" id="s1-p0-ster">✱</span></span>01</span>
    <span class="ptekst">Een array heeft een <b>vaste lengte</b></span><span class="pcode" id="s1-p0-code">new int[5]</span></div>
</div>
```

**Verloop:** elk punt op `t(opWoord) - 0.15`, minstens 0.5 s na het vorige. Punt `{opacity:0,y:24}`
binnen, ster draait in (`rotation:-90 → 0`, `back.out(2.2)`), code schuift 0.15 s later van rechts.
Op het volgende punt zakt het vorige naar `opacity:0.38` en dooft zijn ster: er is altijd één actief
punt. Is er na de laatste zin nog tijd, dan staan alle punten weer op 1 (samenvatting).
Geen `opWoord`? Neem de zin die de meeste woorden met het punt deelt.

## kerncijfer

**Wanneer:** één getal of woord dat moet blijven hangen. Vaak de slotscène.

```html
<div class="clip scene scene-kerncijfer" ...><div class="titel" id="s4-kop">Onthoud</div>
  <div class="kernrij"><img class="kern-icoon" id="s4-icoon"><div class="kernwaarde" id="s4-waarde">0</div></div>
  <div class="kernlabel" id="s4-label">is de index van het eerste element</div></div>
```

**Verloop:** scène springt binnen (`{scale:0.92}`, `back.out(1.5)`); waarde
`{opacity:0,scale:0.7}` → 1 op t0 + 0.35 (`back.out(1.6)`); icoon ploppen op t0 + 0.6; label op t0 + 0.8.

## beeld

**Wanneer:** een metafoor of situatie die je toont in plaats van vertelt (de keuken als
geheugen, een postbode). Prent 3:2, met twee of drie chips eronder.

```html
<div class="midden"><div class="beeldkaart" id="s2-kaart"><div class="raam"><img id="s2-img" src="img/s2.png"></div>
  <div class="chips"><span class="chip">stack</span><span class="chip">heap</span></div></div></div>
```

**Verloop:** kaart `{opacity:0,scale:0.96}` op t0 + 0.35; prent tekent zich met een masker
(1.8 s), in grijs; op `t(accentOpWoord)` kleurt ze in (0.9 s); de hele scène een trage zoom 1 → 1.08.
Zo verschijnt het accent pas als de stem het kernidee noemt. Laat de prentprompt daarom vragen om
een tekening met één kleuraccent op het kernidee.

## code

**Wanneer:** code tonen en één ding erin aanwijzen. Hooguit ±12 regels; spreektekst leest de code
nooit voor, maar zegt wat ze doet.
**Gegevens:** `bestand`, `regels`, `highlights` (`regel`, `opWoord`, optioneel `token`), optioneel
`uitvoer`, `fout` (`regel`, `token`, `opWoord`), `vanVorige` (bouwt verder op de vorige codescène).

```html
<div class="midden">
  <div class="camera" id="s2-cam"><div class="codeblok" id="s2-code" style="width:1300px;--code-px:34px">
    <div class="kopje"><span>Program.cs</span><span class="run" id="s2-run">▶</span></div>
    <div class="regels">
      <div class="coderegel" id="s2-r1"><div class="licht" id="s2-l1" style="opacity:0"></div>
        <div class="licht fout" id="s2-lf" style="opacity:0"></div>          <!-- enkel op de foutregel -->
        <span class="nr">1</span><span class="tekst"><span class="typ" id="s2-t1">...</span>
        <svg class="cirkel" ...></svg><svg class="kronkel" ...></svg></span></div>
    </div></div></div>
  <div class="terminal" id="s2-uit">   <!-- crash: class="terminal fout", kopbalk met waarschuwingsdriehoek en FOUT -->
    <div class="kopbalk"><span class="prompt">&gt;</span><span>UITVOER</span></div>
    <div class="uitregels"><div class="uitregel" id="s2-u0" style="opacity:0">15</div></div></div>
</div>
<div class="flits" id="s2-flits" style="opacity:0"></div>
```

Breedte van het codeblok en de lettergrootte volgen de langste regel (16 tot 34 px).

**Verloop:**
1. Codeblok `{opacity:0,y:24}` op t0 + 0.2. Scène zelf schuift van rechts (`{x:140}`).
2. **Typen** vanaf t0 + 0.55, regel na regel (24 tekens/s). Een regel met highlight moet af zijn
   vóór zijn woord: versnel de regels ervoor (tot 90 tekens/s). Regels uit de vorige scène staan er meteen.
3. **Markeren** op `t(opWoord)`: `.licht` aan (0.25 s), cirkel tekent zich 0.1 s later (0.5 s).
   Bij de volgende highlight gaan licht en cirkel uit (tenzij dezelfde regel).
4. **Camera** zoomt licht in (1.07) op elke gemarkeerde regel en schuift mee; zoomt uit 0.7 s voor
   de terminal komt of de scène eindigt.
5. **Uitvoeren**: ▶ ingedrukt (`scale 0.8`, kleur accent, terug), terminal `{opacity:0,y:30}`
   0.2 s later, uitvoerregels om de 0.22 s.
6. **Fout** (crash of compileerfout): op `t(fout.opWoord)` rode regel, kronkellijn (0.35 s),
   schok van het codeblok, rode flits (0.22 → 0 in 0.5 s), driehoek popt in en wiebelt. De
   terminal toont de foutmelding.

## naast code (paneel dat de code doorloopt)

**Wanneer:** bij geheugen, flowchart, tracetabel en voorspel: code links, paneel rechts, en elke
stap van het paneel hoort bij een uitgevoerde regel. Laat de regels leeg om de code van de vorige
codescène over te nemen.
**Gegevens per stap:** `opWoord`, `regel`, optioneel `evaluatie` (hooguit 4 stappen, bv.
`["bedrag > 100", "120 > 100", "true"]`) en `uitvoer` (wat het programma bij die stap toont).

```html
<div class="naast" style="top:..px;height:..px;width:..px">
  <div class="codeblok" id="s3-code"><div class="kopje">...</div><div class="regels">
    <div class="coderegel" id="s3-r4"><div class="gelopen" id="s3-g4" style="opacity:0"></div><div class="licht" id="s3-l4" style="opacity:0"></div>
      <span class="nr">4</span><span class="tekst">...</span>
      <div class="eval" id="s3-e2" style="left:calc(30px + 2.2em + 7ch);opacity:0">   <!-- class="eval boven" in de onderste helft -->
        <span id="s3-e2v0">i &lt; 5</span><span class="scr" ...>..</span><span id="s3-e2v1" style="opacity:0">3 &lt; 5</span>...<span class="waar">true</span></div></div>
  </div></div>
  <div class="terminal" id="s3-uit">...<div class="uitregel" id="s3-u0" style="display:none;opacity:0">..</div></div>
</div>
```

**Verloop:** code komt van links. Per stap springt de lichtbalk naar de regel; een regel die al
liep, blijft licht getint (`.gelopen`). Een evaluatie verschijnt als ballon onder de regel (boven
als de regel in de onderste helft staat) en rekent stap voor stap met [scramble](technieken.md#scramble-een-waarde-die-rekent);
`true` groen, `false` rood. Uitvoer verschijnt regel per regel (`display:block` + fade), hooguit 5
zichtbaar. Het paneel neemt de rechterhelft (`vlak`), de code de rest.

## geheugen

**Wanneer:** variabelen, verwijzingen, arrays, objecten: wat er in het geheugen gebeurt.
**Gegevens:** `variabelen` (≤4: `naam`, `waarde` of `wijst` naar een blok), `blokken` (≤3: `id`,
`label`, `waarden` ≤8 cellen), `stappen` met `actie`:
`toon` (variabele of blok verschijnt), `wijs` (pijl naar een blok), `zet` (cel of variabele krijgt
een waarde, optioneel `van` als ze gekopieerd wordt), `markeer` (cel omcirkeld), `lees` (enkel de regel).

```html
<div class="geheugen">
  <svg class="gh-pijlen" viewBox="0 0 1920 1080"><g id="s4-p0" style="opacity:0"><path class="lijn" pathLength="1" d="..."/><path class="kop" d="..."/></g></svg>
  <div class="gh-var" id="s4-v0" style="left:..;top:..;width:..;height:.."><span class="naam">a</span>
    <span class="vak"><span class="w" id="s4-v0v0">..</span><span class="bol" id="s4-v0-bol"></span></span></div>
  <div class="gh-blok" id="s4-b0" style="left:..;top:.."><div class="label">array in het geheugen</div><div class="cellen">
    <div class="cel" id="s4-b0c0"><span class="w" id="s4-b0c0v0">4</span><div class="ring" id="s4-b0c0-ring" style="opacity:0"></div><span class="idx">0</span></div>...</div></div>
  <div class="gh-vlieger" id="s4-f3" style="opacity:0">15</div>
</div>
```

Variabelen links, blokken rechts; posities en pijlpaden vooraf berekend in beeldpixels (pijl van de
bol in het vak naar de linkerrand van het blok, met een bocht).

**Verloop:** variabelen komen van links, blokken van onder (op hun `toon`-stap, anders gespreid bij
de start). Pijl: groep aan, lijn tekent zich (0.6 s), punt erna; de bol in het vak popt. `wijs`:
oude pijl weg, nieuwe tekent zich; wijst er niets meer naar een blok, dan vervaagt het (0.35:
onbereikbaar, "garbage"). `zet`: [waarde wisselen](technieken.md#waarde-wisselen-in-een-vakje) met
scramble, of een [vlucht](technieken.md#vlucht-langs-een-boog-motionpath) van bron naar doel bij een kopie.
`markeer`: ring `{opacity:0,scale:1.4}` → 1; de vorige ring gaat weg.

## flowchart

**Wanneer:** controleverloop: if/else, lussen, een algoritme.
**Gegevens:** `knopen` (≤10, `soort`: start, actie, keuze (ruit), invoer, uitvoer (parallellogram),
einde; tekst ≤6 woorden), `pijlen` (≤14, label "ja"/"nee"), `stappen`: `toon`, `actief` (knoop licht
op), `volg` (pijl van `van` naar `naar` kleurt en `naar` licht op), `lees`.

```html
<svg class="flowchart" style="left:..;top:..;width:..;height:.." viewBox="0 0 B H">
  <g class="fc-pijl" id="s5-fp0" style="opacity:0"><path class="lijn" pathLength="1" d=".."/><path class="kop" d=".."/>
    <g class="label"><rect .../><text ...>ja</text></g></g>
  <g class="fc-spoor" id="s5-fs0" style="opacity:0"><path class="lijn" pathLength="1" d=".."/><path class="kop" d=".." style="opacity:0"/></g>
  <g class="fc-knoop fc-keuze" id="s5-fk1" style="opacity:0"><polygon class="vorm" .../><polygon class="aan" id="s5-fa1" style="opacity:0" .../>
    <text class="fc-tekst code" ...>bedrag &gt; 100?</text></g>
  <circle class="fc-stip" id="s5-stip" r="13" style="opacity:0"/>
</svg>
```

Lay-out met [dagre](technieken.md#lay-out-met-dagre-schets-met-roughjs) (`rankdir:"TB"`), geschaald naar het vlak.
Tekst die op code lijkt (`<>=+-*/%()[]`) in het codefont. Pijlen snij je zelf af op een ruit.

**Verloop:** knopen `{opacity:0,scale:0.85}` op hun `toon`-stap (anders van boven naar onder,
kort na elkaar); een pijl tekent zich zodra beide knopen er zijn. `actief`: vorige `.aan` uit,
nieuwe aan, knoop pulst (1 → 1.07 → 1). `volg`: het spoor (dikke accentlijn) tekent zich over de
pijl, een [stip loopt mee](technieken.md#stip-die-een-pad-volgt), het vorige spoor zakt naar 0.35,
de aankomstknoop wordt actief.

## tracetabel

**Wanneer:** een lus ronde per ronde volgen.
**Gegevens:** `kolommen` (≤5: variabelen of voorwaarden, bv. `["i", "som", "i < 5"]`), `stappen`:
`rij` (nieuwe rij, `waarden` per kolom, `''` = nog niet gekend), `zet` (`kolom` van de laatste rij
krijgt `waarde`), `lees`.

```html
<div class="tt" id="s6-tt" style="left:..;top:..;font-size:..px">
  <div class="tt-kop"><div style="width:..;height:..">i</div>...</div>
  <div class="tt-raam" style="height:.."><div class="tt-rijen" id="s6-trs">
    <div class="tt-rij" id="s6-tr0" style="height:..;opacity:0"><div class="tt-aan" id="s6-ta0" style="opacity:0"></div>
      <div class="tt-cel" id="s6-tc0_0"><span class="w" id="s6-tc0_0v0">0</span>...</div></div></div></div></div>
```

**Verloop:** nieuwe rij `{opacity:0,y:20}` → 0 (`back.out(1.6)`), de actieve rij krijgt een
achtergrond (`.tt-aan`), de vorige verliest hem. Past het niet meer, dan schuiven de rijen in het
raam omhoog (`#s6-trs` y, 0.4 s). `zet`: [waarde wisselen](technieken.md#waarde-wisselen-in-een-vakje)
met scramble. Een kolom met een voorwaarde kleurt `true` groen en `false` rood.

## voorspel

**Wanneer:** halverwege, om de kijker te laten nadenken voor het antwoord komt. Met of zonder code ernaast.
**Gegevens:** `vraag`, optioneel `keuzes` (2 tot 4) en `juist` (index), `antwoord`, `denktijd` (3 tot 10 s, standaard 5).
De stem stelt de vraag en zwijgt dan; de scène duurt denktijd + 2.2 s langer dan de stem.

```html
<div class="vs" style="left:..;top:..;width:..;height:..">
  <div class="vs-vraag" id="s7-vraag">Wat toont dit programma?</div>
  <div class="vs-keuzes rooster"><div class="vs-keuze" id="s7-k0"><div class="aan" id="s7-k0-aan" style="opacity:0"></div>
    <span class="letter">A</span><span class="ktekst">15</span><span class="ok" id="s7-ok" style="opacity:0">✓</span></div>...</div>
  <div class="vs-onder">
    <div class="vs-timer" id="s7-timer" style="opacity:0"><div class="vs-klok"><svg viewBox="0 0 100 100">
      <circle class="spoor" cx="50" cy="50" r="44"/><circle class="rest" id="s7-ring" cx="50" cy="50" r="44" pathLength="1"/></svg>
      <span class="cijfer" id="s7-c5" style="opacity:0">5</span>...<span class="cijfer" id="s7-c1" style="opacity:0">1</span></div>
      <span class="hint">Denk even na</span></div>
    <div class="vs-antwoord" id="s7-antw" style="opacity:0"><span class="label">Antwoord</span><span class="waarde">15</span></div>
  </div></div>
```

**Verloop:** vraag op t0 + 0.35, keuzes van rechts om de 0.15 s. De stilte begint 0.2 s na het
laatste woord: timer popt in, de ring loopt leeg (`strokeDashoffset 0 → 1`, `ease:"none"`, over de
hele denktijd), de cijfers tellen af (elk `1/n` van de denktijd). Na de denktijd: timer weg, juiste
keuze krijgt rand en vinkje en pulst, de rest zakt naar 0.35, het antwoord springt in.

## schets

**Wanneer:** begrippen en hun verbanden, losjes en handgetekend (een concept map, een proces in
een paar stappen). Hooguit 8 elementen en 12 verbindingen.
**Gegevens:** `richting` (rechts of omlaag), `elementen` (`tekst` ≤5 woorden, `vorm`: rechthoek,
ellips, ruit, tekst; optioneel `icoon`), `verbindingen` (`label`, `soort`: pijl, lijn, dubbel),
`stappen`: `toon`, `verbind`, `markeer` (omcirkelen in accent), `kleur` (arceren).

```html
<svg class="schets" style="left:..;top:..;width:..;height:.." viewBox="0 0 B H">
  <g class="sk-lijn" id="s8-l0"><g class="sk-trek"><path class="pen" pathLength="1" d=".."/>..</g>
    <g class="sk-kop"><path class="pen" pathLength="1" d=".."/>..</g><text class="sk-label" id="s8-l0t" ...>stuurt</text></g>
  <g class="sk-el sk-rechthoek" id="s8-e0"><g class="sk-kleur" id="s8-e0k">..arcering..</g><g class="sk-omtrek" id="s8-e0o">..</g>
    <image class="sk-icoon" id="s8-e0i" style="opacity:0" .../><text class="sk-tekst" id="s8-e0t" ...><tspan ..>Client</tspan></text></g>
  <g class="sk-ring" id="s8-m3">..omcirkeling..</g>
</svg>
```

Lay-out met dagre (`rankdir` LR of TB), pennentrekken met [rough.js met vaste seed](technieken.md#lay-out-met-dagre-schets-met-roughjs).
Font: `--font-hand`.

**Verloop:** elk element op zijn `toon`-stap (anders in leesrichting na elkaar): omtrek trek na
trek (0.7 s), icoon popt, tekst [schrijft zich](technieken.md#tekst-die-zich-schrijft) (0.55 s).
Een lijn tekent zich zodra beide elementen staan (of op haar `verbind`), dan de pijlpunt, dan het
label. `kleur`: arcering tekent zich (0.8 s, één keer per element). `markeer`: ring tekent zich,
de vorige ring verdwijnt.

## structuur

**Wanneer:** een opbouw of indeling met karakter: opleidingstrajecten, lagen van een architectuur,
onderdelen die samen iets vormen. Hooguit 3 groepen (banen) van elk hooguit 5 blokken.
**Gegevens:** `groepen` (`titel`, `duur`, `blokken`: `tekst` ≤4 woorden, `sub`, `icoon`,
`tint` accent/donker/licht, `landing` val/scheef/tik/zweef), `haken` (accolade over blokken met
`label`), `verbindingen` (pijl met etiket, bv. "+2 jaar"), `stappen`: `toon`, `verbind`, `haak`,
`focus` (camera naar een groep, zonder element terug), `puls`.

Alles staat in één raam (`#s9-w`) dat de camera kan verschuiven. Per groep een baan: links de naam
(290 px), rechts een vlak (`#s9-g0v`) met de blokken naast elkaar. Maten vast berekend (blok ≤250 x 240).

**Verloop:** groepsvlak rolt uit (`scaleX 0 → 1`, 0.7 s), naam schuift in. Blokken
[landen](technieken.md#landen-val-scheef-tik-zweef) op hun `toon`-stap of gespreid over de scène
(val 0.6 s, scheef 1.5 s, tik 2.1 s, zweef 2.4 s); icoon popt bij de landing. Kies de landing naar
de betekenis: scheef voor het eigenzinnige onderdeel, tik voor iets met tijd, zweef voor iets
flexibels. Accolade rolt uit zodra haar blokken staan, met label. Pijl tekent zich, punt en etiket
ploppen, het doel springt even op. `focus`: raam schuift en zoomt (1.15, 1.2 s) naar de groep, de
andere groepen dimmen naar 0.4. `puls`: een blok springt op, of een hele groep als golf (0.12 s na elkaar).

## weegschaal

**Wanneer:** twee zaken tegen elkaar afwegen, met een uitspraak: evenwaardig, of één kant wint.
**Gegevens:** `links` en `rechts` (`tekst` ≤3 woorden, `icoon`), `uitkomst` (gelijk, links,
rechts), `opWoord` (de uitspraak), `slot` (korte zin die verschijnt bij rust).

HTML: zie scène `s3` in de startkit (SVG 1000 x 560: paal, voet, twee schalen aan touwen, balk).

**Verloop:** weegschaal popt in op t0 + 0.35. Ze hangt scheef van bij de start. De schommeling
eindigt op `t(opWoord) + 0.4` (minstens t0 + 3) en duurt 2.4 s: vier tweens tussen de hoeken
`eind + uitslag * [1, -0.65, 0.35, -0.15, 0]` (gelijk: eind 0, uitslag 14; één kant zwaarder:
eind ±10, uitslag ∓8). De balk draait rond zijn top (`svgOrigin`), de schalen zakken en schuiven
mee (`y = ±ARM·sin(h)`, `x = ∓ARM·(1-cos(h))`), zodat ze recht blijven hangen. Bij evenwicht veren
beide schalen nog even op; het slot springt in.

## reis

**Wanneer:** iets dat reist en onderweg verwerkt wordt: een pakket door een netwerk (OSI-lagen),
een brief door de post, goederen in een keten, een request door een server.
**Gegevens:**
- `niveaus` (optioneel, ≤8, van onder naar boven, bv. Fysiek, Datalink, Netwerk): de stapel in een station.
- `stations` (2 tot 6: `tekst`, `sub` (bv. een adres), `icoon`, plaats `kolom` 0–5 en `rij` 0–2,
  `niveaus` = hoeveel niveaus dit station verwerkt (switch 2, router 3), optioneel `tabel` met
  `kolommen` en `rijen` (de tabel waarmee het station beslist)).
- `verbindingen` (lijnen met etiket, bv. "poort 1").
- `vracht`: `start`, `lagen` (buitenste eerst, kern laatst; `niveau` = kleur van de laag uit
  `--laag-1..8`, `velden` ≤3 naam/waarde, `begin:false` als ze er pas later rond komt).
- `stappen`: `toon`, `reis` (naar een verbonden station, optioneel `bits`), `verspreid` (kopieën
  naar `naarAlle`), `verwerp` (vracht bij een station weggegooid), `inzoom`/`uitzoom`, `verwerk`
  (vracht klimt door de niveaus), `open`/`sluit` (vracht klapt open tot een balk met lagen en
  velden), `wikkel`/`pel` (laag erbij of eraf), `zet` (veld krijgt een waarde), `markeer` (veld,
  tabelrij of station), `rij` (tabel krijgt een rij, bv. een geleerd MAC-adres).

Opbouw: een raam (`#s10-w`) met de stations in een raster (toestel met icoon, naam, sub) en de
lijnen als SVG (`.rs-draad`, plus een `.rs-gloed` per tocht). De vracht is een kleine balk met een
streep per laag (24 px) en de kern (44 px). Per station dat ooit ingezoomd wordt, een binnenkant
(`#s10-k2`): de stapel niveaus met een pijltje dat aangeeft waar de vracht is, en de tabel. De
opengeklapte vracht (`#s10-bk`) is een balk onderaan met per laag een vak met haar velden.

**Verloop:** gebruik een [Spoor](technieken.md#stand-bijhouden-bij-veel-stappen-spoor): er zijn veel
stappen op dezelfde elementen.
- Stations springen in, lijnen tekenen zich zodra beide kanten er zijn; de vracht verschijnt boven het vertrekstation.
- `reis`: vracht zakt in het toestel (0.3 s), glijdt over de lijn terwijl de lijn meegloeit
  (0.7 tot 1.6 s, wat er past tot de volgende stap), komt boven het volgende toestel op
  (`back.out(1.6)`). Met `bits`: de vracht verdwijnt in de lijn, acht bits lopen kort na elkaar over
  de draad en vormen aan de overkant weer de vracht.
- `verspreid`: een kopie per doel verschijnt op de plek van het origineel en reist tegelijk.
- `verwerp`: rood kruis popt op de vracht, station schudt, vracht valt weg.
- `inzoom`: raam zoomt 2.6x in op het station en vervaagt, de binnenkant komt op. `verwerk`: het
  pijltje klimt niveau per niveau (0.4 s), elk niveau licht op. `uitzoom`: terug.
- `open`: de balk met lagen komt op, de vracht pulst. `wikkel`: de nieuwe laag komt van links en
  schuift om de rest, in de kleine vracht groeit een streep bij. `pel`: laag vliegt eruit. In de
  binnenkant gaat het pijltje mee naar het niveau van de buitenste laag.
- `zet`: het veld krijgt een ring, de oude waarde schuift omhoog weg, de nieuwe komt van onder.
- `rij`: nieuwe tabelrij schuift in en is gemarkeerd.
- Eindigt de scène op een tocht, voeg dan 1.6 s (bits 2.4 s) toe zodat de vracht aankomt.
- Volgt een reis op een reis met dezelfde stations, dan staat alles er meteen (geen overgang): het
  is dezelfde plek, het verhaal loopt door.

Dit is de grootste visualisatie (±600 regels in `server/reis.ts`); kopieer ze liever dan ze opnieuw te schrijven.

## personage

**Wanneer:** een mascotte of student zegt iets (een vraag, een misvatting, een tip). Spaarzaam.
**Gegevens:** personage (figuur met poses, transparante png), `pose`, `ballon` (korte tekst).

```html
<div class="clip scene scene-personage" ...><img class="personage-img" id="s11-fig" src="cast/student-vraag.png">
  <div class="ballon" id="s11-ballon"><span class="naam">Student</span><span class="ballon-tekst">..tekens als .tk..
    <span class="typt" id="s11-typt" style="opacity:0"><i></i><i></i><i></i></span></span></div></div>
```

**Verloop:** figuur `{opacity:0,y:60}` op t0 + 0.1, ballon popt op t0 + 0.45,
[typende ballon](technieken.md#typende-ballon) (bollen vanaf t0 + 0.7, tekst vanaf t0 + 1.5), en de
figuur [ademt](technieken.md#schok-flits-puls-ademen) de hele scène.

## onderbreking

**Wanneer:** in elke scène, hooguit één keer per clip of twee: een personage valt de verteller in
de rede met een korte vraag (≤12 woorden) zoals een student ze stelt; de verteller antwoordt in
de rest van de spreektekst.
**Gegevens:** `personage`, `pose`, `tekst`, `naWoord` (het personage onderbreekt aan het einde van
de zin met dat woord). Met een eigen stem spreekt het; zonder typt het enkel (leestijd).

```html
<div class="onderbreking"><div class="ob-waas" id="s5-obw" style="opacity:0"></div>
  <img class="personage-img ob-fig" id="s5-obf" src=".." style="opacity:0">
  <div class="ballon ob-ballon" id="s5-obb" style="opacity:0"><span class="naam">Student</span><span class="ballon-tekst">..
    <span class="typt" id="s5-obt" style="opacity:0"><i></i><i></i><i></i></span></span></div></div>
```

Als laatste kind van de scène, zodat het bovenaan ligt.

**Timing:** knip de stem van de verteller aan het einde van die zin. Twee `<audio>`-elementen op
hetzelfde bestand: het eerste tot de knip, het tweede na de pauze met `data-playback-start` = knip.
Alle woorden na de knip schuiven op met de pauze (1.0 s inschuiven + tekst + 0.6 s uitschuiven).
**Verloop:** waas over de scène, figuur schuift van rechts in (`x:320 → 0`) en ademt, ballon popt,
bollen, tekst teken per teken (met stem op haar tempo), dan alles weer weg en de verteller praat verder.

## sticker

**Wanneer:** in elke scène, hooguit één: een icoon dat een woord kracht bijzet (bliksem bij een
crash, gloeilamp bij een tip). Enkel als het iets toevoegt.

```html
<div class="sticker" id="s2-st0" style="opacity:0"><img src="iconen/gloeilamp.png" alt=""></div>
```

**Verloop:** op `t(opWoord) - 0.05` (minstens t0 + 0.5): `{opacity:0,scale:0.3,rotation:-25}` →
`{opacity:1,scale:1,rotation:-6}`, `back.out(2.4)`. Een volgende sticker in dezelfde scène duwt de vorige weg.
