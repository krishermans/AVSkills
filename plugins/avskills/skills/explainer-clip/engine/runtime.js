// Runtime of the engine: timeline, helpers and transitions. The clip's anim.js follows, then runtime-end.js.
// Tijden komen uit T (gegenereerd door clip.mjs): elke stap hangt aan een woord, zie op().
window.__timelines = window.__timelines || {};
gsap.registerPlugin(MotionPathPlugin);
const tl = gsap.timeline({ paused: true });
const OVERLAP = 0.45;
const ADV = 0.6; // tekenbreedte van JetBrains Mono in em (ch klopt niet voor dit lettertype)
const r = (n) => Math.round(n * 1000) / 1000;
const $ = (sel) => document.querySelector(sel);
const S = T.scenes;

// Eerste tween op een element: fromTo (zet de beginstand). Elke volgende: immediateRender:false.
const later = (sel, van, naar, t) => tl.fromTo(sel, van, { ...naar, immediateRender: false }, r(t));
const gezien = new Set();
function zet(sel, van, naar, t) {
  if (gezien.has(sel)) return later(sel, van, naar, t);
  gezien.add(sel);
  return tl.fromTo(sel, van, naar, r(t));
}
const inkomend = (sel, t, van = { opacity: 0, y: 30 }) =>
  zet(sel, van, { opacity: 1, x: 0, y: 0, scale: 1, duration: 0.65, ease: "back.out(1.3)" }, t);
const plop = (sel, t) => zet(sel, { opacity: 0, scale: 0.3, rotation: -20 }, { opacity: 1, scale: 1, rotation: 0, duration: 0.55, ease: "back.out(2.2)" }, t);
const weg = (sel, t, naar = 0) => zet(sel, { opacity: 1 }, { opacity: naar, duration: 0.3 }, t);
const puls = (sel, t) => zet(sel, { scale: 1 }, { scale: 1.1, duration: 0.2, ease: "power2.out", yoyo: true, repeat: 1 }, t);
const schok = (sel, t) => zet(sel, { x: 0 }, { keyframes: { x: [0, -14, 12, -9, 6, -3, 0] }, duration: 0.45, ease: "none" }, t);

// Woordtijd: eerste woord (of woordgroep) vanaf t0 + na. Hoofdletters en leestekens tellen niet mee.
const norm = (s) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
// woorden mag een object per taal zijn: op("s1", { nl: "overschrijft", en: "overrides" }).
function op(sid, woorden, na = 0) {
  if (typeof woorden === "object") woorden = woorden[T.taal];
  const s = S[sid], doel = woorden.split(/\s+/).map(norm), lijst = s.woorden;
  for (let k = 0; k + doel.length <= lijst.length; k++) {
    if (lijst[k][1] < s.t0 + na - 1e-6) continue;
    if (doel.every((d, j) => norm(lijst[k + j][0]).startsWith(d))) return lijst[k][1];
  }
  console.warn("woord niet gevonden:", sid, woorden);
  return s.t0 + s.beurt / 2;
}

// Handgetekende ellips rond n tekens (vast pad, seek-veilig).
function cirkel(n) {
  const w = (n + 0.9) * 60, h = 195;
  const x = (v) => Math.round((v / 100) * w), y = (v) => Math.round((v / 40) * h);
  return { viewBox: `0 0 ${w} ${h}`, d: `M${x(10)} ${y(9)} C ${x(30)} ${y(1)}, ${x(78)} ${y(1)}, ${x(93)} ${y(11)} C ${x(102)} ${y(19)}, ${x(96)} ${y(33)}, ${x(70)} ${y(37)} C ${x(45)} ${y(40)}, ${x(12)} ${y(38)}, ${x(5)} ${y(27)} C ${x(0)} ${y(18)}, ${x(8)} ${y(9)}, ${x(26)} ${y(6)}` };
}

// Code typt zich tussen tA en tB (24 tot 90 tekens per seconde). Geeft het einde terug.
function typ(sid, tA, tB) {
  const rijen = [...document.querySelectorAll("#" + sid + "-code .coderegel")];
  const tekens = rijen.reduce((a, rij) => a + rij.querySelector(".typ").textContent.length, 0);
  const cps = Math.min(90, Math.max(24, tekens / Math.max(0.5, tB - tA - 0.12 * rijen.length)));
  let t = tA;
  for (const rij of rijen) {
    const e = rij.querySelector(".typ"), n = e.textContent.length;
    zet("#" + rij.id, { opacity: 0 }, { opacity: 1, duration: 0.01 }, t);
    if (!n) { t += 0.05; continue; }
    const d = r(n / cps);
    zet("#" + e.id, { width: "0em" }, { width: r(n * ADV) + "em", duration: d, ease: `steps(${n})` }, t);
    tl.set(e, { borderRightColor: "var(--accent)" }, r(t));
    later(e, { borderRightColor: "var(--accent)" }, { borderRightColor: "transparent", duration: 0.01 }, t + d + 0.15);
    t += d + 0.12;
  }
  return t;
}

// Regel k oplichten en token omcirkelen op t; optioneel weer uit op tUit.
let cirkelNr = 0;
function markeer(sid, k, token, t, tUit) {
  const rij = $("#" + sid + "-r" + k), kol = rij.querySelector(".typ").textContent.indexOf(token), v = cirkel(token.length);
  const id = `${sid}-cirkel${cirkelNr++}`;
  rij.querySelector(".tekst").insertAdjacentHTML("beforeend",
    `<svg class="cirkel" id="${id}" style="left:${r((kol - 0.9) * ADV)}em;width:${r((token.length + 1.8) * ADV)}em" viewBox="${v.viewBox}" preserveAspectRatio="none"><path pathLength="1" d="${v.d}"/></svg>`);
  zet(`#${sid}-l${k}`, { opacity: 0 }, { opacity: 1, duration: 0.25 }, t);
  zet(`#${id} path`, { strokeDashoffset: 1 }, { strokeDashoffset: 0, autoRound: false, duration: 0.5, ease: "power1.inOut" }, t + 0.1);
  if (tUit !== undefined) {
    zet(`#${sid}-l${k}`, { opacity: 1 }, { opacity: 0, duration: 0.25 }, tUit);
    zet(`#${id}`, { opacity: 1 }, { opacity: 0, duration: 0.25 }, tUit);
  }
}

// Cards stand with their middle on a point and fly along an arc. A clip that lays out slots (like buckets)
// defines its own point helper in anim.js, with the same measures as its html (see the example clip).
function plaats(sel, p, t) { tl.set(sel, { xPercent: -50, yPercent: -50, x: p.x, y: p.y }, r(t)); }
function vlieg(sel, van, naar, t, duur = 0.8) {
  const top = { x: (van.x + naar.x) / 2, y: Math.min(van.y, naar.y) - 140 };
  tl.to(sel, { motionPath: { path: [van, top, naar], curviness: 1.2 }, duration: duur, ease: "power1.inOut", immediateRender: false }, r(t));
}
const kaartIn = (sel, t) => zet(sel, { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1, duration: 0.45, ease: "back.out(2)" }, t);
function wissel(id, t) {
  zet(`#${id}-a`, { opacity: 1, y: 0 }, { opacity: 0, y: -18, duration: 0.2, ease: "power1.in" }, t);
  zet(`#${id}-b`, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.4, ease: "back.out(2)" }, t + 0.1);
}
const streep = (sel, t) => zet(sel, { strokeDashoffset: 1 }, { strokeDashoffset: 0, autoRound: false, duration: 0.4, ease: "power1.inOut" }, t);

// ---------- overgangen ----------
const lijst = [...document.querySelectorAll(".scene")];
for (const [i, el] of lijst.entries()) {
  const s = S[el.id], laatste = i === lijst.length - 1, id = "#" + el.id;
  const van = el.classList.contains("scene-code") ? { opacity: 0, x: 140 } : { opacity: 0, y: 50, scale: 0.985 };
  zet(id, van, { opacity: 1, x: 0, y: 0, scale: 1, duration: 0.6, ease: "power3.out" }, s.t0);
  if (!laatste) {
    zet(id, { opacity: 1 }, { opacity: 0, duration: 0.25, ease: "power1.out" }, s.t0 + s.beurt - 0.05);
    zet(id, { y: 0, scale: 1 }, { y: -40, scale: 0.97, duration: OVERLAP, ease: "power2.in" }, s.t0 + s.beurt - 0.05);
  }
  if ($(id + "-kop")) inkomend(id + "-kop", s.t0 + 0.2);
  if ($(id + "-streep")) zet(id + "-streep", { scaleX: 0, transformOrigin: "0% 50%" }, { scaleX: 1, duration: 0.5, ease: "power2.out" }, s.t0 + 0.45);
}
