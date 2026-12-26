/* Drawing tools for measurement, trigonometry and later topics, and three kinds of typed answer:
   xa (an exact value, which may use π and √), word (a name or a compass bearing) and est (a value read from a diagram). */
(function () {
  "use strict";
  const S8 = (typeof window !== "undefined" ? window : globalThis).S8, { esc, pick, rand, fmt, KINDS } = S8, { H, val, letters, parse } = S8.ax;
  const NAVY = "#1f3864", FILL = "#fff3c4", SIDE = "#ffe58f", RAD = Math.PI / 180, f1 = (z) => z.toFixed(1);
  /* single letters are italic, but P, A and B used as names of points stay upright */
  const lab = (t) => esc(t).replace(/(^|[^A-Za-z&;])([a-zθα])(?![A-Za-z;])/g, (z, p, c, i, all) => c === "m" && /\S\s$/.test(all.slice(0, i) + p) ? z : `${p}<tspan font-style="italic" font-family="Cambria Math, Times New Roman, serif" font-size="18">${c}</tspan>`).replace(/√(\d+)/g, '<tspan class="rh">√</tspan><tspan class="rb" text-decoration="overline">$1</tspan>');
  const width = (t) => String(t).length * 8.3;
  /* o.fill [{ p, c }], o.line [{ p, d (dashed), w }], o.lab [{ a, b, t, s (−1 for the other side), in }], o.txt [{ p, t, dx, dy }],
     o.right [[a, b, c]] (right angle at b), o.arc [{ v, a, b }] or [{ v, d0, d1 }] with r and t, o.arrow [[a, b, n]], o.dot [{ p, t, dx, dy }], o.ticks [[a, b, n]], o.turn { rot, fx } */
  function G(o) {
    const T = o.turn || {}, c0 = Math.cos((T.rot || 0) * RAD), s0 = Math.sin((T.rot || 0) * RAD), R = ([x, y]) => { if (T.fx) x = -x; return [x * c0 - y * s0, x * s0 + y * c0]; };
    const fill = (o.fill || []).map((q) => ({ ...q, p: q.p.map(R) })), line = (o.line || []).map((q) => ({ ...q, p: q.p.map(R) })), pts = [...fill.flatMap((q) => q.p), ...line.flatMap((q) => q.p), ...(o.dot || []).map((d) => R(d.p))];
    const x0 = Math.min(...pts.map((p) => p[0])), x1 = Math.max(...pts.map((p) => p[0])), y0 = Math.min(...pts.map((p) => p[1])), y1 = Math.max(...pts.map((p) => p[1]));
    const k = Math.min((o.w || 220) / (x1 - x0 || 1), (o.h || 165) / (y1 - y0 || 1)), px = o.px || Math.max(58, ...(o.lab || []).map((e) => width(e.t) + 16)), py = o.py || 30, W = (x1 - x0) * k + 2 * px, Ht = (y1 - y0) * k + 2 * py + (o.ns ? 14 : 0);
    const Q = ([x, y]) => [px + (x - x0) * k, py + (y1 - y) * k], q = (p) => Q(R(p)), J = (L) => L.map((p) => Q(p).map(f1).join(",")).join(" ");
    const base = fill.length ? fill[0].p : pts, cx = base.reduce((a, p) => a + Q(p)[0], 0) / base.length, cy = base.reduce((a, p) => a + Q(p)[1], 0) / base.length;
    const say = (x, y, t, halo, an = "middle") => `<text x="${f1(x)}" y="${f1(y + 5)}" text-anchor="${an}"${halo ? ` stroke="${halo === 1 ? FILL : halo}" stroke-width="4" paint-order="stroke"` : ""}>${lab(t)}</text>`;
    let s = "";
    fill.forEach((z) => { s += `<polygon points="${J(z.p)}" fill="${z.c || FILL}" stroke="${z.n ? "none" : NAVY}" stroke-width="2.2" stroke-linejoin="round"/>`; });
    line.forEach((z) => { s += `<polyline points="${J(z.p)}" fill="none" stroke="${z.c || NAVY}" stroke-width="${z.w || 2.2}" ${z.d ? 'stroke-dasharray="6 5"' : ""} stroke-linejoin="round" stroke-linecap="round"/>`; });
    const un = (a, b) => { const x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
    (o.right || []).forEach(([a, b, c]) => { const B = q(b), u = un(B, q(a)), w = un(B, q(c)), z = 11; s += `<path d="M${f1(B[0] + u[0] * z)},${f1(B[1] + u[1] * z)} l${f1(w[0] * z)},${f1(w[1] * z)} l${f1(-u[0] * z)},${f1(-u[1] * z)}" fill="none" stroke="${NAVY}" stroke-width="1.6"/>`; });
    (o.ticks || []).forEach(([a, b, n]) => { const A = q(a), B = q(b), u = un(A, B), mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2; for (let i = 0; i < n; i++) { const z = (i - (n - 1) / 2) * 5; s += `<path d="M${f1(mx + u[0] * z - u[1] * 6)},${f1(my + u[1] * z + u[0] * 6)} l${f1(u[1] * 12)},${f1(-u[0] * 12)}" stroke="${NAVY}" stroke-width="1.8"/>`; } });
    /* arrows on parallel lines: [a, b, how many, where along the line] */
    (o.arrow || []).forEach(([a, b, n, at = 0.5]) => { const A = q(a), B = q(b), u = un(A, B), mx = A[0] + (B[0] - A[0]) * at, my = A[1] + (B[1] - A[1]) * at; for (let i = 0; i < n; i++) { const z = (i - (n - 1) / 2) * 7 + 4, x = mx + u[0] * z, y = my + u[1] * z; s += `<path d="M${f1(x - u[0] * 9 - u[1] * 5.5)},${f1(y - u[1] * 9 + u[0] * 5.5)} L${f1(x)},${f1(y)} L${f1(x - u[0] * 9 + u[1] * 5.5)},${f1(y - u[1] * 9 - u[0] * 5.5)}" fill="none" stroke="${NAVY}" stroke-width="2"/>`; } });
    let late = "";
    (o.arc || []).forEach((z) => {
      const V = q(z.v); let d0 = z.d0, d1 = z.d1; if (d0 === undefined) { const a = un(V, q(z.a)), b = un(V, q(z.b)); d0 = Math.atan2(-a[1], a[0]) / RAD; d1 = Math.atan2(-b[1], b[0]) / RAD; let g = ((d1 - d0) % 360 + 540) % 360 - 180; d1 = d0 + g; }
      const g = Math.abs(d1 - d0), r = z.r || (g < 32 ? 40 : 26), at = (d, l) => [V[0] + l * Math.cos(d * RAD), V[1] - l * Math.sin(d * RAD)], A = at(d0, r), B = at(d1, r), m = at((d0 + d1) / 2, r + (z.t && String(z.t).length > 2 ? 19 : 12) + (z.more || 0) + (z.t && String(z.t).length > 2 && g < 37 ? 6 : 0));
      s += `<path d="M${A.map(f1)} A${r},${r} 0 ${g > 180 ? 1 : 0} ${d1 > d0 ? 0 : 1} ${B.map(f1)}" fill="none" stroke="#b3261e" stroke-width="1.8"/>`; if (z.t) late += say(m[0], m[1], z.t, z.halo === undefined ? 1 : z.halo);
    });
    (o.lab || []).forEach((e) => {
      const A = q(e.a), B = q(e.b), u = un(A, B), f = e.at || 0.5, mx = A[0] + (B[0] - A[0]) * f, my = A[1] + (B[1] - A[1]) * f; const [ox, oy] = e.c ? q(e.c) : [cx, cy]; let nx = -u[1], ny = u[0]; if ((mx - ox) * nx + (my - oy) * ny < 0) { nx = -nx; ny = -ny; } if (e.s === -1) { nx = -nx; ny = -ny; }
      const off = 8 + (e.off || 0) + Math.abs(nx) * width(e.t) / 2 + Math.abs(ny) * 7; late += say(mx + nx * off, my + ny * off, e.t, e.in ? (e.in === 1 ? 1 : e.in) : 0);
    });
    (o.dot || []).forEach((d) => { const P = q(d.p); if (!d.no) s += `<circle cx="${f1(P[0])}" cy="${f1(P[1])}" r="4" fill="${NAVY}"/>`; if (d.t) late += `<g font-weight="700" fill="${NAVY}">${`<text x="${f1(P[0] + (d.dx || 0))}" y="${f1(P[1] + (d.dy === undefined ? -12 : d.dy) + 5)}" text-anchor="middle">${esc(d.t)}</text>`}</g>`; });
    (o.txt || []).forEach((z) => { const P = q(z.p); late += say(P[0] + (z.dx || 0), P[1] + (z.dy || 0), z.t, z.halo, z.an); });
    if (o.ns) late += `<text x="${f1(W / 2)}" y="${f1(Ht - 4)}" text-anchor="middle" font-size="12" fill="#5d6475">Not drawn to scale</text>`;
    return `<svg class="fig" viewBox="0 0 ${f1(W)} ${f1(Ht)}" style="max-width:${Math.round(W * 1.12)}px" role="img" aria-label="${esc(o.alt || "Diagram.")}" font-family="Arial, Helvetica, sans-serif" font-size="16" fill="#1b1f29">${s}${late}</svg>`;
  }
  const circ = (x, y, r, a = 0, b = 360, ry = r) => { const n = Math.max(8, Math.ceil(Math.abs(b - a) / 6)); return Array.from({ length: n + 1 }, (z, i) => { const d = (a + (b - a) * i / n) * RAD; return [x + r * Math.cos(d), y + ry * Math.sin(d)]; }); };
  const TURNS = [0, 0, 0, 90, 180, 270, 20, 340];
  /* right-angled triangle: angle th at A, right angle at B. Labels: o opposite, a adjacent, h hypotenuse, t the angle at A, t2 the angle at C. n names the corners. */
  function tri(o) {
    const th = Math.min(66, Math.max(24, o.th)), A = [0, 0], B = [Math.cos(th * RAD), 0], C = [B[0], Math.sin(th * RAD)], L = [];
    if (o.a) L.push({ a: A, b: B, t: o.a }); if (o.o) L.push({ a: B, b: C, t: o.o }); if (o.h) L.push({ a: A, b: C, t: o.h });
    const far = (P) => { const m = [B[0] * 0.6, C[1] * 0.35]; return [P[0] - m[0], P[1] - m[1]]; }, turn = o.turn || { rot: pick(TURNS), fx: rand() < 0.5 }, dot = o.n ? [A, B, C].map((P, i) => { let [x, y] = far(P); if (turn.fx) x = -x; const c = Math.cos(turn.rot * RAD), s = Math.sin(turn.rot * RAD), X = x * c - y * s, Y = x * s + y * c, l = Math.hypot(X, Y); return { p: P, t: o.n[i], no: 1, dx: X / l * 15, dy: -Y / l * 15 }; }) : [];
    return G({ fill: [{ p: [A, B, C] }], right: [[A, B, C]], lab: L, arc: [o.t ? { v: A, a: B, b: C, t: o.t } : 0, o.t2 ? { v: C, a: A, b: B, t: o.t2 } : 0].filter(Boolean), dot, turn, w: 190, h: 150, ns: th !== o.th || o.ns,
      alt: o.alt || `Right-angled triangle.${o.t ? ` The marked angle is ${o.t}.` : ""}${o.o ? ` The side across from it is ${o.o}.` : ""}${o.a ? ` The side between it and the right angle is ${o.a}.` : ""}${o.h ? ` The longest side is ${o.h}.` : ""}` });
  }
  /* a compass with P at a bearing. t labels the angle drawn between two directions given as bearings */
  function compass(b, o = {}) {
    const P = [0.86 * Math.sin(b * RAD), 0.86 * Math.cos(b * RAD)], line = [{ p: [[-1, 0], [1, 0]], w: 1.4 }, { p: [[0, -1], [0, 1]], w: 1.4 }, { p: [[0, 0], P] }], D = (z) => 90 - z;
    return G({ line, w: 165, h: 165, px: 34, py: 28, arc: o.t ? [{ v: [0, 0], d0: D(o.from), d1: D(o.to), t: o.t, r: 30, halo: "#fff" }] : [], dot: [{ p: P, t: o.name || "P", dx: 14 * Math.sin(b * RAD), dy: -14 * Math.cos(b * RAD) }, { p: [0, 0], t: o.at || "O", dx: b > 180 ? 13 : -13, dy: b > 90 && b < 270 ? -12 : 14 }],
      txt: [{ p: [0, 1], t: "N", dy: -12 }, { p: [1, 0], t: "E", dx: 13 }, { p: [0, -1], t: "S", dy: 13 }, { p: [-1, 0], t: "W", dx: -14 }], alt: o.alt || "Compass diagram." });
  }
  /* the unit circle with a grid of tenths, and a point at angle d */
  function unitCircle(d, o = {}) {
    const L = []; if (o.grid !== 0) for (let i = -10; i <= 10; i++) { const c = i % 5 ? "#dfe5ef" : "#a9b6cc"; L.push({ p: [[i / 10, -1], [i / 10, 1]], w: 1, c }, { p: [[-1, i / 10], [1, i / 10]], w: 1, c }); }
    L.push({ p: [[-1.12, 0], [1.12, 0]], w: 1.6 }, { p: [[0, -1.12], [0, 1.12]], w: 1.6 }, { p: circ(0, 0, 1) }); const P = [Math.cos(d * RAD), Math.sin(d * RAD)]; if (d !== null) L.push({ p: [[0, 0], P], w: 2.6 });
    return G({ line: L, w: 250, h: 250, px: 30, py: 26, arc: d === null ? [] : [{ v: [0, 0], d0: 0, d1: d, r: 24, t: o.t, halo: "#fff" }], dot: d === null ? [] : [{ p: P, t: o.p || "P", dx: 15 * P[0], dy: -15 * P[1] }], txt: [{ p: [1, 0], t: "1", dx: 9, dy: 12, halo: "#fff" }, { p: [-1, 0], t: "\u22121", dx: -12, dy: 12, halo: "#fff" }, { p: [0, 1], t: "1", dx: -10, dy: -8, halo: "#fff" }, { p: [0, -1], t: "\u22121", dx: -14, dy: 10, halo: "#fff" }, { p: [1.12, 0], t: "x", dx: 11 }, { p: [0, 1.12], t: "y", dy: -12 }], alt: o.alt || "Unit circle." });
  }
  /* a solid with the same cross-section all the way along. poly is the front face, len how far back it goes. */
  function prism(poly, len, labels, o = {}) {
    const e = [len * 0.62, len * 0.4], n = poly.length, bk = poly.map(([x, y]) => [x + e[0], y + e[1]]), area = poly.reduce((a, p, i) => { const q = poly[(i + 1) % n]; return a + p[0] * q[1] - q[0] * p[1]; }, 0), sg = Math.sign(area);
    const face = poly.map((p, i) => { const q = poly[(i + 1) % n], dx = q[0] - p[0], dy = q[1] - p[1]; return (dy * e[0] - dx * e[1]) * sg > 1e-9; }), fill = [], line = [];
    face.forEach((f, i) => { const j = (i + 1) % n; if (f) { fill.push({ p: [poly[i], poly[j], bk[j], bk[i]], c: SIDE, n: 1 }); line.push({ p: [bk[i], bk[j]] }); } });
    poly.forEach((p, i) => { const a = (i - 1 + n) % n, b = (i + 1) % n, u = [p[0] - poly[a][0], p[1] - poly[a][1]], w = [poly[b][0] - p[0], poly[b][1] - p[1]], bend = Math.abs(u[0] * w[1] - u[1] * w[0]) / (Math.hypot(...u) * Math.hypot(...w)) > 0.35; if ((face[a] || face[i]) && (bend || face[a] !== face[i])) line.push({ p: [p, bk[i]] }); });
    fill.push({ p: poly }); if (o.hole) { fill.push({ p: o.hole, c: "#fff" }); } if (o.extra) line.push(...o.extra);
    const B = (i) => bk[i], F = (i) => poly[i];
    return G({ fill, line, lab: labels(F, B), right: o.right, dot: o.dot, txt: o.txt, ns: 1, w: o.w || 210, h: o.h || 165, alt: o.alt });
  }
  const scaleTo = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
  const box = (l, w, h, t, o = {}) => { const m = Math.max(l, w, h), z = (x) => Math.max(x / m, 0.34); return prism([[0, 0], [z(l), 0], [z(l), z(h)], [0, z(h)]], z(w), (F, B) => [{ a: F(0), b: F(1), t: t[0] }, { a: F(1), b: B(1), t: t[1] }, { a: B(1), b: B(2), t: t[2] }], { alt: o.alt || `Rectangular prism, ${t[0]} by ${t[1]} by ${t[2]}.` }); };
  /* solids that stand on a circle. parts from the bottom up: ["cyl", h] or ["cone", h]. lr labels the radius (or the diameter if dia). */
  function round(r, parts, o = {}) {
    const e = 0.26, fill = [], line = [], L = []; let y = 0; const tot = parts.reduce((a, p) => a + p[1], 0), solo = parts.length === 1, f = scaleTo(tot / r, solo && parts[0][0] === "cone" ? 1.5 : 1, 2.7) / (tot / r);
    parts.forEach(([k, h, t, sl], i) => { const Z = h / r * f, top = y + Z; if (k === "cyl") { fill.push({ p: [...circ(0, y, 1, 180, 360, e), ...circ(0, top, 1, 0, 180, e)], n: 1 }); line.push({ p: circ(0, y, 1, 180, 360, e) }, { p: circ(0, y, 1, 0, 180, e), d: 1, w: 1.4 }, { p: [[-1, y], [-1, top]] }, { p: [[1, y], [1, top]] }); if (i === parts.length - 1) line.push({ p: circ(0, top, 1, 0, 360, e) }); if (t) L.push({ a: [1, y], b: [1, top], t }); } else { fill.push({ p: [...circ(0, y, 1, 180, 360, e), [0, top]], n: 1 }); line.push({ p: circ(0, y, 1, 180, 360, e) }, { p: circ(0, y, 1, 0, 180, e), d: 1, w: 1.4 }, { p: [[-1, y], [0, top], [1, y]] }, { p: [[0, y], [0, top]], d: 1, w: 1.4 }); if (t) { line.push({ p: [[-1.18, y], [-1.18, top]], w: 1.4, c: "#5d6475" }, { p: [[-1.24, top], [0, top]], d: 1, w: 1.2, c: "#5d6475" }, { p: [[-1.24, y], [-1, y]], w: 1.2, c: "#5d6475" }); L.push({ a: [-1.18, y], b: [-1.18, top], t }); } if (sl) L.push({ a: [1, y], b: [0, top], t: sl }); } y = top; });
    const ry = o.top ? y : 0; line.push({ p: [[o.dia ? -1 : 0, ry], [1, ry]], w: 1.6, d: o.top ? 0 : 1 }); if (o.lr) L.push(o.top ? { a: [o.dia ? -1 : 0, ry + e], b: [1, ry + e], t: o.lr } : { a: [o.dia ? -1 : 0, -e], b: [1, -e], t: o.lr });
    return G({ fill, line, lab: L, right: parts.some((p) => p[0] === "cone" && p[2]) && parts.length === 1 ? [[[1, 0], [0, 0], [0, 1]]] : [], ns: 1, h: 175, w: 150, alt: o.alt });
  }
  /* square pyramid: b base, h height, sl slant height, ed sloping edge */
  function pyramid(b, h, o = {}) {
    const Z = scaleTo(h / b, 0.7, 1.15), A = [0, 0], B = [1, 0], C = [1.36, 0.4], D = [0.36, 0.4], O = [0.68, 0.2], T = [0.68, 0.2 + Z], N = [0.5, 0], L = [{ a: A, b: B, t: o.b }]; if (o.b2) L.push({ a: B, b: C, t: o.b2 });
    const line = [{ p: [A, B, C, T, A] }, { p: [B, T] }, { p: [A, D, C], d: 1, w: 1.5 }, { p: [D, T], d: 1, w: 1.5 }]; if (o.h) { line.push({ p: [T, O], d: 1, w: 1.5 }); L.push({ a: T, b: O, t: o.h, in: 1, at: 0.7, s: 1 }); } if (o.sl) { line.push({ p: [T, N], w: 1.8 }, ...(o.h ? [{ p: [O, N], d: 1, w: 1.5 }] : [])); L.push({ a: N, b: T, t: o.sl, in: 1, at: 0.33, off: -4 }); } if (o.ed) L.push({ a: C, b: T, t: o.ed }); if (o.diag) line.push({ p: [A, C], d: 1, w: 1.5 });
    return G({ fill: [{ p: [A, B, C, T], n: 1 }], line, lab: L, right: o.sl ? [[B, N, T]] : [], ns: 1, w: 200, h: 175, alt: o.alt });
  }

  /* ---------- typed answers ---------- */
  const tidy = (a) => String(a === undefined || a === null ? "" : a).toLowerCase().replace(/[\u2212\u2013\u2014]/g, "-").replace(/sqrt|root/g, "√").replace(/pi/g, "π").replace(/[·*]/g, "×").replace(/,(?=\d{3}(?!\d))/g, "").replace(/\s/g, "").replace(/^[a-zθα]+(?:\([^)]*\))?=/, "").replace(/(?:square|cubic)?(?:centi|milli|kilo)?(?:met(?:re|er)s?|mm|cm|km|m|l|ml|kl|litres|°)(?:\^?[23]|[²³])?$/, "");
  const readX = (a) => { const s = tidy(a); if (!s) return { empty: true }; try { const n = parse(s, true); for (const l of letters(n)) if (l !== "π") return null; const x = val(n, {}); return isFinite(x) ? { v: x, n, dec: /\./.test(s) } : null; } catch (e) { return null; } };
  const HX = "Type an exact value, such as 12π, 5√3 or (4π + 9)/2. Use the buttons for π and √.";
  KINDS.xa = { read: readX, mark(p, a) { const r = readX(a); if (!r || r.empty) return { m: 0, none: true }; if (Math.abs(r.v - p.v) <= 1e-9 * Math.max(1, Math.abs(p.v))) return { m: p.marks }; return Math.abs(r.v - p.v) < 0.02 * Math.max(1, Math.abs(p.v) / 40) && r.dec ? { m: 0, msg: "Close. Give the exact value, not a rounded decimal." } : { m: 0 }; },
    unreadable: (p, a) => (readX(a) === null ? HX : ""), keys: (p) => [...(/π/.test(p.src) || !/√/.test(p.src) ? ["π"] : []), ...(/√/.test(p.src) || !/π/.test(p.src) ? ["√"] : []), "/", "+", "\u2212", "(", ")"], seen: (p, a) => { const r = readX(a); try { return r && r.n ? H(tidy(a)) : ""; } catch (e) { return ""; } } };
  const plainW = (a) => String(a === undefined || a === null ? "" : a).toUpperCase().replace(/DEGREES?|[\s°.]/g, "").replace(/NORTH/g, "N").replace(/SOUTH/g, "S").replace(/EAST/g, "E").replace(/WEST/g, "W");
  KINDS.word = { mark: (p, a) => { const s = plainW(a); return !s ? { m: 0, none: true } : { m: p.ok.includes(s) ? p.marks : 0 }; }, unreadable: () => "", keys: (p) => p.keys || [], seen: () => "" };
  KINDS.est = { mark(p, a) { const r = S8.read(a); if (!r || r.empty || r.vals.length !== 1) return { m: 0, none: true }; return { m: Math.abs(r.vals[0].v - p.v) <= p.tol + 1e-9 ? p.marks : 0 }; }, unreadable: (p, a) => (String(a || "").trim() && S8.read(a) === null ? "Type one number only, such as 0.6." : ""), keys: () => ["\u2212"], seen: () => "" };
  const xa = (prompt, src, sol, o = {}) => Object.assign({ kind: "xa", marks: 1, prompt, src, v: val(parse(src), {}), sol, right: H(src) + (o.unit ? (o.unit === "°" ? "" : " ") + o.unit : "") }, o);
  const word = (prompt, right, sol, o = {}) => Object.assign({ kind: "word", marks: 1, prompt, right, ok: [right, ...(o.also || [])].map(plainW), sol }, o);
  const est = (prompt, v, tol, sol, o = {}) => Object.assign({ kind: "est", marks: 1, prompt, v, tol, sol, right: `about ${fmt(v)}` }, o);
  /* a box with its corners named: ABCD is the base and E, F, G, H are above A, B, C, D. lb labels AB, BC and CG. segs are the lines drawn inside it. */
  function cuboid(l, w, h, lb, segs = ["AG"], o = {}) {
    const m = Math.max(l, w, h), z = (x) => Math.min(1, Math.max(0.5, x / m)), a = z(l), t = z(w), c = z(h), away = (p, [u, v]) => { const x = v[0] - u[0], y = v[1] - u[1], k = Math.min(1, Math.max(0, ((p[0] - u[0]) * x + (p[1] - u[1]) * y) / (x * x + y * y))); return Math.hypot(p[0] - u[0] - k * x, p[1] - u[1] - k * y); };
    /* pick the slant that keeps the inside lines away from the other corners */
    const make = ([i, j]) => { const e = [t * i, t * j], up = (p) => [p[0], p[1] + c], A = [0, 0], B = [a, 0], C = [a + e[0], e[1]], P = { A, B, C, D: e, E: up(A), F: up(B), G: up(C), H: up(e) }; return { P, gap: Math.min(9, ...segs.flatMap((s) => Object.keys(P).filter((n) => !s.includes(n)).map((n) => away(P[n], [P[s[0]], P[s[1]]])))) }; };
    const { P } = [[0.62, 0.4], [0.72, 0.27], [0.45, 0.48]].map(make).reduce((p, q) => (q.gap > p.gap * 1.15 ? q : p)), on = (s) => [...s].map((n) => P[n]);
    const k = Math.min(220 / P.C[0], 165 / P.G[1]), edges = ["AB", "BC", "CD", "DA", "EF", "FG", "GH", "HE", "AE", "BF", "CG", "DH"], all = [...edges, ...segs].map(on), mid = [["AB", 0], ["BC", 1], ["CG", 2]].filter(([, i]) => lb[i]).map(([s, i]) => { const [u, v] = on(s), L = Math.hypot(v[0] - u[0], v[1] - u[1]), n = [(v[1] - u[1]) / L, -(v[0] - u[0]) / L], f = (8 + Math.abs(n[0]) * width(lb[i]) / 2 + Math.abs(n[1]) * 7) / k; return { p: [(u[0] + v[0]) / 2 + n[0] * f, (u[1] + v[1]) / 2 + n[1] * f], w: width(lb[i]) / 2 }; });
    /* each letter goes where it is clear of every line and label */
    const dot = Object.entries(P).map(([n, p]) => { let best = null; for (const r of [13, 16]) for (let d = 0; d < 360; d += 15) { const x = r * Math.cos(d * RAD), y = r * Math.sin(d * RAD), q = [p[0] + x / k, p[1] + y / k], g = Math.min(12, ...all.map((s) => away(q, s) * k), ...mid.map((b) => Math.max(Math.abs(q[0] - b.p[0]) * k - b.w, Math.abs(q[1] - b.p[1]) * k - 6))) - r / 20; if (!best || g > best.g + 0.01) best = { g, x, y }; } return { p, t: n, no: 1, dx: best.x, dy: -best.y }; });
    const what = lb[1] || lb[2] ? `Rectangular prism ABCDEFGH. ${["AB", "BC", "CG"].map((s, i) => (lb[i] ? `${s} is ${lb[i]}.` : "")).filter(Boolean).join(" ")}` : `Cube ABCDEFGH.${lb[0] ? ` AB is ${lb[0]}.` : ""}`;
    return G({ fill: [{ p: on("ABCGHE"), n: 1 }], line: [{ p: on("ABCGHEA") }, { p: on("EFG") }, { p: on("BF") }, { p: on("ADC"), d: 1, w: 1.4 }, { p: on("DH"), d: 1, w: 1.4 }, ...segs.map((s) => ({ p: on(s), w: 2.4, c: "#b3261e", d: /^(?:AC|BD)$/.test(s) }))], lab: [["AB", 0], ["BC", 1], ["CG", 2]].filter(([, i]) => lb[i]).map(([s, i]) => ({ a: P[s[0]], b: P[s[1]], t: lb[i] })), dot, ns: 1, alt: `${what} ${segs.length > 1 ? `${segs.join(" and ")} are drawn.` : segs.length ? `${segs[0]} is drawn.` : ""} ${o.alt || ""}`.trim() });
  }
  S8.draw = { G, cuboid, circ, tri, compass, unitCircle, prism, box, round, pyramid, RAD, FILL, SIDE, TURNS }; Object.assign(S8, { xa, word, est });
})();
