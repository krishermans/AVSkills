// Builds and renders one explainer clip in one language.
//
//   node engine/clip.mjs <clip-folder> <lang> [build|stills|render|high] [--theme=<name-or-folder>]
//
// build   (default) out/<lang>/index.html, subtitles and narration-<lang>.md
// stills  build + one still per scene in out/<lang>/stills/ (and a contact sheet) to check
// render  build + draft video out/<lang>/<name>-<lang>.mp4
// high    build + high-quality video and a cover
//
// A clip folder holds clip.mjs (scenes, text per language, html per scene) and anim.js (animation per scene);
// optionally clip.css (styles for this clip only).
// Recordings: <clip-folder>/stem/<lang>/scene-01.m4a (or .wav/.mp3), one per scene that has text.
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

const MOTOR = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.dirname(MOTOR);
const flags = process.argv.slice(2).filter((a) => a.startsWith("--"));
const [clipArg, taal, actie = "build"] = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const usage = () => { console.error("usage: node engine/clip.mjs <clip-folder> <lang> [build|stills|render|high] [--theme=<name-or-folder>]"); process.exit(1); };
if (!clipArg || !taal || !["build", "stills", "render", "high"].includes(actie)) usage();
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
let metStem = 0;
SCENES.forEach((s, i) => {
  const nr = String(i + 1).padStart(2, "0");
  const bron = opnames.find((f) => f.startsWith(`scene-${nr}.`));
  if (!bron || !s.tekst) return;
  s.audio = `stem/s${i}.mp3`;
  execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-i", path.join(stemBron, bron), "-af",
    `${STIL},areverse,${STIL},areverse,loudnorm=I=-16:TP=-1.5`, "-ar", "44100", "-ac", "1", "-b:a", "128k", path.join(OUT, s.audio)]);
  metStem++;
});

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
  `# ${KOP[0]}: ${L(titel)}\n\n${KOP[1]} \`stem/${taal}/\`.\n\n` +
  SCENES.map((s, i) => s.tekst ? `## ${i + 1}. \`scene-${String(i + 1).padStart(2, "0")}.m4a\`\n\n${L(s.tekst)}\n${s.notitie ? `\n*${L(s.notitie)}*\n` : ""}` : "").filter(Boolean).join("\n"));

// ---------- assemble ----------
const ctx = { taal, L, metStem, ...h };
const scenesHtml = SCENES.map((s, i) => {
  const laatste = i === SCENES.length - 1;
  const voet = !themeConfig.footerLogo || ["titel", "slot"].includes(s.soort) ? "" : `\n  <img class="thema-voet" src="${themeConfig.footerLogo}" alt="">`;
  return `<div id="${s.id}" class="clip scene scene-${s.soort}" data-start="${s.t0}" data-duration="${r(s.beurt + (laatste ? 0 : OVERLAP))}" data-track-index="${i % 2 ? 3 : 0}">
  ${html[s.id](ctx)}${voet}
</div>`;
}).join("\n\n");
const zinnen = stukken.map((z, k) => `<div class="zin" id="z${k}" data-van="${z.van}" data-tot="${z.eind}"><div class="pil">${h.esc(z.woorden.join(" "))}</div></div>`).join("\n  ");
const audio = SCENES.filter((s) => s.audio).map((s) =>
  `<audio id="stem${s.id.slice(1)}" src="${s.audio}" data-start="${s.stemStart}" data-duration="${r(s.stem)}" data-volume="1"></audio>`).join("\n");
const stippen = SCENES.slice(1).map((s) => `<span class="stip" style="left:${r((s.t0 / TOTAAL) * 100)}%"></span>`).join("");
const T = { taal, totaal: TOTAAL, scenes: Object.fromEntries(SCENES.map((s) => [s.id, { t0: s.t0, beurt: s.beurt, stemEind: s.stemEind, woorden: s.woorden }])) };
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
  const norm = (w) => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
  const ontbreekt = [];
  const op = (sid, woorden, na = 0) => {
    if (typeof woorden === "object") woorden = woorden[taal];
    const s = T.scenes[sid], doel = String(woorden).split(/\s+/).map(norm);
    for (let k = 0; k + doel.length <= s.woorden.length; k++)
      if (s.woorden[k][1] >= s.t0 + na - 1e-6 && doel.every((d, j) => norm(s.woorden[k + j][0]).startsWith(d))) return s.woorden[k][1];
    ontbreekt.push(`${sid}: "${woorden}"`);
    return s.t0;
  };
  const niets = () => 0;
  const helpers = ["tl", "$", "zet", "later", "inkomend", "plop", "weg", "puls", "schok", "typ", "markeer", "plaats", "vlieg", "kaartIn", "wissel", "streep"];
  new Function("T", "S", "op", ...helpers, fs.readFileSync(path.join(CLIP, "anim.js"), "utf8"))(T, T.scenes, op, ...helpers.map(() => niets));
  if (ontbreekt.length) { console.error(`hook words not found in the text (${taal}):\n  ${ontbreekt.join("\n  ")}`); process.exit(1); }
}
console.log(`${naam} (${taal}): ${SCENES.length} scenes, ${TOTAAL} s, ${metStem} with voice, ${stukken.length} subtitles, theme ${path.basename(THEME)}`);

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
  const at = SCENES.map((s) => r(s.t0 + s.beurt - 0.7)).join(",");
  hf("snapshot", OUT, "--at", at, "--no-end", "--describe", "false", "-o", path.join(OUT, "stills"));
  console.log(`stills: ${path.join(OUT, "stills")}`);
}
if (actie === "render" || actie === "high") {
  const mp4 = path.join(OUT, `${naam}-${taal}.mp4`);
  hf("render", OUT, "-q", actie === "high" ? "high" : "draft", "-o", mp4);
  execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-ss", String(r(SCENES[0].beurt * 0.7)), "-i", mp4, "-frames:v", "1", path.join(OUT, `${naam}-${taal}-cover.png`)]);
  console.log(`video: ${mp4}`);
}
