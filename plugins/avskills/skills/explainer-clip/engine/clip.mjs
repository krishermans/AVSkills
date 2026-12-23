// Builds and renders one explainer clip in one language.
//
//   node engine/clip.mjs <clip-folder> <lang> [build|frames|stills|render|high] [--theme=<name-or-folder>]
//
// build   (default) out/<lang>/index.html, subtitles and narration-<lang>.md
// frames  screen recordings only: lists the moments where the picture changes, with stills in out/frames/
// stills  build + one still per scene in out/<lang>/stills/ (and a contact sheet) to check
// render  build + draft video out/<lang>/<name>-<lang>.mp4
// high    build + high-quality video and a cover
//
// A clip folder holds clip.mjs (scenes, text per language, html per scene) and anim.js (animation per scene);
// optionally clip.css (styles for this clip only).
// Recordings: <clip-folder>/stem/<lang>/raw/scene-01.m4a, one per scene that has text. The skill voice-master cleans them
// and writes stem/<lang>/scene-01.wav, which the build uses. A finished recording can go in stem/<lang>/ directly.
// Screen recordings: <clip-folder>/opname/scene-03.mov, or opname/<lang>/scene-03.mov, for scenes with an `opname` field.
// Theme: --theme=, else `export const thema` in clip.mjs (relative to the clip folder), else "default".
// A theme is a folder with thema.css (+ fonts, images, optional theme.json {"footerLogo": "file.svg"}).
// Names resolve to <project>/thema/<name>, then engine/themes/<name>.
//
// Vocabulary: the engine inherits its Dutch internals (scene fields tekst/soort/pauze, helpers zet/op/typ, CSS
// class names) from TimsSkills; see SKILL.md for the glossary.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { pathToFileURL, fileURLToPath } from "node:url";
import * as h from "./html.mjs";
import * as film from "./opname.mjs";

const MOTOR = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.dirname(MOTOR);
const flags = process.argv.slice(2).filter((a) => a.startsWith("--"));
const [clipArg, taal, actie = "build"] = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const usage = () => { console.error("usage: node engine/clip.mjs <clip-folder> <lang> [build|frames|stills|render|high] [--theme=<name-or-folder>]"); process.exit(1); };
if (!clipArg || !taal || !["build", "frames", "stills", "render", "high"].includes(actie)) usage();
const CLIP = path.resolve(clipArg);
const OUT = path.join(CLIP, "out", taal);
const { naam, titel, SCENES, html, thema } = await import(pathToFileURL(path.join(CLIP, "clip.mjs")).href);
if (!titel || typeof titel !== "object" || !(taal in titel)) {
  console.error(`language "${taal}" is not in the titel of ${path.join(clipArg, "clip.mjs")} (has: ${Object.keys(titel ?? {}).join(", ")})`);
  process.exit(1);
}

// ---------- theme ----------
const themeArg = flags.find((f) => f.startsWith("--theme="))?.slice(8) ?? thema ?? "default";
const themeCandidates = [path.resolve(CLIP, themeArg), path.join(ROOT, "thema", themeArg), path.join(MOTOR, "themes", themeArg)];
const THEME = themeCandidates.find((d) => fs.existsSync(path.join(d, "thema.css")));
if (!THEME) { console.error(`theme "${themeArg}" not found (no thema.css in):\n  ${themeCandidates.join("\n  ")}`); process.exit(1); }
const themeConfig = fs.existsSync(path.join(THEME, "theme.json")) ? JSON.parse(fs.readFileSync(path.join(THEME, "theme.json"), "utf8")) : {};
const clipCss = fs.existsSync(path.join(CLIP, "clip.css"));

const WPS = 2.5, OVERLAP = 0.45, INLOOP = 0.3, UITLOOP = 0.5;
const r = (n) => Math.round(n * 1000) / 1000;
const L = (o) => (o && typeof o === "object" ? o[taal] : o) ?? "";
for (const s of SCENES) if (s.tekst && !L(s.tekst)) throw new Error(`scene ${s.id} has no text in "${taal}"`);

const P = (v) => film.perTaal(v, taal);

// ---------- screen recordings: find them ----------
SCENES.forEach((s, i) => {
  if (!s.opname) return;
  const nr = String(i + 1).padStart(2, "0");
  const bron = film.zoekFilm(CLIP, taal, nr, P(s.opname.bestand));
  const info = bron ? film.meet(bron) : { w: (P(s.opname.maat) ?? [1920, 1080])[0], h: (P(s.opname.maat) ?? [1920, 1080])[1], duur: 0 };
  s.film = { nr, bron, info };
});
if (actie === "frames") {
  for (const s of SCENES.filter((s) => s.film?.bron)) {
    const map = path.join(CLIP, "out", "frames", `${taal}-${s.id}`), { lijst, aantal } = await film.beelden(s.film.bron, s.film.info, map);
    console.log(`${s.id}: ${path.relative(CLIP, s.film.bron)}, ${s.film.info.w}x${s.film.info.h}, ${r(s.film.info.duur)} s, ${lijst.length} changes, ${aantal} stills in ${map}`);
    for (const m of lijst) console.log(`  ${m.van.toFixed(1).padStart(5)} - ${m.tot.toFixed(1).padStart(5)} s  ${m.sprong ? "jump    " : "movement"}  [${m.vak.join(", ")}]`);
  }
  for (const s of SCENES.filter((s) => s.film && !s.film.bron)) console.log(`${s.id}: no recording yet (opname/scene-${s.film.nr}.mov)`);
  process.exit(0);
}

// ---------- prepare: assets next to index.html (the render has no network) ----------
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(path.join(OUT, "stem"), { recursive: true });
fs.cpSync(path.join(MOTOR, "assets"), OUT, { recursive: true });
fs.cpSync(THEME, OUT, { recursive: true });
if (clipCss) fs.copyFileSync(path.join(CLIP, "clip.css"), path.join(OUT, "clip.css"));
for (const f of ["gsap.min.js", "MotionPathPlugin.min.js"]) fs.copyFileSync(path.join(ROOT, "node_modules/gsap/dist", f), path.join(OUT, f));
fs.writeFileSync(path.join(OUT, "meta.json"), JSON.stringify({ id: `${naam}-${taal}`, name: L(titel) }));

// ---------- voice ----------
const probe = (f) => +execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).toString().trim();
const STIL = "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.1";
const stemBron = path.join(CLIP, "stem", taal);
const opnames = fs.existsSync(stemBron) ? fs.readdirSync(stemBron) : [];
// raw recordings, and the cleaned version voice-master makes of each (the later of mtime and ctime: a copied file keeps its old mtime)
const RUW = path.join(stemBron, "raw");
const ruw = fs.existsSync(RUW) ? fs.readdirSync(RUW) : [];
const sinds = (f) => { const s = fs.statSync(f); return Math.max(s.mtimeMs, s.ctimeMs); };
const teDoen = [];
let metStem = 0;
SCENES.forEach((s, i) => {
  const nr = String(i + 1).padStart(2, "0");
  const ruwe = s.tekst && ruw.find((f) => f.startsWith(`scene-${nr}.`));
  const schoon = ruwe && opnames.includes(`scene-${nr}.wav`) ? `scene-${nr}.wav` : null;
  if (ruwe && (!schoon || sinds(path.join(RUW, ruwe)) > fs.statSync(path.join(stemBron, schoon)).mtimeMs)) teDoen.push(`raw/${ruwe}`);
  const bron = schoon ?? opnames.find((f) => f.startsWith(`scene-${nr}.`));
  if (!bron || !s.tekst) return;
  s.audio = `stem/s${i}.mp3`;
  execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-i", path.join(stemBron, bron), "-af",
    `${STIL},areverse,${STIL},areverse${schoon ? "" : ",loudnorm=I=-16:TP=-1.5"}`, // voice-master already set the loudness
    "-ar", "44100", "-ac", "1", "-b:a", "128k", path.join(OUT, s.audio)]);
  metStem++;
});

if (teDoen.length) console.warn(`voice (${taal}): not cleaned yet, or newer than the cleaned version: ${teDoen.join(", ")}\n  run voice-master with --update on ${path.relative(process.cwd(), RUW)}, then build again`);

// ---------- timing: every step hangs on a word ----------
let t = 0;
for (const s of SCENES) {
  const tekst = L(s.tekst);
  const woorden = tekst ? tekst.split(/\s+/) : [];
  s.stem = s.audio ? probe(path.join(OUT, s.audio)) : woorden.length / WPS;
  s.t0 = r(t);
  s.stemStart = r(t + INLOOP);
  s.beurt = r(Math.max(tekst ? INLOOP + s.stem + (s.pauze || 0) + UITLOOP : 0, s.min ?? 2.5));
  let pos = 0;
  // no word times from the recording: proportional to the position in the text
  s.woorden = woorden.map((w) => { const at = tekst.indexOf(w, pos); pos = at + w.length; return [w, r(s.stemStart + s.stem * (at / tekst.length))]; });
  s.stemEind = r(s.stemStart + s.stem);
  t += s.beurt;
}
const TOTAAL = r(t);

// ---------- hook words ----------
const ontbreekt = [];
const norm = (w) => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
function woordtijd(s, sid, woorden, na = 0) {
  if (typeof woorden === "object") woorden = woorden[taal];
  const doel = String(woorden).split(/\s+/).map(norm);
  for (let k = 0; k + doel.length <= s.woorden.length; k++)
    if (s.woorden[k][1] >= s.t0 + na - 1e-6 && doel.every((d, j) => norm(s.woorden[k + j][0]).startsWith(d))) return s.woorden[k][1];
  ontbreekt.push(`${sid}: "${woorden}"`);
  return s.t0;
}
const stopBijOntbreekt = () => { if (ontbreekt.length) { console.error(`hook words not found in the text (${taal}):\n  ${ontbreekt.join("\n  ")}`); process.exit(1); } };

// ---------- screen recordings: cut and retime to the voice ----------
SCENES.forEach((s, i) => {
  if (!s.film) return;
  const o = s.opname, { bron, info } = s.film, eind = r(s.beurt + (i === SCENES.length - 1 ? 0 : OVERLAP));
  const fout = (m) => { console.error(`recording of ${s.id}: ${m}`); process.exit(1); };
  // anchors: at this word, the recording is at this second. Each word is searched after the previous one.
  let na = 0;
  s.film.koppel = (o.koppel ?? []).map((k) => {
    const t = woordtijd(s, s.id, k.op, na);
    na = t - s.t0 + 0.001;
    return { t: r(t - s.t0), bij: P(k.bij) };
  });
  stopBijOntbreekt();
  s.film.stukken = [];
  if (!bron) return;
  const van = P(o.van) ?? 0, tot = P(o.tot), knip = P(o.knip) ?? [];
  const zonder = s.film.koppel.filter((k) => k.bij === undefined).length;
  if (zonder) console.warn(`recording of ${s.id}: ${zonder} anchor(s) without \`bij\` are ignored`);
  const ankers = s.film.koppel.filter((k) => k.bij !== undefined).map((k) => [k.t, k.bij]);
  [[0, van], ...ankers, ...(tot === undefined ? [] : [[eind, tot]])].reduce((v, k) => { if (k[1] < v[1]) fout(`anchor at ${k[1]} s comes after ${v[1]} s; the times have to go up`); return k; });
  const hoogste = Math.max(van, tot ?? 0, ...ankers.map((k) => k[1]));
  if (hoogste > info.duur + 0.05) fout(`${hoogste} s is past the end (${r(info.duur)} s)`);
  for (const k of knip) if (!(k[1] > k[0])) fout(`knip [${k}] has to be [from, to]`);
  const vervaag = P(o.vervaag) ?? [];
  for (const v of vervaag) if (!h.binnen(v.vak, info)) fout(`vervaag [${v.vak}] is outside the picture (${info.w}x${info.h})`);
  s.film.stukken = film.plan({ ankers, knip, van, tot, duur: info.duur, eind });
  const snelst = Math.max(...s.film.stukken.map((x) => x.snel));
  if (snelst > (o.maxSnelheid ?? 4)) console.warn(`recording of ${s.id}: plays at ${snelst}x somewhere; cut the waiting with \`knip\``);
  s.film.src = `opname-${s.id}.mp4`;
  film.monteer({ film: bron, info, stukken: s.film.stukken, vervaag, uit: path.join(OUT, s.film.src) });
});

// ---------- subtitles: chunks of at most 7 words ----------
const stukken = [];
for (const s of SCENES) {
  const eigen = [];
  let stuk = [];
  const sluit = () => { if (stuk.length) eigen.push({ van: stuk[0][1], woorden: stuk.map((w) => w[0]) }); stuk = []; };
  s.woorden.forEach((w, k) => {
    stuk.push(w);
    const einde = /[.?!:]$/.test(w[0]), komma = /,$/.test(w[0]), rest = s.woorden.length - k - 1;
    if ((einde && stuk.length >= 2) || (komma && stuk.length >= 4 && rest >= 3) || (stuk.length >= 7 && rest >= 2)) sluit();
  });
  sluit();
  eigen.forEach((z, k) => { z.eind = k + 1 < eigen.length ? eigen[k + 1].van : r(s.stemEind + 0.4); });
  stukken.push(...eigen);
}
const srtTijd = (s) => { const ms = Math.round(s * 1000), p = (n, l = 2) => String(n).padStart(l, "0");
  return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`; };
fs.writeFileSync(path.join(OUT, `${naam}-${taal}.srt`), stukken.map((z, k) => `${k + 1}\n${srtTijd(z.van)} --> ${srtTijd(z.eind)}\n${z.woorden.join(" ")}\n`).join("\n"));

// ---------- narration script ----------
const KOP = { nl: ["Inspreektekst", "Neem elk blok apart op, met een tel stilte voor en na, en zet het bestand in"], en: ["Narration script", "Record each block separately, with a second of silence before and after, and put the file in"] }[taal] ?? ["Narration script", "Record each block separately, with a second of silence before and after, and put the file in"];
fs.writeFileSync(path.join(CLIP, `narration-${taal}.md`),
  `# ${KOP[0]}: ${L(titel)}\n\n${KOP[1]} \`stem/${taal}/raw/\`.\n\n` +
  SCENES.map((s, i) => s.tekst ? `## ${i + 1}. \`scene-${String(i + 1).padStart(2, "0")}.m4a\`\n\n${L(s.tekst)}\n${s.notitie ? `\n*${L(s.notitie)}*\n` : ""}` : "").filter(Boolean).join("\n"));

// ---------- recording script ----------
if (SCENES.some((s) => s.film)) {
  const nl = taal === "nl";
  const D = nl
    ? { kop: "Opnameplan", uitleg: "Neem elke scène apart op, zonder geluid en op je eigen tempo. Hou de muis een seconde stil voor en na elke klik. Zet meldingen uit, en laat de optie die muisklikken toont uit: de clip tekent ze zelf. Zet het bestand in", taal: "of in", enkel: "als de opname enkel voor deze taal is", stem: "De stem zegt" }
    : { kop: "Recording plan", uitleg: "Record each scene separately, without sound and at your own pace. Keep the mouse still for a second before and after every click. Turn notifications off, and leave the option that shows mouse clicks off: the clip draws them. Put the file in", taal: "or in", enkel: "when the recording is for this language only", stem: "The voice says" };
  fs.writeFileSync(path.join(CLIP, `recording-${taal}.md`), `# ${D.kop}: ${L(titel)}\n\n${D.uitleg} \`opname/\`, ${D.taal} \`opname/${taal}/\` ${D.enkel}.\n\n` +
    SCENES.map((s, i) => s.film ? `## ${i + 1}. \`scene-${s.film.nr}.mov\`\n\n${(P(s.opname.stappen) ?? []).map((x, k) => `${k + 1}. ${x}\n`).join("")}${s.tekst ? `\n${D.stem}: "${L(s.tekst)}"\n` : ""}` : "").filter(Boolean).join("\n"));
}

// ---------- assemble ----------
const ctx = { taal, L, metStem, ...h };
const scenesHtml = SCENES.map((s, i) => {
  const laatste = i === SCENES.length - 1;
  const voet = !themeConfig.footerLogo || ["titel", "slot"].includes(s.soort) ? "" : `\n  <img class="thema-voet" src="${themeConfig.footerLogo}" alt="">`;
  const inhoud = html[s.id]?.(ctx) ?? "";
  // a recording is a layer next to its scene, not inside it: HyperFrames refuses a video in a timed element
  let laag = "";
  if (s.film) {
    const doos = h.opnameVak(s.film.info, P(s.opname.weergave) ?? "venster", inhoud.includes(`id="${s.id}-kop"`));
    s.film.doos = doos;
    laag = "\n" + h.opnameLaag(s.id, s.film, doos, {
      film: s.film.src && `<video id="${s.id}-film" src="${s.film.src}" muted playsinline data-start="${s.t0}" data-duration="${r(s.beurt + (laatste ? 0 : OVERLAP))}" data-track-index="2"></video>`,
      wacht: `opname/scene-${s.film.nr}.mov`, stappen: P(s.opname.stappen) ?? [] });
  }
  return `<div id="${s.id}" class="clip scene scene-${s.soort}" data-start="${s.t0}" data-duration="${r(s.beurt + (laatste ? 0 : OVERLAP))}" data-track-index="${i % 2 ? 3 : 0}">
  ${inhoud}${voet}
</div>${laag}`;
}).join("\n\n");
const zinnen = stukken.map((z, k) => `<div class="zin" id="z${k}" data-van="${z.van}" data-tot="${z.eind}"><div class="pil">${h.esc(z.woorden.join(" "))}</div></div>`).join("\n  ");
const audio = SCENES.filter((s) => s.audio).map((s) =>
  `<audio id="stem${s.id.slice(1)}" src="${s.audio}" data-start="${s.stemStart}" data-duration="${r(s.stem)}" data-volume="1"></audio>`).join("\n");
const stippen = SCENES.slice(1).map((s) => `<span class="stip" style="left:${r((s.t0 / TOTAAL) * 100)}%"></span>`).join("");
const T = { taal, totaal: TOTAAL, scenes: Object.fromEntries(SCENES.map((s) => [s.id, { t0: s.t0, beurt: s.beurt, stemEind: s.stemEind, woorden: s.woorden,
  ...(s.film && { film: { w: s.film.info.w, h: s.film.info.h, doos: s.film.doos, stukken: s.film.stukken } }) }])) };
// The script is inline: the HyperFrames lint has to see the timeline registration.
const script = ["runtime.js", path.join(CLIP, "anim.js"), "runtime-end.js"].map((f) => fs.readFileSync(path.isAbsolute(f) ? f : path.join(MOTOR, f), "utf8")).join("\n");

fs.writeFileSync(path.join(OUT, "index.html"), `<!doctype html>
<html lang="${taal}">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=1920, height=1080" />
<title>${h.esc(L(titel))}</title>
<link rel="stylesheet" href="motor.css" />
<link rel="stylesheet" href="thema.css" />${clipCss ? `\n<link rel="stylesheet" href="clip.css" />` : ""}
<script src="gsap.min.js"></script>
<script src="MotionPathPlugin.min.js"></script>
</head>
<body>
<!-- Generated by engine/clip.mjs from ${path.relative(ROOT, CLIP).replaceAll("\\", "/")}: do not edit by hand. -->
<div id="root" data-composition-id="main" data-start="0" data-duration="${TOTAAL}" data-width="1920" data-height="1080">

${scenesHtml}

<div id="ondertitels" class="clip ondertitels" data-start="0" data-duration="${TOTAAL}" data-track-index="4">
  ${zinnen}
</div>

<div id="voortgang" class="clip voortgang" data-start="0" data-duration="${TOTAAL}" data-track-index="5"><div class="vg-spoor"><div class="vg-vul" id="vg-vul"></div>${stippen}</div></div>
${audio}
</div>
<script>const T = ${JSON.stringify(T)};</script>
<script>
${script}
</script>
</body>
</html>
`);
// ---------- check hook words: every op(...) in anim.js has to find its word ----------
{
  const op = (sid, woorden, na = 0) => woordtijd(T.scenes[sid], sid, woorden, na);
  const niets = () => 0;
  const helpers = ["tl", "$", "zet", "later", "inkomend", "plop", "weg", "puls", "schok", "typ", "markeer", "plaats", "vlieg", "kaartIn", "wissel", "streep"];
  // the helpers for recordings: the scene has one, and the area lies inside the picture
  const buiten = [];
  const opFilm = (naam, vak) => (sid, v) => {
    const f = T.scenes[sid]?.film;
    if (!f) buiten.push(`${naam}("${sid}"): this scene has no \`opname\``);
    else if (vak && P(v) && !h.binnen(P(v), f)) buiten.push(`${naam}("${sid}", [${P(v)}]): outside the picture (${f.w}x${f.h})`);
    return T.scenes[sid]?.t0 ?? 0;
  };
  const opnameHelpers = { beeld: opFilm("beeld"), camera: opFilm("camera", true), klik: opFilm("klik", true), kader: opFilm("kader", true), spot: opFilm("spot", true), toets: opFilm("toets") };
  new Function("T", "S", "op", ...helpers, ...Object.keys(opnameHelpers), fs.readFileSync(path.join(CLIP, "anim.js"), "utf8"))(T, T.scenes, op, ...helpers.map(() => niets), ...Object.values(opnameHelpers));
  stopBijOntbreekt();
  if (buiten.length) { console.error(`recordings:\n  ${buiten.join("\n  ")}`); process.exit(1); }
}
console.log(`${naam} (${taal}): ${SCENES.length} scenes, ${TOTAAL} s, ${metStem} with voice,${SCENES.some((s) => s.film) ? ` ${SCENES.filter((s) => s.film?.bron).length} of ${SCENES.filter((s) => s.film).length} recordings,` : ""} ${stukken.length} subtitles, theme ${path.basename(THEME)}`);

// ---------- lint, stills, render ----------
const HF = path.join(ROOT, "node_modules/hyperframes/bin/hyperframes.mjs");
const hf = (...args) => execFileSync(process.execPath, [HF, ...args], { cwd: ROOT, stdio: "pipe" }).toString();
// the lint exits non-zero on errors: read its output either way
let lint;
try { lint = hf("lint", OUT); } catch (e) { lint = String(e.stdout ?? e.message); }
const fouten = lint.match(/(\d+) error\(s\)/);
if (fouten && +fouten[1] > 0) { const ls = lint.split("\n");
  console.error(ls.filter((l, k) => l.includes("✗") || (/Fix:/.test(l) && ls[k - 1]?.includes("✗"))).join("\n")); process.exit(1); }
if (actie === "stills") {
  // recordings also get a still just after every anchor: there the picture has to match the word
  const at = [...new Set(SCENES.flatMap((s) => [...(s.film?.koppel ?? []).map((k) => r(Math.min(s.t0 + k.t + 0.5, s.t0 + s.beurt - 0.1))), r(s.t0 + s.beurt - 0.7)]))].sort((a, b) => a - b).join(",");
  hf("snapshot", OUT, "--at", at, "--no-end", "--describe", "false", "-o", path.join(OUT, "stills"));
  console.log(`stills: ${path.join(OUT, "stills")}`);
}
if (actie === "render" || actie === "high") {
  const mp4 = path.join(OUT, `${naam}-${taal}.mp4`);
  hf("render", OUT, "-q", actie === "high" ? "high" : "draft", "-o", mp4);
  execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-ss", String(r(SCENES[0].beurt * 0.7)), "-i", mp4, "-frames:v", "1", path.join(OUT, `${naam}-${taal}-cover.png`)]);
  console.log(`video: ${mp4}`);
}
