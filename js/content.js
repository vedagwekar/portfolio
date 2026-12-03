// what the pages share: the rows built from js/work.js and js/books.js, and the contact links.
import { WORK, PROJECTS } from "./work.js?v=122";
import { ENTRIES } from "./books.js?v=122";
import { ICONS, LOGOS } from "./icons.js?v=122";
export const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
export const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
export const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
export const MONTHS = "jan feb mar apr may jun jul aug sep oct nov dec".split(" ");
export const nice = (d) => d ? `${MONTHS[+d.slice(5) - 1]} ${d.slice(0, 4)}` : "";
export const slug = (t) => t.replace(/\W+/g, "-");
// the shape each one turns the photo into; the shapes are in js/morph.js
const SHAPES = { "waterloo aerial robotics": "drone", "sustainable physical ai society": "plant", "youth policy council": "hall", squint: "face", homeward: "house", "lightning response": "tyre", "cetr index": "bars" };
const when = (p) => p.tags.find((t) => /\d{4}/.test(t)) || "";
export const work = WORK.map((w) => ({ ...w, side: w.what, when: w.when.replace(" →", " to now"), shape: SHAPES[w.name] || "page" }));
export const built = PROJECTS.map((p) => ({ ...p, side: p.tags.filter((t) => t !== when(p)).join(", "), when: when(p), shape: SHAPES[p.name] || "page" }));
export const books = ENTRIES.filter((e) => e.kind === "book");
export const notes = ENTRIES.filter((e) => e.essay !== false).map((e) => ({ ...e, when: nice(e.date), shape: e.kind === "book" ? `book${books.indexOf(e)}` : "page" }));
const logo = (n, url) => `<a href="${url}" aria-label="${n}"><svg viewBox="0 0 24 24" aria-hidden="true">${LOGOS[n]}</svg></a>`;
document.getElementById("links").insertAdjacentHTML("afterbegin", `<a href="mailto:vagwekar@uwaterloo.ca">email</a><a href="/resume.pdf">resume</a>${logo("github", "https://github.com/vedagwekar")}${logo("linkedin", "https://www.linkedin.com/in/vedagwekar")}${logo("x", "https://x.com/vedagwekar")}`);

// the shelf tab opens a small menu: a mark for each book, and its name when you point at it. on the home page the picture turns into it too
const tab = document.querySelector('#nav a[href="/shelf"]'), home = document.documentElement.classList.contains("home");
if (tab && fine) {
  const drop = document.createElement("div"), where = (b) => `/shelf#${b.essay === false ? b.id : `note/${b.id}`}`;
  drop.className = "drop"; tab.replaceWith(drop);
  drop.innerHTML = `<ul aria-label="books">${books.map((b, i) => `<li><a href="${where(b)}"${home ? ` data-shape="book${i}"` : ""}><span>${esc(b.title)}</span><svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[b.id] || ""}</svg></a></li>`).join("")}</ul>`;
  drop.prepend(tab);
  drop.addEventListener("keydown", (e) => { if (e.key === "Escape") document.activeElement.blur(); });
}

// one entry on the experience page, and one row of the builds catalogue
const host = (u) => (u.includes("github.com") ? "github" : new URL(u).hostname.replace(/^www\./, ""));
const pts = (p) => `<ul class="points">${p.points.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>`;
const out = (p) => `<p class="out">${p.stack ? `<span class="soft">${esc(p.stack)}</span>` : ""}${[{ label: host(p.url), url: p.url }, ...(p.links || [])].map((l) => `<a href="${l.url}" target="_blank" rel="noopener">${esc(l.label)} ↗</a>`).join("")}</p>`;
const reel = (p) => `${p.video ? `<button class="reel" type="button" data-video="${p.video}" data-name="${esc(p.name)}" aria-label="play the ${esc(p.name)} video"><img src="https://i.ytimg.com/vi/${p.video}/maxresdefault.jpg" alt="" decoding="async" /><span class="preview" aria-hidden="true"></span><span class="play" aria-hidden="true">▶ watch</span></button>` : ""}`;
export const item = (p) => `<article class="item" id="${slug(p.name)}" data-shape="${p.shape}">
  <h3><span>${esc(p.name)}</span><span class="r">${esc(p.when)}</span></h3>
  <p class="soft">${esc(p.side)}</p>
  ${pts(p)}
  ${out(p)}
</article>`;
export const entry = (p, i) => `<details class="item" name="build" id="${slug(p.name)}" data-shape="${p.shape}"${i ? "" : " open"}>
  <summary><span class="n">0${i + 1}</span><h3><span>${esc(p.name)}</span><span class="r">${esc(p.when)}</span></h3><p class="soft">${esc(p.side)}</p></summary>
  <div class="in">
    <p>${esc(p.more)}</p>
    ${reel(p)}
    ${pts(p)}
    ${out(p)}
  </div>
</details>`;
