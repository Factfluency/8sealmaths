/* Graphs that students draw on the screen. The answer kind is draw, and the answer is saved as text, such as {"p":[[0,4],[3,0]]}.
   mode: line (straight lines, two points each), par (parabola: turning point, then one more point), circ (circle: centre, then a point on it),
   path (points joined in order across the page), points, bars (columns, histograms and dot plots) and box (box plots).
   sp: x and y are [lowest, highest, gap between numbers, smallest step]. xl and yl name the axes. bg: a curve that is already drawn. */
(function () {
  "use strict";
  const S8 = (typeof window !== "undefined" ? window : globalThis).S8, { esc, fmt, KINDS, MINUS } = S8, { t: tx } = S8.ax, NAVY = "#1f3864", GREEN = "#2e7d32", YEL = "#ffde59", AX = "#3c4257", GRID = "#dfe5ef";
  const f1 = (z) => (+z).toFixed(1), n6 = (z) => +(+z).toFixed(6), near = (a, b, t = 1e-6) => Math.abs(a - b) <= t + 1e-9, num = (z) => (z < 0 ? MINUS : "") + fmt(Math.abs(n6(z))), P = (p) => `(${num(p[0])}, ${num(p[1])})`;
  const COLS = (p) => p.mode === "bars", FLAT = (p) => p.mode === "box";
  const blank = (p) => (COLS(p) ? { h: {} } : FLAT(p) ? { v: [], o: [] } : { p: [] });
  const read = (p, a) => { try { const z = JSON.parse(a); return z && (COLS(p) ? z.h : FLAT(p) ? z.v && z.o : z.p) ? z : null; } catch (e) { return null; } };
  const write = (p, z) => ((COLS(p) ? Object.keys(z.h).length : FLAT(p) ? z.v.length + z.o.length : z.p.length) ? JSON.stringify(z) : "");
  const need = (p) => (p.mode === "line" ? 2 * p.ans.length : ["par", "circ"].includes(p.mode) ? 2 : 0);

  /* where everything goes on the page */
  function frame(p) {
    const s = p.sp, [a, b, gx, sx] = COLS(p) ? [0, s.lab.length - (s.e ? 1 : 0), 1, 1] : s.x, [c, d, gy, sy] = FLAT(p) ? [0, 1, 1, 1] : s.y, out = !FLAT(p) && (s.xl || COLS(p)), L = out ? 52 : 16, T = FLAT(p) ? 10 : 20, W = out ? 266 : 300, k = W / (b - a), Ht = FLAT(p) ? 84 : s.eq ? (d - c) * k : s.h || 270, ky = Ht / (d - c);
    return { a, b, c, d, gx, gy, sx, sy, L, T, W, Ht, k, ky, out, X: (x) => L + (x - a) * k, Y: (y) => T + (d - y) * ky, w: L + W + 18, h: T + Ht + (out || FLAT(p) ? 46 : 16) };
  }
  const ln = (x1, y1, x2, y2, c, w, d) => `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" stroke="${c}" stroke-width="${w}"${d ? ' stroke-dasharray="7 5"' : ""} stroke-linecap="round"/>`;
  const say = (x, y, t, o = {}) => `<text x="${f1(x)}" y="${f1(y)}" text-anchor="${o.an || "middle"}" stroke="#fff" stroke-width="3.5" paint-order="stroke"${o.c ? ` fill="${o.c}"` : ""}${o.b ? ' font-weight="700"' : ""}${o.s ? ` font-size="${o.s}"` : ""}${o.r ? ` transform="rotate(${o.r} ${f1(x)} ${f1(y)})"` : ""}>${/^[a-zA-Z]$/.test(t) ? `<tspan font-style="italic" font-family="Cambria Math, Times New Roman, serif" font-size="18">${t}</tspan>` : esc(t)}</text>`;
  function grid(p) {
    const F = frame(p), s = p.sp, { X, Y, L, T, W, Ht } = F, B = T + Ht; let g = "", t = "";
    if (COLS(p)) {
      for (let y = F.c; y <= F.d + 1e-9; y += F.gy) t += say(L - 7, Y(y) + 4.5, num(y), { an: "end" }); for (let y = F.c; y <= F.d + 1e-9; y += F.sy * F.ky >= 7 ? F.sy : F.gy) g += ln(L, Y(y), L + W, Y(y), GRID, 1);
      const long = s.lab.some((z) => String(z).length * 7.2 > F.k); s.lab.forEach((z, i) => { const x = X(s.e ? i : i + 0.5); if (s.e) g += ln(x, B, x, B + 5, AX, 1.3); else if (i) g += ln(X(i), T, X(i), B, GRID, 1); t += long ? say(x, B + (i % 2 ? 29 : 16), z, { s: 12 }) : say(x, B + 18, z); });
      return { F, g: g + ln(L, B, L + W, B, AX, 1.6) + ln(L, T - 5, L, B, AX, 1.6), t: t + say(L + W / 2, B + 42, s.xl, { b: 1 }) + say(13, T + Ht / 2, s.yl || "Frequency", { b: 1, r: -90 }) };
    }
    const gx = F.sx * F.k >= 8 ? F.sx : F.gx, at = (u, a) => Math.ceil(a / u - 1e-9) * u;
    for (let x = at(gx, F.a); x <= F.b + 1e-9; x += gx) g += ln(X(x), T, X(x), B, GRID, 1); if (gx !== F.gx) for (let x = at(F.gx, F.a); x <= F.b + 1e-9; x += F.gx) g += ln(X(x), T, X(x), B, "#c3cde0", 1);
    if (FLAT(p)) { for (let x = at(F.gx, F.a); x <= F.b + 1e-9; x += F.gx) { g += ln(X(x), B, X(x), B + 5, AX, 1.3); t += say(X(x), B + 19, num(x)); } return { F, g: g + ln(L - 6, B, L + W + 6, B, AX, 1.6), t: t + say(L + W / 2, B + 38, s.xl, { b: 1 }) }; }
    const gy = F.sy * F.ky >= 8 ? F.sy : F.gy; for (let y = at(gy, F.c); y <= F.d + 1e-9; y += gy) g += ln(L, Y(y), L + W, Y(y), GRID, 1); if (gy !== F.gy) for (let y = at(F.gy, F.c); y <= F.d + 1e-9; y += F.gy) g += ln(L, Y(y), L + W, Y(y), "#c3cde0", 1);
    const ax = Math.min(Math.max(0, F.a), F.b), ay = Math.min(Math.max(0, F.c), F.d); g += ln(L - 6, Y(ay), L + W + 8, Y(ay), AX, 1.6) + ln(X(ax), T - 8, X(ax), B + 6, AX, 1.6);
    for (let x = at(F.gx, F.a); x <= F.b + 1e-9; x += F.gx) if (F.out || !near(x, 0)) t += say(X(x), Y(ay) + 17, num(x)); for (let y = at(F.gy, F.c); y <= F.d + 1e-9; y += F.gy) if (F.out || !near(y, 0)) t += say(X(ax) - 7, Y(y) + 4.5, num(y), { an: "end" });
    return { F, g, t: t + (F.out ? say(L + W / 2, B + 40, s.xl, { b: 1 }) + say(12, T + Ht / 2, s.yl, { b: 1, r: -90 }) : say(L + W + 10, Y(ay) - 8, "x") + say(X(ax) + 13, T - 5, "y")) };
  }
  /* a curve, cut off at the edges of the grid */
  function curve(F, f, col, dash, lo = F.a, hi = F.b) {
    const N = 240, out = []; let cur = []; const inn = (y) => y >= F.c - 1e-9 && y <= F.d + 1e-9;
    for (let i = 0; i <= N; i++) { const x = lo + (hi - lo) * i / N, y = f(x); if (i) { const x0 = lo + (hi - lo) * (i - 1) / N, w = inn(f(x0)); if (w !== inn(y)) { let a = x0, b = x; for (let z = 0; z < 30; z++) { const m = (a + b) / 2; if (inn(f(m)) === w) a = m; else b = m; } cur.push([a, Math.min(F.d, Math.max(F.c, f(a)))]); if (w) { out.push(cur); cur = []; } } } if (inn(y)) cur.push([x, y]); }
    out.push(cur); return out.filter((z) => z.length > 1).map((z) => `<polyline points="${z.map(([x, y]) => f1(F.X(x)) + "," + f1(F.Y(y))).join(" ")}" fill="none" stroke="${col}" stroke-width="2.6" stroke-linejoin="round"${dash ? ' stroke-dasharray="7 5"' : ""}/>`).join("");
  }
  const straight = (F, a, b, col, dash) => (near(a[0], b[0]) ? ln(F.X(a[0]), F.T, F.X(a[0]), F.T + F.Ht, col, 2.6, dash) : curve(F, (x) => a[1] + (b[1] - a[1]) / (b[0] - a[0]) * (x - a[0]), col, dash));
  const range = (p) => [p.sp.lo, p.sp.hi], sortX = (L) => L.slice().sort((a, b) => a[0] - b[0]);
  /* the shape made by an answer. o: { c: colour, d: dashes, dots: show the points, sel: the point that the arrows move } */
  function shape(p, z, F, o) {
    const { X, Y } = F, c = o.c, B = F.T + F.Ht; let s = "", t = "";
    if (COLS(p)) {
      Object.entries(z.h).forEach(([i, h]) => { i = +i; const w = p.sp.e ? 0 : 0.18; if (p.sp.dots) { for (let j = 0; j < h; j++) s += `<circle cx="${f1(X(i + 0.5))}" cy="${f1(Y(j + 0.5))}" r="${f1(Math.min(F.k * 0.34, F.ky * 0.4))}" fill="${o.d ? "none" : YEL}" stroke="${c}" stroke-width="${o.d ? 2.4 : 1.6}"${o.d ? ' stroke-dasharray="4 3"' : ""}/>`; } else s += `<rect x="${f1(X(i + w))}" y="${f1(Y(h))}" width="${f1(F.k * (1 - 2 * w))}" height="${f1(B - Y(h))}" fill="${o.d ? "none" : YEL}" fill-opacity=".85" stroke="${c}" stroke-width="${o.sel === i ? 3 : 2}"${o.d ? ' stroke-dasharray="6 4"' : ""}/>`; if (o.dots) t += say(X(i + 0.5), Y(h) - 6, num(h), { b: 1, s: 12, c }); });
      return s + t;
    }
    if (FLAT(p)) {
      const v = z.v.slice().sort((a, b) => a - b), y = F.T + (o.d ? 24 : 52), H = o.d ? 11 : 15, l = (x, h) => ln(X(x), y - h, X(x), y + h, c, 2.2);
      if (v.length === 5) s += `<g${o.d ? ' stroke-dasharray="6 4"' : ""}>` + ln(X(v[0]), y, X(v[1]), y, c, 2.2) + ln(X(v[3]), y, X(v[4]), y, c, 2.2) + `<rect x="${f1(X(v[1]))}" y="${y - H}" width="${f1(X(v[3]) - X(v[1]))}" height="${2 * H}" fill="${o.d ? "none" : YEL}" stroke="${c}" stroke-width="2.2"/></g>` + l(v[0], 8) + l(v[2], H) + l(v[4], 8); else v.forEach((x) => { s += l(x, H); });
      if (o.dots) z.v.forEach((x, i) => { s += `<circle cx="${f1(X(x))}" cy="${y}" r="${o.sel === i ? 6 : 4}" fill="${o.sel === i ? YEL : c}" stroke="${c}" stroke-width="2"/>`; }); z.o.forEach((x, i) => { s += `<circle cx="${f1(X(x))}" cy="${y}" r="${o.sel === 10 + i ? 6.5 : 4.5}" fill="${o.sel === 10 + i ? YEL : "#fff"}" stroke="${c}" stroke-width="2.2"/>`; }); return s;
    }
    const L = z.p, [lo, hi] = range(p);
    if (p.mode === "line") for (let i = 0; i + 1 < L.length; i += 2) s += straight(F, L[i], L[i + 1], c === NAVY && i ? "#b3261e" : c, o.d);
    if (p.mode === "par" && L.length > 1) { const [h, k] = L[0], a = (L[1][1] - k) / (L[1][0] - h) ** 2; s += curve(F, (x) => a * (x - h) ** 2 + k, c, o.d, lo, hi); }
    if (p.mode === "circ" && L.length > 1) { const r = Math.hypot(L[1][0] - L[0][0], L[1][1] - L[0][1]); s += `<ellipse cx="${f1(X(L[0][0]))}" cy="${f1(Y(L[0][1]))}" rx="${f1(r * F.k)}" ry="${f1(r * F.ky)}" fill="none" stroke="${c}" stroke-width="2.6"${o.d ? ' stroke-dasharray="7 5"' : ""}/>`; }
    if (p.mode === "path") { const S = sortX(L); for (let i = 0; i + 1 < S.length; i++) s += ln(X(S[i][0]), Y(S[i][1]), X(S[i + 1][0]), Y(S[i + 1][1]), c, 2.8, o.d); }
    if (o.dots || p.mode === "points") L.forEach((q, i) => { const x = X(q[0]), y = Y(q[1]), w = P(q).length * 6.6, right = x + 12 + w < F.w; s += (o.sel === i ? `<circle cx="${f1(x)}" cy="${f1(y)}" r="10" fill="${YEL}" fill-opacity=".8"/>` : "") + `<circle cx="${f1(x)}" cy="${f1(y)}" r="${o.d ? 7 : 5}" fill="${o.d ? "none" : c}"${o.d ? ` stroke="${c}" stroke-width="2.2"` : ""}/>`; if (p.mode !== "points" || o.sel === i) t += say(x + (right ? 9 : -9), y < F.T + 16 ? y + 18 : y - 8, P(q), { an: right ? "start" : "end", b: 1, c, s: 13 }); });
    return s + t;
  }
  const good = (p) => read(p, p.key);
  /* a: the student's answer. o.live: can be drawn on. o.show: draw the correct graph as well. o.sel: the chosen point */
  function svg(p, a, o = {}) {
    const { F, g, t } = grid(p), z = read(p, a), bg = p.sp.bg ? curve(F, p.sp.bg, "#5d6475", 1) : "", ok = z && KINDS.draw.mark(p, a).m === p.marks;
    const full = o.show && !ok ? shape(p, good(p), F, { c: GREEN, d: !!z, dots: !z }) : "", mine = z ? shape(p, z, F, { c: o.show && ok ? GREEN : NAVY, dots: 1, sel: o.live ? o.sel : undefined }) : "";
    return `<svg class="fig sk${o.live ? " live" : ""}" viewBox="0 0 ${f1(F.w)} ${f1(F.h)}" style="max-width:${Math.round(F.w * 1.25)}px" role="img" aria-label="${esc(o.show ? `Graph. Correct answer: ${S8.plain(p.right)}.` : "Blank grid for your graph.")}" font-family="Arial, Helvetica, sans-serif" font-size="13" fill="#1b1f29"><rect x="0" y="0" width="${f1(F.w)}" height="${f1(F.h)}" fill="#fff"/>${g}${bg}${t}<g class="dl">${full}${mine}</g></svg>`;
  }
  const layer = (p, a, sel) => { const z = read(p, a); return z ? shape(p, z, frame(p), { c: NAVY, dots: 1, sel }) : ""; };

  /* ---------- drawing with a finger, a mouse or the arrow buttons ---------- */
  const snap = (v, lo, hi, st) => n6(Math.min(hi, Math.max(lo, Math.round(v / st) * st))), copy = (z) => JSON.parse(JSON.stringify(z));
  /* q: a place on the picture. Gives the nearest place on the grid */
  function place(p, q) { const F = frame(p), y = F.c + (F.T + F.Ht - q.y) / F.ky; if (COLS(p)) { const i = Math.floor((q.x - F.L) / F.k); return i < 0 || i >= F.b ? null : [i, snap(y, F.c, F.d, F.sy)]; } if (q.x < F.L - 14 || q.x > F.L + F.W + 14) return null; return [snap(F.a + (q.x - F.L) / F.k, F.a, F.b, F.sx), FLAT(p) ? 0 : snap(y, F.c, F.d, F.sy)]; }
  const clash = (p, L, i) => { const q = L[i], same = (j) => near(L[j][0], q[0]) && near(L[j][1], q[1]); if (p.mode === "line" || p.mode === "circ") { const j = i ^ 1; return j < L.length && same(j); } if (p.mode === "par") return L.length > 1 && near(L[0][0], L[1][0]); return L.some((w, j) => j !== i && (p.mode === "path" ? near(w[0], q[0]) : same(j))); };
  /* pick up a point that is close, or add a new one. A tap must be right on a point to pick it up, so that points can be placed close together. Gives { a, sel, fresh, msg } */
  function down(p, a, q, out, tap) {
    const d = place(p, q); if (!d) return null; const z = read(p, a) || blank(p), F = frame(p), pickUp = (L, pos, lim) => { let b = -1, m = lim; L.forEach((w, i) => { const [x, y] = pos(w), r = Math.hypot(x - q.x, y - q.y); if (r < m) { m = r; b = i; } }); return b; };
    if (COLS(p)) { if (d[1] > 0) { const was = z.h[d[0]]; z.h[d[0]] = d[1]; return { a: write(p, z), sel: d[0], fresh: was !== d[1] }; } delete z.h[d[0]]; return { a: write(p, z), sel: d[0], fresh: true }; }
    if (FLAT(p)) {
      const all = [...z.v.map((x, i) => [x, i]), ...z.o.map((x, i) => [x, 10 + i])], j = pickUp(all, (w) => [F.X(w[0]), q.y], tap ? 3 : 13); if (j >= 0) return { a, sel: all[j][1], fresh: false };
      if (out) { if (z.o.length > 5) return null; z.o.push(d[0]); return { a: write(p, z), sel: 9 + z.o.length, fresh: true }; } if (z.v.length > 4) return { a, sel: undefined, msg: "You have placed all five values. Drag one to move it, or choose Outlier." }; z.v.push(d[0]); return { a: write(p, z), sel: z.v.length - 1, fresh: true };
    }
    const L = z.p, j = pickUp(L, (w) => [F.X(w[0]), F.Y(w[1])], tap ? 6 : p.mode === "points" ? 14 : 20), other = tap && p.mode === "line" && L.length < need(p) && j >= 0 && j >> 1 !== L.length >> 1; if (j >= 0 && !other) return { a, sel: j, fresh: false }; const n = need(p);
    if (n && L.length >= n) { const i = pickUp(L, (w) => [F.X(w[0]), F.Y(w[1])], 1e9), old = L[i]; L[i] = d; if (clash(p, L, i)) L[i] = old; return { a: write(p, z), sel: i, fresh: true }; }
    if (L.length > 19) return null; L.push(d); if (clash(p, L, L.length - 1)) return { a, sel: undefined, msg: p.mode === "par" ? "Choose a second point to the left or right of the turning point." : "There is already a point here." }; return { a: write(p, z), sel: L.length - 1, fresh: true };
  }
  function put(p, a, sel, d) {
    const z = copy(read(p, a) || blank(p)); if (sel === undefined) return a; if (COLS(p)) { if (d[1] > 0) z.h[sel] = d[1]; else delete z.h[sel]; return write(p, z); }
    if (FLAT(p)) { if (sel > 9) z.o[sel - 10] = d[0]; else z.v[sel] = d[0]; return write(p, z); } if (!z.p[sel]) return a; z.p[sel] = d; return clash(p, z.p, sel) ? a : write(p, z);
  }
  const move = (p, a, sel, q) => { const d = place(p, q); return d ? put(p, a, sel, d) : a; };
  /* arrow buttons: one small step for the chosen point */
  function nudge(p, a, sel, dx, dy) { const z = read(p, a), F = frame(p); if (!z || sel === undefined) return a; const c = COLS(p) ? [sel, z.h[sel] || 0] : FLAT(p) ? [sel > 9 ? z.o[sel - 10] : z.v[sel], 0] : z.p[sel]; if (!c || c[0] === undefined) return a; return put(p, a, sel, [COLS(p) ? sel : snap(c[0] + dx * F.sx, F.a, F.b, F.sx), FLAT(p) ? 0 : snap(c[1] + dy * F.sy, F.c, F.d, F.sy)]); }
  const drop = (p, a, sel) => { const z = read(p, a); if (!z || sel === undefined) return a; if (COLS(p)) delete z.h[sel]; else if (FLAT(p)) { if (sel > 9) z.o.splice(sel - 10, 1); else z.v.splice(sel, 1); } else z.p.splice(sel, 1); return write(p, z); };
  const hint = (p) => ({ line: p.ans.length > 1 ? "Tap two points for the first line, then two points for the second line." : "Tap two points to draw your line.", par: "Tap the turning point first. Then tap one more point on the parabola.", circ: "Tap the centre first. Then tap one point on the circle.", path: "Tap each point where the graph starts, changes or stops. The points join up.", points: "Tap to place each point.", bars: p.sp.dots ? "Tap each column at the height you need. The dots fill up to there." : "Tap each column at the height you need.", box: "Tap the five values: the two whisker ends, the two ends of the box and the median." }[p.mode]);
  /* what has been drawn so far, in words */
  function words(p, a) { const z = read(p, a); if (!z) return ""; if (COLS(p)) return ""; if (FLAT(p)) return `Values: ${z.v.slice().sort((x, y) => x - y).map(num).join(", ") || "none"}.${z.o.length ? ` Outliers: ${z.o.map(num).join(", ")}.` : ""}`; return p.mode === "points" || p.mode === "path" ? `${z.p.length} point${z.p.length === 1 ? "" : "s"} placed.` : ""; }

  /* ---------- marking ---------- */
  const some = (p, right, all, msg) => ({ m: right === all ? p.marks : Math.min(p.marks - 1, Math.floor(p.marks * right / all)), msg: right === all ? "" : msg });
  /* take out points in the middle of a straight section */
  const bends = (L) => { const S = sortX(L); return S.filter((q, i) => !i || i === S.length - 1 || !near((q[1] - S[i - 1][1]) * (S[i + 1][0] - q[0]), (S[i + 1][1] - q[1]) * (q[0] - S[i - 1][0]), 1e-6)); };
  const on = (w, q) => (w.x !== undefined ? near(q[0], w.x) : near(q[1], w.m * q[0] + w.c, 1e-5));
  KINDS.draw = {
    mark(p, a) {
      const z = read(p, a), T = p.tol || [0, 0]; if (!z) return { m: 0, none: true };
      if (p.mode === "line") {
        const G = []; for (let i = 0; i + 1 < z.p.length; i += 2) G.push([z.p[i], z.p[i + 1]]); const hit = p.ans.filter((w) => G.some((g) => on(w, g[0]) && on(w, g[1]))).length, half = p.ans.some((w) => z.p.some((q) => on(w, q)));
        return some(p, hit, p.ans.length, hit ? "One of your lines is right. Check the other one." : half ? "One of your points is on the line. Substitute the other point into the equation to check it." : "Your points are not on the line. Substitute each one into the equation to check it.");
      }
      if (p.mode === "par" || p.mode === "circ") {
        const [c, q] = z.p, A = p.ans, C = c && near(c[0], A.h) && near(c[1], A.k), R = C && q && (p.mode === "par" ? near((q[1] - A.k) / (q[0] - A.h) ** 2, A.a, 1e-5) : near(Math.hypot(q[0] - A.h, q[1] - A.k), A.r));
        return some(p, C + (R ? 1 : 0), 2, C ? (p.mode === "par" ? "Your turning point is right. Your second point is not on the parabola." : "Your centre is right. Check the radius.") : p.mode === "par" ? "Check the turning point." : "Check the centre.");
      }
      if (p.mode === "path") { const A = bends(p.ans), G = bends(z.p), hit = A.filter((w) => G.some((g) => near(g[0], w[0]) && near(g[1], w[1]))).length; return G.length === A.length && hit === A.length ? { m: p.marks } : some(p, Math.min(hit, A.length - 1), A.length, `${hit} of the ${A.length} main points on your graph ${hit === 1 ? "is" : "are"} right.`); }
      if (p.mode === "points") { const G = z.p.slice(); let hit = 0; p.ans.forEach((w) => { const i = G.findIndex((g) => near(g[0], w[0], T[0]) && near(g[1], w[1], T[1])); if (i >= 0) { hit++; G.splice(i, 1); } }); const n = p.ans.length; return some(p, Math.max(0, hit - G.length + (hit < n ? Math.min(G.length, n - hit) : 0)), n, `${hit} of the ${n} points ${hit === 1 ? "is" : "are"} right${z.p.length > n ? ", and you have too many points" : ""}.`); }
      if (p.mode === "bars") { const n = p.ans.length, hit = p.ans.filter((h, i) => near(z.h[i] || 0, h)).length; return some(p, hit, n, `${hit} of the ${n} columns ${hit === 1 ? "is" : "are"} right.`); }
      const v = z.v.slice().sort((x, y) => x - y), hit = v.length === 5 ? p.ans.v.filter((w, i) => near(v[i], w, T[0])).length : 0, o = z.o.slice().sort((x, y) => x - y), O = p.ans.o || [], oo = o.length === O.length && o.every((w, i) => near(w, O[i], T[0]));
      return hit === 5 && oo ? { m: p.marks } : { m: hit + (oo ? 1 : 0) === 5 ? p.marks - 1 : 0, msg: hit === 5 ? (O.length ? "Your five values are right. Show the outlier as a separate point." : "Your five values are right, but there should be no outliers.") : `${hit} of your five values ${hit === 1 ? "is" : "are"} right.` };
    },
    unreadable(p, a) { const z = read(p, a); if (!z) return ""; const n = need(p); return n && z.p.length < n ? (p.mode === "line" && n > 2 ? "Draw both lines. Tap two points for each one." : "Tap one more point to finish your graph.") : p.mode === "path" && z.p.length < 2 ? "Tap at least two points to make your graph." : FLAT(p) && z.v.length < 5 ? "A box plot needs five values. Tap the ones that are missing." : ""; },
    keys: () => [], seen: () => ""
  };

  /* ---------- making questions ---------- */
  const mk = (mode, prompt, ans, sp, key, right, sol, o) => Object.assign({ kind: "draw", mode, marks: 1, prompt: tx(prompt), ans, sp, key: JSON.stringify(key), right, sol: sol.map(tx) }, o);
  /* two places where a line crosses the grid lines exactly */
  const pair = (w, sp) => { const [a, b, , st] = sp.x, [c, d, , sy] = sp.y, L = []; if (w.x !== undefined) return [[w.x, Math.max(c, 0)], [w.x, d]]; const T = []; for (let i = 0; a + i * st <= b + 1e-9; i++) T.push(n6(a + i * st)); T.sort((x, y) => Math.abs(x) - Math.abs(y) || y - x); for (const x of T) { const y = n6(w.m * x + w.c); if (y >= c && y <= d && near(y / sy, Math.round(y / sy), 1e-5)) L.push([x, y]); if (L.length === 2) return L; } throw new Error("line does not fit the grid"); };
  const inside = (sp, L) => { const [a, b, , sx] = sp.x, [c, d, , sy] = sp.y; if (!L.every(([x, y]) => x >= a && x <= b && y >= c && y <= d && near(x / sx, Math.round(x / sx), 1e-5) && near(y / sy, Math.round(y / sy), 1e-5))) throw new Error("point does not fit the grid"); return L; };
  const draw = {
    line(prompt, L, sp, sol, o = {}) { const K = L.map((w, i) => (o.at && o.at[i]) || pair(w, sp)); inside(sp, K.flat()); return mk("line", prompt, L, sp, { p: K.flat() }, K.map((k) => `the line through ${P(k[0])} and ${P(k[1])}`).join(", and "), sol, o); },
    par(prompt, a, h, k, sp, sol, o = {}) { const q = [1, -1, 2, -2, 3, -3, 4, -4].map((x) => [h + x, n6(k + a * x * x)]).find((w) => { try { inside(sp, [w]); return 1; } catch (e) { return 0; } }); if (!q) throw new Error("parabola does not fit the grid"); inside(sp, [[h, k]]); return mk("par", prompt, { a, h, k }, sp, { p: [[h, k], q] }, `the parabola with a turning point at ${P([h, k])} that passes through ${P(q)}`, sol, o); },
    circ(prompt, h, k, r, sp, sol, o = {}) { inside(sp, [[h, k], [h + r, k], [h - r, k], [h, k + r], [h, k - r]]); return mk("circ", prompt, { h, k, r }, sp, { p: [[h, k], [h + r, k]] }, `the circle with its centre at ${P([h, k])} and a radius of ${num(r)}`, sol, o); },
    path(prompt, L, sp, sol, o = {}) { inside(sp, L); return mk("path", prompt, L, sp, { p: L }, `straight lines from ${L.map(P).join(" to ")}`, sol, o); },
    points(prompt, L, sp, sol, o = {}) { inside(sp, L); return mk("points", prompt, L, sp, { p: L }, `the points ${L.map(P).join(", ")}`, sol, o); },
    bars(prompt, V, sp, sol, o = {}) { const M = Math.max(...V), g = sp.g || (M > 14 ? 4 : 2), top = Math.ceil((M + 1) / g) * g, s = Object.assign({ y: [0, top, g, 1] }, sp), h = {}; V.forEach((z, i) => { if (z) h[i] = z; }); return mk("bars", prompt, V, s, { h }, `heights of ${V.map(num).join(", ")}`, sol, o); },
    box(prompt, v, out, sp, sol, o = {}) { return mk("box", prompt, { v, o: out }, sp, { v, o: out }, `${v.map(num).join(", ")}${out.length ? `, with ${out.length === 1 ? "an outlier" : "outliers"} at ${out.map(num).join(", ")}` : ""}`, sol, o); }
  };
  /* take away the last thing drawn, when the page has been opened again */
  const last = (p, a) => { const z = read(p, a); if (!z) return ""; if (COLS(p)) return drop(p, a, Object.keys(z.h).pop()); if (FLAT(p)) return drop(p, a, z.o.length ? 9 + z.o.length : z.v.length - 1); return drop(p, a, z.p.length - 1); };
  S8.sketch = { make: draw, last, svg, layer, down, move, nudge, drop, hint, words, read, frame, isBox: FLAT };
})();
