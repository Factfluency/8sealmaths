/* Graph tools for Topic 5 on: draws lines, parabolas and circles on a grid, and three kinds of typed answer:
   pt (a point such as (3, −2)), sols (every solution of an equation, such as x = 2 ± √7) and map (mapping notation). */
(function () {
  "use strict";
  const S8 = (typeof window !== "undefined" ? window : globalThis).S8, { esc, fmt, v, frac, simp, gcd, root2, KINDS, MINUS } = S8, { H, val, letters, parse, poly, same, Fs, toF, near } = S8.ax;
  const NAVY = "#1f3864", RED = "#b3261e", COL = [NAVY, RED, "#2e7d32"], f1 = (z) => z.toFixed(1);
  /* o.x and o.y are [lowest, highest]. fns [{ f, c, d }], up [{ x }] (vertical lines), circ [{ h, k, r }], poly [points], pts [{ p, t, dx, dy }],
     txt [{ p, t }], eq (same scale both ways), mini (small, for choices), sx and sy (gap between the numbers) */
  function plot(o) {
    const [a, b] = o.x, [c, d] = o.y, mini = o.mini, W = mini ? 170 : 290, k = W / (b - a), kh = o.eq ? k : Math.min(k, (mini ? 170 : 300) / (d - c)), ky = o.eq || kh > (mini ? 7 : 11) ? kh : (mini ? 170 : 300) / (d - c), Ht = (d - c) * ky, L = a > -1e-9 ? (d >= 100 ? 42 : 34) : 16, T = 22, X = (x) => L + (x - a) * k, Y = (y) => T + (d - y) * ky, gap = (u, z) => [1, 2, 5, 10, 20, 25, 50, 100, 200, 500].find((g) => g * u >= z), sx = o.sx || gap(k, mini ? 24 : 21), sy = o.sy || gap(ky, mini ? 18 : 17), gx = k >= 9 ? 1 : sx, gy = ky >= 9 ? 1 : sy, fs = mini ? 11 : 13;
    let s = "", late = ""; const seg = (x1, y1, x2, y2, col, w, dash) => `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" stroke="${col}" stroke-width="${w}"${dash ? ' stroke-dasharray="6 5"' : ""}/>`;
    for (let x = Math.ceil(a / gx) * gx; x <= b; x += gx) s += seg(X(x), T, X(x), T + Ht, "#dfe5ef", 1); for (let y = Math.ceil(c / gy) * gy; y <= d; y += gy) s += seg(L, Y(y), L + W, Y(y), "#dfe5ef", 1);
    const ax = Math.min(Math.max(0, a), b), ay = Math.min(Math.max(0, c), d); s += seg(L - 6, Y(ay), L + W + 6, Y(ay), "#3c4257", 1.5) + seg(X(ax), T - 6, X(ax), T + Ht + 6, "#3c4257", 1.5);
    s += `<path d="M${f1(L + W + 11)},${f1(Y(ay))} l-7,-3.5 v7 z M${f1(X(ax))},${f1(T - 11)} l-3.5,7 h7 z" fill="#3c4257"/>`;
    const say = (x, y, t, an, col, bold) => `<text x="${f1(x)}" y="${f1(y)}" text-anchor="${an || "middle"}" stroke="#fff" stroke-width="3.5" paint-order="stroke"${col ? ` fill="${col}"` : ""}${bold ? ' font-weight="700"' : ""}>${t}</text>`, n = (z) => (z < 0 ? MINUS : "") + String(Math.abs(z)), it = (z) => `<tspan font-style="italic" font-family="Cambria Math, Times New Roman, serif" font-size="${fs + 4}">${z}</tspan>`;
    for (let x = Math.ceil(a / sx) * sx; x <= b; x += sx) if (Math.abs(x) > 1e-9) s += seg(X(x), Y(ay) - 3, X(x), Y(ay) + 3, "#3c4257", 1.2) + say(X(x), Y(ay) + fs + 3, n(x)); for (let y = Math.ceil(c / sy) * sy; y <= d; y += sy) if (Math.abs(y) > 1e-9) s += seg(X(ax) - 3, Y(y), X(ax) + 3, Y(y), "#3c4257", 1.2) + say(X(ax) - 6, Y(y) + 4, n(y), "end");
    s += say(L + W + 10, Y(ay) - 8, it(o.xn || "x")) + say(X(ax) + 13, T - 5, it(o.yn || "y"));
    if (o.poly) s += `<polygon points="${o.poly.map(([x, y]) => f1(X(x)) + "," + f1(Y(y))).join(" ")}" fill="#ffe58f" fill-opacity=".6" stroke="${NAVY}" stroke-width="2.2" stroke-linejoin="round"/>`;
    (o.fns || []).forEach((g, i) => {
      const col = g.c || COL[i % 3], lo = g.lo === undefined ? a : g.lo, hi = g.hi === undefined ? b : g.hi, N = 240, B = []; let cur = []; const inn = (y) => y >= c - 1e-9 && y <= d + 1e-9;
      for (let j = 0; j <= N; j++) { const x = lo + (hi - lo) * j / N, y = g.f(x); if (j) { const x0 = lo + (hi - lo) * (j - 1) / N, y0 = g.f(x0); if (inn(y) !== inn(y0)) { let p = x0, q = x; for (let z = 0; z < 30; z++) { const m = (p + q) / 2; if (inn(g.f(m)) === inn(y0)) p = m; else q = m; } cur.push([p, Math.min(d, Math.max(c, g.f(p)))]); if (!inn(y)) { B.push(cur); cur = []; } } } if (inn(y)) cur.push([x, y]); }
      B.push(cur); B.filter((z) => z.length > 1).forEach((z) => { s += `<polyline points="${z.map(([x, y]) => f1(X(x)) + "," + f1(Y(y))).join(" ")}" fill="none" stroke="${col}" stroke-width="${mini ? 2.2 : 2.6}" stroke-linejoin="round"${g.d ? ' stroke-dasharray="7 5"' : ""}/>`; });
      if (g.t) { const z = B.flat(), at = g.at === undefined ? null : [g.at, g.f(g.at)], e = at || z[Math.floor(z.length * 0.88)] || [0, 0]; late += say(X(e[0]) + (g.dx || 0), Y(e[1]) + (g.dy === undefined ? -9 : g.dy), esc(g.t), "middle", col, 1); }
    });
    (o.up || []).forEach((g, i) => { s += seg(X(g.x), T, X(g.x), T + Ht, g.c || COL[i % 3], 2.6, g.d); });
    (o.circ || []).forEach((g, i) => { s += `<ellipse cx="${f1(X(g.h))}" cy="${f1(Y(g.k))}" rx="${f1(g.r * k)}" ry="${f1(g.r * ky)}" fill="none" stroke="${COL[i % 3]}" stroke-width="2.6"/>`; });
    (o.pts || []).forEach((q) => { const x = X(q.p[0]), y = Y(q.p[1]); s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${mini ? 3 : 4.2}" fill="${q.c || NAVY}"/>`; if (q.t) { const w = q.t.length * 7, dx = q.dx === undefined ? (x + 12 + w > L + W + 14 ? -8 : 8) : q.dx, dn = q.m ? (q.m > 0) === (dx > 0) : 0; late += say(x + dx, y + (q.dy === undefined ? (dn ? 17 : -8) : q.dy), esc(q.t), dx < 0 ? "end" : dx > 0 ? "start" : "middle", q.c || NAVY, 1); } });
    (o.txt || []).forEach((q) => { late += say(X(q.p[0]), Y(q.p[1]), esc(q.t), "middle", q.c, 1); });
    return `<svg class="fig" viewBox="0 0 ${f1(W + L + 24)} ${f1(Ht + T + (ay <= c + 1e-9 ? 24 : 14))}" style="max-width:${Math.round((W + 40) * (mini ? 1 : 1.12))}px" role="img" aria-label="${esc(o.alt || "Graph on a grid.")}" font-family="Arial, Helvetica, sans-serif" font-size="${fs}" fill="#1b1f29">${s}${late}</svg>`;
  }
  /* numbers in points and answers: whole numbers, fractions, or decimals if dec is set */
  const nu = (x, dec) => (Number.isInteger(x) || dec ? fmt(x) : H(Fs(x))), P2 = (x, y, dec) => `(${nu(x, dec)}, ${nu(y, dec)})`, Pt = (x, y) => `(${x < 0 ? MINUS + fmt(-x) : fmt(x)}, ${y < 0 ? MINUS + fmt(-y) : fmt(y)})`;

  KINDS.pt = Object.assign({}, KINDS.pair, { keys: () => ["(", ", ", ")", MINUS, "/"], unreadable: (p, a) => (KINDS.pair.unreadable(p, a) ? "Type a point in brackets, like (3, −2)." : ""), seen(p, a) { const s = KINDS.pair.seen(p, a); return s && !/=/.test(s) ? `(${s.replace(/^\(|\)$/g, "")})` : s; } });
  { const see = KINDS.pair.seen, one = (z) => { try { return H(z); } catch (e) { return null; } }; KINDS.pt.seen = (p, a) => { const s = String(a || "").trim().replace(/^\(([\s\S]*)\)$/, "$1"), B = s.split(","); if (B.length !== 2 || !B[0].trim() || !B[1].trim()) return ""; if (/=/.test(s)) return see(p, a); const h = B.map(one); return h[0] && h[1] ? `(${h[0]}, ${h[1]})` : ""; }; }
  const pt = (prompt, x, y, sol, o = {}) => { const f = (z) => toF(z) || [z, 1]; return Object.assign({ kind: "pt", marks: 1, prompt, xs: ["x", "y"], vars: "xy", V: [f(x), f(y)], at: [x, y], sol, right: P2(x, y, o.dec) }, o); };

  /* every solution of an equation. V lists the values */
  const norm = (a) => String(a === undefined || a === null ? "" : a).replace(/\+\s*\/?\s*[-\u2212]/g, "±").replace(/[\u2212\u2013\u2014]/g, "-").replace(/sqrt|root/gi, "√").replace(/[\s\u00a0\u202f]/g, "").toLowerCase();
  function readS(p, a) {
    const s = norm(a); if (!s) return { empty: true }; if (/^no(real)?solutions?$/.test(s)) return { V: [] }; const V = [];
    let dec = false; for (let z of s.split(/or|and|,|;/)) { z = z.replace(/^[a-z]=/, ""); if (!z || (z.match(/±/g) || []).length > 1) return null; for (const g of /±/.test(z) ? ["+", "-"] : [""]) { try { const n = parse(z.replace("±", g), true); if (letters(n).size) return null; const x = val(n, {}); if (!isFinite(x)) return null; if (/\./.test(z)) dec = true; if (!V.some((w) => near(w, x))) V.push(x); } catch (e) { return null; } } }
    return { V, dec };
  }
  KINDS.sols = {
    mark(p, a) {
      const r = readS(p, a); if (!r || r.empty) return { m: 0, none: true }; const tol = p.dp === undefined ? null : 0.5 * 10 ** -p.dp + 1e-9, eq = (x, y) => (tol ? Math.abs(x - y) < tol : near(x, y)), hit = p.V.filter((x) => r.V.some((y) => eq(x, y))).length;
      if (hit === p.V.length && r.V.length === hit) return { m: p.marks }; if (tol === null && r.dec && r.V.length === p.V.length && p.V.every((x) => r.V.some((y) => Math.abs(x - y) < 0.06))) return { m: 0, msg: "Close. Give exact values, not rounded decimals." };
      if (hit === 1 && p.V.length === 2) return { m: p.marks > 1 ? p.marks - 1 : 0, part: p.marks > 1, msg: r.V.length === 1 ? "This is one solution. There is another one." : "One of your solutions is right." }; return { m: 0 };
    },
    unreadable: (p, a) => (readS(p, a) === null ? `Type every solution, like ${p.x} = 3 or ${p.x} = −5. You can use ±, like 2 ± √7.` : ""), keys: (p) => [" or ", MINUS, "/", ...(p.surd ? ["±", "√", "(", ")"] : [])],
    seen(p, a) { const r = readS(p, a); if (!r || !r.V || !r.V.length) return ""; try { return norm(a).split(/or|and|,|;/).map((z) => { z = z.replace(/^[a-z]=/, ""); const q = z.split("±"); return `${v(p.x)} = ` + (q.length === 1 ? H(z) : /^[^()]*$/.test(z) ? (q[0] ? H(q[0]) + " " : "") + "±" + (q[0] ? " " : "") + H(q[1]) : z.replace(/-/g, MINUS)); }).join(" or "); } catch (e) { return ""; } }
  };
  /* L: the values, as numbers. or { p, q, n, d } for (p ± q√n) ÷ d */
  const surdPM = (p, q, n, d = 1) => { const [k, m] = simp(n); q *= k; n = m; const g = gcd(gcd(p, q), d) || 1; p /= g; q /= g; d /= g; const V = [(p + q * Math.sqrt(n)) / d, (p - q * Math.sqrt(n)) / d], r = (q === 1 ? "" : q) + root2(n), top = p ? `${p < 0 ? MINUS + -p : p} ± ${r}` : `±${r}`; return { V, h: d === 1 ? top : frac(top, d) }; };
  const sols = (prompt, L, sol, o = {}) => { const x = o.x || "x", S = Array.isArray(L) ? { V: L, h: null } : surdPM(L.p, L.q, L.n, L.d); return Object.assign({ kind: "sols", marks: 1, prompt, x, V: S.V, surd: !Array.isArray(L), sol, right: S.h ? `${v(x)} = ${S.h}` : S.V.map((z) => `${v(x)} = ${o.dp !== undefined ? fmt(z, o.dp) : nu(z, o.dec)}`).join(" or ") }, o); };

  /* mapping notation (x, y) → (x + 3, y − 2). ax and ay are written as algebra */
  const readM = (a) => { let s = String(a === undefined || a === null ? "" : a).replace(/[\s\u00a0]/g, ""); if (!s) return { empty: true }; s = s.toLowerCase().replace(/^\(?x,y\)?(→|[-=\u2212\u2013\u2014]+>)/, "").replace(/^\((.*)\)$/, "$1").replace(/[\u2212\u2013\u2014]/g, "-"); let d = 0, k = -1; for (let i = 0; i < s.length; i++) { if (s[i] === "(") d++; if (s[i] === ")") d--; if (s[i] === "," && !d) { if (k >= 0) return null; k = i; } } if (k < 1) return null; try { const A = [s.slice(0, k), s.slice(k + 1)], B = A.map((z) => poly(parse(z, true))); return { A, B }; } catch (e) { return null; } };
  KINDS.map = { mark(p, a) { const r = readM(a); if (!r || r.empty) return { m: 0, none: true }; const ok = [p.mx, p.my].map((z, i) => same(poly(z), r.B[i])); return ok[0] && ok[1] ? { m: p.marks } : { m: ok[0] || ok[1] ? p.marks - 1 : 0, part: p.marks > 1 && (ok[0] || ok[1]), msg: ok[0] ? "The first part is right. Check the second part." : ok[1] ? "The second part is right. Check the first part." : "" }; },
    unreadable: (p, a) => (readM(a) === null ? "Type the image in brackets, like (x + 3, y − 2)." : ""), keys: () => ["(x, y) → (", "x", ", ", "y", "+", MINUS, ")"], seen: (p, a) => { const r = readM(a); try { return r && r.A ? `(${v("x")}, ${v("y")}) → (${H(r.A[0])}, ${H(r.A[1])})` : ""; } catch (e) { return ""; } } };
  const mapH = (mx, my) => `(${v("x")}, ${v("y")}) → (${H(mx)}, ${H(my)})`, map = (prompt, mx, my, sol, o = {}) => Object.assign({ kind: "map", marks: 1, prompt, mx, my, sol, right: mapH(mx, my) }, o);
  Object.assign(S8, { plot, P2, Pt, nu, pt, sols, surdPM, map, mapH });
})();
