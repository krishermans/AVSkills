// Screen recordings in a clip: find the file, cut and retime it to the voice, and find the moments where something
// happens. Used by clip.mjs for every scene with an `opname` field; see references/clip-format.md.
//
// The recording becomes one silent video, exactly as long as the scene (<out>/opname-<scene>.mp4). HyperFrames only
// has to play that file from the start of the scene, and every rebuild follows the timing of the voice.
import fs from "node:fs";
import path from "node:path";
import { execFileSync, spawn } from "node:child_process";

const FPS = 30;
const EXT = [".mov", ".mp4", ".mkv", ".webm", ".m4v"];
const r = (n) => Math.round(n * 1000) / 1000;

// A value per language ({nl, en}) or one value for all languages. Unlike L() it leaves arrays and numbers alone.
export const perTaal = (v, taal) => (v && typeof v === "object" && !Array.isArray(v) && taal in v ? v[taal] : v);

// opname/<lang>/scene-03.mov wins over opname/scene-03.mov (one recording for all languages).
export function zoekFilm(clip, taal, nr, bestand) {
  if (bestand) {
    const f = path.join(clip, bestand);
    if (!fs.existsSync(f)) throw new Error(`recording not found: ${f}`);
    return f;
  }
  for (const map of [path.join(clip, "opname", taal), path.join(clip, "opname")]) {
    const naam = fs.existsSync(map) && fs.readdirSync(map).find((f) => path.parse(f).name === `scene-${nr}` && EXT.includes(path.extname(f).toLowerCase()));
    if (naam) return path.join(map, naam);
  }
  return null;
}

export function meet(film) {
  const { streams: [s], format } = JSON.parse(execFileSync("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries",
    "stream=width,height,color_space,duration:format=duration", "-of", "json", film]).toString());
  if (!s) throw new Error(`no video in ${film}`);
  return { w: s.width, h: s.height, duur: +(s.duration ?? format.duration), matrix: s.color_space };
}

// The plan: between two anchors the recording plays at normal speed. Too long: it speeds up. Too short: the last frame
// holds until the next anchor. ankers = [[seconds in the scene, seconds in the recording], ...], ascending.
// Returns pieces [{ a, b, m, m2, snel }]: scene time a..b shows recording m..m2 (b - a may be longer: hold).
export function plan({ ankers, knip = [], van = 0, tot, duur, eind }) {
  const slot = Math.min(tot ?? duur, duur);
  const pts = [[0, van], ...ankers];
  if (tot !== undefined) pts.push([eind, slot]);
  const stukken = [];
  pts.forEach(([a, m], k) => {
    const [b, m2] = pts[k + 1] ?? [eind, Math.min(slot, Infinity)];
    if (b - a < 1e-6) return;
    let delen = [[m, m2]];
    for (const [x, y] of knip) delen = delen.flatMap(([p, q]) => (y <= p || x >= q ? [[p, q]] : [[p, x], [y, q]].filter(([u, v]) => v - u > 1e-6)));
    const lengte = delen.reduce((s, [p, q]) => s + q - p, 0);
    const vast = k + 1 < pts.length; // the piece after the last anchor simply plays on at normal speed
    const snel = vast ? Math.max(1, lengte / (b - a)) : 1;
    if (!delen.length) delen = [[Math.max(0, m2 - 1 / FPS), m2]];
    let t = a;
    delen.forEach(([p, q], j) => {
      if (t >= b - 1e-6) return;
      const einde = j === delen.length - 1 ? b : Math.min(b, t + (q - p) / snel);
      stukken.push({ a: r(t), b: r(einde), m: r(p), m2: r(q), snel: r(snel) });
      t = einde;
    });
  });
  return stukken;
}

// Cuts, retimes and (optionally) makes areas unreadable. vervaag = [{ vak: [x, y, w, h], van, tot }] in pixels and
// seconds of the recording: it happens in the file itself, so the original pixels never reach the video (the stills of `frames` do show them).
export function monteer({ film, info, stukken, vervaag = [], uit }) {
  // Read only the part that is used. Start at the last frame before it, not at the second itself: a recording has no
  // frames while nothing moves, so the picture at that second may be much older.
  const eerste = Math.min(...stukken.map((s) => s.m)), einde = Math.max(...stukken.map((s) => s.m2));
  const tijden = execFileSync("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "packet=pts_time", "-of", "csv=p=0", film], { maxBuffer: 1 << 28 })
    .toString().split("\n").map(parseFloat).filter((x) => x <= eerste);
  const begin = r(Math.max(0, tijden.reduce((a, b) => Math.max(a, b), 0) - 0.005));
  // screen recordings have a variable frame rate (no frames while nothing moves): fill up first, or trim goes wrong
  const matrix = !info.matrix || info.matrix === "unknown" ? "bt709" : "auto";
  let f = `[0:v]fps=60:start_time=0,tpad=stop_mode=clone:stop_duration=1[b0]`, laatste = "b0";
  vervaag.forEach(({ vak: [x, y, w, h], van = 0, tot = info.duur }, k) => {
    const blok = Math.max(8, Math.round(h / 3));
    const kl = [Math.max(1, Math.round(w / blok)), Math.max(1, Math.round(h / blok))];
    f += `;[${laatste}]split[p${k}][q${k}];[q${k}]crop=${w}:${h}:${x}:${y}:exact=1,scale=${kl[0]}:${kl[1]}:flags=area,scale=${w}:${h}:flags=bilinear[m${k}]`
      + `;[p${k}][m${k}]overlay=${x}:${y}:enable='between(t,${r(van - begin)},${r(tot - begin)})'[b${k + 1}]`;
    laatste = `b${k + 1}`;
  });
  // count in frames from the start of the scene, so rounding does not add up over many pieces
  const st = stukken.map((s) => ({ ...s, n: Math.round(s.b * FPS) - Math.round(s.a * FPS) })).filter((s) => s.n > 0);
  f += `;[${laatste}]split=${st.length}${st.map((_, k) => `[i${k}]`).join("")}`;
  st.forEach((s, k) => {
    f += `;[i${k}]trim=${r(s.m - begin)}:${r(Math.max(s.m2, s.m + 0.02) - begin)},setpts=(PTS-STARTPTS)/${s.snel},fps=${FPS},tpad=stop_mode=clone:stop=${s.n},trim=end_frame=${s.n},setpts=PTS-STARTPTS[v${k}]`;
  });
  f += `;${st.map((_, k) => `[v${k}]`).join("")}concat=n=${st.length}:v=1,crop=trunc(iw/2)*2:trunc(ih/2)*2:0:0,`
    + `scale=in_color_matrix=${matrix}:out_color_matrix=bt709:out_range=tv,format=yuv420p,setparams=colorspace=bt709:color_primaries=bt709:color_trc=bt709[v]`;
  execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-ss", String(begin), "-t", String(r(einde - begin + 1)), "-i", film, "-filter_complex", f, "-map", "[v]", "-an", "-r", String(FPS),
    "-c:v", "libx264", "-preset", "veryfast", "-crf", "14", "-movflags", "+faststart", uit], { stdio: ["ignore", "ignore", "inherit"] });
}

// Moments where the picture changes: [{ van, tot, vak, sprong }], times in seconds and vak = [x, y, w, h] in pixels of the
// recording. A `sprong` (at once, nothing moved) is usually the answer to a click: the click sits just before it. A longer
// change is a moving pointer, typing or a progress bar. A blinking caret is too small to count.
export async function momenten(film, info) {
  const B = 960, H = 2 * Math.round((B * info.h) / info.w / 2), n = B * H, MIN = n * 0.00004, HZ = 10;
  const ff = spawn("ffmpeg", ["-loglevel", "error", "-i", film, "-vf", `fps=${HZ}:start_time=0,scale=${B}:${H}:flags=area,format=gray`, "-an", "-f", "rawvideo", "-"], { stdio: ["ignore", "pipe", "inherit"] });
  const lijst = [];
  let vorig = Buffer.alloc(0), stuk = [], lengte = 0, k = 0;
  const kijk = (beeld) => {
    if (vorig.length) {
      let aantal = 0, x0 = B, y0 = H, x1 = 0, y1 = 0;
      for (let i = 0; i < n; i++) if (Math.abs(beeld[i] - vorig[i]) > 24) {
        const x = i % B, y = (i / B) | 0;
        aantal++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
      if (aantal >= MIN) {
        const t = k / HZ, l = lijst.at(-1);
        if (l && t - l.tot < 0.35) { l.tot = t; l.r = [Math.min(l.r[0], x0), Math.min(l.r[1], y0), Math.max(l.r[2], x1), Math.max(l.r[3], y1)]; }
        else lijst.push({ van: t, tot: t, r: [x0, y0, x1, y1] });
      }
    }
    vorig = beeld; k++;
  };
  for await (const d of ff.stdout) {
    stuk.push(d); lengte += d.length;
    if (lengte < n) continue;
    let alles = Buffer.concat(stuk);
    while (alles.length >= n) { kijk(alles.subarray(0, n)); alles = alles.subarray(n); }
    stuk = [alles]; lengte = alles.length;
  }
  const s = info.w / B;
  return lijst.map(({ van, tot, r: [x0, y0, x1, y1] }) => ({ van, tot, sprong: tot - van < 0.15, vak: [x0 * s, y0 * s, (x1 - x0 + 1) * s, (y1 - y0 + 1) * s].map(Math.round) }));
}

// Full-size stills of the recording, named after their time: one before and one after every change.
export async function beelden(film, info, map) {
  const lijst = await momenten(film, info), eind = Math.max(0, info.duur - 0.1);
  fs.rmSync(map, { recursive: true, force: true });
  fs.mkdirSync(map, { recursive: true });
  // in frames of a filled-up 20 fps stream: a recording has no frames while nothing moves, so seeking to a second gives
  // the next frame that exists (after the click instead of before it), or none at all near the end
  const HZ = 20, nrs = [0, ...lijst.flatMap((m) => [m.van - 0.15, m.tot + 0.15]), eind].map((t) => Math.round(Math.min(Math.max(0, t), eind) * HZ));
  const uniek = [...new Set(nrs)].sort((a, b) => a - b);
  execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-i", film, "-vf",
    `fps=${HZ}:start_time=0,tpad=stop_mode=clone:stop_duration=1,select='${uniek.map((n) => `eq(n,${n})`).join("+")}',scale=out_range=pc,format=yuvj420p`,
    "-an", "-fps_mode", "passthrough", "-q:v", "3", path.join(map, "nr-%d.jpg")], { stdio: ["ignore", "ignore", "inherit"] });
  uniek.forEach((n, k) => fs.renameSync(path.join(map, `nr-${k + 1}.jpg`), path.join(map, `${(n / HZ).toFixed(2).padStart(6, "0")}s.jpg`)));
  return { lijst, aantal: uniek.length };
}
