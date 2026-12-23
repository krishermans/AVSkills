#!/usr/bin/env node
// Turns voice recordings (Voice Memos, phone, laptop) into clean, levelled narration.
//
//   node master.mjs <file-or-folder> [more...] [options]
//   node master.mjs --setup                     download the DeepFilterNet binary (once)
//
// Options:
//   -o, --out <file|folder>   output; default: "<name>-master.wav" next to the source, and for a folder called
//                             raw/ the folder above it (stem/nl/raw/scene-01.m4a -> stem/nl/scene-01.wav)
//   --lufs <n>                loudness target (default -16)
//   --denoise <dB>            most noise reduction DeepFilterNet may apply (default 100 = no limit)
//   --pause <dB>              attenuation of clicks, breaths and room noise between phrases (default 18, 0 = off)
//   --eq <0..1>               how far the tone moves towards the target curve (default 0.7, 0 = off)
//   --basic                   ffmpeg's own denoiser instead of DeepFilterNet
//   --ab                      also write <name>-ab.wav: the original at equal loudness, then the result
//   --update                  only recordings without output or newer than it (replaces that output)
//   --force                   overwrite existing output
//
// The timing never changes: nothing is cut, output and input have the same number of samples.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { parseArgs } from "node:util";

const SR = 48000;
const DF = {
  version: "0.5.6",
  // Only builds that were tested with this script. Elsewhere: put deep-filter on the PATH or set DEEP_FILTER.
  builds: { "darwin-arm64": { asset: "deep-filter-0.5.6-aarch64-apple-darwin", sha256: "4601e7f4e4c03e59a4c5b5000216ef3add3e808799cfccd95e14e83ea4611081" } },
};
const CACHE = path.join(process.env.XDG_CACHE_HOME || path.join(os.homedir(), ".cache"), "avskills");
const DF_BIN = path.join(CACHE, `deep-filter-${DF.version}`);
const AUDIO = /\.(m4a|qta|wav|mp3|aac|aif|aiff|flac|caf|mp4|mov)$/i;

const die = (msg) => { console.error(`error: ${msg}`); process.exit(1); };
const run = (cmd, args) => {
  const p = spawnSync(cmd, args, { maxBuffer: 2 ** 30 });
  if (p.error) throw new Error(`${cmd}: ${p.error.message}`);
  if (p.status !== 0) throw new Error(`${cmd} failed:\n${p.stderr.toString().slice(-1500)}`);
  return p;
};
const db = (x) => 20 * Math.log10(Math.max(x, 1e-9));
const lin = (d) => 10 ** (d / 20);
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const pct = (arr, p) => { const s = Float64Array.from(arr).sort(); return s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))] : -120; };

// ---------- audio in and out ----------
const read = (file, af) => {
  const { stdout } = run("ffmpeg", ["-v", "error", "-i", file, "-map", "0:a:0", ...(af ? ["-af", af] : []), "-ac", "1", "-ar", String(SR), "-f", "f32le", "-"]);
  return new Float32Array(stdout.buffer.slice(stdout.byteOffset, stdout.byteOffset + (stdout.length & ~3)));
};
const write = (file, x, codec = "pcm_s24le") => {
  const p = spawnSync("ffmpeg", ["-v", "error", "-y", "-f", "f32le", "-ar", String(SR), "-ac", "1", "-i", "-", "-c:a", codec, file], { input: Buffer.from(x.buffer, x.byteOffset, x.byteLength), maxBuffer: 2 ** 30 });
  if (p.status !== 0) throw new Error(`could not write ${file}: ${p.stderr}`);
};
const fit = (x, n) => { if (x.length === n) return x; const y = new Float32Array(n); y.set(x.subarray(0, n)); return y; };
const loudness = (file) => {
  const t = run("ffmpeg", ["-hide_banner", "-nostats", "-i", file, "-af", "ebur128=peak=true", "-f", "null", "-"]).stderr.toString();
  const s = t.slice(t.lastIndexOf("Summary:"));
  const g = (re) => Number(re.exec(s)?.[1]);
  return { I: g(/I:\s+(-?[\d.]+|-inf) LUFS/), LRA: g(/LRA:\s+([\d.]+) LU/), TP: g(/Peak:\s+(-?[\d.]+) dBFS/) };
};

// How many samples `y` runs behind `x` (at most 50 ms), measured on the loudest 2 seconds.
const delay = (x, y) => {
  const W = Math.min(2 * SR, x.length), M = SR / 20;
  let from = 0, most = -1;
  for (let a = 0; a + W <= x.length; a += SR / 2) { let e = 0; for (let k = a; k < a + W; k += 8) e += x[k] ** 2; if (e > most) { most = e; from = a; } }
  let lag = 0, best = -Infinity;
  for (let d = 0; d <= M; d++) { let s = 0; for (let k = from; k < from + W && k + d < y.length; k++) s += x[k] * y[k + d]; if (s > best) { best = s; lag = d; } }
  return lag;
};

// ---------- where is the speech? ----------
const HOP = SR / 100; // 10 ms
const levels = (x) => {
  const n = Math.ceil(x.length / HOP), out = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    let s = 0; const a = i * HOP, b = Math.min(x.length, a + HOP);
    for (let k = a; k < b; k++) s += x[k] * x[k];
    out[i] = db(Math.sqrt(s / (b - a)));
  }
  return out;
};
// Speech = runs above a threshold that contain something long and loud enough to be a syllable. Generous margins keep
// soft consonants at the edges of words; a lone click or breath in a pause has no syllable near it and falls outside.
const speechMap = (lv) => {
  const loud = pct(lv.filter((v) => v > -70), 0.9);
  // with a noisy floor the threshold moves up, or the noise itself would count as speech
  const syllable = clamp(pct(lv, 0.1) + 8, loud - 20, loud - 8);
  const n = lv.length, on = new Uint8Array(n);
  const PRE = 15, POST = 20, MIN = 6;
  for (let i = 0; i < n;) {
    if (lv[i] < syllable) { i++; continue; }
    let j = i; while (j < n && lv[j] >= syllable) j++;
    if (j - i >= MIN) on.fill(1, Math.max(0, i - PRE), Math.min(n, j + POST));
    i = j;
  }
  return { on, loud };
};
// Attenuate what lies outside speech, with fades; the pause keeps its length and some of its room tone.
const quietPauses = (x, on, amount) => {
  const y = Float32Array.from(x), floor = -amount;
  // look ahead: the gate opens before the word (30 ms) and closes slowly after it (100 ms)
  const up = amount / (0.03 * SR), down = amount / (0.1 * SR);
  const g = new Float32Array(x.length);
  let v = floor;
  for (let k = 0; k < x.length; k++) { v = on[(k / HOP) | 0] ? 0 : Math.max(floor, v - down); g[k] = v; }
  for (let k = x.length - 2; k >= 0; k--) g[k] = Math.max(g[k], g[k + 1] - up);
  for (let k = 0; k < x.length; k++) y[k] *= lin(g[k]);
  return y;
};

// ---------- tone ----------
// Octave bands relative to 250-500 Hz. Target: close, clear spoken voice; chosen for this skill, not a standard.
const BANDS = [
  { f: 177, lo: 125, hi: 250, target: -0.5 },
  { f: 354, lo: 250, hi: 500, target: 0 },
  { f: 707, lo: 500, hi: 1000, target: -4 },
  { f: 1414, lo: 1000, hi: 2000, target: -7 },
  { f: 2828, lo: 2000, hi: 4000, target: -8.5 },
  { f: 5657, lo: 4000, hi: 8000, target: -11.5 },
  { f: 11314, lo: 8000, hi: 16000, target: -18 },
];
const fft = (re, im) => {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit;
    if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const a = (-2 * Math.PI) / len, h = len >> 1;
    for (let k = 0; k < h; k++) {
      const c = Math.cos(a * k), s = Math.sin(a * k);
      for (let i = k; i < n; i += len) {
        const r = re[i + h] * c - im[i + h] * s, m = re[i + h] * s + im[i + h] * c;
        re[i + h] = re[i] - r; im[i + h] = im[i] - m; re[i] += r; im[i] += m;
      }
    }
  }
};
const tone = (x, on) => {
  const N = 4096, acc = new Float64Array(BANDS.length);
  for (let a = 0; a + N <= x.length; a += N / 2) {
    if (!on[((a + N / 2) / HOP) | 0]) continue;
    const re = new Float64Array(N), im = new Float64Array(N);
    for (let i = 0; i < N; i++) re[i] = x[a + i] * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / N));
    fft(re, im);
    BANDS.forEach((b, k) => { for (let i = Math.ceil((b.lo * N) / SR); i < (b.hi * N) / SR; i++) acc[k] += re[i] ** 2 + im[i] ** 2; });
  }
  const d = [...acc].map((p) => 10 * Math.log10(p + 1e-20));
  return d.map((v) => v - d[1]);
};
const eqGains = (have, strength) => {
  const want = BANDS.map((b, k) => b.target - have[k]);
  const mean = want.reduce((a, b) => a + b, 0) / want.length; // only the shape counts, level comes later
  return want.map((w, k) => clamp((w - mean) * strength, -5, k === BANDS.length - 1 ? 3 : 5));
};

// ---------- denoise ----------
const findDeepFilter = () => {
  if (process.env.DEEP_FILTER) return process.env.DEEP_FILTER;
  if (fs.existsSync(DF_BIN)) return DF_BIN;
  return spawnSync("deep-filter", ["--version"]).status === 0 ? "deep-filter" : null;
};
const setup = async () => {
  const b = DF.builds[`${process.platform}-${process.arch}`];
  if (!b) die(`no tested build for ${process.platform}-${process.arch}. Get deep-filter ${DF.version} from https://github.com/Rikorose/DeepFilterNet/releases and set DEEP_FILTER to its path, or use --basic.`);
  if (fs.existsSync(DF_BIN)) return console.log(`already installed: ${DF_BIN}`);
  const url = `https://github.com/Rikorose/DeepFilterNet/releases/download/v${DF.version}/${b.asset}`;
  console.log(`downloading ${url}`);
  const res = await fetch(url);
  if (!res.ok) die(`download failed: HTTP ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  const sum = createHash("sha256").update(buf).digest("hex");
  if (sum !== b.sha256) die(`checksum mismatch (${sum}); nothing installed`);
  fs.mkdirSync(CACHE, { recursive: true });
  fs.writeFileSync(DF_BIN, buf, { mode: 0o755 });
  console.log(`installed: ${DF_BIN}`);
};

// ---------- the chain ----------
const master = (src, out, o, deepFilter) => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "voice-master-"));
  const T = (f) => path.join(tmp, f);
  try {
    // 0. as recorded
    const raw = read(src);
    const n = raw.length;
    if (n < SR / 2) throw new Error("shorter than half a second");
    const peak = db(raw.reduce((m, v) => Math.max(m, Math.abs(v)), 0));
    if (peak < -60) throw new Error("the recording is (almost) silent");
    let flat = 0; const top = lin(peak) * 0.999;
    for (let k = 2; k < n; k++) if (Math.abs(raw[k]) >= top && Math.abs(raw[k - 1]) >= top && Math.abs(raw[k - 2]) >= top) flat++;
    const rawFile = T("raw.wav"); write(rawFile, raw, "pcm_f32le");
    const before = loudness(rawFile);

    // 1. rumble out, level up so the denoiser always sees speech at the same level
    const gain = clamp(-20 - before.I, -20, 30);
    const pre = `highpass=f=70:p=2,volume=${gain.toFixed(2)}dB,alimiter=limit=0.9:level=0:latency=1`;

    // 2. noise, hum, part of the room
    let x;
    if (deepFilter) {
      run("ffmpeg", ["-v", "error", "-y", "-i", rawFile, "-af", `${pre},apad=pad_dur=0.1`, "-c:a", "pcm_s16le", T("in.wav")]);
      fs.mkdirSync(T("df"));
      run(deepFilter, ["-D", "-a", String(o.denoise), "-o", T("df"), T("in.wav")]);
      x = fit(read(T("df/in.wav")), n);
    } else {
      const ref = fit(read(rawFile, pre), n);
      const floor = clamp(pct(levels(ref), 0.1), -80, -20);
      const late = read(rawFile, `${pre},apad=pad_dur=0.1,afftdn=nr=18:nf=${floor.toFixed(1)}`);
      x = fit(late.subarray(delay(ref, late)), n); // afftdn does not compensate its own delay
    }

    // 3. clicks, breaths and noise in the pauses
    const { on, loud } = speechMap(levels(x));
    if (o.pause > 0) x = quietPauses(x, on, o.pause);

    // 4. tone towards the target, de-esser, 5. compression in two gentle steps
    const have = tone(x, on), eq = eqGains(have, o.eq);
    write(T("clean.wav"), x, "pcm_f32le");
    const chain = [
      `volume=${(-20 - loud).toFixed(2)}dB`,
      ...eq.map((g, k) => `equalizer=f=${BANDS[k].f}:t=o:w=1.2:g=${g.toFixed(2)}`),
      "deesser=i=0.35:m=0.5:f=0.5",
      "acompressor=threshold=-24dB:ratio=2.2:attack=20:release=250:knee=6:detection=rms",
      "acompressor=threshold=-14dB:ratio=3:attack=4:release=80:knee=4:detection=rms",
    ].join(",");
    let y = fit(read(T("clean.wav"), chain), n);

    // 6. loudness, with a true-peak limiter (4x oversampled); a second round corrects what the limiter took
    let g = 0, after;
    for (let i = 0; i < 3; i++) {
      write(T("comp.wav"), y, "pcm_f32le");
      if (i === 0) g = o.lufs - loudness(T("comp.wav")).I;
      const z = fit(read(T("comp.wav"), `volume=${g.toFixed(2)}dB,aresample=192000,alimiter=limit=${lin(-1.8).toFixed(4)}:attack=5:release=60:level=0:latency=1,aresample=${SR}`), n);
      write(T("out.wav"), z);
      after = loudness(T("out.wav"));
      if (Math.abs(o.lufs - after.I) < 0.2) break;
      g += o.lufs - after.I;
    }
    fs.mkdirSync(path.dirname(out), { recursive: true });
    if (/\.wav$/i.test(out)) fs.copyFileSync(T("out.wav"), out);
    else run("ffmpeg", ["-v", "error", "-y", "-i", T("out.wav"), ...(/\.(m4a|mp3)$/i.test(out) ? ["-b:a", "192k"] : []), out]);

    if (o.ab) {
      const ab = out.replace(/\.[^.]+$/, "-ab.wav");
      run("ffmpeg", ["-v", "error", "-y", "-i", rawFile, "-i", T("out.wav"), "-filter_complex",
        `[0]volume=${(after.I - before.I).toFixed(2)}dB,alimiter=limit=0.84:level=0:latency=1,apad=pad_dur=0.7[a];[a][1]concat=n=2:v=0:a=1`, "-c:a", "pcm_s24le", ab]);
    }

    // report: level of the pauses against the level of the speech, before and after
    const gap = (s) => { const l = levels(s), sp = [], pa = []; l.forEach((v, i) => (on[i] ? sp : pa).push(v)); return pa.length > 20 ? pct(sp, 0.9) - pct(pa, 0.5) : null; };
    const fin = read(T("out.wav"));
    const f = (v) => (v == null ? "n/a" : v.toFixed(1));
    console.log(`\n${path.basename(src)} -> ${out}`);
    console.log(`  length      ${(n / SR).toFixed(3)} s -> ${(fin.length / SR).toFixed(3)} s`);
    console.log(`  loudness    ${f(before.I)} -> ${f(after.I)} LUFS   range ${f(before.LRA)} -> ${f(after.LRA)} LU   true peak ${f(before.TP)} -> ${f(after.TP)} dB`);
    console.log(`  speech above pauses  ${f(gap(raw))} -> ${f(gap(fin))} dB`);
    console.log(`  eq          ${eq.map((v, k) => `${BANDS[k].f}:${v >= 0 ? "+" : ""}${v.toFixed(1)}`).join("  ")}`);
    if (flat > 20) console.log("  WARNING: the recording clips (flat peaks). Record again with more distance; this cannot be repaired here.");
    const snr = gap(raw);
    if (snr != null && snr < 20) console.log("  WARNING: a lot of noise in the recording. Listen for a watery or lispy voice; if so try --denoise 18, or record again closer to the phone.");
    if (Math.abs(o.lufs - after.I) > 0.5) console.log(`  WARNING: loudness target ${o.lufs} not reached`);
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
};

// ---------- command line ----------
let a;
try {
  a = parseArgs({ allowPositionals: true, options: {
    out: { type: "string", short: "o" }, lufs: { type: "string", default: "-16" }, denoise: { type: "string", default: "100" },
    pause: { type: "string", default: "18" }, eq: { type: "string", default: "0.7" }, basic: { type: "boolean" }, ab: { type: "boolean" },
    force: { type: "boolean" }, update: { type: "boolean" }, setup: { type: "boolean" }, help: { type: "boolean", short: "h" },
  } });
} catch (e) { die(e.message); }
const v = a.values;
if (v.help || (!v.setup && !a.positionals.length)) {
  console.log(fs.readFileSync(new URL(import.meta.url), "utf8").split("\n").slice(1).filter((l, i, all) => all.slice(0, i + 1).every((m) => m.startsWith("//"))).map((l) => l.slice(3)).join("\n"));
  process.exit(v.help ? 0 : 1);
}
if (v.setup) { await setup(); process.exit(0); }

const num = (k, lo, hi) => { const x = Number(v[k]); if (!(x >= lo && x <= hi) || v[k].trim() === "") die(`--${k} must be between ${lo} and ${hi} (write a negative value as --${k}=-18)`); return x; };
const opt = { lufs: num("lufs", -30, -10), denoise: num("denoise", 0, 100), pause: num("pause", 0, 60), eq: num("eq", 0, 1), ab: v.ab };
for (const c of ["ffmpeg", "ffprobe"]) if (spawnSync(c, ["-version"]).status !== 0) die(`${c} is not on the PATH`);
const deepFilter = v.basic ? null : findDeepFilter();
if (!v.basic && !deepFilter) die("DeepFilterNet is not installed. Run this script with --setup (28 MB from github.com/Rikorose/DeepFilterNet), or use --basic for ffmpeg's simpler denoiser.");

const jobs = [];
for (const p of a.positionals.map((p) => path.resolve(p))) {
  if (!fs.existsSync(p)) die(`not found: ${p}`);
  const dir = fs.statSync(p).isDirectory();
  const files = dir ? fs.readdirSync(p).filter((f) => AUDIO.test(f) && !f.startsWith(".") && !/-(master|ab)\.wav$/.test(f)).sort().map((f) => path.join(p, f)) : [p];
  if (!files.length) die(`no recordings in ${p}`);
  for (const f of files) jobs.push(f);
}
const outIsFile = v.out && AUDIO.test(v.out);
if (outIsFile && jobs.length > 1) die("--out names one file, but there are several recordings; give a folder");
const target = (src) => {
  const name = path.parse(src).name, dir = path.dirname(src);
  if (outIsFile) return path.resolve(v.out);
  if (v.out) return path.join(path.resolve(v.out), `${name}.wav`);
  return path.basename(dir) === "raw" ? path.join(path.dirname(dir), `${name}.wav`) : path.join(dir, `${name}-master.wav`);
};
if (v.update) {
  // the later of mtime and ctime: a recording that was copied in keeps its old mtime
  const fresh = (s) => { const t = target(s), i = fs.statSync(s); return t !== s && fs.existsSync(t) && fs.statSync(t).mtimeMs >= Math.max(i.mtimeMs, i.ctimeMs); };
  const todo = jobs.filter((s) => !fresh(s));
  if (todo.length < jobs.length) console.log(`up to date: ${jobs.length - todo.length} of ${jobs.length}`);
  jobs.splice(0, jobs.length, ...todo);
}
const seen = new Map();
for (const s of jobs) {
  const t = target(s);
  if (t === s) die(`output would overwrite the recording: ${s}`);
  if (seen.has(t)) die(`${path.basename(s)} and ${path.basename(seen.get(t))} would both become ${t}`);
  if (fs.existsSync(t) && !v.force && !v.update) die(`${t} exists; add --force to replace it, or --update to do only new and changed recordings`);
  seen.set(t, s);
}
let failed = 0;
for (const s of jobs) try { master(s, target(s), opt, deepFilter); } catch (e) { failed++; console.error(`\n${path.basename(s)}: ${e.message}`); }
if (failed) process.exit(1);
