#!/usr/bin/env node
// Sets up (or updates) the explainer-clip engine in a project.
//
//   node <skill>/scripts/init.mjs [project-folder]        project folder defaults to the current folder
//
// - copies engine/ to <project>/engine/ (an existing copy is replaced; thema/ and clips/ are never touched)
// - creates package.json when there is none, otherwise adds the two dependencies it needs
// - adds out/, stem/, opname/ and *.mp4 to .gitignore, except where it already has its own rule for them
// - checks Node, ffmpeg and ffprobe, and tells you what is still missing
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const SKILL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SRC = path.join(SKILL, "engine");
const PROJECT = path.resolve(process.argv[2] ?? ".");
const DEST = path.join(PROJECT, "engine");
const version = (d) => (fs.existsSync(path.join(d, "VERSION")) ? fs.readFileSync(path.join(d, "VERSION"), "utf8").trim() : null);

if (!fs.existsSync(PROJECT)) { console.error(`project folder not found: ${PROJECT}`); process.exit(1); }
if (path.resolve(SRC) === path.resolve(DEST)) { console.error("the project folder is the skill's own folder"); process.exit(1); }

// 1. engine
const old = version(DEST), now = version(SRC);
fs.rmSync(DEST, { recursive: true, force: true });
fs.cpSync(SRC, DEST, { recursive: true, filter: (f) => path.basename(f) !== "package.json" });
console.log(old ? `engine updated: ${old} -> ${now}` : `engine installed: ${now}`);

// 2. package.json
const tpl = JSON.parse(fs.readFileSync(path.join(SRC, "package.json"), "utf8"));
const pj = path.join(PROJECT, "package.json");
if (!fs.existsSync(pj)) {
  fs.writeFileSync(pj, JSON.stringify({ ...tpl, name: path.basename(PROJECT).toLowerCase().replace(/[^a-z0-9-]+/g, "-") }, null, 2) + "\n");
  console.log("package.json created");
} else {
  const cur = JSON.parse(fs.readFileSync(pj, "utf8"));
  cur.type ??= "module";
  if (cur.type !== "module") console.warn(`warning: package.json has "type": "${cur.type}"; the engine files are .mjs so they still run, but check that the rest of your project does not rely on it`);
  cur.dependencies = { ...tpl.dependencies, ...cur.dependencies };
  cur.scripts = { ...tpl.scripts, ...cur.scripts };
  fs.writeFileSync(pj, JSON.stringify(cur, null, 2) + "\n");
  console.log("package.json: dependencies and the `clip` script added where missing");
}

// 3. .gitignore
const gi = path.join(PROJECT, ".gitignore");
// Per group: a comment and its rules. A group is left out when .gitignore already has a rule of its own for that folder
// or file type (also a negated one, like !clips/**/stem/*/raw/): what goes in git is the project's choice.
const groups = [
  { own: /node_modules/, lines: ["node_modules/"] },
  { own: /(^|\/)out(\/|$)/, lines: ["# built and rendered: comes from engine/clip.mjs; upload the videos where they belong", "clips/**/out/"] },
  { own: /\.mp4$/, lines: ["*.mp4"] },
  { own: /(^|\/)stem(\/|$)/, lines: ["# voice recordings are large: keep them elsewhere", "clips/**/stem/"] },
  { own: /(^|\/)opname(\/|$)/, lines: ["# screen recordings are large and may show private things", "clips/**/opname/"] },
];
const have = fs.existsSync(gi) ? fs.readFileSync(gi, "utf8") : "";
const rules = have.split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith("#"));
const missing = groups.filter((g) => !rules.some((l) => g.own.test(l))).flatMap((g) => g.lines);
if (missing.length) { fs.writeFileSync(gi, have + (have && !have.endsWith("\n") ? "\n" : "") + missing.join("\n") + "\n"); console.log(".gitignore updated"); }

// 4. prerequisites
const has = (cmd, args) => { try { return execFileSync(cmd, args, { stdio: "pipe" }).toString().split("\n")[0]; } catch { return null; } };
const node = +process.versions.node.split(".")[0];
const problems = [];
if (node < 22) problems.push(`Node.js 22 or newer is needed (this is ${process.versions.node})`);
if (!has("ffmpeg", ["-version"])) problems.push("ffmpeg is not on the PATH");
if (!has("ffprobe", ["-version"])) problems.push("ffprobe is not on the PATH (it comes with ffmpeg)");
console.log(problems.length ? "\nstill to do:\n  - " + problems.join("\n  - ") : "\nNode, ffmpeg and ffprobe found");
console.log(`\nnext:\n  cd ${PROJECT}\n  npm install\n  npx hyperframes browser ensure     # once: the browser the renderer uses\n  node engine/clip.mjs <clip-folder> <lang> stills`);
