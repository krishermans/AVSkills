// HTML building blocks for scenes. Classes come from assets/motor.css and the theme's thema.css.
// Ids follow a fixed pattern (s3, s3-kop, s3-r2, ...): anim.js finds everything again through those ids.
// Clip-specific building blocks (like the buckets of a hash table) live in the clip folder, not here.

export const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// Simple syntax colouring (C#-style keywords by default; pass `keywords` to codeblok for another language).
const KW = new Set("public private protected override virtual abstract static readonly bool int double decimal string object void return is class interface new get set init if else for foreach while in var null true false this base".split(" "));
export function kleur(code, types = [], keywords = KW) {
  const T = new Set(types), K = keywords instanceof Set ? keywords : new Set(keywords);
  return code.replace(/("[^"]*")|(\b\d+\b)|([A-Za-z_]\w*)|([&<>])/g, (m, str, num, id, teken) => {
    if (str) return `<span style="color:var(--code-str)">${esc(str)}</span>`;
    if (num) return `<span style="color:var(--code-num)">${num}</span>`;
    if (id && K.has(id)) return `<span style="color:var(--code-kw)">${id}</span>`;
    if (id && T.has(id)) return `<span style="color:var(--code-type-eigen, var(--code-type))">${id}</span>`;
    if (teken) return esc(teken);
    return m;
  });
}

// Code block whose lines type themselves (anim: typ, markeer). rechts = html at the right of the header.
export function codeblok(sid, bestand, regels, { px = 34, breedte = 1300, rechts = "", types = [], keywords } = {}) {
  const rijen = regels.map((rg, k) =>
    `<div class="coderegel" id="${sid}-r${k}"><div class="licht" id="${sid}-l${k}" style="opacity:0"></div><span class="nr">${k + 1}</span><span class="tekst"><span class="typ" id="${sid}-t${k}">${kleur(rg, types, keywords)}</span></span></div>`).join("\n      ");
  return `<div class="codeblok" id="${sid}-code" style="width:${breedte}px;--code-px:${px}px">
    <div class="kopje"><span>${esc(bestand)}</span>${rechts}</div>
    <div class="regels">
      ${rijen}
    </div>
  </div>`;
}

export const kop = (sid, titel) => `<div class="kop" id="${sid}-kop"><div class="titel">${titel}</div><div class="titel-streep" id="${sid}-streep"></div></div>`;

// Value that swaps (anim: wissel).
export const wis = (id, a, b) => `<span class="wis" id="${id}"><span class="a" id="${id}-a">${a}</span><span class="b" id="${id}-b" style="opacity:0">${b}</span></span>`;

export const aiLabel = (tekst) => `<div class="ai-label"><img src="ai-label.svg" alt=""><span>${tekst}</span></div>`;


// ---------- screen recordings (scene field `opname`) ----------
// Does a point [x, y] or area [x, y, w, h] lie inside the picture?
export const binnen = ([x, y, w = 0, h = 0], f) => [x, y, w, h].every(Number.isFinite) && x >= 0 && y >= 0 && w >= 0 && h >= 0 && x + w <= f.w && y + h <= f.h;

// Where the recording stands on the 1920x1080 stage: "venster" (a card between header and subtitles) or "vol" (full screen).
export function opnameVak({ w, h }, weergave, metKop) {
  if (!["venster", "vol"].includes(weergave)) throw new Error(`weergave "${weergave}" does not exist (venster, vol)`);
  const vol = weergave === "vol", top = vol ? 0 : metKop ? 216 : 84, ruimte = vol ? [1920, 1080] : [1620, 906 - top];
  const s = Math.min(ruimte[0] / w, ruimte[1] / h), b = Math.round(w * s), d = Math.round(h * s);
  return { x: Math.round((1920 - b) / 2), y: Math.round(top + (ruimte[1] - d) / 2), w: b, h: d, vol };
}

// The layer: window (clips) > camera (moves and scales) > film + marks. The marks are one svg in pixels of the recording.
export const opnameLaag = (sid, { info }, doos, { film, wacht, stappen }) => `<div id="${sid}-opname" class="opname-laag${doos.vol ? " vol" : ""}" style="opacity:0">
  <div class="opname-venster" style="left:${doos.x}px;top:${doos.y}px;width:${doos.w}px;height:${doos.h}px">
    <div class="opname-camera" id="${sid}-camera">
      ${film || `<div class="opname-wacht"><b>${esc(wacht)}</b>${stappen.length ? `<ol>${stappen.map((x) => `<li>${esc(x)}</li>`).join("")}</ol>` : ""}</div>`}
      <svg class="opname-merk" id="${sid}-merk" viewBox="0 0 ${info.w} ${info.h}" style="--eenheid:${info.w / doos.w}"></svg>
    </div>
    <div class="opname-toetsen" id="${sid}-toetsen"></div>
  </div>
</div>`;
