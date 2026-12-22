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
