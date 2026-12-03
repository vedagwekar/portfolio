// The pages' side of the picture: it tells the engine (js/engine.js, in a worker) what to show.
// Anything with data-shape="..." turns the picture into that shape when you point at it or scroll to it.
import { books, still, fine } from "./content.js?v=123";

export async function morph({ isHome = false } = {}) {
  const $ = (id) => document.getElementById(id), phone = () => innerWidth <= 860;
  const onepage = document.documentElement.classList.contains("onepage"); // everything fits the window, like home
  const built = document.documentElement.classList.contains("builds");
  if (phone()) document.body.prepend($("stage"));
  const PHOTOS = ["glenmore reservoir, senior sunset", "paul's tomb, kelowna trip '26", "downtown, kelowna trip '26", "victoria college, uoft", "grad photos, scotsman's hill", "crescent heights lookout point"], REAL = ["dock", "rock", "night", "bench", "hill", "bluff"].map((n) => `/assets/photos/real/${n}.jpg`), cv = $("obj"), cap = $("cap") || document.createElement("p"), pics = $("pics") || document.createElement("div");
  const onshelf = !!$("shelf"), base = onepage ? "island" : onshelf ? "shelf" : "photo"; // what it shows when you aren't on anything
  let name = "photo", shown = isHome;
  const hear = (m) => { if (m.w) { cv.style.width = m.w + "px"; cv.style.height = m.h + "px"; } };
  const opt = { isHome, onepage, still, bookIds: books.map((b) => b.id) };
  let say;
  if (cv.transferControlToOffscreen && self.OffscreenCanvas && "WebGL2RenderingContext" in self) {
    const w = new Worker("/js/engine-worker.js?v=123", { type: "module" }), canvas = cv.transferControlToOffscreen();
    w.onmessage = (e) => hear(e.data); w.postMessage({ canvas, opt }, [canvas]); say = (m) => w.postMessage(m);
  } else { const { engine } = await import("./engine.js?v=123"); say = engine(cv, opt, hear); }
  // the text is as big as the window's width allows. to fit the height the gaps close up first, and the text only shrinks after that
  function squeeze() {
    const m = document.querySelector("main"), st = document.documentElement.style, set = (f, k) => { st.setProperty("--f", f + "rem"); st.setProperty("--s", f); st.setProperty("--k", k); };
    if (!(isHome || onepage) || built || phone()) return set(1, 1);
    const fits = () => m.getBoundingClientRect().height <= innerHeight + .5;
    const most = (lo, hi, put) => { put(hi); if (fits()) return hi; for (let i = 0; i < 6; i++) { const t = (lo + hi) / 2; put(t); fits() ? lo = t : hi = t; } return lo; };
    const f = most(.55, 1, (t) => set(t, .35)), k = most(.15, 1.3, (t) => set(f, t)); set(f, k);
  }
  squeeze();
  // where the text is, so the photo can go quiet behind it
  let W, H;
  function view() {
    squeeze(); W = $("stage").clientWidth; H = $("stage").clientHeight;
    const text = [];
    if (isHome && !phone()) {
      const walk = document.createTreeWalker(document.querySelector("main"), NodeFilter.SHOW_TEXT), range = document.createRange();
      while (walk.nextNode()) { if (!walk.currentNode.data.trim()) continue; range.selectNodeContents(walk.currentNode); for (const c of range.getClientRects()) text.push([c.left - 44, c.top + scrollY - 16, c.width + 88, c.height + 32]); }
      const l = $("links").getBoundingClientRect(); text.push([l.left - 20, l.top + scrollY - 10, 300, l.height + 20]);
    }
    say({ view: { W, H, dpr: devicePixelRatio || 1, phone: phone(), nav: $("nav").getBoundingClientRect().bottom, text }, shapes: [...new Set(things.map((a) => a.dataset.shape))] });
  }
  let now = null;
  function show(el) {
    const n = el?.dataset.shape || base; if (now === el && n === name) return;
    now?.classList.remove("now"); now = el; el?.classList.add("now");
    if (n !== name) { name = n; say({ aim: n, now: !shown }); shown = true; }
    if (el?.dataset.cap) cap.textContent = el.dataset.cap;
    cap.classList.toggle("on", !!el?.dataset.cap); pics.style.opacity = el ? 0 : 1; pics.style.pointerEvents = el ? "none" : "";
  }
  const things = [...document.querySelectorAll("[data-shape]")];
  let back = 0, intent = 0, moved = -1e4; // moved: when the page last scrolled. // sweeping over a list only starts a shape once you pause on a row
  // a short wait, so moving between rows goes shape to shape
  things.forEach((a) => {
    const on = () => { clearTimeout(back); show(a); }, soon = () => { clearTimeout(back); clearTimeout(intent); intent = setTimeout(on, performance.now() - moved < 150 ? 200 : 55); }, off = () => { clearTimeout(back); clearTimeout(intent); back = setTimeout(() => { if (performance.now() - moved < 400) return; held = false; rest(); }, 260); };
    a.addEventListener("focus", () => { if (fine || a.matches(":focus-visible")) on(); }); a.addEventListener("blur", () => { if (fine) off(); });
    if (fine) { a.addEventListener("pointerenter", soon); a.addEventListener("pointerleave", off); }
  });
  // on the home page with a cursor it rests on the photo. everywhere else it rests on whatever you have scrolled to
  const stops = isHome ? things.filter((a) => a.closest(".rows")) : things;
  function rest() {
    if (built) return show(stops.find((a) => a.open) || now || stops[0]); // builds shows whichever one is open
    if ((isHome || onepage) && (fine || scrollY < 60)) return show(null);
    if (!stops.length) return;
    // the shelf rests on the row of books, then on each note as it reaches the middle. the last one counts from the bottom of the page
    if (onshelf && fine && !phone()) {
      const all = stops.filter((a) => !a.closest("#shelf")), end = scrollY > 4 && scrollY + innerHeight > document.documentElement.scrollHeight - 4;
      return show(end ? all.at(-1) : all.filter((a) => a.getBoundingClientRect().top < innerHeight * .5).at(-1) || null);
    }
    // the line that picks one moves down the screen as you scroll, so the last can reach it
    const far = Math.max(0, Math.min(1, (scrollY - 60) / Math.max(1, document.documentElement.scrollHeight - innerHeight - 60))), top = phone() ? $("stage").offsetHeight + 20 : innerHeight * .2;
    const at = top + far * Math.max(0, stops.at(-1).getBoundingClientRect().top - top), d = (x) => { const q = x.getBoundingClientRect(); return Math.abs((isHome || phone() ? q.top : Math.max(q.top, Math.min(q.bottom, at))) - at); };
    show(stops.reduce((a, b) => d(b) < d(a) ? b : a));
  }
  let ready = isHome, held = false; // held: a link brought you to one, so it stays until you scroll yourself
  for (const e of ["wheel", "touchmove", "keydown"]) addEventListener(e, () => { held = false; }, { passive: true });
  if (!isHome || !fine) {
    // wait until you stop, so passing a list doesn't run through every shape in it
    const pick = () => { if (!ready || held) return; const on = fine && things.find((a) => a.matches(":hover")); on ? show(on) : rest(); };
    let stop = 0; addEventListener("scroll", () => { moved = performance.now(); clearTimeout(stop); stop = setTimeout(pick, 120); }, { passive: true });
  }
  if (built) things.forEach((a) => a.addEventListener("toggle", () => { if (a.open && ready) { held = false; show(a); } }));
  let drag = null;
  cv.addEventListener("pointerdown", (e) => { drag = e.clientX; cv.setPointerCapture(e.pointerId); say({ drag: true }); });
  cv.addEventListener("pointermove", (e) => { if (drag === null) return; say({ by: e.clientX - drag }); drag = e.clientX; });
  for (const e of ["pointerup", "pointercancel"]) cv.addEventListener(e, () => { drag = null; say({ drag: false }); });
  pics.innerHTML = `<a class="where" href="${REAL[0]}" target="_blank" rel="noopener" title="see the real photo">${PHOTOS[0]}</a>` + PHOTOS.map((t, i) => `<button aria-label="photo ${i + 1}, ${t}" aria-pressed="${!i}"></button>`).join("");
  const dots = [...pics.querySelectorAll("button")], label = pics.querySelector(".where"); let at = 0, turn = 0, word = 0;
  const turnTo = (i) => {
    at = i; say({ photo: i });
    if (label.textContent !== PHOTOS[i] || word) { clearTimeout(word); label.style.opacity = 0; word = setTimeout(() => { word = 0; label.textContent = PHOTOS[i]; label.href = REAL[i]; label.style.opacity = 1; }, 350); }
    dots.forEach((c, k) => c.setAttribute("aria-pressed", k === i));
  };
  // the photos change on their own every so often, until you pick one. they wait while a shape is showing
  const later = () => { turn = setTimeout(() => { if (!now && !document.hidden && !label.matches(":hover, :focus-visible")) turnTo((at + 1) % PHOTOS.length); later(); }, 7000); };
  dots.forEach((b, i) => b.addEventListener("click", () => { clearTimeout(turn); turnTo(i); }));
  if (isHome && !still) later();
  if (isHome) await Promise.race([document.fonts.ready, new Promise((f) => setTimeout(f, 800))]);
  view();
  document.fonts.ready.then(() => { if (!isHome) squeeze(); });
  let rs = 0; new ResizeObserver(() => { clearTimeout(rs); rs = setTimeout(() => { if ($("stage").clientWidth !== W || $("stage").clientHeight !== H) view(); }, 120); }).observe($("stage"));
  const q = location.hash.slice(1);
  // /#drone opens on one shape
  if (isHome) { const want = things.find((a) => a.dataset.shape === q); if (want) { shown = false; show(want); } }
  // the other pages open on the shape of whatever you are reading
  else { ready = true; const to = document.getElementById(decodeURIComponent(q)), el = to?.closest("[data-shape]") || to?.parentElement.querySelector(`#${CSS.escape(to.id)} ~ div [data-shape]`); held = !!el; el ? show(el) : rest(); }
}
