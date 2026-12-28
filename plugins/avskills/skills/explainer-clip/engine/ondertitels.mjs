// Subtitle chunks: at most MAX words, and a sentence is never cut so that only its last word or two move on.
// Each sentence is divided on its own, preferably after a comma, into chunks of at least MIN words.
const MAX = 7, MIN = 3;

// words: [[word, time], ...] of one scene. Returns the same items, grouped per subtitle.
export function verdeel(words) {
  const zinnen = [];
  let zin = [];
  for (const w of words) {
    zin.push(w);
    // a sentence of one word ("No.") stays with the next one
    if (/[.?!:]$/.test(w[0]) && zin.length >= 2) { zinnen.push(zin); zin = []; }
  }
  if (zin.length) zinnen.push(zin);
  return zinnen.flatMap(verdeelZin);
}

// Cheapest way to divide one sentence: few chunks, evenly filled, breaks after commas.
function verdeelZin(zin) {
  const n = zin.length, beste = [{ kost: 0, delen: [] }];
  for (let eind = 1; eind <= n; eind++) {
    for (let start = Math.max(0, eind - MAX); start < eind; start++) {
      const len = eind - start;
      const kost = beste[start].kost + 20 + (MAX - len) ** 2 / 2
        + (len < MIN && n > MAX ? 1000 : 0) - (eind < n && /[,;]$/.test(zin[eind - 1][0]) ? 12 : 0);
      if (!beste[eind] || kost < beste[eind].kost) beste[eind] = { kost, delen: [...beste[start].delen, zin.slice(start, eind)] };
    }
  }
  return beste[n].delen;
}
