# Technieken: de bouwstenen

Elke visualisatie is gemaakt uit een handvol bewegingen. Ze zijn allemaal seek-veilig: een
`fromTo` of `set` op een absolute tijd, met vooraf berekende waarden. Gebruik in de voorbeelden
`tl` (de hoofdtijdlijn), `r(n)` (afronden op ms) en `later(sel, van, naar, t)` (fromTo met
`immediateRender:false`) uit de startkit.

## Inhoud

- [Binnenkomen en weggaan](#binnenkomen-en-weggaan)
- [Een lijn die zich tekent (pen)](#een-lijn-die-zich-tekent-pen)
- [Handgetekende cirkel en kronkellijn](#handgetekende-cirkel-en-kronkellijn)
- [Typen](#typen)
- [Tekst die zich schrijft](#tekst-die-zich-schrijft)
- [Scramble: een waarde die rekent](#scramble-een-waarde-die-rekent)
- [Waarde wisselen in een vakje](#waarde-wisselen-in-een-vakje)
- [Vlucht langs een boog (MotionPath)](#vlucht-langs-een-boog-motionpath)
- [Stip die een pad volgt](#stip-die-een-pad-volgt)
- [Camera: inzoomen en meeschuiven](#camera-inzoomen-en-meeschuiven)
- [Prent die zich tekent en inkleurt](#prent-die-zich-tekent-en-inkleurt)
- [Schok, flits, puls, ademen](#schok-flits-puls-ademen)
- [Landen: val, scheef, tik, zweef](#landen-val-scheef-tik-zweef)
- [Typende ballon](#typende-ballon)
- [Ondertitels en voortgangsbalk](#ondertitels-en-voortgangsbalk)
- [Lay-out met dagre, schets met rough.js](#lay-out-met-dagre-schets-met-roughjs)
- [Stand bijhouden bij veel stappen (Spoor)](#stand-bijhouden-bij-veel-stappen-spoor)
- [Syntaxkleuring](#syntaxkleuring)

## Binnenkomen en weggaan

```js
// Onderdeel komt binnen met een lichte veer: levendig, niet stijf.
const inkomend = (sel, t, van = { opacity: 0, y: 30 }) =>
  tl.fromTo(sel, van, { opacity: 1, x: 0, y: 0, scale: 1, duration: 0.65, ease: "back.out(1.3)" }, r(t));
// Icoon of sticker springt in.
const plop = (sel, t) =>
  tl.fromTo(sel, { opacity: 0, scale: 0.3, rotation: -20 }, { opacity: 1, scale: 1, rotation: 0, duration: 0.55, ease: "back.out(2.2)" }, r(t));
```

Scèneovergang: de nieuwe komt binnen over de oude (`{opacity:0,y:50,scale:0.985}` → rust,
0.6 s `power3.out`; code schuift van rechts `{x:140}`, een kerncijfer of personage springt
`{scale:0.92}` met `back.out(1.5)`). De oude vervaagt in 0.25 s en zweeft 0.45 s weg
(`y:-40, scale:0.97, power2.in`). Snel vervagen voorkomt dat twee koppen leesbaar over elkaar staan.

De streep onder een kop: `fromTo(streep, {scaleX:0, transformOrigin:"0% 50%"}, {scaleX:1, duration:0.5})` op t0 + 0.45.

## Een lijn die zich tekent (pen)

```html
<path class="lijn" pathLength="1" d="M10 10 C ..."/>
```
```css
.lijn { fill: none; stroke-dasharray: 1; stroke-dashoffset: 1; stroke-linecap: round; }
```
```js
tl.fromTo("#p0 .lijn", { strokeDashoffset: 1 }, { strokeDashoffset: 0, autoRound: false, duration: 0.6, ease: "power1.inOut" }, t);
tl.fromTo("#p0 .kop", { opacity: 0 }, { opacity: 1, duration: 0.15 }, t + 0.55); // pijlpunt na de lijn
```

- `autoRound:false` is verplicht (GSAP rondt px af: dan springt 1 → 0).
- Geen `vector-effect: non-scaling-stroke`, en geef de viewBox de echte verhouding van het element.
- Een tekening uit veel trekken (rough.js): elk pad apart, en ze na elkaar laten tekenen met
  `stagger`: `tl.fromTo(sel + " .pen", {strokeDashoffset:1}, {strokeDashoffset:0, autoRound:false, duration: d/n, stagger: d/n, ease:"none"}, t)`.
  Voor rough-trekken werkt `stroke-dasharray: 1 2` beter (geen stukje van het einde dat al zichtbaar is).
- Een trek van lengte bijna nul toont als stip met een ronde lijnkap: filter die weg.

## Handgetekende cirkel en kronkellijn

Rond een token in code (n tekens, monospace): een ellips die linksboven begint en net voorbij zijn
begin loopt, zoals een pen. Kronkellijn onder een fout: een golf per halve tekenbreedte.

```js
function cirkel(n) {               // eenheden: 1 teken = 60
  const w = (n + 0.9) * 60, h = 195;
  const x = (v) => Math.round((v / 100) * w), y = (v) => Math.round((v / 40) * h);
  return { viewBox: `0 0 ${w} ${h}`, d: `M${x(10)} ${y(9)} C ${x(30)} ${y(1)}, ${x(78)} ${y(1)}, ${x(93)} ${y(11)} C ${x(102)} ${y(19)}, ${x(96)} ${y(33)}, ${x(70)} ${y(37)} C ${x(45)} ${y(40)}, ${x(12)} ${y(38)}, ${x(5)} ${y(27)} C ${x(0)} ${y(18)}, ${x(8)} ${y(9)}, ${x(26)} ${y(6)}` };
}
function kronkel(n) {
  const w = n * 60, stap = 30, golven = Math.max(2, Math.round(w / stap));
  let d = "M0 16";
  for (let i = 0; i < golven; i++) d += ` Q ${Math.round(i * stap + stap / 2)} ${i % 2 ? 30 : 2}, ${Math.round((i + 1) * stap)} 16`;
  return { viewBox: `0 0 ${w} 32`, d };
}
```
```html
<svg class="cirkel" style="left:calc(17ch - .45ch);width:calc(11ch + .9ch)" viewBox="..." preserveAspectRatio="none"><path pathLength="1" d="..."/></svg>
<svg class="kronkel" style="left:4ch;width:12ch" viewBox="..." preserveAspectRatio="none"><path pathLength="1" d="..."/></svg>
```

Positie in `ch` in de `.tekst`-span van de regel: zo valt hij precies rond het token.

## Typen

Een regel code wordt teken per teken onthuld: breedte in `ch`, in stappen, met een cursor als
rechterrand.

```css
.typ { display: inline-block; overflow: hidden; vertical-align: top; box-sizing: content-box; border-right: .12em solid transparent; }
```
```js
const n = typ.textContent.length, duur = n / 24;   // 24 tekens/s rustig, tot 90 als de stem sneller is
tl.fromTo(regel, { opacity: 0 }, { opacity: 1, duration: 0.01 }, t);
tl.fromTo(typ, { width: "0ch" }, { width: n + "ch", duration: duur, ease: `steps(${n})` }, t);
tl.set(typ, { borderRightColor: "var(--accent)" }, t);
later(typ, { borderRightColor: "var(--accent)" }, { borderRightColor: "transparent", duration: 0.01 }, t + duur + 0.15);
```

Plan terug vanaf de stem: een regel waar de stem over praat, moet af zijn vóór dat woord; versnel
zo nodig de regels ervoor. Code die al in de vorige scène stond, staat er meteen (enkel nieuwe
regels typen).

## Tekst die zich schrijft

Voor handgeschreven tekst in een schets: een `clip-path` dat van links naar rechts opengaat.

```js
const VERBORGEN = "inset(-20% 102% -20% -4%)", ZICHTBAAR = "inset(-20% -4% -20% -4%)";
tl.fromTo("#e0t", { clipPath: VERBORGEN }, { clipPath: ZICHTBAAR, duration: 0.55, ease: "power1.inOut" }, t);
```

## Scramble: een waarde die rekent

GSAP's ScrambleTextPlugin gebruikt `Math.random()`: niet seek-veilig. Bereken de tussenstanden
vooraf met een vaste seed en zet ze als losse spans die kort na elkaar zichtbaar zijn.

```js
const TEKENS = "0123456789<>=!+-*/%&|xyzabn", BEELDEN = 6;
function scramble(van, naar) {
  let seed = [...`${van}→${naar}`].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261) >>> 0;
  const rnd = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32);
  return Array.from({ length: BEELDEN }, (_, i) => {
    const f = (i + 1) / (BEELDEN + 1), lengte = Math.round(van.length + (naar.length - van.length) * f), klaar = Math.floor(naar.length * f);
    return Array.from({ length: lengte }, (_, k) => (k < klaar ? naar[k] : naar[k] === " " ? " " : TEKENS[Math.floor(rnd() * TEKENS.length)])).join("");
  });
}
```

HTML: voor elke waarde `v0, v1, ...` een span, met vóór elke nieuwe waarde zes `scr`-spans
(`opacity:0`). Animatie: oude weg in 0.06 s, elk tussenbeeld 0.06 s aan en uit, dan de nieuwe met
`{opacity:0,scale:0.8}` → `back.out(3)`. Gebruik het voor een expressie die uitgerekend wordt
(`i < 5` → `3 < 5` → `true`) of een variabele die een nieuwe waarde krijgt.

## Waarde wisselen in een vakje

Zonder scramble: de oude schuift omhoog weg, de nieuwe komt van onder.

```js
later(oud, { opacity: 1, y: 0 }, { opacity: 0, y: -24, duration: 0.2, ease: "power1.in" }, t);
later(nieuw, { opacity: 0, y: 24, scale: 0.6 }, { opacity: 1, y: 0, scale: 1, duration: 0.45, ease: "back.out(2)" }, t + 0.1);
later(vak, { scale: 1 }, { keyframes: { scale: [1, 1.1, 1] }, duration: 0.4, ease: "none" }, t + 0.1);
```

## Vlucht langs een boog (MotionPath)

Een gekopieerde waarde (`x = a[2]`) vliegt als los kaartje van bron naar doel. Coördinaten vooraf
berekend in beeldpixels.

```js
gsap.registerPlugin(MotionPathPlugin);
const top = { x: (van.x + naar.x) / 2, y: Math.min(van.y, naar.y) - 140 };
tl.set(f, { xPercent: -50, yPercent: -50, x: van.x, y: van.y }, t0);
later(f, { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1, duration: 0.15 }, t);
tl.to(f, { motionPath: { path: [van, top, naar], curviness: 1.2 }, duration: 0.65, ease: "power1.inOut", immediateRender: false }, t);
later(f, { opacity: 1 }, { opacity: 0, duration: 0.1 }, t + 0.7);
// daarna wisselt de waarde in het doel (zonder scramble: ze vloog net binnen)
```

`tl.to` mag hier omdat de beginstand op t0 gezet is.

## Stip die een pad volgt

In een flowchart loopt een stip over de pijl die gevolgd wordt.

```js
tl.to("#stip", { motionPath: { path: "#pijl3 .lijn", align: "#pijl3 .lijn", alignOrigin: [0.5, 0.5], start: 0, end: 1 }, duration: 0.5, ease: "power1.inOut", immediateRender: false }, t);
```

## Camera: inzoomen en meeschuiven

Zet de inhoud in een `.camera`-wrapper en schaal die. Elke beweging vertrekt van de vorige stand
(houd `stand` bij in JS): seek-veilig.

```js
let stand = { scale: 1, origin: "50% 50%" };
tl.set("#cam", { scale: 1, transformOrigin: "50% 50%" }, t0);
for (const h of markeringen) {
  const doel = { scale: 1.07, origin: `30% ${h.y}px` };            // code: meer dan 1.07 loopt tegen de rand
  later("#cam", { scale: stand.scale, transformOrigin: stand.origin }, { scale: doel.scale, transformOrigin: doel.origin, duration: 0.9, ease: "power2.inOut" }, h.t - 0.2);
  stand = doel;
}
later("#cam", { scale: stand.scale, transformOrigin: stand.origin }, { scale: 1, duration: 0.7, ease: "power2.inOut" }, tUit);
```

Voor een raam met een lay-out (structuur, reis): verschuif een binnenste `<div>` met `x`, `y`,
`scale` zodat het doel in het midden staat: `x = W/2 - zoom * cx`, `y = H/2 - zoom * cy`. Dim de
rest (`opacity:0.4`). Inzoomen in een station: zoom 2.6 met `power2.in`, het overzicht vervaagt
halverwege en de binnenkant komt op (`back.out(1.3)`).

## Prent die zich tekent en inkleurt

Een masker dat van links naar rechts opengaat, eerst grijs; op het kernwoord kleurt ze in. Daaronder
een trage zoom over de hele scène.

```css
.raam img { --onthul: 125%;
  -webkit-mask-image: linear-gradient(100deg, #000 calc(var(--onthul) - 22%), transparent var(--onthul));
  mask-image: linear-gradient(100deg, #000 calc(var(--onthul) - 22%), transparent var(--onthul)); }
```
```js
tl.set(img, { "--onthul": "-25%", filter: "grayscale(1)" }, t0);
tl.fromTo(img, { scale: 1 }, { scale: 1.08, duration: duur, ease: "none" }, t0);
later(img, { "--onthul": "-25%" }, { "--onthul": "125%", duration: 1.8, ease: "power1.inOut" }, tKaart + 0.15);
later(img, { filter: "grayscale(1)" }, { filter: "grayscale(0)", duration: 0.9, ease: "power1.out" }, Math.max(tKaart + 1.6, tKernwoord));
```

## Schok, flits, puls, ademen

```js
// Schok (code crasht)
later(code, { x: 0 }, { keyframes: { x: [0, -14, 12, -9, 6, -3, 0] }, duration: 0.45, ease: "none" }, t);
// Rode flits over het beeld (een div met achtergrond var(--fout))
later(flits, { opacity: 0 }, { opacity: 0.22, duration: 0.06 }, t);
later(flits, { opacity: 0.22 }, { opacity: 0, duration: 0.5 }, t + 0.06);
// Waarschuwing die inpopt en wiebelt
later(icoon, { scale: 0 }, { scale: 1, duration: 0.4, ease: "back.out(2.4)" }, t);
later(icoon, { rotation: 0 }, { keyframes: { rotation: [0, -14, 12, -8, 5, 0] }, duration: 0.6, ease: "none" }, t + 0.4);
// Puls: even op en neer, de stand verandert niet
later(blok, { scale: 1 }, { scale: 1.1, duration: 0.2, ease: "power2.out", yoyo: true, repeat: 1 }, t);
// Ademen zolang de scène loopt: vast aantal herhalingen
const periode = 0.9, herhaal = Math.max(0, Math.floor((duur - 1.4) / periode) - 1);
later(figuur, { y: 0 }, { y: -10, duration: periode, ease: "sine.inOut", repeat: herhaal, yoyo: true }, t0 + 0.7);
```

Nooit `repeat: -1`: een oneindige herhaling is niet seek-veilig in een vaste tijdlijn.

## Landen: val, scheef, tik, zweef

Een blok dat binnenvalt, met karakter. `h` = afstand tot boven de rand van het raam.

```js
tl.set(b, { y: -h }, t0); tl.set(b, { opacity: 1 }, t);
// val: valt, plet, veert
later(b, { y: -h }, { y: 0, duration: 0.48, ease: "power2.in" }, t);
later(b, { scaleY: 1, scaleX: 1 }, { scaleY: 0.82, scaleX: 1.1, duration: 0.08 }, t + 0.48);
later(b, { scaleY: 0.82, scaleX: 1.1 }, { scaleY: 1, scaleX: 1, duration: 0.55, ease: "elastic.out(1,0.4)" }, t + 0.56);
// scheef: landt scheef, wiebelt, klikt op zijn plaats (het eigenzinnige onderdeel)
later(b, { y: -h, rotation: 0 }, { y: -24, rotation: -22, duration: 0.5, ease: "power2.in" }, t);
later(b, { y: -24, rotation: -22 }, { y: 0, rotation: 12, duration: 0.3 }, t + 0.5);
later(b, { rotation: 12 }, { rotation: -6, duration: 0.25, ease: "sine.inOut" }, t + 0.8);
later(b, { rotation: -6 }, { rotation: 0, duration: 0.6, ease: "elastic.out(1.2,0.35)" }, t + 1.05);
// tik: zakt in vijf tikjes, als een wijzer (iets met tijd of tempo)
for (let n = 0; n < 5; n++) later(b, { y: -h + (n * h) / 5 }, { y: -h + ((n + 1) * h) / 5, duration: 0.12, ease: "back.out(3)" }, t + n * 0.42);
// zweef: daalt rustig en wiegt (iets flexibels)
later(b, { y: -h }, { y: 0, duration: 2.4, ease: "sine.inOut" }, t);
for (let n = 0; n < 3; n++) later(b, { rotation: n % 2 ? 7 : -7 }, { rotation: n === 2 ? 0 : n % 2 ? -7 : 7, duration: 0.8, ease: "sine.inOut" }, t + n * 0.8);
```

## Typende ballon

Eerst drie bollen (het personage typt), dan de tekst teken per teken. Elk teken een `<span class="tk">`.

```html
<div class="ballon" id="s5-ballon"><span class="naam">Student</span><span class="ballon-tekst">
  <span class="woord"><span class="tk">M</span><span class="tk">a</span>...</span> ...
  <span class="typt" id="s5-typt" style="opacity:0"><i></i><i></i><i></i></span></span></div>
```
```js
later("#s5-typt", { opacity: 0 }, { opacity: 1, duration: 0.15 }, t0 + 0.7);
later("#s5-typt i", { y: 0 }, { keyframes: { y: [0, -12, 0] }, duration: 0.36, stagger: 0.12, repeat: 1, ease: "none" }, t0 + 0.75);
later("#s5-typt", { opacity: 1 }, { opacity: 0, duration: 0.1 }, tTyp);
// zonder immediateRender:false: de tekens staan zo vanaf het begin onzichtbaar
tl.fromTo("#s5-ballon .tk", { opacity: 0 }, { opacity: 1, duration: 0.01, stagger: duur / n, ease: "none" }, tTyp);
```

30 tekens per seconde; met een stem volgt de tekst het tempo van de stem.

## Ondertitels en voortgangsbalk

Met stem: stukjes van hooguit 7 woorden (knip op zinseinde, of in gelijke delen bij voorkeur op
een komma, zodat er geen staartje van één woord overblijft). Elk woord is een span met een
onderlijning die aangaat terwijl het gesproken wordt.

```js
tl.set("#z3", { opacity: 1 }, zin.start);
tl.set("#z3", { opacity: 0 }, Math.min(volgendeZin.start, zin.eind + 0.6));
for (const [wi, w] of zin.woorden.entries()) {
  tl.set(`#z3w${wi}`, { opacity: 1 }, w.start);           // beginstand opacity .38 inline
  tl.set(`#z3w${wi} .ul`, { scaleX: 1 }, w.start);
  tl.set(`#z3w${wi} .ul`, { scaleX: 0 }, volgende ? volgende.start : w.eind + 0.15);
}
```

Zonder stem (klasse `lezen`): hooguit 14 woorden, een hele zin tegelijk, groter. Een personage dat
spreekt, krijgt zijn naam voor de eerste ondertitel (`<span class="spreker">`).

Voortgangsbalk bovenaan met een stip per scène: `tl.fromTo("#vg-vul", {scaleX:0}, {scaleX:1, duration: totaal, ease:"none"}, 0)`.

## Lay-out met dagre, schets met rough.js

Diagrammen (flowchart, schets) laat je niet met de hand schikken: geef de structuur aan dagre en
lees de posities terug. Kopieer de bundels lokaal: `node_modules/@dagrejs/dagre/dist/dagre.min.js`
en `node_modules/roughjs/bundled/rough.js`. Lay-out berekenen bij het laden van de pagina mag (het
is deterministisch); of in een Node-script dat de HTML schrijft.

```js
const g = new dagre.graphlib.Graph({ multigraph: true });
g.setGraph({ rankdir: "LR", nodesep: 60, ranksep: 130, edgesep: 30, marginx: 40, marginy: 40 }); // flowchart: "TB", 70, 64
g.setDefaultEdgeLabel(() => ({}));
for (const el of elementen) g.setNode(el.id, { width: el.b, height: el.h });
verbindingen.forEach((v, j) => g.setEdge(v.van, v.naar, v.label ? { label: v.label, width: v.label.length * 17 + 20, height: 44 } : {}, String(j)));
dagre.layout(g);
// g.node(id).x/.y = midden; g.edge({v,w,name}).points = knikpunten; schaal het geheel naar het vrije vlak
```

Knik de pijl zelf af op de rand van de vorm (dagre stopt op de rechthoek; een ruit of ellips moet
je zelf snijden), met 16 px lucht, zoals met de hand.

rough.js met **vaste seed per element** (anders tekent elke render andere lijnen):

```js
const gen = rough.generator();
const o = { seed: 11 + k * 7, roughness: 1.3, bowing: 1.2, fill: "x", fillStyle: "hachure", hachureGap: 13, hachureAngle: -41, disableMultiStrokeFill: true };
const vorm = gen.rectangle(x, y, b, h, o);                  // of ellipse, polygon (ruit), line, curve
const trekken = (soort) => vorm.sets.filter((s) => s.type === soort)
  .flatMap((s) => gen.opsToPath(s).split(/(?=M)/)).map((d) => d.trim());
const omtrek = trekken("path"), arcering = trekken("fillSketch");
```

Elk stuk tussen twee `M`'s wordt een eigen `<path class="pen" pathLength="1">`, zodat de pen ze na
elkaar trekt. Omcirkelen: `gen.ellipse(cx, cy, b + 60, h * 1.25 + 40, { seed: 500 + k, roughness: 1.6, bowing: 2, disableMultiStroke: true })`.
Pijlpunt: twee korte `gen.line`'s van 30 px onder ±30°. Font: `--font-hand` (bv. Caveat, lokaal).

## Stand bijhouden bij veel stappen (Spoor)

Bij een visualisatie met tientallen stappen op dezelfde elementen (reis, geheugen) vergeet je snel
de beginwaarde van een `fromTo`. Houd de stand per selector bij in JS:

```js
class Spoor {
  stand = new Map();
  begin(sel, v, t) { this.stand.set(sel, { ...(this.stand.get(sel) ?? {}), ...v }); tl.set(sel, v, t); }
  naar(sel, v, t, duur, ease = "power2.inOut") {
    const nu = this.stand.get(sel) ?? {};
    const van = Object.fromEntries(Object.keys(v).map((k) => [k, nu[k]]));
    tl.fromTo(sel, van, { ...v, duration: duur, ease, immediateRender: false, autoRound: false }, t);
    this.stand.set(sel, { ...nu, ...v });
  }
  puls(sel, v, t, duur = 0.2) {
    const nu = this.stand.get(sel) ?? {};
    const van = Object.fromEntries(Object.keys(v).map((k) => [k, nu[k] ?? (k === "scale" ? 1 : 0)]));
    tl.fromTo(sel, van, { ...v, duration: duur, ease: "power2.out", yoyo: true, repeat: 1, immediateRender: false }, t);
  }
}
```

Zet elke beginstand met `begin` op t0, en elke beweging met `naar`. Elke tween vertrekt dan van de
echte stand: je kunt overal in de tijdlijn springen.

## Syntaxkleuring

Kleur code vooraf met Shiki (in Node, of in een buildscript): een thema waarvan de kleuren
`var(--code-kw)`, `var(--code-str)`, `var(--code-num)`, `var(--code-fn)`, `var(--code-type)` zijn,
zodat de huisstijl ze bepaalt. Elke regel wordt een reeks `<span style="color:...">`. De `.typ`-span
rond de regel blijft werken (breedte in `ch`). Taal uit de extensie van de bestandsnaam.
