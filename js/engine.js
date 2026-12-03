// The picture itself: about 44,000 text characters. It runs in a worker (see morph.js), so however busy it gets
// the page still scrolls and answers the cursor. At rest on the home page the characters are a photo of me.
// A new shape is a function in S that returns one random point of it: [x, y, z, 1 if purple].
import { BOOKS, MOVES, plant, page } from "./book-shapes.js?v=124";

export function engine(cv, { isHome, onepage, still, bookIds }, tell) {
  const sheet = (w, h) => { const c = self.OffscreenCanvas ? new OffscreenCanvas(w, h) : Object.assign(document.createElement("canvas"), { width: w, height: h }); return c.getContext("2d", { willReadFrequently: true }); };
  // one set of characters. at rest they are the photo; pointing at something rearranges them into it,
  // and each one keeps the colour it had in the photo
  const R = Math.random, TAU = Math.PI * 2;
  const pick = (list) => { const total = list.reduce((s, [k]) => s + k, 0); let r = R() * total; for (const [k, f] of list) if ((r -= k) <= 0) return f(); return list[0][1](); };
  const box = (x, y, z, a, b, c, w = 0) => () => { // a point on a box's surface
    const s = [b * c, a * c, a * b], t = R() * (s[0] + s[1] + s[2]), u = R() * 2 - 1, v = R() * 2 - 1, q = R() < .5 ? -1 : 1;
    return t < s[0] ? [x + q * a, y + u * b, z + v * c, w] : t < s[0] + s[1] ? [x + u * a, y + q * b, z + v * c, w] : [x + u * a, y + v * b, z + q * c, w];
  };
  const torus = (x, y, z, A, B, flat, w = 0) => () => { const p = R() * TAU, q = R() * TAU, r = A + B * Math.cos(q); return flat ? [x + r * Math.cos(p), y + B * Math.sin(q), z + r * Math.sin(p), w] : [x + r * Math.cos(p), y + r * Math.sin(p), z + B * Math.sin(q), w]; };
  const bars = [.42, .95, .34, .3, .6, .8, .5, .72, .26, .58];
  const S = {
    drone: () => pick([[2, box(0, 0, 0, .3, .12, .3)], [.5, box(0, -.2, .1, .1, .08, .1, 1)],
      ...[[1, 1], [1, -1], [-1, 1], [-1, -1]].flatMap(([a, b]) => [[1.7, torus(a * .78, .16, b * .78, .4, .035, true)], [.8, () => { const t = R(); return [a * t * .78, .08 * t + (R() - .5) * .07, b * t * .78 + (R() - .5) * .07, 0]; }], [.35, () => { const t = R() * 2 - 1, k = a * b; return [a * .78 + t * .36, .16, b * .78 + t * .36 * k, 1]; }]])]),
    plant, page,
    hall: () => pick([[2, box(0, -.78, 0, 1.15, .06, .6)], [1.6, box(0, -.64, 0, 1.02, .06, .52)], [1.6, box(0, .34, 0, 1.05, .08, .55)],
      ...[-.85, -.5, -.17, .17, .5, .85].map((x) => [.75, () => { const p = R() * TAU; return [x + .085 * Math.cos(p), -.58 + R() * .84, .4 + .085 * Math.sin(p), 0]; }]),
      [2.2, () => { const t = R(), s = R() < .5 ? -1 : 1, u = R(); return R() < .55 ? [(R() * 2 - 1) * 1.1 * (1 - u), .44 + .5 * u, .55 * s, 0] : [s * 1.1 * (1 - t), .44 + .5 * t, (R() * 2 - 1) * .55, 0]; }], [.35, torus(0, .62, .57, .12, .015, false, 1)]]),
    // nine books standing on a board, the last one leaning
    shelf: () => pick([[3, box(0, -.72, 0, 1.25, .04, .2)],
      ...[[.1, .6], [.075, .72], [.12, .54], [.085, .66], [.07, .78], [.11, .62], [.08, .5], [.1, .7], [.085, .64]].map(([w, h]) => [w * .75, h * .8]).reduce((l, [w, h], i, all) => {
        const x = -1.08 + all.slice(0, i).reduce((s, [v]) => s + v * 2 + .1, 0) + w, f = box(0, h, 0, w, h, .12, i === 4 ? 1 : 0), a = i === 8 ? -.2 : 0, k = Math.cos(a), n = Math.sin(a);
        l.push([.5 + h * 2, () => { const q = f(); return [x + (a ? .16 : 0) + q[0] * k - q[1] * n - (a ? .28 : 0), -.67 + q[0] * n + q[1] * k, q[2], q[3] || (q[2] > .115 && Math.abs(q[1] - h * 1.6) < .04 ? 1 : 0), [.42, .95, .6][i % 3]]; }]); return l;
      }, [])]),
    // where the experience page starts: one small island with all three on it
    island: () => {
      const part = (n, k, x, y, z, a, b) => () => { const q = S[n](); return [x + q[0] * k, y + q[1] * k, z + q[2] * k, q[3] > .5 ? b : a]; };
      const sprout = (x, z) => () => { const t = R(), e = (R() - .5) * .05, a = R() < .5 ? -1 : 1; return R() < .35 ? [x + e, -.28 + .24 * t, z + e, [84, 160, 92]] : [x + a * .12 * t, -.14 + .14 * t + e, z + e, [150, 222, 120]]; };
      return pick([
        [4, () => { const p = R() * TAU, r = Math.sqrt(R()); return [1.2 * r * Math.cos(p), -.3 + .02 * Math.sin(p * 5), .85 * r * Math.sin(p), [74, 132, 92]]; }],
        [4, () => { const p = R() * TAU, t = Math.pow(R(), .8), r = (1 - t) * (1 + .1 * Math.sin(p * 4 + t * 7)); return [1.2 * r * Math.cos(p), -.32 - .68 * t, .85 * r * Math.sin(p), t > .12 ? [104, 88, 112] : [74, 132, 92]]; }],
        [4.5, part("hall", .42, -.48, .07, -.08, [226, 205, 160], [167, 139, 250])],
        ...[.28, .56, .84].flatMap((x, i) => [.42, .08, -.26].map((z) => [.3, sprout(x, z * (i > 1 ? .75 : 1))])),
        [3.6, part("drone", .42, .3, .86, 0, [150, 190, 225], [125, 249, 255])],
      ]);
    },
    face: () => pick([[6, box(0, 0, 0, 1, .74, .2)], [1.6, () => { const p = R() * TAU, r = .25 * Math.sqrt(R()); return [-.4 + r * Math.cos(p), .03 + r * Math.sin(p), .24, 1]; }], [.9, () => { const p = Math.PI * R(), r = .2 + R() * .06; return [.42 + r * Math.cos(p), -.06 + r * Math.sin(p), .24, 1]; }]]),
    house: () => pick([[5, box(0, -.35, 0, .8, .48, .65)], [3, () => { const s = R() < .5 ? -1 : 1, t = R(); return [s * .98 * (1 - t), .13 + .68 * t, (R() * 2 - 1) * .76, 0]; }], [1, () => { const t = R(); return [(R() * 2 - 1) * .8 * (1 - t), .13 + .66 * t, (R() < .5 ? -1 : 1) * .65, 0]; }], [.8, box(0, -.53, .66, .15, .28, .01, 1)], [.3, box(.45, -.25, .66, .13, .13, .01, 1)], [.3, box(-.45, -.25, .66, .13, .13, .01, 1)], [.6, box(.45, .62, -.2, .1, .2, .1)]]),
    tyre: () => pick([[8, () => { const p = R() * TAU, q = R() * TAU, r = .78 + .24 * Math.sign(Math.cos(q)) * Math.sqrt(Math.abs(Math.cos(q))); const z = .34 * Math.sign(Math.sin(q)) * Math.sqrt(Math.abs(Math.sin(q))); return [r * Math.cos(p), r * Math.sin(p), z, Math.abs(r - .84) < .03 && Math.abs(z) > .28 ? 1 : 0]; }], [.8, torus(0, 0, .2, .14, .05, false)], [1.8, () => { const k = Math.floor(R() * 7) / 7 * TAU, t = .15 + R() * .42, e = (R() - .5) * .07; return [t * Math.cos(k) - e * Math.sin(k), t * Math.sin(k) + e * Math.cos(k), .2, 0]; }]]),
    bars: () => pick(bars.map((h, i) => [.15 + h, box(-1.08 + i * .24, -.75 + h * .78, 0, .085, h * .78, .085, i === 1 ? 1 : 0)])),
    book: () => pick([[4, box(0, 0, .16, .72, .98, .02)], [4, box(0, 0, -.16, .72, .98, .02)], [1.5, box(-.72, 0, 0, .02, .98, .16, 1)], [2, () => [-.68 + R() * 1.32, (R() < .5 ? -1 : 1) * .92, (R() * 2 - 1) * .14, 0]], [1.5, () => [.64, (R() * 2 - 1) * .92, Math.round((R() * 2 - 1) * 6) / 6 * .13, 0]], [.35, () => [(R() - .5) * .7, .3 + (R() < .5 ? 0 : .12), .19, 1]]]),
  };

  const PICS = [["dock", .47, .42, 0, false, 1.4], ["rock", .44, .42], ["night", .72, .62, .82, true], ["bench", .5, .5, .72], ["hill", .463, 1, 0, false, 1.18, 1], ["bluff", .48, .3, 0, false, 1, 1]]; // the last number makes the sunlight in it shimmer. name, where you stand in it, how far down to crop, then where you go on the page, whether to flip it, and how far to zoom in
  const gl = cv.getContext("webgl2", { antialias: false }), g = gl ? null : cv.getContext("2d"), RAMP = " .:-=+*#%@";
  let V = { phone: false, text: [], nav: 60 }; // what the page told us about its size and where its text is
  const MOST = 44000, N = isHome ? MOST : 24000, // the other pages never show the photo, so they need fewer
    X = new Float32Array(N * 3), T = new Float32Array(N * 3), lag = Uint8Array.from({ length: N }, () => R() * 32), ease32 = new Float32Array(32);
  const hold = new Float32Array(N); let jolt = 0, dawn = 1; // seconds each character waits before it moves, and how far it is thrown when it does
  let calm = false; // true once every character has arrived
  const col = new Float32Array(N * 3), tcol = new Float32Array(N * 3), pcol = new Float32Array(N * 3);
  const ink = new Float32Array(N).fill(1), tink = new Float32Array(N).fill(1), pink = new Float32Array(N); // brightness in the photo
  let W, H, D, cw, ch, CW, CH, cols, rows, sc, OX, img, mask, buf, photo = 0, name = "photo", flat = 1;
  let spin = 0, tilt = 0, kick = 0, sway = 0, drag = null;
  const loaded = {};
  const load = (n) => loaded[n] ||= fetch(`/assets/photos/${n}.jpg`).then((r) => r.blob()).then((b) => createImageBitmap(b));
  pcol.fill(170); pink.fill(1);
  function fit() {
    D = Math.min(V.phone ? 2 : 1.5, V.dpr); W = V.W; H = V.H;
    // character size in real pixels, so each one can be stamped straight into the picture
    for (cw = Math.max(5, Math.round((V.phone ? 3.6 : 5.6) * D)); ; cw++) { ch = Math.round(cw * 1.45); CW = cw / D; CH = ch / D; cols = Math.ceil(W * D / cw); rows = Math.ceil(H * D / ch); if (cols * rows <= MOST) break; }
    cv.width = cols * cw; cv.height = rows * ch; tell({ w: cols * CW, h: rows * CH });
    OX = V.phone ? W / 2 : W * (onepage ? .79 : .7);
    sc = V.phone ? Math.min(W * .36, H * .3) : Math.min(W * (isHome ? .215 : onepage ? .145 : .19), H * .33); buf = gl ? null : g.createImageData(cv.width, cv.height);
    const m = sheet(cw * RAMP.length, ch); m.font = `700 ${cw * 1.62}px ui-monospace, Menlo, monospace`; m.textAlign = "center"; m.textBaseline = "middle"; m.fillStyle = "#fff";
    [...RAMP].forEach((c, i) => m.fillText(c, (i + .5) * cw, ch * .53));
    if (gl) return setupGL(m.canvas);
    const a = m.getImageData(0, 0, m.canvas.width, ch).data;
    mask = [...RAMP].map((_, i) => { const on = []; for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) { const v = a[(y * m.canvas.width + x + i * cw) * 4 + 3]; if (v > 24) on.push((y * cv.width + x) * 4, v / 255); } return Float32Array.from(on); });
  }
  // the gpu draws the characters: one little picture says which character and colour goes in each cell
  let tex, cells, chars, glyphs;
  function setupGL(atlas) {
    if (atlas) glyphs = atlas;
    const sh = (type, src) => { const q = gl.createShader(type); gl.shaderSource(q, src); gl.compileShader(q); return q; };
    const p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, "#version 300 es\nvoid main() { gl_Position = vec4(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1., 0, 1); }"));
    gl.attachShader(p, sh(gl.FRAGMENT_SHADER, `#version 300 es
      precision highp float; uniform sampler2D A, B, G; uniform ivec2 size; uniform int high; out vec4 o;
      void main() { ivec2 q = ivec2(int(gl_FragCoord.x), high - 1 - int(gl_FragCoord.y)), c = q / size, r = q - c * size; vec4 a = texelFetch(A, c, 0);
        float k = max(a.a, texelFetch(G, ivec2(int(texelFetch(B, c, 0).r * 255. + .5) * size.x + r.x, r.y), 0).a); o = vec4(a.rgb * k, k); }`));
    gl.linkProgram(p); gl.useProgram(p); gl.viewport(0, 0, cv.width, cv.height); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.uniform2i(gl.getUniformLocation(p, "size"), cw, ch); gl.uniform1i(gl.getUniformLocation(p, "high"), cv.height);
    tex?.forEach((t) => gl.deleteTexture(t));
    tex = ["A", "B", "G"].map((n, i) => { gl.uniform1i(gl.getUniformLocation(p, n), i); const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); return t; });
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, glyphs);
    gl.activeTexture(gl.TEXTURE0); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, cols, rows); gl.activeTexture(gl.TEXTURE1); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.R8, cols, rows);
    cells = new Uint8Array(cols * rows * 4); chars = new Uint8Array(cols * rows);
  }
  cv.addEventListener("webglcontextlost", (e) => e.preventDefault());
  cv.addEventListener("webglcontextrestored", () => { tex = null; setupGL(); draw(0); });
  // where each character sits in the photo, and its colour there
  const home = new Float32Array(N * 3), shine = new Float32Array(N);
  async function setPhoto(k) {
    photo = k; const [n, ax, ay, at, flip, zoom = 1, sun = 0] = PICS[k]; let im = await load(n); if (photo !== k) return;
    if (flip) { const q = sheet(im.width, im.height), f = q.canvas; q.scale(-1, 1); q.drawImage(im, -im.width, 0); im = f; }
    const o = sheet(cols, rows);
    // you stand at OX; the photo runs past the right edge and fades out to the left, under the text
    const ph = V.phone, me = at && !ph ? W * at : OX, s = 1.04 * zoom * Math.max(ph ? me / (ax * im.width) : 0, (W - me) / ((1 - ax) * im.width), H / im.height), w = im.width * s, h = im.height * s, x0 = me - ax * w;
    if (x0 > 0) o.drawImage(im, 0, 0, im.width * .06, im.height, 0, (H - h) * ay / CH, x0 / CW + 1, h / CH); // carry the sky and water on past its left edge
    o.drawImage(im, x0 / CW, (H - h) * ay / CH, w / CW, h / CH);
    // the photo goes quiet around each line of text, so the words always sit on something dark
    const hush = new Float32Array(cols * rows);
    if (!ph) {
        const b = sheet(cols, rows), top = b.createLinearGradient(0, 0, 0, (V.nav + 110) / CH); top.addColorStop(0, "rgba(255,255,255,.72)"); top.addColorStop(.36, "rgba(255,255,255,.66)"); top.addColorStop(1, "rgba(255,255,255,0)");
        b.fillStyle = top; b.fillRect(0, 0, cols, rows); b.filter = "blur(4px)"; b.fillStyle = "#fff";
        for (const [x, y, w, h] of V.text) b.fillRect(x / CW, y / CH, w / CW, h / CH);
      const m = b.getImageData(0, 0, cols, rows).data; for (let k = 0; k < hush.length; k++) hush[k] = m[k * 4 + 3] / 255;
    }
    const px = o.getImageData(0, 0, cols, rows).data, cells = cols * rows;
    for (let i = 0; i < N; i++) {
      const c = Math.floor(i * cells / N), x = c % cols, y = Math.floor(c / cols), p = c * 4, r = px[p], gg = px[p + 1], b = px[p + 2];
      home[i * 3] = ((x + .5) * CW - OX) / sc; home[i * 3 + 1] = (H / 2 - (y + .5) * CH) / sc; home[i * 3 + 2] = 0;
      let L = Math.pow(Math.min(1, (.21 * r + .72 * gg + .07 * b) / 190), .62);
      // it thins out toward the text, a character at a time, so there's no edge
      const X1 = (x + .5) * CW, soft = (v) => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); };
      const e = (ph ? 1 : soft((X1 - W * .2) / (W * .46))) * soft((rows - y) / (rows * (ph ? .3 : .1)) + .1);
      shine[i] = sun * Math.max(0, Math.min(1, (r - b) / 90 * (r / 255 - .55) * 3)); // warm and bright
      pink[i] = L * e * Math.max(0, 1 - 1.35 * hush[c]);
      const top = Math.max(r, gg, b, 1), q = (.62 + .38 * L) * 255 / top;
      pcol[i * 3] = r * q; pcol[i * 3 + 1] = gg * q; pcol[i * 3 + 2] = b * q;
    }
    aim(name, true);
  }
  const made = {}, UP = isHome ? .16 : 0; // a little up on the home page, clear of the caption
  // on the experience and builds pages each shape has its own colours: the body, then the details
  const TINT = isHome ? {} : { drone: [[150, 190, 225], [125, 249, 255]], hall: [[226, 205, 160], [167, 139, 250]], face: [[92, 108, 168], [255, 255, 255]], house: [[226, 140, 96], [255, 214, 130]], tyre: [[128, 128, 140], [255, 72, 84]], bars: [[110, 190, 170], [167, 139, 250]] };
  // sorted top to bottom and left to right, like the photo is, so the sky stays at the top of every shape
  const get = (n) => made[n] ||= (() => {
    const f = S[n] || BOOKS[bookIds[+n.slice(4)]] || S.book, pts = Array.from({ length: N }, f).sort((a, b) => b[1] - a[1]), band = Math.ceil(N / 70);
    // kept as flat lists of numbers, so a page full of shapes stays light
    const o = { p: new Float32Array(N * 3), c: new Uint8Array(N * 3), own: new Uint8Array(N), b: new Float32Array(N) }, face = n === "face", tint = TINT[n];
    for (let k = 0, i = 0; k < N; k += band) for (const q of pts.slice(k, k + band).sort((a, b) => a[0] - b[0])) {
      const c = Array.isArray(q[3]) ? q[3] : q[3] > .5 ? (face ? [255, 255, 255] : tint ? tint[1] : [167, 139, 250]) : tint?.[0];
      o.p.set([q[0] * .88, q[1] * .88 + UP, q[2] * .88], i * 3); if (c) { o.own[i] = 1; o.c.set(c, i * 3); }
      o.b[i++] = q[4] ?? (face ? (q[3] > .5 ? 1.6 : .5) : 1);
    }
    return o;
  })();
  function aim(n, instant) {
    hold.fill(0); if (n !== name) sway = 0;
    name = n; calm = false;
    const pts = n === "photo" ? null : get(n);
    for (let i = 0; i < N; i++) {
      const j = i * 3;
      if (!pts) { for (let a = 0; a < 3; a++) { T[j + a] = home[j + a]; tcol[j + a] = pcol[j + a]; } tink[i] = pink[i]; continue; }
      tink[i] = pts.b[i];
      for (let a = 0; a < 3; a++) { T[j + a] = pts.p[j + a]; tcol[j + a] = pts.own[i] ? pts.c[j + a] : Math.min(255, pcol[j + a] * .78 + 60); }
    }
    if (still || (instant && n === "photo" && !started)) { X.set(T); col.set(tcol); ink.set(tink); started = true; flat = n === "photo" ? 1 : 0; draw(0); }
  }
  let started = false, Z, K, F;
  const P = [0, 0, 0];
  const hover = (P, t) => { if (P[1] > .62) { P[0] += .16 * Math.sin(t * .5); P[1] += .05 * Math.sin(t * 1.3); P[2] += .16 * Math.cos(t * .5); } }; // the drone drifts over the island
  function draw(t) {
    const move = flat > .25 ? null : name === "island" ? hover : name.startsWith("book") ? MOVES[bookIds[+name.slice(4)]] : null;
    const n = cols * rows; if (!Z || Z.length !== n) { Z = new Float32Array(n); F = new Float32Array(n); K = new Int32Array(n); }
    Z.fill(-9); const c = Math.cos(spin), s = Math.sin(spin), ct = Math.cos(tilt), st = Math.sin(tilt);
    for (let i = 0; i < N; i++) {
      const j = i * 3; let x0 = X[j], y0 = X[j + 1], z0 = X[j + 2]; if (move) { P[0] = x0 / .88; P[1] = (y0 - UP) / .88; P[2] = z0 / .88; move(P, t); x0 = P[0] * .88; y0 = P[1] * .88 + UP; z0 = P[2] * .88; } const x = x0 * c + z0 * s; let z = -x0 * s + z0 * c; const y = y0 * ct - z * st; z = y0 * st + z * ct;
      const f = 3.6 / Math.max(.6, 3.6 - z), a = Math.floor((OX + x * f * sc) / CW), b = Math.floor((H / 2 - y * f * sc) / CH);
      if (a < 0 || b < 0 || a >= cols || b >= rows) continue;
      const k = b * cols + a; if (z > Z[k]) { Z[k] = z; K[k] = i; }
    }
    F.set(Z);
    const O = [-1, 1, -cols, cols];
    if (flat < .9) for (let pass = 0; pass < 2; pass++) { // fill gaps, then even out the light
      for (let k = cols + 1; k < n - cols - 1; k++) {
        let m = 0, sum = 0, who = K[k];
        if (!pass) { for (const o of O) if (Z[k + o] > Z[k] + .12) { m++; sum += Z[k + o]; who = K[k + o]; } if (m > 2) { F[k] = sum / m; K[k] = who; } }
        else if (F[k] > -8) { m = 1; sum = F[k]; for (const o of O) if (Math.abs(F[k + o] - F[k]) < .25) { m++; sum += F[k + o]; } Z[k] = sum / m; }
      }
    }
    const d = gl ? null : buf.data, sw = cv.width; if (gl) { cells.fill(0); chars.fill(0); } else d.fill(0);
    for (let k = cols + 1; k < n - cols - 1; k++) {
      if (Z[k] < -8) continue;
      const i = K[k], j = i * 3, x = k % cols, y = (k / cols) | 0;
      const e = (q) => Z[q] > -8 ? Math.max(-.22, Math.min(.22, Z[k] - Z[q])) : 0;
      const lean = e(k - 1) + e(k - cols) * .8 - e(k + 1) * .5 - e(k + cols) * .4, lit = Math.max(.12, Math.min(1, .52 + Z[k] * .24 + lean));
      let l = ink[i] * (flat + (1 - flat) * lit);
      if (name === "plant" && flat < .4) { const at = Math.abs((H / 2 - (y + .5) * CH) / sc - UP - Math.sin(t * .9) * .82); if (at < .035) l = 1; else if (at < .12) l *= 1.25; } // the scan
      if (flat > .02) { l *= 1 + .035 * flat * Math.sin(x * .3 + t * 1.2 + Math.sin(y * .9 + t * .5) * 2.2) + .2 * flat * shine[i] * Math.sin(t * 1.3 - x * .09 + y * .13); }
      if (dawn < 1) { const v = Math.max(0, Math.min(1, dawn * 2.1 - Math.abs(y / rows - .48) * 1.9)); l *= 1 - flat * (1 - v * v * (3 - 2 * v)); }
      if (l < .012) continue;
      // a little noise picks between two characters, so the sky has no bands and the fade has no edge
      const grain = flat > .02 ? (Math.abs(Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1 - .5) * .55 * flat : 0, q = Math.max(0, Math.min(RAMP.length - 1, Math.round(l * (RAMP.length - 1) + grain)));
      const a = .42 + .58 * Math.min(1, l), r = col[j] * a, gg = col[j + 1] * a, b = col[j + 2] * a, fill = Math.min(110, (24 + 70 * l) * (.55 + .45 * flat) * Math.min(1, l * 6)) | 0;
      if (gl) { const o = k * 4; cells[o] = r; cells[o + 1] = gg; cells[o + 2] = b; cells[o + 3] = fill; chars[k] = q; continue; }
      const o = (y * ch * sw + x * cw) * 4, M = mask[q];
      for (let v = 0; v < ch; v++) for (let u = 0, p = o + v * sw * 4; u < cw; u++, p += 4) { d[p] = r; d[p + 1] = gg; d[p + 2] = b; d[p + 3] = fill; }
      for (let u = 0; u < M.length; u += 2) { const p = o + M[u]; d[p] = r; d[p + 1] = gg; d[p + 2] = b; d[p + 3] = Math.max(fill, M[u + 1] * 255); }
    }
    if (!gl) return g.putImageData(buf, 0, 0);
    gl.activeTexture(gl.TEXTURE0); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, cols, rows, gl.RGBA, gl.UNSIGNED_BYTE, cells);
    gl.activeTexture(gl.TEXTURE1); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, cols, rows, gl.RED, gl.UNSIGNED_BYTE, chars);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function step(t, dt) {
    const u = Math.min(6, dt * 32), ease = (k) => 1 - Math.pow(1 - k, u);
    const ph = name === "photo"; dawn = Math.min(1, dawn + dt / 2.8);
    flat += ((ph ? 1 : 0) - flat) * ease(ph ? .09 : .16);
    if (!calm) {
      for (let k = 0; k < 32; k++) ease32[k] = 1 - Math.exp(-(.055 + k / 320) * u);
      let far = 0;
      for (let i = 0, j = 0; i < N; i++, j += 3) {
        if (hold[i] > 0) {
          hold[i] -= dt; far = 1; if (hold[i] > 0) continue;
          X[j] += (R() - .35) * jolt; X[j + 1] += (R() - .5) * jolt; X[j + 2] += R() * jolt; // let go
        }
        const l = ease32[lag[i]], dx = T[j] - X[j], dy = T[j + 1] - X[j + 1], dz = T[j + 2] - X[j + 2];
        X[j] += dx * l; X[j + 1] += dy * l; X[j + 2] += dz * l; far = Math.max(far, dx * dx + dy * dy + dz * dz);
        col[j] += (tcol[j] - col[j]) * l; col[j + 1] += (tcol[j + 1] - col[j + 1]) * l; col[j + 2] += (tcol[j + 2] - col[j + 2]) * l; ink[i] += (tink[i] - ink[i]) * l;
      }
      if (far < 2e-6) { X.set(T); col.set(tcol); ink.set(tink); calm = true; }
    }
    if (drag !== null || Math.abs(kick) > .002) spin += kick;
    else { sway += .03 * u; const full = Math.PI * 2, to = Math.round(spin / full) * full + (ph ? 0 : -.2 + .5 * Math.sin(sway)); spin += (to - spin) * ease(.09); }
    kick *= Math.pow(.94, u); tilt += ((ph ? 0 : .3) - tilt) * ease(.09); draw(t);
  }
  let cost = 0, last = 0, waiting = null, live = false;
  const frame = self.requestAnimationFrame?.bind(self) || ((f) => setTimeout(() => f(performance.now()), 16));
  const loop = (ms) => {
    frame(loop);
    // slow down when little is moving, or when this computer can't keep up
    if (ms - last < (calm && dawn === 1 && name === "photo" && flat > .99 ? 66 : cost > 11 ? 30 : calm ? 24 : 12)) return;
    const t = performance.now(); step(ms / 1000, Math.min(.2, (ms - last) / 1000)); last = ms; cost += (performance.now() - t - cost) * .1;
  };
  // build the rest of the shapes while nothing is moving
  const prep = () => { if (!waiting?.length) return; if (calm || still) get(waiting.shift()); setTimeout(prep, 60); };
  // the photo comes up slowly when the page opens, like light spreading from the horizon
  const open = () => { dawn = 0; draw(0); };
  // the next photo sweeps in from the right
  const sweep = () => { jolt = .05; calm = false; const a = (W - OX) / sc, b = W / sc; for (let i = 0; i < N; i++) hold[i] = .02 + (a - T[i * 3]) / b * 1.3 + R() * .3; };
  const settle = () => { X.set(T); col.set(tcol); ink.set(tink); flat = name === "photo" ? 1 : 0; tilt = flat ? 0 : .3; spin = flat ? 0 : -.25; draw(0); };
  const go = () => { if (live) return; live = true; if (!still) frame(loop); setTimeout(prep, 300); };
  return async (m) => {
    if (m.view) { const first = !W; V = m.view; waiting ||= m.shapes; fit(); started = false; if (isHome) { await setPhoto(photo); if (first && !still && name === "photo") open(); } else if (!first) { aim(name, true); draw(0); } if (isHome) go(); }
    if (m.photo !== undefined && m.photo !== photo) { await setPhoto(m.photo); if (!still && name === "photo" && photo === m.photo) sweep(); }
    if (m.aim) { aim(m.aim); if (m.now) settle(); if (m.now) go(); }
    if (m.drag !== undefined) drag = m.drag ? 1 : null;
    if (m.by) { kick = m.by * .004; spin += kick; }
    if (m.bench) { const t = performance.now(); for (let i = 0; i < 30; i++) step(i / 40, .025); tell({ ms: (performance.now() - t) / 30, cost }); }
  };
}
