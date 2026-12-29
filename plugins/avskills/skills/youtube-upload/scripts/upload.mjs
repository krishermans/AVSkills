// Uploads finished explainer clips to YouTube through the YouTube Data API v3. Run from the project folder.
//
//   node upload.mjs auth                      sign in once (opens a browser)
//   node upload.mjs plan   <clip-folder>...   show what an upload would do; changes nothing
//   node upload.mjs upload <clip-folder>...   upload every language of these clips
//
// Options: --lang=nl       one language only
//          --force         also clips without voice recordings, or with a video older than the clip
//          --replace       upload again although this clip and language are in the log (new video, new link)
//
// Settings: youtube.config.json in the project folder. Log: the file named in the settings (default youtube-log.json).
// Credentials stay outside the project: $YOUTUBE_UPLOAD_HOME or ~/.config/youtube-upload/.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import http from "node:http";
import crypto from "node:crypto";
import { execFile, execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";

const API = "https://www.googleapis.com/youtube/v3";
const UPLOAD = "https://www.googleapis.com/upload/youtube/v3";
const SCOPE = "https://www.googleapis.com/auth/youtube";
const HOME = process.env.YOUTUBE_UPLOAD_HOME ?? path.join(os.homedir(), ".config/youtube-upload");
const CLIENT = path.join(HOME, "client_secret.json");
const TOKEN = path.join(HOME, "token.json");
const ROOT = process.cwd();
// an API error is for the user: the message, not a stack trace
process.on("uncaughtException", (e) => { console.error(e.message); process.exit(1); });

const stop = (m) => { console.error(m); process.exit(1); };
const readJson = (f) => JSON.parse(fs.readFileSync(f, "utf8"));

// ---------- arguments and settings ----------
const [actie, ...rest] = process.argv.slice(2);
const opties = Object.fromEntries(rest.filter((a) => a.startsWith("--")).map((a) => { const [k, v] = a.slice(2).split("="); return [k, v ?? true]; }));
const mappen = rest.filter((a) => !a.startsWith("--"));
if (!["auth", "plan", "upload"].includes(actie)) stop("usage: upload.mjs auth | plan <clip-folder>... | upload <clip-folder>...  [--lang=xx] [--force] [--replace]");

// ---------- sign in (OAuth for desktop apps, loopback + PKCE) ----------
const client = () => {
  if (!fs.existsSync(CLIENT)) stop(`missing ${CLIENT}\nSee references/google-cloud-setup.md of the youtube-upload skill.`);
  const c = readJson(CLIENT);
  return c.installed ?? stop(`${CLIENT} is not an OAuth client of type "Desktop app"`);
};
const tokenRequest = async (params) => {
  const c = client();
  const res = await fetch(c.token_uri, { method: "POST", body: new URLSearchParams({ client_id: c.client_id, client_secret: c.client_secret, ...params }) });
  const body = await res.json();
  if (!res.ok) stop(`sign-in failed: ${body.error} ${body.error_description ?? ""}\nRun: node upload.mjs auth`);
  return body;
};
async function auth() {
  const c = client();
  const verifier = crypto.randomBytes(48).toString("base64url");
  const state = crypto.randomBytes(16).toString("hex");
  const { code, redirect } = await new Promise((resolve, reject) => {
    let redirect;
    const server = http.createServer((req, res) => {
      const q = new URL(req.url, redirect).searchParams;
      if (q.get("state") !== state) { res.writeHead(404).end(); return; }
      res.writeHead(200, { "content-type": "text/plain; charset=utf-8" }).end(q.get("code") ? "Signed in. You can close this tab." : "Sign-in cancelled.");
      server.close();
      q.get("code") ? resolve({ code: q.get("code"), redirect }) : reject(new Error(q.get("error")));
    }).listen(0, "127.0.0.1", () => {
      redirect = `http://127.0.0.1:${server.address().port}`;
      const url = `${c.auth_uri}?${new URLSearchParams({ client_id: c.client_id, redirect_uri: redirect, response_type: "code", scope: SCOPE, access_type: "offline", prompt: "consent select_account",
        state, code_challenge: crypto.createHash("sha256").update(verifier).digest("base64url"), code_challenge_method: "S256" })}`;
      console.log(`Open this address if the browser does not open by itself:\n${url}\n`);
      const open = { darwin: ["open", [url]], win32: ["rundll32", ["url.dll,FileProtocolHandler", url]] }[process.platform] ?? ["xdg-open", [url]];
      execFile(...open, () => {});
    });
  });
  const t = await tokenRequest({ code, code_verifier: verifier, redirect_uri: redirect, grant_type: "authorization_code" });
  fs.mkdirSync(HOME, { recursive: true, mode: 0o700 });
  fs.writeFileSync(TOKEN, JSON.stringify({ refresh_token: t.refresh_token }), { mode: 0o600 });
  console.log(`signed in; channel: ${(await kanaal()).snippet.title}`);
}

let toegang;
async function api(url, { method = "GET", body, headers = {}, raw } = {}) {
  if (!toegang) {
    if (!fs.existsSync(TOKEN)) stop("not signed in. Run: node upload.mjs auth");
    toegang = (await tokenRequest({ refresh_token: readJson(TOKEN).refresh_token, grant_type: "refresh_token" })).access_token;
  }
  const res = await fetch(url, { method, headers: { authorization: `Bearer ${toegang}`, ...(body && !raw && { "content-type": "application/json" }), ...headers },
    body: raw ? body : body && JSON.stringify(body) });
  if (!res.ok) {
    const e = await res.json().catch(() => ({}));
    throw new Error(`${method} ${new URL(url).pathname}: ${res.status} ${e.error?.errors?.[0]?.reason ?? ""} ${e.error?.message ?? res.statusText}`);
  }
  return res;
}
const get = async (wat, params) => (await api(`${API}/${wat}?${new URLSearchParams(params)}`)).json();
async function alles(wat, params) {
  const uit = [];
  let pageToken;
  do {
    const p = await get(wat, { maxResults: 50, ...params, ...(pageToken && { pageToken }) });
    uit.push(...p.items);
    pageToken = p.nextPageToken;
  } while (pageToken);
  return uit;
}
const kanaal = async () => (await get("channels", { part: "snippet", mine: true })).items?.[0] ?? stop("this Google account has no YouTube channel");

if (actie === "auth") { await auth(); process.exit(0); }

const CONFIG = path.join(ROOT, "youtube.config.json");
if (!fs.existsSync(CONFIG)) stop(`missing ${CONFIG}, see SKILL.md of the youtube-upload skill`);
const config = { privacy: "unlisted", madeForKids: false, categoryId: "27", title: "{number} {title}", log: "youtube-log.json", ...readJson(CONFIG) };
const LOG = path.resolve(ROOT, config.log);
const log = fs.existsSync(LOG) ? readJson(LOG) : {};
const bewaar = () => fs.writeFileSync(LOG, JSON.stringify(log, null, 2) + "\n");

// ---------- playlist order: by the number the title starts with ----------
const nummer = (t) => t.match(/^\s*(\d+(?:[-.]\d+)*)/)?.[1].split(/[-.]/).map(Number);
const vergelijk = (a, b) => { for (let i = 0; i < Math.max(a.length, b.length); i++) { const d = (a[i] ?? -1) - (b[i] ?? -1); if (d) return d; } return 0; };
// position = before the first video with a higher number; unnumbered videos keep their place
const plek = (items, titel) => { const n = nummer(titel); const i = n ? items.findIndex((x) => { const m = nummer(x.snippet.title); return m && vergelijk(m, n) > 0; }) : -1; return i < 0 ? items.length : i; };

// ---------- what to upload ----------
async function lees(map) {
  const dir = path.resolve(ROOT, map);
  const clipFile = path.join(dir, "clip.mjs");
  if (!fs.existsSync(clipFile)) stop(`no clip.mjs in ${map}`);
  const m = await import(pathToFileURL(clipFile));
  if (!m.naam) stop(`${map}: clip.mjs has no \`export const naam\``);
  return Object.keys(config.languages).filter((l) => !opties.lang || l === opties.lang).map((taal) => {
    const kies = (v) => (typeof v === "string" ? v : v?.[taal]);
    const uit = path.join(dir, "out", taal);
    const video = path.join(uit, `${m.naam}-${taal}.mp4`);
    const titel = config.title.replace("{number}", nummer(m.naam)?.join("-").replace(/(^|-)(\d)(?=-|$)/g, "$10$2") ?? "").replace("{title}", kies(m.titel) ?? m.naam).trim();
    const beschrijving = kies(m.beschrijving);
    const fouten = [], waarschuwingen = [];
    if (!fs.existsSync(video)) fouten.push(`no video ${path.relative(ROOT, video)}: render it first`);
    if (!beschrijving) fouten.push(`no description for "${taal}": add \`export const beschrijving\` to clip.mjs`);
    if (titel.length > 100 || /[<>]/.test(titel)) fouten.push("title is longer than 100 characters or contains < or >");
    if (/[<>]/.test(beschrijving ?? "")) fouten.push("description contains < or >, which YouTube refuses");
    const stem = path.join(dir, "stem", taal);
    const opnames = fs.existsSync(stem) && fs.readdirSync(stem, { recursive: true }).some((f) => /\.(wav|m4a|mp3|flac|aac)$/i.test(f));
    if (!opnames) (opties.force ? waarschuwingen : fouten).push("no voice recordings, so this looks like a draft (--force to upload anyway)");
    if (fs.existsSync(video)) {
      const t = fs.statSync(video).mtimeMs;
      const nieuwer = ["clip.mjs", "anim.js", "clip.css"].filter((f) => fs.existsSync(path.join(dir, f)) && fs.statSync(path.join(dir, f)).mtimeMs > t + 1000);
      // a changed description is not a changed video
      const echt = nieuwer.filter((f) => f !== "clip.mjs");
      if (echt.length) (opties.force ? waarschuwingen : fouten).push(`${echt.join(", ")} changed after the render (--force to upload anyway)`);
      else if (nieuwer.length) waarschuwingen.push("clip.mjs changed after the render: check that only texts for YouTube changed");
    }
    const sleutel = `${m.naam}|${taal}`;
    return { map, dir, uit, taal, video, titel, beschrijving, sleutel, fouten, waarschuwingen, playlist: config.languages[taal].playlist };
  });
}

// ---------- thumbnail: the title slide, without the burned-in subtitle ----------
function thumbnail(c) {
  const doel = path.join(c.uit, "thumbnail.png");
  const index = path.join(c.uit, "index.html");
  const hf = path.join(ROOT, "node_modules/hyperframes/bin/hyperframes.mjs");
  if (fs.existsSync(index) && fs.existsSync(hf)) {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "yt-thumb-"));
    try {
      const comp = path.join(tmp, "comp");
      fs.cpSync(c.uit, comp, { recursive: true, filter: (f) => !/\.(mp4|srt)$/i.test(f) && path.basename(f) !== "stills" });
      const html = fs.readFileSync(index, "utf8");
      fs.writeFileSync(path.join(comp, "index.html"), html.replace("</head>", "<style>#ondertitels{display:none!important}</style>\n</head>"));
      const duur = Number(html.match(/data-duration="([\d.]+)"[^>]*data-track-index="0"/)?.[1] ?? 3);
      const stills = path.join(tmp, "stills");
      execFileSync(process.execPath, [hf, "snapshot", comp, "--at", String(Math.round(duur * 70) / 100), "--no-end", "--describe", "false", "-o", stills], { cwd: ROOT, stdio: "pipe" });
      const png = fs.readdirSync(stills).find((f) => /^frame.*\.png$/i.test(f)) ?? fs.readdirSync(stills).find((f) => f.endsWith(".png") && !f.startsWith("contact"));
      fs.copyFileSync(path.join(stills, png), doel);
      return doel;
    } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
  }
  const cover = c.video.replace(/\.mp4$/, "-cover.png");
  if (!fs.existsSync(cover)) throw new Error("no thumbnail: neither out/<lang>/index.html nor a cover image");
  console.warn("  thumbnail taken from the cover: it may show a subtitle");
  return cover;
}

// ---------- upload ----------
async function upload(c, playlist) {
  let e = log[c.sleutel];
  const oud = opties.replace ? e : undefined;
  if (oud) e = undefined;
  if (!e) {
    const data = fs.readFileSync(c.video);
    const start = await api(`${UPLOAD}/videos?uploadType=resumable&part=snippet,status&notifySubscribers=false`, { method: "POST",
      headers: { "x-upload-content-type": "video/mp4", "x-upload-content-length": String(data.length) },
      body: { snippet: { title: c.titel, description: c.beschrijving, categoryId: config.categoryId, defaultLanguage: c.taal, defaultAudioLanguage: c.taal },
        status: { privacyStatus: config.privacy, selfDeclaredMadeForKids: config.madeForKids } } });
    const video = await (await api(start.headers.get("location"), { method: "PUT", body: data, raw: true, headers: { "content-type": "video/mp4" } })).json();
    e = log[c.sleutel] = { videoId: video.id, title: c.titel, uploaded: new Date().toISOString(), ...(oud && { replaces: oud.videoId }) };
    bewaar();
    console.log(`  uploaded: https://youtu.be/${video.id}`);
    if (video.status?.privacyStatus !== config.privacy) console.warn(`  WARNING: YouTube set the visibility to "${video.status?.privacyStatus}", not "${config.privacy}"`);
  }
  if (!e.thumbnail) {
    try {
      const png = thumbnail(c);
      await api(`${UPLOAD}/thumbnails/set?videoId=${e.videoId}&uploadType=media`, { method: "POST", body: fs.readFileSync(png), raw: true, headers: { "content-type": "image/png" } });
      e.thumbnail = true; bewaar();
      console.log("  thumbnail set");
    } catch (fout) { console.warn(`  thumbnail failed (run upload again to retry): ${fout.message}`); process.exitCode = 1; }
  }
  if (!e.playlist) {
    const items = await alles("playlistItems", { part: "snippet", playlistId: playlist.id });
    if (oud) for (const x of items.filter((x) => x.snippet.resourceId.videoId === oud.videoId)) await api(`${API}/playlistItems?id=${x.id}`, { method: "DELETE" });
    const over = items.filter((x) => !oud || x.snippet.resourceId.videoId !== oud.videoId);
    if (!over.some((x) => x.snippet.resourceId.videoId === e.videoId)) {
      const position = plek(over, c.titel);
      await api(`${API}/playlistItems?part=snippet`, { method: "POST", body: { snippet: { playlistId: playlist.id, position, resourceId: { kind: "youtube#video", videoId: e.videoId } } } });
      console.log(`  added to "${c.playlist}" at position ${position + 1}`);
    }
    e.playlist = true; bewaar();
  }
  if (oud) console.log(`  the old video https://youtu.be/${oud.videoId} still exists: delete it in YouTube Studio if you no longer want it`);
}

// ---------- plan / upload ----------
if (!mappen.length) stop("name at least one clip folder");
if (!config.languages) stop("youtube.config.json has no `languages`");
const clips = (await Promise.all(mappen.map(lees))).flat();
clips.sort((a, b) => vergelijk(nummer(a.titel) ?? [], nummer(b.titel) ?? []));

const online = fs.existsSync(TOKEN);
if (!online && actie === "upload") stop("not signed in. Run: node upload.mjs auth");
const lijsten = {};
if (online) {
  const k = await kanaal();
  console.log(`channel: ${k.snippet.title}`);
  if (config.channel && ![k.snippet.title, k.snippet.customUrl].includes(config.channel)) stop(`settings expect channel "${config.channel}". Run auth again and pick that one.`);
  const eigen = await alles("playlists", { part: "snippet", mine: true });
  for (const naam of new Set(clips.map((c) => c.playlist))) {
    const p = eigen.filter((x) => x.snippet.title === naam);
    if (p.length !== 1) stop(`${p.length ? "more than one" : "no"} playlist called "${naam}" on this channel (there are: ${eigen.map((x) => x.snippet.title).join(", ") || "none"})`);
    const items = await alles("playlistItems", { part: "snippet", playlistId: p[0].id });
    const genummerd = items.map((x) => nummer(x.snippet.title)).filter(Boolean);
    if (genummerd.length < items.length) console.log(`note: "${naam}" holds ${items.length - genummerd.length} video(s) without a number; they stay where they are`);
    if (genummerd.some((n, i) => i && vergelijk(genummerd[i - 1], n) > 0)) console.log(`note: the numbered videos in "${naam}" are not in order; check the positions below`);
    lijsten[naam] = { id: p[0].id, items };
  }
} else console.log("not signed in: playlist positions are not shown");

let overgeslagen = 0;
for (const c of clips) {
  const eerder = log[c.sleutel];
  const items = lijsten[c.playlist]?.items;
  const dubbel = !eerder && items?.find((x) => x.snippet.title === c.titel);
  if (dubbel && !opties.force) c.fouten.push(`"${c.playlist}" already has a video with this title, not in the log (--force to upload anyway)`);
  const klaar = eerder && eerder.thumbnail && eerder.playlist && !opties.replace;
  console.log(`\n${c.titel}  [${c.taal}]${klaar ? `  already uploaded: https://youtu.be/${eerder.videoId}` : ""}`);
  if (klaar) continue;
  c.waarschuwingen.forEach((w) => console.log(`  warning: ${w}`));
  if (c.fouten.length) { c.fouten.forEach((f) => console.log(`  SKIPPED: ${f}`)); overgeslagen++; continue; }
  if (actie === "plan") {
    let waar = "";
    if (items) {
      const position = plek(items, c.titel);
      waar = `, position ${position + 1}${position ? ` after "${items[position - 1].snippet.title}"` : ""}`;
      items.splice(position, 0, { snippet: { title: c.titel, resourceId: {} } }); // so the next position is right
    }
    console.log(`  ${path.relative(ROOT, c.video)} (${(fs.statSync(c.video).size / 1e6).toFixed(1)} MB)\n  playlist: ${c.playlist}${waar}\n  visibility: ${config.privacy}, made for kids: ${config.madeForKids ? "yes" : "no"}\n  description: ${c.beschrijving.replace(/\n/g, "\n    ")}`);
    continue;
  }
  try { await upload(c, lijsten[c.playlist]); }
  catch (fout) { console.error(`  FAILED: ${fout.message}`); process.exitCode = 1; if (/quota|uploadLimit/i.test(fout.message)) stop("limit reached; run the same command again later"); }
}
if (overgeslagen) { console.log(`\n${overgeslagen} skipped`); process.exitCode = 1; }
