/* Diagrams for probability and statistics (Topic 6): Venn diagrams, tree diagrams, targets, column graphs, histograms, segmented bar charts,
   dot plots, stem plots, box plots, scatterplots and tables. Also the answer kind pr: a probability typed as a fraction, a decimal or a percentage. */
(function () {
  "use strict";
  const S8 = (typeof window !== "undefined" ? window : globalThis).S8, { esc, fmt, v, KINDS, MINUS } = S8, { H } = S8.ax, NAVY = "#1f3864", YEL = "#ffde59", PALE = "#fff3c4", INK = "#1b1f29", GRID = "#dfe5ef", AX = "#3c4257", f1 = (z) => (+z).toFixed(1);
  const say = (x, y, t, o = {}) => `<text x="${f1(x)}" y="${f1(y)}" text-anchor="${o.an || "middle"}"${o.b ? ' font-weight="700"' : ""}${o.c ? ` fill="${o.c}"` : ""}${o.s ? ` font-size="${o.s}"` : ""}${o.halo ? ' stroke="#fff" stroke-width="4" paint-order="stroke"' : ""}${o.r ? ` transform="rotate(${o.r} ${f1(x)} ${f1(y)})"` : ""}>${o.raw ? t : esc(t)}</text>`;
  const line = (x1, y1, x2, y2, c = AX, w = 1.5, d) => `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" stroke="${c}" stroke-width="${w}"${d ? ' stroke-dasharray="6 5"' : ""}/>`;
  const svg = (W, Ht, alt, s, o = {}) => `<svg class="fig" viewBox="0 0 ${f1(W)} ${f1(Ht)}" style="max-width:${Math.round(W * (o.k || 1.12))}px" role="img" aria-label="${esc(alt)}" font-family="Arial, Helvetica, sans-serif" font-size="${o.fs || 14}" fill="${INK}">${s}</svg>`;
  const it = (z) => `<tspan font-style="italic" font-family="Cambria Math, Times New Roman, serif" font-size="19">${esc(z)}</tspan>`, num = (z) => (typeof z === "number" ? fmt(z) : String(z)), list = (L) => L.map((z) => num(z)).join(", ");
  const nice = (m, k = 6) => [0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 25, 50, 100, 200, 500, 1000].find((g) => m / g <= k);

  /* two circles. n: names, r: [first only, both, second only, neither], sh: regions to shade by index, nt: no text in the regions */
  let clip = 0;
  function venn2(o) {
    const W = 270, Ht = 170, A = [104, 88], B = [166, 88], R = 54, id = "vc" + ++clip, sh = o.sh || [], c = (p, x = "") => `<circle cx="${p[0]}" cy="${p[1]}" r="${R}" ${x}/>`, F = `fill="${YEL}"`; let s = `<defs><clipPath id="${id}">${c(A)}</clipPath></defs><rect x="8" y="8" width="254" height="154" rx="4" fill="${sh.includes(3) ? YEL : "#fff"}" stroke="${NAVY}" stroke-width="1.8"/>`;
    s += c(A, `fill="${sh.includes(0) ? YEL : "#fff"}"`) + c(B, `fill="${sh.includes(2) ? YEL : "#fff"}"`) + `<g clip-path="url(#${id})">${c(B, `fill="${sh.includes(1) ? YEL : "#fff"}"`)}</g>` + c(A, `fill="none" stroke="${NAVY}" stroke-width="2"`) + c(B, `fill="none" stroke="${NAVY}" stroke-width="2"`);
    s += say(20, 26, it("ξ"), { raw: 1 }) + say(66, 38, it(o.n[0]), { raw: 1, b: 1 }) + say(204, 38, it(o.n[1]), { raw: 1, b: 1 });
    const r = o.r || []; [[78, 93], [135, 93], [192, 93], [242, 150]].forEach((p, i) => { if (r[i] !== undefined && r[i] !== "") s += say(p[0], p[1], num(r[i]), { s: 16 }); });
    return svg(W, Ht, o.alt || `Venn diagram. In ${o.n[0]} only: ${num(r[0] === undefined ? "blank" : r[0])}. In both ${o.n[0]} and ${o.n[1]}: ${num(r[1] === undefined ? "blank" : r[1])}. In ${o.n[1]} only: ${num(r[2] === undefined ? "blank" : r[2])}. In neither: ${num(r[3] === undefined ? "blank" : r[3])}.`, s);
  }
  /* three circles. r: [a, b, c, ab, ac, bc, abc, none] */
  function venn3(o) {
    const c = [[112, 92], [172, 92], [142, 144]], R = 56, r = o.r || [], [a, b, d] = o.n; let s = `<rect x="8" y="8" width="268" height="206" rx="4" fill="#fff" stroke="${NAVY}" stroke-width="1.8"/>` + c.map((p) => `<circle cx="${p[0]}" cy="${p[1]}" r="${R}" fill="${YEL}" fill-opacity=".22" stroke="${NAVY}" stroke-width="2"/>`).join("");
    s += say(20, 26, it("ξ"), { raw: 1 }) + say(62, 48, it(a), { raw: 1 }) + say(222, 48, it(b), { raw: 1 }) + say(206, 192, it(d), { raw: 1 });
    [[86, 82], [198, 82], [142, 178], [142, 74], [105, 129], [179, 129], [142, 112], [256, 202]].forEach((p, i) => { if (r[i] !== undefined) s += say(p[0], p[1], num(r[i]), { s: 15 }); });
    return svg(284, 222, o.alt || `Venn diagram with three circles. ${a} only: ${r[0] === undefined ? "blank" : r[0]}. ${b} only: ${r[1] === undefined ? "blank" : r[1]}. ${d} only: ${r[2] === undefined ? "blank" : r[2]}. ${a} and ${b} only: ${r[3] === undefined ? "blank" : r[3]}. ${a} and ${d} only: ${r[4] === undefined ? "blank" : r[4]}. ${b} and ${d} only: ${r[5] === undefined ? "blank" : r[5]}. All three: ${r[6] === undefined ? "blank" : r[6]}. None: ${r[7] === undefined ? "blank" : r[7]}.`, s);
  }
  /* tree diagram. k: [{ t: outcome, p: probability, k: [...] }]. p can be a fraction such as 3/8. end: write the outcomes at the right */
  function tree(o) {
    const depth = (L) => 1 + Math.max(0, ...L.map((z) => (z.k ? depth(z.k) : 0))), D = depth(o.k), dx = D > 2 ? 82 : 108, gap = o.gap || (D > 2 ? 34 : 46), x0 = 14; let y = 26, s = "", lab = ""; const say1 = [], end = [];
    const pr = (x, yy, p) => { if (p && p.b !== undefined) { o.at[p.b] = [x, yy]; return ""; } const m = String(p).split("/"); if (p === undefined || p === "") return ""; if (m.length === 1) return say(x, yy + 4, num(isNaN(+p) ? p : +p), { s: 12.5, halo: 1, b: 1, c: NAVY }); const w = Math.max(...m.map((z) => z.length)) * 7 + 2; return `<rect x="${f1(x - w / 2 - 2)}" y="${f1(yy - 14)}" width="${w + 4}" height="28" fill="#fff"/>` + say(x, yy - 3, m[0], { s: 12, b: 1, c: NAVY }) + line(x - w / 2, yy, x + w / 2, yy, NAVY, 1.2) + say(x, yy + 11.5, m[1], { s: 12, b: 1, c: NAVY }); };
    const go = (L, d, path, given) => { const Y = L.map((z) => { let yy; if (z.k) yy = go(z.k, d + 1, [...path, z.t], z.t); else { yy = y; y += gap; end.push([yy, [...path, z.t]]); } return yy; }), my = (Y[0] + Y[Y.length - 1]) / 2, X = x0 + d * (dx + 26), sx = d ? X + 4 : X; const q = L.some((z) => z.k) ? 0.52 : 0.68; L.forEach((z, i) => { const ex = X + dx; s += line(sx, my, ex, Y[i], NAVY, 1.7); lab += say(ex + 13, Y[i] + 5, z.t, { b: 1, s: 15 }) + pr(sx + (ex - sx) * q, my + (Y[i] - my) * q, z.p); say1.push(`${given ? `After ${given}: ` : ""}${z.t} ${z.p === undefined || z.p.b !== undefined ? "blank" : z.p}`); }); return my; };
    go(o.k, 0, [], ""); const W = x0 + D * (dx + 26) + (o.end === false ? 6 : 12 + D * 12), Ht = y - gap + 24; if (o.end !== false) end.forEach(([yy, p]) => { lab += say(W - 6, yy + 5, p.join(""), { an: "end", s: 13, c: "#5d6475" }); });
    return svg(W, Ht, o.alt || `Tree diagram. ${say1.join(". ")}.`, s + lab);
  }
  /* circles with the same centre. r: radii, t: labels from the centre out */
  function target(o) {
    const M = Math.max(...o.r), k = 96 / M, c = 104; let s = ""; [...o.r].sort((a, b) => b - a).forEach((r, i) => { s += `<circle cx="${c}" cy="${c}" r="${f1(r * k)}" fill="${(o.r.length - i) % 2 ? YEL : PALE}" stroke="${NAVY}" stroke-width="1.8"/>`; }); [...o.r].sort((a, b) => a - b).forEach((r, i, R) => { const a = i ? (r + R[i - 1]) / 2 : 0; if (o.t) s += say(c, c - a * k + 5, o.t[i], { b: 1 }); });
    return svg(208, 208, `Target made of circles with the same centre. The radii are ${list(o.r)} ${o.u || "cm"}.`, s);
  }
  /* axes for column graphs and histograms */
  function axes(o, W, top) {
    const L = 46, T = 14, Hh = 170, B = T + Hh, g = o.step || nice(top), mx = Math.ceil(top / g - 1e-9) * g, Y = (z) => B - z / mx * Hh; let s = ""; for (let z = 0; z <= mx + 1e-9; z += g) s += line(L, Y(z), L + W, Y(z), GRID, 1) + say(L - 7, Y(z) + 4.5, num(+z.toFixed(6)), { an: "end", s: 12.5 }); s += say(13, T + Hh / 2, o.yl || "Frequency", { r: -90, b: 1, s: 13 });
    const top2 = (x, z) => (Math.abs(z * 2 / g - Math.round(z * 2 / g)) > 1e-9 ? say(x, Y(z) - 5, num(z), { s: 12, halo: 1, b: 1, c: NAVY }) : ""), odd = o.V.some((z) => top2(0, z)); return { L, T, B, Y, s, up: (x, z) => (odd ? say(x, Y(z) - 5, num(z), { s: 12, halo: 1, b: 1, c: NAVY }) : ""), base: line(L, B, L + W, B) + line(L, T - 4, L, B) };
  }
  function cols(o) {
    const n = o.V.length, W = Math.max(200, Math.min(300, n * 52)), a = axes(o, W, Math.max(...o.V)), w = W / n, long = o.L.some((z) => String(z).length * 7 > w); let s = a.s; o.V.forEach((z, i) => { s += `<rect x="${f1(a.L + i * w + w * 0.18)}" y="${f1(a.Y(z))}" width="${f1(w * 0.64)}" height="${f1(a.B - a.Y(z))}" fill="${YEL}" stroke="${NAVY}" stroke-width="1.6"/>` + a.up(a.L + (i + 0.5) * w, z) + (long ? say(a.L + (i + 0.62) * w, a.B + 15, o.L[i], { an: "end", s: 12.5, r: -28 }) : say(a.L + (i + 0.5) * w, a.B + 17, o.L[i], { s: 13 })); }); const h = long ? 52 : 26; s += a.base + say(a.L + W / 2, a.B + h + 12, o.xl || "", { b: 1, s: 13 });
    return svg(a.L + W + 12, a.B + h + 20, `Column graph of ${o.xl || "the data"}. ${o.L.map((z, i) => `${z}: ${o.V[i]}`).join(", ")}.`, s);
  }
  /* e: class edges, V: frequencies */
  function histo(o) {
    const n = o.V.length, W = Math.max(210, Math.min(300, n * 48)), a = axes(o, W, Math.max(...o.V)), w = W / n; let s = a.s; o.V.forEach((z, i) => { s += `<rect x="${f1(a.L + i * w)}" y="${f1(a.Y(z))}" width="${f1(w)}" height="${f1(a.B - a.Y(z))}" fill="${YEL}" stroke="${NAVY}" stroke-width="1.6"/>` + a.up(a.L + (i + 0.5) * w, z); }); o.e.forEach((z, i) => { s += line(a.L + i * w, a.B, a.L + i * w, a.B + 5) + say(a.L + i * w, a.B + 18, num(z), { s: 12.5 }); }); s += a.base + say(a.L + W / 2, a.B + 38, o.xl || "", { b: 1, s: 13 });
    return svg(a.L + W + 20, a.B + 46, `Histogram of ${o.xl}. ${o.V.map((z, i) => `${num(o.e[i])} to less than ${num(o.e[i + 1])}: ${z}`).join(", ")}.`, s);
  }
  /* percentage segmented bar chart. G: groups, C: categories, V: percentages for each group */
  const SHADE = ["#1f3864", "#ffde59", "#8ea3c8", "#fff3c4", "#c9d2e3"];
  function segbar(o) {
    const L = 46, T = 14, Hh = 180, B = T + Hh, n = o.G.length, W = Math.max(130, n * 78), w = W / n; let s = ""; for (let z = 0; z <= 100; z += 20) s += line(L, B - z / 100 * Hh, L + W, B - z / 100 * Hh, GRID, 1) + say(L - 7, B - z / 100 * Hh + 4.5, z, { an: "end", s: 12.5 }); s += say(13, T + Hh / 2, "Percentage", { r: -90, b: 1, s: 13 });
    o.V.forEach((c, i) => { let y = B; c.forEach((p, j) => { const h = p / 100 * Hh; y -= h; s += `<rect x="${f1(L + i * w + w * 0.18)}" y="${f1(y)}" width="${f1(w * 0.64)}" height="${f1(h)}" fill="${SHADE[j]}" stroke="${NAVY}" stroke-width="1.3"/>`; if (h > 15 && o.show !== false) s += say(L + (i + 0.5) * w, y + h / 2 + 4.5, num(p) + "%", { s: 12, c: j ? INK : "#fff" }); }); s += say(L + (i + 0.5) * w, B + 18, o.G[i], { s: 13 }); });
    o.C.forEach((c, j) => { const k = o.C.length - 1 - j; s += `<rect x="${L + W + 12}" y="${T + 6 + k * 24}" width="14" height="14" fill="${SHADE[j]}" stroke="${NAVY}"/>` + say(L + W + 32, T + 18 + k * 24, c, { an: "start", s: 13 }); });
    return svg(L + W + 40 + Math.max(...o.C.map((c) => c.length)) * 7.4, B + 28, `Percentage segmented bar chart. ${o.G.map((g, i) => `${g}: ${o.C.map((c, j) => `${c} ${num(o.V[i][j])}%`).join(", ")}`).join(". ")}.`, s + line(L, B, L + W, B) + line(L, T - 4, L, B));
  }
  /* dot plot. lo: first value, F: how many dots at each value */
  function dots(o) {
    const n = o.F.length, w = Math.min(30, 300 / n), g = Math.min(15, w), M = Math.max(...o.F), B = 14 + M * g + 6, X = (i) => 20 + (i + 0.5) * w; let s = line(12, B, 28 + n * w, B); o.F.forEach((c, i) => { s += line(X(i), B, X(i), B + 5) + say(X(i), B + 19, num(o.lo + i), { s: 12.5 }); for (let j = 0; j < c; j++) s += `<circle cx="${f1(X(i))}" cy="${f1(B - g * (j + 0.6))}" r="${f1(g * 0.38)}" fill="${YEL}" stroke="${NAVY}" stroke-width="1.5"/>`; });
    return svg(40 + n * w, B + 44, `Dot plot of ${o.xl}. ${o.F.map((c, i) => `${o.lo + i}: ${c}`).join(", ")}.`, s + say(20 + n * w / 2, B + 38, o.xl, { b: 1, s: 13 }));
  }
  /* box plots on one axis. P: [{ n: name, s: five-number summary (whiskers), o: outliers }] */
  function boxes(o) {
    const L = o.P.some((p) => p.n) ? 16 + Math.max(...o.P.map((p) => (p.n || "").length)) * 7.6 : 18, W = 270, X = (z) => L + (z - o.lo) / (o.hi - o.lo) * W, rh = 46, B = 10 + o.P.length * rh + 6; let s = ""; for (let z = o.lo; z <= o.hi + 1e-9; z += o.g) s += line(X(z), 8, X(z), B, GRID, 1) + line(X(z), B, X(z), B + 5) + (o.every && Math.round((z - o.lo) / o.g) % o.every ? "" : say(X(z), B + 19, num(+z.toFixed(6)), { s: 12.5 }));
    o.P.forEach((p, i) => { const y = 10 + rh * (i + 0.5), [a, q, m, r, b] = p.s, l = (x, h) => line(X(x), y - h, X(x), y + h, NAVY, 2); s += line(X(a), y, X(q), y, NAVY, 2) + line(X(r), y, X(b), y, NAVY, 2) + l(a, 7) + l(b, 7) + `<rect x="${f1(X(q))}" y="${y - 14}" width="${f1(X(r) - X(q))}" height="28" fill="${YEL}" stroke="${NAVY}" stroke-width="2"/>` + l(m, 14); (p.o || []).forEach((z) => { s += `<circle cx="${f1(X(z))}" cy="${y}" r="4" fill="#fff" stroke="${NAVY}" stroke-width="2"/>`; }); if (p.n) s += say(6, y + 5, p.n, { an: "start", b: 1, s: 13 }); });
    return svg(L + W + 20, B + 44, `Box plot of ${o.xl}. ${o.P.map((p) => `${p.n ? p.n + ": " : ""}minimum ${num(p.s[0])}, lower quartile ${num(p.s[1])}, median ${num(p.s[2])}, upper quartile ${num(p.s[3])}, maximum ${num(p.s[4])}${(p.o || []).length ? `, outliers ${list(p.o)}` : ""}`).join(". ")}.`, s + line(L - 6, B, L + W + 6, B) + say(L + W / 2, B + 38, o.xl, { b: 1, s: 13 }));
  }
  /* scatterplot. x and y: [lowest, highest, gap]. line: [gradient, intercept, from, to] */
  function scat(o) {
    const L = 54, T = 12, W = o.mini ? 150 : 268, Hh = o.mini ? 105 : 200, B = T + Hh, [a, b, g] = o.x, [c, d, h] = o.y, X = (z) => L + (z - a) / (b - a) * W, Y = (z) => B - (z - c) / (d - c) * Hh; let s = "";
    if (!o.mini) { for (let z = a; z <= b + 1e-9; z += g) s += line(X(z), T, X(z), B, GRID, 1) + say(X(z), B + 17, num(+z.toFixed(6)), { s: 12.5 }); for (let z = c; z <= d + 1e-9; z += h) s += line(L, Y(z), L + W, Y(z), GRID, 1) + say(L - 7, Y(z) + 4.5, num(+z.toFixed(6)), { an: "end", s: 12.5 }); }
    if (o.line) { const [m, k, p = a, q = b] = o.line, cl = (x) => [X(x), Y(m * x + k)]; let lo = p, hi = q; for (; lo < hi && (m * lo + k > d + 1e-9 || m * lo + k < c - 1e-9);) lo += (q - p) / 400; for (; hi > lo && (m * hi + k > d + 1e-9 || m * hi + k < c - 1e-9);) hi -= (q - p) / 400; s += line(...cl(lo), ...cl(hi), "#b3261e", 2.4); }
    o.P.forEach(([x, y]) => { s += `<circle cx="${f1(X(x))}" cy="${f1(Y(y))}" r="${o.mini ? 3.4 : 4.4}" fill="${NAVY}"/>`; }); s += line(L, B, L + W, B) + line(L, T, L, B) + (o.mini ? "" : say(L + W / 2, B + 37, o.xl, { b: 1, s: 13 }) + say(13, T + Hh / 2, o.yl, { r: -90, b: 1, s: 13 }));
    return svg(L + W + 18, B + (o.mini ? 10 : 46), o.alt || `Scatterplot of ${o.yl} against ${o.xl}. Points: ${o.P.map((p) => `(${fmt(p[0])}, ${fmt(p[1])})`).join(" ")}.${o.line ? ` A line of good fit passes through (${fmt(+(o.at || [a])[0].toFixed(6))}, ${fmt(+(o.line[0] * (o.at || [a])[0] + o.line[1]).toFixed(6))}) and (${fmt(+(o.at || [a, b])[1].toFixed(6))}, ${fmt(+(o.line[0] * (o.at || [a, b])[1] + o.line[1]).toFixed(6))}).` : ""}`, s);
  }
  /* tables. The first row and first column are headings */
  const table = (R, o = {}) => `<table class="tbl mid tw"${o.id ? ` data-t="${o.id}"` : ""}>${R.map((r, i) => `<tr>${r.map((c, j) => (i === 0 || (j === 0 && !o.plain) ? `<th>${c === "" ? "&nbsp;" : c}</th>` : `<td>${c === "" ? "&nbsp;" : typeof c === "number" ? fmt(c) : c}</td>`)).join("")}</tr>`).join("")}</table>`;
  /* stem plot. D: data, u: 10 for tens, or 1 when the leaf is a tenth. E: data for the right side of a back-to-back plot, nm: the two names */
  function stem(D, o = {}) {
    const all = [...D, ...(o.E || [])], k = o.dec ? 10 : 1, st = (x) => Math.floor(Math.round(x * k) / 10), lf = (x) => Math.round(x * k) % 10, lo = Math.min(...all.map(st)), hi = Math.max(...all.map(st)), R = []; for (let z = lo; z <= hi; z++) { const L = D.filter((x) => st(x) === z).sort((a, b) => a - b).map(lf), M = (o.E || []).filter((x) => st(x) === z).sort((a, b) => a - b).map(lf); R.push(o.E ? `<tr><td class="lf">${L.reverse().join(" ")}</td><th>${z}</th><td class="rf">${M.join(" ")}</td></tr>` : `<tr><th>${z}</th><td class="rf">${L.join(" ")}</td></tr>`); }
    const x = o.E ? o.E[0] : D[0]; return `<table class="stp">${o.E ? `<tr><th>${o.nm[0]}</th><th>Stem</th><th>${o.nm[1]}</th></tr>` : "<tr><th>Stem</th><th>Leaf</th></tr>"}${R.join("")}</table><p class="key">Key: ${st(x)} | ${lf(x)} = ${fmt(x)}${o.u ? " " + o.u : ""}</p>`;
  }

  /* a probability. The question asks for one form, and core.js checks that the answer is in that form */
  const pct = (a) => String(a === undefined || a === null ? "" : a).replace(/^\s*Pr\s*\(.*?\)\s*=/i, "").replace(/(\d+(?:\.\d+)?|\.\d+)\s*%/g, (z, n) => `(${n}/100)`), X = KINDS.xa;
  KINDS.pr = { mark(p, a) { const r = X.mark(p, pct(a)); if (r.m || r.none) return r; const g = X.read(pct(a)); return g && g.v > 1 + 1e-9 ? { m: 0, msg: "A probability cannot be more than 1." } : g && g.v < 0 ? { m: 0, msg: "A probability cannot be negative." } : r; }, unreadable: (p, a) => (X.unreadable(p, pct(a)) ? p.as === "decimal" ? "Type a decimal like 0.35." : p.as === "percentage" ? "Type a percentage like 35%." : "Type a fraction like 3/8." : ""), keys: (p) => (p.as === "decimal" ? ["."] : p.as === "percentage" ? [".", "%"] : ["/"]), seen: (p, a) => (/%/.test(String(a)) ? "" : X.seen(p, pct(a))) };
  S8.stats = { venn2, venn3, tree, target, cols, histo, segbar, dots, boxes, scat, table, stem, nice };
})();
