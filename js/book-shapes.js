// a shape for each book, picked from something in it. every function returns one random point on the shape:
// [x, y, z, colour, brightness]
const R = Math.random, TAU = Math.PI * 2, S = Math.sin, C = Math.cos;
const pick = (list) => { const total = list.reduce((s, [k]) => s + k, 0); let r = R() * total; for (const [k, f] of list) if ((r -= k) <= 0) return f(); return list[0][1](); };
const box = (x, y, z, a, b, c, col) => () => {
  const s = [b * c, a * c, a * b], t = R() * (s[0] + s[1] + s[2]), u = R() * 2 - 1, v = R() * 2 - 1, q = R() < .5 ? -1 : 1;
  return t < s[0] ? [x + q * a, y + u * b, z + v * c, col] : t < s[0] + s[1] ? [x + u * a, y + q * b, z + v * c, col] : [x + u * a, y + v * b, z + q * c, col];
};
const ell = (x, y, z, a, b, c, col) => () => { const w = R() * 2 - 1, p = R() * TAU, r = Math.sqrt(1 - w * w); return [x + a * r * C(p), y + b * w, z + c * r * S(p), col]; };
const tube = (p, q, r, r2 = r, col) => () => { // a rod from p to q
  const t = R(), a = R() * TAU, d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], L = Math.hypot(...d), n = d.map((v) => v / L), up = Math.abs(n[1]) > .9 ? [1, 0, 0] : [0, 1, 0];
  let u = [n[1] * up[2] - n[2] * up[1], n[2] * up[0] - n[0] * up[2], n[0] * up[1] - n[1] * up[0]]; const l = Math.hypot(...u); u = u.map((v) => v / l);
  const w = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]], k = r + (r2 - r) * t;
  return [0, 1, 2].map((i) => p[i] + d[i] * t + (u[i] * C(a) + w[i] * S(a)) * k).concat([col]);
};
const GOLD = [240, 190, 92], STONE = [132, 158, 148], WOOD = [176, 108, 66], STEEL = [176, 184, 204], RED = [226, 66, 56], PINK = [236, 160, 158], WHITE = [250, 244, 236], DARK = [70, 60, 66], LAV = [196, 184, 246], TEAL = [104, 176, 170];

// thus spoke zarathustra: the tightrope walker between two towers
const ropeY = (x) => .34 - .16 * (1 - (x / .92) ** 2);
const fy = ropeY(.1), walker = [
  [1.1, tube([.02, fy, 0], [.1, fy + .2, 0], .025, .035, WHITE)], [1.1, tube([.2, fy + .01, 0], [.11, fy + .2, 0], .025, .035, WHITE)], [1.6, tube([.105, fy + .19, 0], [.12, fy + .42, 0], .06, .07, WHITE)],
  [1, ell(.13, fy + .52, 0, .07, .08, .07, WHITE)], [1, tube([-.4, fy + .37, .12], [.64, fy + .31, .12], .014, .014, GOLD)], [.4, tube([.1, fy + .39, 0], [-.06, fy + .35, .12], .025, .02, WHITE)], [.4, tube([.12, fy + .39, 0], [.28, fy + .33, .12], .025, .02, WHITE)]];
const tower = (x) => [[4.2, box(x, -.4, 0, .17, .72, .17, STONE)], [1.1, box(x, .34, 0, .22, .05, .22, STONE)], ...[-.16, 0, .16].map((o) => [.3, box(x + o, .44, .19, .04, .05, .03, STONE)]), [.35, box(x, .02, .18, .04, .1, .01, [255, 206, 120])], [.35, box(x, -.45, .18, .04, .1, .01, [255, 206, 120])]];
const zarathustra = () => pick([...tower(-1.08), ...tower(1.08), [1.3, () => { const x = (R() * 2 - 1) * .94, a = R() * TAU; return [x, ropeY(x) + .012 * S(a), .012 * C(a), GOLD]; }], ...walker.map(([k, f]) => [k * 1.6, () => { const p = f(); return [.1 + (p[0] - .1) * 1.4, fy + (p[1] - fy) * 1.4, p[2] * 1.4, p[3]]; }])]);

// the count of monte cristo: the treasure
const lid = (u, a, r) => { const y = r * S(a) * .62, z = r * C(a) + .46, k = -1.0; return [u, -.06 + y * C(k) - z * S(k) * 1 + 0, -.46 + y * S(k) + z * C(k)]; };
const chest = () => pick([
  [4.5, box(0, -.46, 0, .82, .38, .46, WOOD)], [.5, box(-.5, -.46, 0, .07, .385, .47, GOLD)], [.5, box(.5, -.46, 0, .07, .385, .47, GOLD)], [.5, box(0, -.22, .47, .11, .13, .02, GOLD)], [.12, box(0, -.24, .5, .025, .05, .01, DARK)],
  [3.6, () => { const u = R() * 2 - 1, a = R() * Math.PI, band = Math.abs(Math.abs(u) - .61) < .085; return [...lid(u * .82, a, .46), band ? GOLD : WOOD]; }],
  [.9, () => { const a = R() * Math.PI; return [...lid((R() < .5 ? -1 : 1) * .82, a, .46 * Math.sqrt(R())), WOOD]; }],
  [2.6, () => { const p = R() * TAU, r = Math.sqrt(R()), x = r * C(p) * .76, z = r * S(p) * .42, h = .26 * (1 - r * r) + .05 * S(x * 31) * S(z * 37); return [x, -.08 + h, z, R() < .1 ? WHITE : GOLD, .8 + .5 * R()]; }]]);

// one hundred years of solitude: a yellow butterfly
const wing = (cx, cy, a, b, rot) => () => { const p = R() * TAU, r = Math.sqrt(R()), u = r * C(p), v = r * S(p), x = cx + a * u * C(rot) - b * v * S(rot), y = cy + a * u * S(rot) + b * v * C(rot), s = R() < .5 ? -1 : 1;
  if (x < .03) return [s * .05, y * .3, 0, DARK];
  const edge = r > .86, vein = Math.abs((Math.atan2(y + .02, x - .02) * 5.2) % 1) < .07, spot = Math.hypot(u - .62, v) < .15;
  return [s * x, y, .02, edge || spot ? [150, 78, 24] : vein ? [224, 150, 30] : [255, 206, 74], edge ? .55 : 1]; };
const butterfly = () => pick([[6, wing(.58, .4, .66, .4, .62)], [3.6, wing(.44, -.36, .48, .34, -.72)], [1, ell(0, -.04, .03, .06, .46, .06, WOOD)], [.25, ell(0, .46, .03, .07, .07, .07, WOOD)],
  ...[-1, 1].map((s) => [.2, () => { const t = R(); return [s * (.03 + t * .3), .5 + .42 * Math.sqrt(t), .03 + .1 * t, GOLD]; }])]);

// the picture of dorian gray: half of the portrait has gone bad
const portrait = () => { for (;;) { const x = (R() * 2 - 1) * .66, y = (R() * 2 - 1) * .86, rot = x > .06 + .07 * S(y * 9);
  const head = (x / .25) ** 2 + ((y - .24) / .34) ** 2 < 1, hair = (x / .3) ** 2 + ((y - .36) / .32) ** 2 < 1 && y > .36 - .12 * C(x * 9), neck = Math.abs(x) < .1 && y < 0 && y > -.3, body = y < -.2 && (x / .64) ** 2 + ((y + .9) / .68) ** 2 < 1, collar = body && Math.abs(x) < .02 + (y + .62) * .5 && y > -.6;
  const eye = Math.hypot(Math.abs(x) - .1, (y - .25) * 1.7) < .042, mouth = Math.abs(y - .07) < .016 && Math.abs(x) < .085, nose = Math.abs(x - .015) < .012 && y > .12 && y < .22;
  let c = [84, 60, 44], k = .5;
  if (body) { c = collar ? WHITE : [92, 84, 130]; k = collar ? 1.1 : .75; }
  if (neck || head) { c = [240, 196, 160]; k = 1; }
  if (head && (eye || mouth || nose)) { c = [120, 60, 50]; k = .25; }
  if (hair && !(head && y < .46 - .1 * C(x * 9))) { c = [232, 178, 84]; k = .85; }
  if (rot && (head || hair || neck || body)) { const bad = S(x * 41 + S(y * 23) * 2) * S(y * 37 + x * 11); if (bad > .5) k *= .3; c = c.map((v, i) => v * [.66, .86, .55][i]); if (hair) c = [150, 160, 140]; }
  if (rot && R() < .04) return [x, y - R() * .25, .05 + R() * .2, [130, 160, 100], .5];
  return [x, y, 0, c, k]; } };
const bar = (x, y, a, b) => () => { const [px, py, pz] = box(x, y, 0, a, b, .09)(), q = S((px + py) * 26); return [px, py, pz + (pz > 0 ? .02 * q : 0), GOLD, .75 + .35 * (q > 0)]; };
const dorian = () => pick([[6, portrait], [1.7, bar(-.8, 0, .12, 1.08)], [1.7, bar(.8, 0, .12, 1.08)], [1.2, bar(0, .97, .7, .11)], [1.2, bar(0, -.97, .7, .11)], ...[[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([a, b]) => [.4, ell(a * .82, b * 1.0, .07, .16, .16, .08, [255, 214, 130])])]);

// crime and punishment: the axe
const tipped = (f, a) => () => { const [x, y, z, ...o] = f(), c = C(a), s = S(a); return [x * c - y * s, x * s + y * c, z, ...o]; };
const axe = tipped(() => pick([[3.4, tube([0, -1.12, 0], [0, .86, 0], .07, .055, WOOD)], [.5, ell(0, -1.12, 0, .09, .07, .09, WOOD)], [1.2, box(-.12, .52, 0, .13, .15, .11, STEEL)],
  [4.6, () => { const t = Math.sqrt(R()), x = .04 + t * .66, h = .15 + .38 * t ** 1.9, v = R() * 2 - 1, arc = .09 * (1 - v * v) * t ** 3; return [x + arc, .52 + v * h - .07 * t * t, (R() < .5 ? -1 : 1) * .11 * (1 - t), t > .87 ? RED : STEEL, t > .87 ? 1.2 : .95]; }]]), -.42);

// red rising: a slingblade
const sling = () => pick([[2.6, tube([.5, -1.15, 0], [.34, .74, 0], .045, .04, [120, 96, 104])], ...[-.95, -.5, .5].map((y) => [.28, box(.42 - y * .085, y, 0, .065, .035, .065, GOLD)]),
  [6, () => { const t = R(), v = R(), q = 1 - t, x = q * q * .4 + 2 * q * t * -.35 + t * t * -1.0, y = q * q * .74 + 2 * q * t * 1.32 + t * t * .16, w = .34 * Math.sqrt(q) * (1 - .25 * q); const dx = 2 * q * -.75 + 2 * t * -.65, dy = 2 * q * .58 + 2 * t * -1.16, L = Math.hypot(dx, dy);
    return [x - dy / L * w * v * -1 * -1, y + dx / L * w * v, (R() < .5 ? -1 : 1) * .05 * (1 - v), v > .84 ? [255, 190, 150] : RED, v > .84 ? 1.3 : .95]; }]]);

// beyond good and evil: the abyss looking back
const eye = () => pick([
  [2.2, () => { const x = (R() * 2 - 1) * 1.12, s = R() < .62 ? 1 : -1, y = s * (s > 0 ? .62 : .5) * C(x / 1.12 * Math.PI / 2) ** .8, a = R() * TAU; return [x, y + .045 * S(a), .26 * (1 - x * x / 1.3) + .05 * C(a), WHITE, 1.1]; }],
  [2, () => { for (;;) { const x = (R() * 2 - 1) * 1.1, e = C(x / 1.12 * Math.PI / 2) ** .8, y = -.5 * e + R() * 1.12 * e; if (Math.hypot(x, y - .03) > .47) return [x, y, .2 * (1 - x * x / 1.3) - .03, [150, 140, 176], .36]; } }],
  [5, () => { const n = Math.floor(R() * 10), spoke = R() < .28, r = spoke ? .07 + R() * .39 : .07 + n * .043, p = spoke ? Math.floor(R() * 26) / 26 * TAU : R() * TAU, d = (.46 - r) / .4; return [r * C(p), .03 + r * S(p), .24 - d * d * 1.1, [235 - 110 * d, 214 - 120 * d, 255 - 40 * d], 1.15 - .6 * d]; }],
  [1.1, () => { const p = R() * TAU, a = R() * TAU, r = .47 + .025 * C(a); return [r * C(p), .03 + r * S(p), .25 + .03 * S(a), [167, 139, 250], 1.2]; }]]);

// animal farm: the pig
const pig = () => pick([[6, ell(-.1, -.02, 0, .76, .46, .44, PINK)], [2.6, ell(.7, .14, 0, .34, .33, .31, PINK)], [.8, tube([.94, .06, 0], [1.14, .04, 0], .16, .15, PINK)], [.5, () => { const p = R() * TAU, r = .15 * Math.sqrt(R()), y = r * C(p), z = r * S(p), hole = Math.hypot(y, Math.abs(z) - .06) < .035; return [1.14, .04 + y, z, hole ? DARK : [250, 190, 186], hole ? .15 : 1.1]; }],
  ...[-1, 1].flatMap((s) => [[.5, () => { const t = R(), v = (R() * 2 - 1) * (1 - t); return [.6 + v * .13 + t * .16, .42 + t * .25 - t * t * .1, s * (.17 + t * .12), [214, 120, 124]]; }], [.1, ell(.93, .24, s * .19, .035, .04, .03, [20, 16, 20])],
    ...[-.5, .34].map((x) => [.7, tube([x, -.3, s * .24], [x + .02, -.78, s * .25], .13, .1, PINK)]), ...[-.48, .36].map((x) => [.2, tube([x, -.78, s * .25], [x, -.88, s * .25], .1, .1, DARK)])]),
  [.4, () => { const t = R(), a = t * TAU * 1.8; return [-.85 - t * .26, .12 + .1 * S(a) + t * .1, .1 * C(a), PINK]; }]]);

// exhalation: lungs, breathing
const lung = (s) => () => { const w = R() * 2 - 1, p = R() * TAU, r = Math.sqrt(1 - w * w), k = 1 - .34 * Math.max(0, w), x = r * C(p) * .38 * k, inner = -s * x > .2 ? -s * .2 : x; return [s * .47 + inner - s * .1 * Math.max(0, w), -.2 + w * .74 - .16 * Math.max(0, -w) * (s * inner > 0 ? 1 : -.5), r * S(p) * .32, LAV, .62]; };
const twig = [];
const grow = (x, y, a, len, n, s) => { const x2 = x + S(a) * len, y2 = y - C(a) * len; if (x2 < .2) return; twig.push([x, y, x2, y2, n]); if (n) { grow(x2, y2, a + .42, len * .74, n - 1, s); grow(x2, y2, a - .4, len * .74, n - 1, s); } };
grow(.22, .22, .12, .22, 4, 1); grow(.24, .2, .9, .2, 4, 1); 
const lungs = () => pick([[3.6, lung(1)], [3.6, lung(-1)],
  [3.4, () => { const b = twig[Math.floor(R() * twig.length)], t = R(), s = R() < .5 ? -1 : 1, x = b[0] + (b[2] - b[0]) * t, y = b[1] + (b[3] - b[1]) * t; return [s * x + (R() - .5) * .02, y + (R() - .5) * .02, .34 - .2 * Math.abs(x - .45), [255, 236, 214], 1.3]; }],
  [1.4, () => { const y = .42 + R() * .68, ring = (y * 15) % 1 < .55, p = R() * TAU; return [.1 * C(p), y, .1 * S(p), WHITE, ring ? 1.15 : .4]; }], ...[-1, 1].map((s) => [.6, tube([0, .44, 0], [s * .24, .2, .12], .08, .06, WHITE)])]);

// spais: a plant, found by a camera
const LEAF = [112, 190, 118], MID = [196, 236, 170];
const leaf = (y, dir, len, wd, lift) => () => { const u = R(), v = R() * 2 - 1, w = v * wd * S(Math.PI * Math.min(1, u * .95 + .05)) , d = .06 + u * len, h = y + lift * S(u * 2.1) - .12 * u * u - Math.abs(v) * -.04; return [C(dir) * d - S(dir) * w, h, S(dir) * d + C(dir) * w, Math.abs(v) < .1 ? MID : LEAF, Math.abs(v) < .1 ? 1.15 : .9]; };
const corner = (x, y, z) => [[.24, 0, 0], [0, .24, 0]].map((d) => [.36, tube([x, y, z], [x - d[0] * Math.sign(x), y - d[1] * Math.sign(y), z], .022, .022, [167, 139, 250])]);
export const plant = () => pick([[.9, tube([0, -.8, 0], [.02, .5, 0], .04, .025, LEAF)], ...[[-.42, .3, .72, .22, .3], [-.36, 3.3, .72, .22, .3], [-.12, 1.7, .6, .2, .34], [-.1, 4.7, .6, .2, .34], [.1, .1, .58, .18, .4], [.14, 3.0, .56, .18, .4], [.36, 1.2, .4, .13, .4], [.4, 4.2, .4, .13, .4]].map((a) => [1.1, leaf(...a)]), [.5, leaf(.5, .4, .3, .1, .42)], [.5, leaf(.5, 3.5, .3, .1, .42)],
  [1.2, () => { const p = R() * TAU, r = Math.sqrt(R()) * .42; return [r * C(p), -.84 + .07 * (1 - r * r * 5) + .02 * R(), r * S(p), [150, 112, 84], .7]; }], ...[-.88, .88].flatMap((x) => [-.94, 1.0].flatMap((y) => corner(x, y, 0)))]);

export const BOOKS = { "thus-spoke-zarathustra": zarathustra, "count-of-monte-cristo": chest, "one-hundred-years-of-solitude": butterfly, "picture-of-dorian-gray": dorian, "crime-and-punishment": axe, "red-rising": sling, "beyond-good-and-evil": eye, "animal-farm": pig, exhalation: lungs };
// small movements: each one changes a point in place
export const MOVES = {
  "one-hundred-years-of-solitude": (p, t) => { const a = .55 * S(t * 3.2) + .25, x = Math.abs(p[0]); p[0] *= C(a); p[2] += x * S(a); p[1] += .03 * S(t * 3.2); },
  exhalation: (p, t) => { const k = 1 + .055 * S(t * 1.5) * (p[1] < .4 ? 1 : 0); p[0] *= k; p[2] *= k; },
  "thus-spoke-zarathustra": (p, t) => { if (Math.abs(p[0]) < .9) p[1] += .02 * S(t * 1.8) * (1 - p[0] * p[0]); },
};

// the notebook: open, ruled, with a pencil across it
export const page = () => pick([
  [8, () => { const s = R() < .5 ? -1 : 1, u = R(), y = R() * 1.5 - .75, line = u > .12 && u < .9 && y < .6 && Math.abs((y * 7.5 + 100) % 1 - .5) < .13 && !(s > 0 && y < -.3); return [s * u * 1.02, y, .3 * u * u - .16 * S(u * Math.PI), line ? [167, 139, 250] : [232, 226, 214], line ? 1.1 : .55]; }],
  [.6, () => { const s = R() < .5 ? -1 : 1; return [s * R() * 1.02, (R() < .5 ? -1 : 1) * .77, .02 - .06 * R(), WOOD]; }], [.4, tube([0, -.77, -.02], [0, .77, -.02], .03, .03, WOOD)],
  [1.6, tube([.98, .3, .52], [.5, -.4, .34], .055, .055, GOLD)], [.5, tube([.5, -.4, .34], [.4, -.55, .3], .055, .005, [240, 214, 180])], [.3, tube([.98, .3, .52], [1.05, .4, .55], .055, .055, PINK)]]);
