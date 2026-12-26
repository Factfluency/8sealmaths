/* Drawing tools for Topic 7: figures with named points, polygons, parallel lines and pairs of triangles.
   Every figure describes itself in words from the same facts that it shows, so a screen reader gives the same information as the picture. */
(function () {
  "use strict";
  const S8 = (typeof window !== "undefined" ? window : globalThis).S8, { G, RAD } = S8.draw, { pick, rand } = S8;
  const say = (t) => String(t).replace(/ - /g, " \u2212 "), cen = (L) => L.reduce((a, p) => [a[0] + p[0] / L.length, a[1] + p[1] / L.length], [0, 0]);
  /* P { A: [x, y] } points. S ["AB", "-CD"] lines (a minus sign makes a dashed line). F ["ABC"] filled shapes, and their sides are drawn.
     L { AB: "5 cm" } lengths. A { ABC: "50°" } angles. K { AB: 1 } equal marks on sides. M { ABC: 1 } equal marks on angles. R ["ABC"] right angles. V { AB: 1 } parallel arrows.
     hide ["E"] points without a name. at { AB: 0.4 } where a length sits. flip ["AB"] puts a length on the other side. tell: more words for the description */
  function geo(o) {
    const P = o.P, F = o.F || [], S = [...(o.S || [])], line = [], seg = (s) => [P[s[0]], P[s[1]]], seen = new Set(), inc = {};
    F.forEach((f) => { [...f].forEach((c, i) => S.push(c + f[(i + 1) % f.length])); });
    S.forEach((z) => { const d = z[0] === "-", s = d ? z.slice(1) : z, k = [...s].sort().join(""); if (seen.has(k)) return; seen.add(k); line.push({ p: seg(s), ...(d ? { d: 1, w: 1.6 } : {}) }); [[s[0], s[1]], [s[1], s[0]]].forEach(([a, b]) => (inc[a] = inc[a] || []).push(b)); });
    Object.keys(o.on || {}).forEach((m) => { const s = o.on[m]; inc[m] = [...new Set([...(inc[m] || []), ...s])]; });
    /* a name goes in the widest gap between the lines that meet at the point */
    const dot = Object.keys(P).filter((c) => !(o.hide || []).includes(c)).map((c) => { const D = (inc[c] || []).map((b) => Math.atan2(P[b][1] - P[c][1], P[b][0] - P[c][0]) / RAD).sort((a, b) => a - b); let best = [-1, 90]; D.forEach((d, i) => { const e = i + 1 < D.length ? D[i + 1] : D[0] + 360; if (e - d > best[0] + 1e-6) best = [e - d, (d + e) / 2]; }); if (o.nm && o.nm[c] !== undefined) best[1] = o.nm[c]; const u = best[1] * RAD, l = best[0] < 120 && D.length > 2 ? 19 : 15; return { p: P[c], t: c, no: 1, dx: l * Math.cos(u), dy: -l * Math.sin(u) }; });
    const owner = (s) => { const f = F.find((z) => [...z].some((c, i) => { const d = z[(i + 1) % z.length]; return (c === s[0] && d === s[1]) || (c === s[1] && d === s[0]); })); return f ? cen([...f].map((c) => P[c])) : cen(Object.values(P)); };
    const fill = F.map((f) => ({ p: [...f].map((c) => P[c]) })), halo = F.length ? 1 : "#fff";
    const lab = Object.entries(o.L || {}).map(([s, t]) => ({ a: P[s[0]], b: P[s[1]], t: say(t), c: owner(s), at: (o.at || {})[s], s: (o.flip || []).includes(s) ? -1 : 1 }));
    const arc = Object.entries(o.A || {}).map(([s, t]) => ({ v: P[s[1]], a: P[s[0]], b: P[s[2]], t: say(t), r: (o.r || {})[s], halo: (o.out || []).includes(s) ? "#fff" : halo, more: String(t).length > 6 ? (String(t).length - 5) * 3.2 : 0 }));
    Object.entries(o.M || {}).forEach(([s, n]) => { for (let i = 0; i < n; i++) arc.push({ v: P[s[1]], a: P[s[0]], b: P[s[2]], r: 19 + 5 * i }); });
    const pal = {}, eqs = {}, eqa = {}; Object.entries(o.V || {}).forEach(([s, n]) => (pal[n] = pal[n] || []).push(s)); Object.entries(o.K || {}).forEach(([s, n]) => (eqs[n] = eqs[n] || []).push(s)); Object.entries(o.M || {}).forEach(([s, n]) => (eqa[n] = eqa[n] || []).push("∠" + s));
    const D = [o.tell, ...Object.entries(o.L || {}).map(([s, t]) => `${s} = ${say(t)}`), ...Object.entries(o.A || {}).map(([s, t]) => `∠${s} = ${say(t)}`), ...(o.R || []).map((s) => `∠${s} = 90°`), ...Object.values(eqs).map((L) => (L.length > 1 ? L.join(" = ") : "")), ...Object.values(eqa).map((L) => (L.length > 1 ? L.join(" = ") : "")), ...Object.values(pal).map((L) => (L.length > 1 ? L.join(" ∥ ") : ""))].filter(Boolean);
    return G({ fill, line, lab, arc, dot, right: (o.R || []).map((s) => [P[s[0]], P[s[1]], P[s[2]]]), ticks: Object.entries(o.K || {}).map(([s, n]) => [...seg(s), n]), arrow: Object.entries(o.V || {}).map(([s, n]) => [...seg(s), n, (o.va || {})[s] || (o.K && o.K[s] ? 0.7 : 0.5)]), w: o.w || 220, h: o.h || 165, px: Math.max(o.px || 30, ...Object.entries(o.L || {}).map(([s, t]) => (Math.abs(P[s[0]][0] - P[s[1]][0]) > 3 * Math.abs(P[s[0]][1] - P[s[1]][1]) ? 0 : 14 + String(t).length * 8))), py: 34, ns: o.ns, alt: [o.kind || "Diagram", ...D].join(". ") + "." });
  }
  /* a triangle with angles a at the first point and b at the second, and a base of length 1 */
  const tri3 = (n, a, b) => { const k = Math.sin(b * RAD) / Math.sin((a + b) * RAD); return { [n[0]]: [0, 0], [n[1]]: [1, 0], [n[2]]: [k * Math.cos(a * RAD), k * Math.sin(a * RAD)] }; };
  const move = (P, { rot = 0, fx = 0, s = 1, dx = 0, dy = 0 } = {}) => Object.fromEntries(Object.entries(P).map(([n, [x, y]]) => { if (fx) x = -x; const c = Math.cos(rot * RAD), z = Math.sin(rot * RAD); return [n, [(x * c - y * z) * s + dx, (x * z + y * c) * s + dy]]; }));
  const ext = (P) => { const X = Object.values(P).map((p) => p[0]), Y = Object.values(P).map((p) => p[1]); return [Math.min(...X), Math.max(...X), Math.min(...Y), Math.max(...Y)]; };
  /* two shapes side by side. gap is measured in units of the base */
  const beside = (A, B, gap = 0.55) => { const a = ext(A), b = ext(B); return { ...move(A, { dx: -a[0], dy: -a[2] }), ...move(B, { dx: a[1] - a[0] + gap - b[0], dy: -b[2] }) }; };
  /* a polygon with n sides that is a little uneven, or regular. st is the direction of the first point */
  const ring = (n, st = 90, bump = 0) => Array.from({ length: n }, (z, i) => { const d = (st - 360 * i / n + (bump ? (rand() - 0.5) * bump : 0)) * RAD, l = bump ? 1 - rand() * 0.12 : 1; return [l * Math.cos(d), l * Math.sin(d)]; });
  /* a polygon without names: T are the labels for the angles, clockwise. ext draws each side produced and labels the exterior angles */
  function polyF(T, o = {}) {
    const n = T.length, long = T.some((x) => String(x).length > 6), V = o.V || ring(n, n === 4 ? 135 : n % 2 ? 90 : 90 + 180 / n, n === 4 ? 26 : 14), line = [], arc = [];
    V.forEach((p, i) => { const a = V[(i - 1 + n) % n], b = V[(i + 1) % n]; if (o.ext) { const l = Math.hypot(p[0] - a[0], p[1] - a[1]), e = [p[0] + (p[0] - a[0]) / l * 0.62, p[1] + (p[1] - a[1]) / l * 0.62]; line.push({ p: [p, e] }); arc.push({ v: p, a: e, b, t: T[i], halo: "#fff", more: String(T[i]).length > 3 ? 4 : 0 }); } else arc.push({ v: p, a, b, t: T[i], more: String(T[i]).length > 6 ? 14 : 0 }); });
    return G({ fill: [{ p: V }], line, arc, w: long ? 310 : o.ext || n > 5 ? 250 : 220, h: long ? 280 : o.ext || n > 5 ? 230 : 190, px: 34, py: 26, ns: 1, alt: `Polygon with ${n} sides. The ${o.ext ? "exterior" : "interior"} angles are ${T.join(", ").replace(/, ([^,]*)$/, " and $1")}.` });
  }
  /* rays from one point. D directions in degrees, T [from, to, label] angles by ray number, line: pairs of rays that make a straight line, R: right angles */
  function rays(D, T, o = {}) {
    const p = (d, l = 1) => [l * Math.cos(d * RAD), l * Math.sin(d * RAD)], O = [0, 0], nm = o.n || [];
    return G({ line: D.map((d) => ({ p: [O, p(d)] })), arc: T.map(([a, b, t, r]) => ({ v: O, d0: D[a], d1: D[a] + ((D[b] - D[a]) % 360 + 360) % 360, t, r: r || 26, halo: "#fff", more: t.length > 6 ? 16 : 0 })), right: (o.R || []).map(([a, b]) => [p(D[a]), O, p(D[b])]), dot: D.map((d, i) => (nm[i] ? { p: p(d), t: nm[i], no: 1, dx: 14 * Math.cos(d * RAD), dy: -14 * Math.sin(d * RAD) } : 0)).filter(Boolean), w: 230, h: 190, px: 40, py: 26, ns: 1, alt: o.alt });
  }
  /* two (or three) level lines cut by a sloping line. th is the slope. marks: [line number from the top, position, label]; positions: ur, ul, ll, lr. tilt turns one line */
  const POS = { ur: "above and to the right", ul: "above and to the left", ll: "below and to the left", lr: "below and to the right" };
  function cut(th, marks, o = {}) {
    const N = o.N || 2, H = 1.15, line = [], arc = [], dot = [], arrow = [], k = Math.cos(th * RAD) / Math.sin(th * RAD), nm = o.n || ["AB", "CD"], X = [], tl = o.tilt || [], ord = ["top", N === 3 ? "middle" : "bottom", "bottom"];
    for (let i = 0; i < N; i++) { const y = (N - 1 - i) * H, x = y * k, a = (tl[i] || 0) * RAD, W = 1.7, mid = (N - 1) * H * k / 2, l = [mid - W, y + (mid - W - x) * Math.tan(a)], r = [mid + W, y + (mid + W - x) * Math.tan(a)]; X.push([x, y]); line.push({ p: [l, r] }); if (!o.plain) arrow.push([l, r, 1, 0.86]); if (nm[i].length === 2) dot.push({ p: l, t: nm[i][0], no: 1, dx: -13, dy: 0 }, { p: r, t: nm[i][1], no: 1, dx: 13, dy: 0 }); else dot.push({ p: l, t: nm[i], no: 1, dx: -13, dy: 0 }); }
    const e = 0.85, a = [X[0][0] + e * k, X[0][1] + e], b = [X[N - 1][0] - e * k, X[N - 1][1] - e]; line.push({ p: [a, b] });
    const txt = []; marks.forEach(([i, pos, t]) => { const z = tl[i] || 0, big = t.length > 6, wd = t.length * 4.1, up = pos[0] === "u" ? 1 : -1, rt = pos[1] === "r" ? 1 : -1, D = { ur: [z, th], ul: [th, 180 + z], ll: [180 + z, 180 + th], lr: [180 + th, 360 + z] }[pos]; arc.push({ v: X[i], d0: D[0], d1: D[1], t: big ? "" : t, r: big ? 13 : 20, halo: "#fff", more: t.length > 3 ? 4 : 0 }); if (big) txt.push({ p: X[i], t, dx: up * 17 * k + rt * (wd + 9), dy: -up * 17, halo: "#fff" }); });
    return G({ line, arc, dot, arrow, txt, w: 260, h: N === 3 ? 260 : 210, px: 30, py: 20, ns: 1, alt: `${["", "", "Two", "Three"][N]} lines cut by one sloping line.${o.plain ? "" : " " + nm.slice(0, N).join(" ∥ ") + "."}${N === 3 || o.plain ? ` From the top, the lines are ${nm.slice(0, N).join(", ")}.` : ""} ${marks.map(([i, pos, t]) => `At the ${ord[i]} line, the angle ${POS[pos]} is ${t}.`).join(" ")}` });
  }
  /* a path between two parallel lines. The first point is on the top line and the last is on the bottom line. t: the angle that each end makes with its line,
     to the right ("r") or the left ("l"). B: labels at the bends. helper draws the construction line through the first bend */
  function bend(o) {
    const { P, n } = o, L = [...n], top = P[0], bot = P[P.length - 1], x0 = Math.min(...P.map((p) => p[0])), x1 = Math.max(...P.map((p) => p[0])), lo = x0 - 0.5, hi = x1 + 0.55, ray = (p, s) => [p[0] + (s === "r" ? 1 : -1), p[1]], arc = [], line = [{ p: [[lo, top[1]], [hi, top[1]]] }, { p: [[lo, bot[1]], [hi, bot[1]]] }, { p: P }];
    arc.push({ v: top, a: ray(top, o.s[0]), b: P[1], t: o.t[0], halo: "#fff", more: o.t[0].length > 6 ? 16 : 0 }, { v: bot, a: ray(bot, o.s[1]), b: P[P.length - 2], t: o.t[1], halo: "#fff", more: o.t[1].length > 6 ? 16 : 0 });
    (o.B || []).forEach((t, i) => { if (t) arc.push({ v: P[i + 1], a: P[i], b: P[i + 2], t, halo: "#fff", more: t.length > 6 ? 16 : 0 }); }); if (o.helper) line.push({ p: [[lo, P[1][1]], [hi, P[1][1]]], d: 1, w: 1.6 });
    const sd = { r: "right", l: "left" };
    return G({ line, arc, arrow: [[[lo, top[1]], [hi, top[1]], 1, 0.9], [[lo, bot[1]], [hi, bot[1]], 1, 0.9]], dot: P.map((p, i) => { const e = i === 0 ? [0, -14] : i === P.length - 1 ? [0, 14] : [p[0] > P[i - 1][0] ? 15 : -15, o.helper ? -11 : 0]; return { p, t: L[i], no: 1, dx: e[0], dy: e[1] }; }), w: 230, h: P.length > 3 ? 240 : 185, px: 34, py: 30, ns: 1,
      alt: `Two parallel lines with the path ${L.join(" to ")} between them. ${L[0]} is on the top line and ${L[L.length - 1]} is on the bottom line. At ${L[0]}, the angle between the path and the line to the ${sd[o.s[0]]} is ${o.t[0]}. At ${L[L.length - 1]}, the angle between the path and the line to the ${sd[o.s[1]]} is ${o.t[1]}.${(o.B || []).map((t, i) => (t ? ` ∠${L.slice(i, i + 3).join("")} = ${t}.` : "")).join("")}${o.helper ? ` A dashed line through ${L[1]} is parallel to both lines.` : ""}` });
  }
  /* two triangles side by side. a and b are the angles at the first two points of each. o1 and o2 turn the triangles. The rest is the same as geo */
  const duo = (n1, n2, a, b, o = {}) => geo({ ...o, P: { ...beside(move(tri3(n1, a, b), o.o1), move(tri3(n2, a, b), o.o2), o.gap || 0.7) }, F: [n1, n2], w: o.w || 290, h: o.h || 150, kind: `Triangles ${n1} and ${n2}` });
  S8.geo = { duo, geo, tri3, move, beside, ext, ring, polyF, rays, cut, bend, cen };
})();
