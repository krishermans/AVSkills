// ---------- ondertitels en voortgang (motor) ----------
for (const z of document.querySelectorAll("#ondertitels .zin")) {
  tl.set(z, { opacity: 0 }, 0);
  tl.set(z, { opacity: 1 }, +z.dataset.van);
  tl.set(z, { opacity: 0 }, +z.dataset.tot);
}
tl.fromTo("#vg-vul", { scaleX: 0 }, { scaleX: 1, duration: T.totaal, ease: "none" }, 0);

tl.set({}, {}, T.totaal); // de tijdlijn duurt precies zo lang als de clip
window.__timelines["main"] = tl;
