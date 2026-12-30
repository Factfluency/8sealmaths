/* 8 SEAL Maths: shared tools. Random numbers, maths formatting, diagrams, reading typed answers and marking.
   Every question is built from a skill, a question type and a seed, so a saved question only needs those three things. */
(function (root) {
  "use strict";
  /* ---------- random numbers (repeatable from a seed) ---------- */
  let state = 1;
  const setSeed = (n) => { state = (n >>> 0) || 1; };
  const rand = () => { state = (state + 0x6D2B79F5) >>> 0; let t = state; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const newSeed = () => Math.floor(Math.random() * 4294967295) + 1;
  const rnd = (a, b) => a + Math.floor(rand() * (b - a + 1));
  const pick = (a) => a[Math.floor(rand() * a.length)];
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* ---------- numbers and maths as HTML ---------- */
  const MINUS = "\u2212";
  const rd = (x, dp = 8) => { const f = Math.pow(10, dp); return Math.round((x + Math.sign(x) * 1e-9) * f) / f; };
  function fmt(x, dp) {
    let s = dp === undefined ? String(+Math.abs(x).toPrecision(12)) : Math.abs(x).toFixed(dp);
    if (/e/.test(s)) { const [m, e] = s.split("e"); s = +e < 0 ? "0." + "0".repeat(-e - 1) + m.replace(".", "") : m.replace(".", "").padEnd(+e + 1, "0"); }
    let [i, d] = s.split("."); if (d && d.length >= 5) d = d.replace(/(\d{3})(?=\d)/g, "$1\u202f"); if (i.length >= 5) i = i.replace(/\B(?=(\d{3})+(?!\d))/g, "\u202f");
    return (x < 0 && +s !== 0 ? MINUS : "") + i + (d ? "." + d : "");
  }
  const v = (s) => `<i class="v">${s}</i>`;
  const sq = (s) => `${s}<sup>2</sup>`;
  /* a root over a fraction gets a taller root sign */
  const tall = (s) => /class="fr"/.test(s);
  const root2 = (s) => (tall(s) ? `<span class="rt tall"><b class="rs">√</b><span>${s}</span></span>` : `<span class="rt">√<span>${s}</span></span>`);
  const frac = (a, b) => `<span class="fr"><span>${a}</span><span>${b}</span></span>`;
  const DP = ["the nearest whole number", "one decimal place", "two decimal places", "three decimal places"];
  const correctTo = (dp) => `correct to ${DP[dp]}`;
  const isSq = (n) => { const r = Math.round(Math.sqrt(n)); return r * r === n; };
  /* "40 ÷ 4 is about 10.0" becomes "40 ÷ 4 = 10" when the value is exact */
  const exactly = (h) => String(h).replace(/(^|: |, )([\d.\u202f]+(?: [\u00d7\u00f7] [\d.\u202f]+)+) is about (\$?)([\d.\u202f]+)(?=$|[ .,%])/g, (all, pre, ex, dol, val) => {
    const T = ex.replace(/\u202f/g, "").split(" "), end = val.endsWith(".") ? "." : "", w = +val.replace(/\u202f/g, ""); let x = +T[0];
    for (let i = 1; i < T.length; i += 2) x = T[i] === "\u00d7" ? x * +T[i + 1] : x / +T[i + 1];
    return Math.abs(x - w) < 1e-9 * Math.max(1, w) ? `${pre}${ex} = ${dol}${dol ? val.replace(/\.$/, "") : fmt(w)}${end}` : all;
  });
  /* ---------- worked solutions: every step on its own line ----------
     cut(h, at) cuts h into pieces. at(rest, before) looks at a place that is not inside a tag or brackets, and gives the length to leave out, or 0 for no cut */
  const cut = (h, at) => {
    const out = []; let deep = 0, from = 0, i = 0;
    while (i < h.length) {
      if (h[i] === "<") { const j = h.indexOf(">", i) + 1; deep += h[i + 1] === "/" ? -1 : h.slice(i, j) === "<br>" ? 0 : 1; i = j; continue; }
      if (/[([]/.test(h[i])) deep++; else if (/[)\]]/.test(h[i])) deep = Math.max(0, deep - 1);
      else if (!deep) { const n = at(h.slice(i), h.slice(from, i)); if (n) { out.push(h.slice(from, i)); i += n; from = i; continue; } }
      i++;
    }
    return [...out, h.slice(from)];
  };
  /* take off the wrapper that marks an expression for the checks */
  const unwrap = (h) => { const st = []; return h.replace(/<span[^>]*>|<\/span>/g, (z) => { if (z !== "</span>") { st.push(z === '<span class="ex">'); return st[st.length - 1] ? "" : z; } return st.pop() ? "" : z; }); };
  const text = (h) => h.replace(/<\/?span[^>]*>/g, " ").replace(/<[^>]+>/g, "").replace(/&nbsp;|\u00a0/g, " "), REL = / [=≈] /, WORD = /\b(sin|cos|tan|hours?|minutes?|seconds?|metres?|litres?|years?|days?|min|and|or|cm|mm|km|kg|mL|kL|ML)\b/g;
  const words = (h) => (text(h).replace(WORD, "").match(/[a-z]{3,}|\b(?:is|so|to|of|at|by|in|it)\b/g) || []).length, sums = (h) => !words(h), rel = (h) => REL.test(` ${text(h)} `);
  /* a line such as x = 4 or V0 = 960 gives a value. These stay together, as in "x = 4 and y = 6" */
  const value = (h) => /^\s*[∠△]?[A-Za-zαθ]{1,3}\s?[\dn]?(\+1)?\s*$/.test(text(h.split(REL)[0]));
  const cap = (x) => x[0].toUpperCase() + x.slice(1);
  /* A = B = C becomes one line for each equal sign */
  const chain = (h) => {
    const signs = [], P = cut(h.replace(/^(?=[=≈] )/, " "), (r) => { const m = /^ ([=≈]) /.exec(r); if (m) signs.push(m[1]); return m ? 3 : 0; }), last = P.length - 1;
    const ok = (x, i) => { const [a, ...b] = i === last ? x.split(/, (?=which |so |and the )/) : [x]; return (sums(a) || (words(a) <= 3 && /[×÷]|class="fr"/.test(a) && !/\b(is|so|to|if)\b/.test(text(a)))) && !/, | and | or |[:(][^)]*[a-z]{3,}/.test(text(a).replace(/\((?=[^)]*\d)/g, "")) && !b.some(rel); };
    if (last < 2 || !P.every((x, i) => !i || ok(x, i)) || /, .*[=≈]| or /.test(text(P[0]))) return `<p>${h}</p>`;
    if (sums(P[last])) P[last] = P[last].replace(/\.$/, ""); const R = P.slice(1).map((x, i) => `<span>${signs[i]} ${x}</span>`);
    return text(P[0]).trim().length > 16 ? `<div class="eqs long"><span>${P[0]}</span>${R.join("")}</div>` : `<div class="eqs">${R.map((x, i) => `<span>${i ? "" : P[0]}</span>${x}`).join("")}</div>`;
  };
  const steps = (h) => {
    let L = unwrap(exactly(h)).split("<br>");
    if (L.length === 1 && rel(L[0])) {
      /* end: what the piece before a cut ends with. keep: how the piece after it starts */
      const go = (at, end, keep = (x) => x) => { L = L.flatMap((x) => cut(x, at).map((z, i, Z) => (i ? keep(z) : z) + (i < Z.length - 1 ? end : ""))); };
      go((r, b) => (/^\. \S/.test(r) && !/p\.a$/.test(b) ? 2 : 0), ".");
      go((r, b) => (/^, /.test(r) && rel(b) && /^, [a-z]\s*: /.test(text(r)) ? 2 : 0), "");
      go((r, b) => (/^: /.test(r) && ((rel(b) && rel(r.slice(2))) || (text(r).match(/ [=≈] /g) || []).length > 1) ? 2 : 0), ":");
      go((r, b) => { const m = /^(?:, (?:so|but|and)| and) /.exec(r), x = m && r.slice(m[0].length); if (!m || !rel(b) || !rel(x)) return 0; const c = b.split(/, (?=[^,]*$)/).pop();
        if (/so|but/.test(m[0])) return sums(x) ? m[0].length : words(x) < 9 && /^, (so|but) (the|this)\b/.test(r) ? 2 : 0; return sums(x) && sums(b) && !(value(c) && value(x)) ? m[0].length : 0; }, "", (x) => (/^(so|but) /.test(x) ? cap(x) : x));
      go((r, b) => { const x = r.slice(2); return /^, /.test(r) && rel(b) && rel(x) && sums(b) && sums(x) && !value(b) && !value(x) ? 2 : 0; }, "");
      if (L.length > 1) L = L.map((x) => (sums(x.replace(/^[^:=]*: /, "")) && rel(x) ? x.replace(/\.$/, "") : /[.:?]$/.test(x) || !words(x) ? x : x + "."));
    }
    return L.filter((x, i) => x !== L[i - 1] || !value(x)).map(chain).join("");
  };
  const lines = (...a) => a.flat().filter((x, i, L) => x && x !== L[i - 1]).map(steps).join("");

  /* ---------- surds: a sum is a list of [top, bottom, number under the root], with 1 under the root for a whole number or fraction ---------- */
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
  const simp = (n) => { let k = 1; for (let i = 2; i * i <= n; i++) while (n % (i * i) === 0) { n /= i * i; k *= i; } return [k, n]; };
  function canon(list) {
    const M = new Map(); for (const [n, d, x] of list) { const [k, y] = simp(x), [a, b] = M.get(y) || [0, 1]; let t = a * d + n * k * b, u = b * d; const g = gcd(t, u) || 1; if (u < 0) { t = -t; u = -u; } M.set(y, [t / g, u / g]); }
    const L = [...M].filter(([, c]) => c[0] !== 0).map(([y, c]) => [c[0], c[1], y]); L.sort((a, b) => (b[2] === 1) - (a[2] === 1)); if (L.length > 1 && L[0][0] < 0) { const i = L.findIndex((z) => z[0] > 0); if (i > 0) L.unshift(L.splice(i, 1)[0]); }
    return L.length ? L : [[0, 1, 1]];
  }
  const term = (k, n) => (n === 1 ? String(k) : (k === 1 ? "" : k) + root2(n));
  /* a sum as it is given to students: [[3, 8], [-1, 2]] is 3√8 − √2 */
  const sumH = (L) => L.map(([k, n], i) => (k < 0 ? (i ? `\u00a0${MINUS}\u00a0` : MINUS) : i ? "\u00a0+\u00a0" : "") + term(Math.abs(k), n)).join("");
  function surdH(list) { const L = canon(list), D = L.reduce((a, z) => a * z[1] / gcd(a, z[1]), 1), top = sumH(L.map(([n, d, x]) => [n * D / d, x])); return D === 1 ? top : L.length === 1 && L[0][0] < 0 ? MINUS + frac(top.slice(1), D) : frac(top, D); }
  const surdV = (L) => L.reduce((a, [n, d, x]) => a + n / d * Math.sqrt(x), 0);
  /* powers and roots as HTML */
  const pw = (b, e) => `${b}<sup>${String(e).replace("-", MINUS)}</sup>`;
  const rootN = (n, x) => (n === 2 ? root2(x) : tall(x) ? `<span class="rt tall"><sup class="ix">${n}</sup><b class="rs">√</b><span>${x}</span></span>` : `<span class="rt"><sup class="ix">${n}</sup>√<span>${x}</span></span>`);
  const rec = (a, b) => a + [...b].map((c, i) => (i === 0 || i === b.length - 1 ? `<span class="od">${c}</span>` : c)).join("");
  /* a single algebra term: c is [top, bottom], P is { x: 3, y: -2 } with numbers or [top, bottom] as exponents. Negative exponents go under the line. */
  const exN = (e) => (Array.isArray(e) ? e[0] / e[1] : e), exH = (e) => (Array.isArray(e) && e[1] !== 1 ? `${e[0]}/${e[1]}` : String(Array.isArray(e) ? e[0] : e));
  function algH(c, P) { const f = (S) => S.map(([x, e]) => (exH(e) === "1" ? v(x) : pw(v(x), exH(e)))).join(""), A = Object.entries(P), up = A.filter(([, e]) => exN(e) > 0), dn = A.filter(([, e]) => exN(e) < 0).map(([x, e]) => [x, Array.isArray(e) ? [-e[0], e[1]] : -e]), t = Math.abs(c[0]), top = (t === 1 && up.length ? "" : t) + f(up), bot = (c[1] === 1 && dn.length ? "" : c[1]) + f(dn); return (c[0] < 0 ? MINUS : "") + (c[1] === 1 && !dn.length ? top : frac(top, bot)); }
  /* the same term written in one line, negative exponents included */
  const mono = (c, P) => (c === 1 && Object.keys(P).length ? "" : c === -1 ? MINUS : String(c).replace("-", MINUS)) + Object.entries(P).map(([x, e]) => (exH(e) === "1" ? v(x) : pw(v(x), exH(e)))).join("");
  const pfH = (F) => Object.entries(F).map(([b, e]) => (e === 1 ? b : pw(b, e))).join(" × ");
  const sciH = (a, n) => `${a} × ${pw(10, n)}`;

  /* ---------- diagrams ---------- */
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  /* label text: a single letter is italic, and √7 gets its bar */
  const labelSVG = (t) => { const m = String(t).match(/^(.*?)( (?:mm|cm|m|km))?$/); return esc(m[1]).replace(/([a-z])(?![A-Za-z])/g, (z, c, i, all) => (/[A-Za-z]/.test(all[i - 1] || "") ? z : `<tspan font-style="italic" font-family="Cambria Math, Times New Roman, serif" font-size="18">${c}</tspan>`)).replace(/√(\d+)/g, '<tspan class="rh">√</tspan><tspan class="rb" text-decoration="overline">$1</tspan>') + (m[2] || ""); };
  /* spec: pts {A:[x,y]} with y up; polys [["A","B","C"]]; edges [{a,b,t,dash,side}]; right [["A","B","C"]] (right angle at B);
     ticks [["A","B",1]]; names ["A"]; turn: {rot, fx, fy}; ns: show "not to scale" */
  function fig(spec) {
    const P = {}, T = spec.turn || {}, a = (T.rot || 0) * Math.PI / 180;
    for (const k in spec.pts) { let [x, y] = spec.pts[k]; if (T.fx) x = -x; if (T.fy) y = -y; P[k] = [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]; }
    const xs = Object.values(P).map((p) => p[0]), ys = Object.values(P).map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const maxW = spec.w || 230, maxH = spec.h || 160, k = Math.min(maxW / (x1 - x0 || 1), maxH / (y1 - y0 || 1)), padX = 66, padY = 32;
    const W = (x1 - x0) * k + 2 * padX, H = (y1 - y0) * k + 2 * padY + (spec.ns ? 16 : 0);
    const Q = {}; for (const n in P) Q[n] = [padX + (P[n][0] - x0) * k, padY + (y1 - P[n][1]) * k];
    const f1 = (z) => z.toFixed(1), all = Object.values(Q), cx = all.reduce((s, p) => s + p[0], 0) / all.length, cy = all.reduce((s, p) => s + p[1], 0) / all.length;
    let s = "";
    (spec.polys || []).forEach((q) => { const p = q.p || q; s += `<polygon points="${p.map((n) => Q[n].map(f1).join(",")).join(" ")}" fill="${Array.isArray(q) ? "#fff3c4" : q.fill}" stroke="#1f3864" stroke-width="2.2" stroke-linejoin="round"/>`; });
    (spec.ell || []).forEach((e) => { const [x, y] = [padX + (e.x - x0) * k, padY + (y1 - e.y) * k], a = f1(e.rx * k), b = f1(e.ry * k), arc = (w, d) => `<path d="M${f1(x - e.rx * k)},${f1(y)} A${a},${b} 0 0 ${w} ${f1(x + e.rx * k)},${f1(y)}" fill="none" stroke="#1f3864" stroke-width="2.2" ${d ? 'stroke-dasharray="6 5"' : ""}/>`; s += `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${a}" ry="${b}" fill="#fff3c4"/>` + arc(0) + arc(1, !e.top); });
    (spec.over || []).forEach((p) => { s += `<path d="M${p.map((n) => Q[n].map(f1).join(",")).join(" L")}" fill="none" stroke="#1f3864" stroke-width="2.2" stroke-linejoin="round"/>`; });
    (spec.lines || []).forEach(([m, n, dash]) => { s += `<line x1="${f1(Q[m][0])}" y1="${f1(Q[m][1])}" x2="${f1(Q[n][0])}" y2="${f1(Q[n][1])}" stroke="#1f3864" stroke-width="2.2" ${dash ? 'stroke-dasharray="6 5"' : ""} stroke-linecap="round"/>`; });
    (spec.right || []).forEach(([m, n, o]) => { const u = unit(Q[n], Q[m]), w = unit(Q[n], Q[o]), z = 12; s += `<path d="M${f1(Q[n][0] + u[0] * z)},${f1(Q[n][1] + u[1] * z)} l${f1(w[0] * z)},${f1(w[1] * z)} l${f1(-u[0] * z)},${f1(-u[1] * z)}" fill="none" stroke="#1f3864" stroke-width="1.6"/>`; });
    (spec.ticks || []).forEach(([m, n, c]) => { const u = unit(Q[m], Q[n]), mx = (Q[m][0] + Q[n][0]) / 2, my = (Q[m][1] + Q[n][1]) / 2; for (let i = 0; i < c; i++) { const o = (i - (c - 1) / 2) * 5; s += `<line x1="${f1(mx + u[0] * o - u[1] * 6)}" y1="${f1(my + u[1] * o + u[0] * 6)}" x2="${f1(mx + u[0] * o + u[1] * 6)}" y2="${f1(my + u[1] * o - u[0] * 6)}" stroke="#1f3864" stroke-width="1.8"/>`; } });
    const dots = (spec.names || []).map((n) => { const d = unit([cx, cy], Q[n]); return `<text x="${f1(Q[n][0] + d[0] * 15)}" y="${f1(Q[n][1] + d[1] * 15 + 5)}" text-anchor="middle" font-weight="700" fill="#1f3864">${n}</text>`; }).join("");
    (spec.edges || []).forEach((e) => {
      const A = Q[e.a], B = Q[e.b], u = unit(A, B), at = e.at || 0.5; let nx = -u[1], ny = u[0]; const mx = A[0] + (B[0] - A[0]) * at, my = A[1] + (B[1] - A[1]) * at;
      if ((mx - cx) * nx + (my - cy) * ny < 0) { nx = -nx; ny = -ny; } if (e.side === -1) { nx = -nx; ny = -ny; }
      const len = String(e.t).length * 8.4, off = ((spec.ticks || []).some(([m, n]) => (m === e.a && n === e.b) || (m === e.b && n === e.a)) ? 15 : 9) + Math.abs(nx) * len / 2 + Math.abs(ny) * 7;
      s += `<text x="${f1(mx + nx * off)}" y="${f1(my + ny * off + 5)}" text-anchor="middle" ${e.in ? 'stroke="#fff3c4" stroke-width="4" paint-order="stroke"' : ""}>${labelSVG(e.t)}</text>`;
    });
    if (spec.ns) s += `<text x="${f1(W / 2)}" y="${f1(H - 5)}" text-anchor="middle" font-size="12" fill="#5d6475">Not drawn to scale</text>`;
    return `<svg class="fig" viewBox="0 0 ${f1(W)} ${f1(H)}" style="max-width:${Math.round(W * 1.12)}px" role="img" aria-label="${esc(spec.alt || "Diagram with lengths labelled " + (spec.edges || []).map((e) => e.t).join(", ") + ".")}" font-family="Arial, Helvetica, sans-serif" font-size="16" fill="#1b1f29">${s}${dots}</svg>`;
  }
  const unit = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l]; };
  /* a right-angled triangle: base and height drive the shape (kept readable for long thin ones); labels lb, lh, lc */
  function rightTri(o) {
    let b = o.b, h = o.h, ns = false; const R = 2.6; if (b / h > R) { h = b / R; ns = true; } if (h / b > R) { b = h / R; ns = true; }
    const turn = o.turn || { rot: pick([0, 0, 0, 90, 270, 180, pick([25, 335, 145])]), fx: rand() < 0.5 };
    return fig({ pts: { O: [0, 0], B: [b, 0], H: [0, h] }, polys: [["O", "B", "H"]], right: [["B", "O", "H"]], ticks: o.iso ? [["O", "B", 1], ["O", "H", 1]] : [],
      edges: [{ a: "O", b: "B", t: o.lb }, { a: "O", b: "H", t: o.lh }, { a: "B", b: "H", t: o.lc }].filter((e) => e.t), turn, ns: ns || o.ns,
      alt: `Right-angled triangle. The sides next to the right angle are labelled ${o.lb} and ${o.lh}. The hypotenuse is labelled ${o.lc}.` });
  }

  /* ---------- question parts ---------- */
  const num = (prompt, val, sol, o = {}) => { const p = Object.assign({ kind: "num", marks: 1, prompt, sol, unit: "", raw: val }, o); p.v = p.dp === undefined ? +val.toPrecision(12) : rd(val, p.dp); p.right = p.right || (p.pre || "") + fmt(p.v, p.dp) + (p.unit ? (/^[%°]/.test(p.unit) ? "" : " ") + p.unit : ""); return p; };
  const exact = (prompt, val, disp, sol, o = {}) => { const p = Object.assign({ kind: "ex", marks: 1, prompt, v: val, sol, unit: "" }, o); p.right = disp + (p.unit ? " " + p.unit : ""); return p; };
  const pm = (prompt, val, disp, sol, o = {}) => Object.assign({ kind: "pm", marks: 1, prompt, v: val, sol, right: `${v(o.x || "x")} = ±${disp}` }, o);
  const sel = (prompt, opts, c, sol, o = {}) => Object.assign({ kind: "sel", marks: 1, prompt, opts, c, sol, right: opts[c] }, o);
  const surd = (prompt, list, sol, o = {}) => { const L = canon(list); return Object.assign({ kind: "surd", marks: 1, prompt, L, v: surdV(L), sol, right: surdH(L) + (o.unit ? " " + o.unit : ""), unit: "" }, o); };
  const alg = (prompt, c, P, sol, o = {}) => { const g = gcd(...c), C = [c[0] / g, c[1] / g], N = {}; for (const x in P) if (exN(P[x]) !== 0) N[x] = P[x]; return Object.assign({ kind: "alg", marks: 1, prompt, c: C, P: N, fr: Object.values(N).some((e) => Array.isArray(e) && e[1] !== 1), sol, right: algH(C, N) }, o); };
  const pf = (prompt, F, sol, o = {}) => Object.assign({ kind: "pf", marks: 1, prompt, F, sol, right: pfH(F) }, o);
  const sci = (prompt, a, n, sol, o = {}) => Object.assign({ kind: "sci", marks: 1, prompt, a: +a, n, v: +`${a}e${n}`, raw: +`${a}e${n}`, sol, right: sciH(a, n) + (o.unit ? " " + o.unit : ""), unit: "" }, o);
  const txt = (prompt, model, o = {}) => Object.assign({ kind: "txt", marks: 1, prompt, model }, o);
  /* rules such as V_n = 4000 + 120n (kind rule) and recurrence relations such as V_0 = 4000, V_(n+1) = V_n + 120 (kind rr).
     rule: f gives the right side from { n: 3 }, vars lists the letters. rr: next value = R × value + d. L is the letter on the left. */
  const sub = (x, k) => `${v(x)}<sub>${k}</sub>`;
  const rule = (prompt, L, rhs, vars, f, sol, o = {}) => Object.assign({ kind: "rule", marks: 1, prompt, L, vars, f, sol, right: `${vars.includes("n") && !o.plain ? sub(L, "n") : v(L)} = ${rhs}` }, o);
  const rrH = (L, a, R, d) => `${sub(L, 0)} = ${fmt(a)}, ${sub(L, "n+1")} = ${R === 1 ? "" : fmt(R)}${sub(L, "n")}${d ? (d < 0 ? " \u2212 " : " + ") + fmt(Math.abs(d)) : ""}`;
  const rr = (prompt, L, a, R, d, sol, o = {}) => Object.assign({ kind: "rr", marks: 1, prompt, L, a, R, d, sol, right: rrH(L, a, R, d) }, o);
  /* keep a number and its unit on the same line */
  const tie = (h) => (typeof h === "string" && !h.includes("<svg") ? h.replace(/(\d|<\/i>|\)) (mm|cm|m|km|mm²|cm²|m²|seconds|minutes|inches|hours)(?![A-Za-z])/g, "$1\u00a0$2") : h);
  /* an exact answer such as √80 is also shown as 4√5, because many students simplify it. The answer stays in p.right and the simplified surd goes in p.alt */
  const both = (p) => {
    const m = (p.kind === "ex" || p.kind === "xa") && /^<span class="rt">√<span>(\d+)<\/span><\/span>( .*)?$/.exec(p.right || ""); if (!m) return; const [k, n] = simp(+m[1]), u = m[2] || "", R = root2(m[1]); if (k === 1) return;
    const s = n === 1 ? String(k) : k + root2(n); if (n === 1) p.right = s + u; else p.alt = s + u;
    const i = p.sol ? p.sol.length - 1 : -1; if (i >= 0) { const z = p.sol[i], at = z.lastIndexOf(R); if (at >= 0 && [u, "", u + ".", "."].includes(z.slice(at + R.length))) p.sol[i] = z.slice(0, at) + R + " = " + s + z.slice(at + R.length); }
  };
  const item = (o) => { o.parts.forEach(both); o.stim = tie(o.stim); o.parts.forEach((p) => { p.prompt = tie(p.prompt); p.right = tie(p.right); p.model = tie(p.model); if (p.sol) p.sol = p.sol.map(tie); if (p.kind === "mc") p.opts.forEach((x) => { x.t = tie(x.t); x.why = tie(x.why); }); });
    o.parts.forEach((p, i) => { p.label = o.parts.length > 1 ? "abcdefgh"[i] : ""; }); o.marks = o.parts.reduce((a, p) => a + p.marks, 0); o.fig = o.fig || ""; return o; };
  /* multiple choice: right = text; wrongs = [[text, why it is wrong]], best first */
  function mc(stim, figure, right, wrongs, sol, extra = {}) {
    const seen = new Set([right]), w = wrongs.filter(([t]) => !seen.has(t) && seen.add(t)).slice(0, 3); if (w.length < 3) throw new Error("too few options");
    const opts = shuffle([{ t: right, ok: true }, ...w.map(([t, why]) => ({ t, why }))]);
    return Object.assign({ stim, fig: figure, parts: [{ kind: "mc", marks: 1, label: "", prompt: "", opts, c: opts.findIndex((o) => o.ok), sol, right }], marks: 1 }, extra);
  }
  function mcNum(stim, figure, val, dp, unitTxt, wrongs, sol, extra = {}) {
    const t = (x) => (extra.pre || "") + fmt(rd(x, dp), dp) + (unitTxt ? " " + unitTxt : ""), ok = wrongs.filter(([x]) => isFinite(x) && x > 0 && rd(x, dp) !== rd(val, dp)).map(([x, why]) => [t(x), why]);
    [1.15, 0.85, 1.3, 0.7].forEach((m) => ok.push([t(val * m), "Check each step of the working below."]));
    const q = mc(stim, figure, t(val), ok, sol, extra); q.v = rd(val, dp); return q;
  }

  /* ---------- reading typed answers ---------- */
  /* one value: 7, 3.5, 2/3, √45, 3√5, 3√5/2. Returns { v, surd, dec } or null if it can't be read */
  function readOne(s) {
    s = s.replace(/^\+/, ""); const m = s.match(/^(-?)(\d+(?:\.\d+)?|\.\d+)?[×*]?(?:√\(?(\d+(?:\.\d+)?)\)?)?(?:\/(\d+(?:\.\d+)?))?$/);
    if (!m || (m[2] === undefined && m[3] === undefined)) return null; if (m[4] !== undefined && +m[4] === 0) return null;
    const x = (m[1] ? -1 : 1) * (m[2] === undefined ? 1 : +m[2]) * (m[3] === undefined ? 1 : Math.sqrt(+m[3])) / (m[4] === undefined ? 1 : +m[4]);
    return { v: x, surd: m[3] !== undefined, dec: m[2] !== undefined && m[2].includes(".") ? m[2].split(".")[1].length : 0 };
  }
  const UNITS = /(?:%|°[ct]?|(?:square|cubic)?(?:mm|cm|km|kg|m|s|seconds|minutes|min|metres|meters|centimetres|inches|in|years|litres|times|tiles|hours|days|months|km\/h|m\/s|kmh|l|ml|kl|gl|ha|hectares|g|grams|turns|laps|bags|tonnes|doses|movies|nanoseconds|cups|trips|tiles|tins|photos|ohms|kw|units|joules|builders|painters|gardeners|pumps|people|students|members|pages|degrees)(?:2|3|²|³|\^2|\^3)?)$/;
  function read(input) {
    let s = String(input === undefined || input === null ? "" : input).toLowerCase().replace(/[\u2212\u2013\u2014]/g, "-").replace(/(\d),(?=\d{3}(\D|$))/g, "$1").replace(/[\s$]/g, "").replace(/\+\/?-/g, "±").replace(/sqrt|root/g, "√");
    s = s.replace(/\((\d+(?:\.\d+)?)\)/g, "$1").replace(/^[a-z]?=/, "").replace(/(and|or|,|;)[a-z]=/g, "$1"); if (!s) return { empty: true };
    const parts = s.split(/and|or|,|;/).map((x) => { const t = x.replace(UNITS, ""); return t; });
    const out = []; let plus = false;
    for (let p of parts) { if (p.startsWith("±")) { const o = readOne(p.slice(1)); if (!o) return null; plus = true; out.push(o, Object.assign({}, o, { v: -o.v })); } else { const o = readOne(p); if (!o) return null; out.push(o); } }
    return { vals: out, plus };
  }
  const clean = (a) => String(a === undefined || a === null ? "" : a).toLowerCase().replace(/[\u2212\u2013\u2014]/g, "-").replace(/[⁰¹²³⁴-⁹⁻]+/g, (z) => "^" + [...z].map((c) => "0123456789-"["⁰¹²³⁴⁵⁶⁷⁸⁹⁻".indexOf(c)]).join("")).replace(/sqrt|root/g, "√").replace(/[·*]/g, "×").replace(/÷/g, "/").replace(/\s/g, "");
  /* surd answers such as 3√2 + √5, (7 − 2√10)/3 or 5/9. Gives the sum, and whether it is fully simplified */
  function readSurd(a) {
    let s = clean(String(a === undefined ? "" : a).trim().replace(/^(\d+) +(\d+)\/(\d+)$/, (z, w, n, d) => (+w * +d + +n) + "/" + d)).replace(/([\d)]) ?(cm|mm|km|m)(\^?[23])?$/, "$1").replace(/^[a-z]=/, "").replace(/(\d),(?=\d{3})/g, "$1"), i = 0; const dens = [], rads = []; let times = false;
    const mul = (A, B) => canon(A.flatMap(([a, b, x]) => B.map(([c, d, y]) => [a * c, b * d, x * y])));
    const inv = (A) => { if (A.length !== 1 || !A[0][0]) throw 0; const [n, d, x] = A[0]; return [[d, n * x, x]]; };
    const sum = () => { let L = [], sg = 1; if (s[i] === "-" || s[i] === "+") sg = s[i++] === "-" ? -1 : 1; for (;;) { L = L.concat(prod().map(([n, d, x]) => [sg * n, d, x])); if (s[i] === "+" || s[i] === "-") sg = s[i++] === "-" ? -1 : 1; else return L; } };
    const prod = () => { let L = atom(); for (;;) { if (s[i] === "×") { i++; times = true; L = mul(L, atom()); } else if (s[i] === "/") { i++; let D = atom(); while (/[\d√(]/.test(s[i] || "")) D = mul(D, atom()); dens.push(D); L = mul(L, inv(D)); } else if (/[\d√(]/.test(s[i] || "")) L = mul(L, atom()); else return L; } };
    const atom = () => { let m; if (s[i] === "(") { i++; const L = sum(); if (s[i++] !== ")") throw 0; return L; } if (s[i] === "√") { i++; m = s.slice(i).match(/^(?:\((\d{1,6})\)|(\d{1,6}))/); if (!m) throw 0; i += m[0].length; const r = +(m[1] || m[2]); rads.push(r); return [[1, 1, r]]; } m = s.slice(i).match(/^\d{1,9}(\.\d{1,6})?/); if (!m) throw 0; i += m[0].length; const q = m[1] ? 10 ** (m[1].length - 1) : 1; return [[Math.round(+m[0] * q), q, 1]]; };
    if (!s) return { empty: true }; let L; try { L = sum(); if (i < s.length) throw 0; } catch (e) { return null; }
    const C = canon(L), D = C.reduce((a, z) => a * z[1] / gcd(a, z[1]), 1), ir = C.filter((z) => z[2] > 1).length;
    const ok = !times && !/\./.test(s) && rads.every((x) => x > 1 && simp(x)[0] === 1) && rads.length === ir && L.length === C.length && dens.every((d) => d.length === 1 && d[0][2] === 1 && D % d[0][0] === 0);
    return { L: C, v: surdV(C), ok };
  }
  /* one algebra term such as 3x^5y/(2z^2) or 4x^(1/2) */
  function readAlg(a) {
    const s = clean(String(a === undefined || a === null ? "" : a).replace(/\s+(cm|mm|km)(\^?[23]|[²³])?\s*$/, "").replace(/^\s*[a-z]\s*=/i, "")); if (!s) return { empty: true }; const P = {}, seen = {}; let c = [1, 1], neg = false, twice = false;
    const m = s.match(/^(-?)(.+)$/); let sg = m[1] ? -1 : 1; const cut = (() => { let d = 0; for (let i = 0; i < m[2].length; i++) { const h = m[2][i]; if (h === "(") d++; if (h === ")") d--; if (h === "/" && !d) return i; } return -1; })(), sides = cut < 0 ? [m[2]] : [m[2].slice(0, cut), m[2].slice(cut + 1)];
    for (let k = 0; k < sides.length; k++) {
      let t = sides[k]; if (t[0] === "(") { let d = 0, j = 0; do { if (t[j] === "(") d++; if (t[j] === ")") d--; j++; } while (d && j < t.length); if (j === t.length) t = t.slice(1, -1); } if (!t) return null;
      while (t) { const g = t.match(/^×?(?:(\d+)|([a-z])(?:\^(?:(-?\d+)|\((-?\d+)(?:\/(\d+))?\)))?)/); if (!g) return null; t = t.slice(g[0].length); if (/^\^/.test(t)) return null; if (g[1]) c[k] *= +g[1]; else { const n = g[3] !== undefined ? +g[3] : g[4] !== undefined ? +g[4] : 1, d = g[5] ? +g[5] : 1; if (!d) return null; if (n <= 0) neg = true; if (seen[g[2]]) twice = true; seen[g[2]] = 1; P[g[2]] = (P[g[2]] || 0) + (k ? -1 : 1) * n / d; } }
    }
    if (!c[1]) return null; const g = gcd(c[0], c[1]) || 1; return { c: [sg * c[0] / g, c[1] / g], P, neg, twice, low: g > 1 };
  }
  /* works out a typed expression. Letters take their values from env. Gives null if it can't be read. */
  function calc(s, env) {
    let i = 0; const start = (c) => c !== undefined && /[\d.a-z(√]/.test(c);
    const sum = () => { let g = 1; if (s[i] === "-" || s[i] === "+") g = s[i++] === "-" ? -1 : 1; let x = g * prod(); while (s[i] === "+" || s[i] === "-") x = s[i++] === "+" ? x + prod() : x - prod(); return x; };
    const prod = () => { let x = pow(); for (;;) { if (s[i] === "×") { i++; x *= pow(); } else if (s[i] === "/") { i++; x /= pow(); } else if (start(s[i])) x *= pow(); else return x; } };
    const pow = () => { const x = atom(); if (s[i] !== "^") return x; i++; let g = 1; if (s[i] === "-") { g = -1; i++; } return x ** (g * atom()); };
    const atom = () => { if (s[i] === "(") { i++; const x = sum(); if (s[i++] !== ")") throw 0; return x; } if (s[i] === "√") { i++; return Math.sqrt(atom()); } const m = s.slice(i).match(/^(?:\d+(?:\.\d*)?|\.\d+)/); if (m) { i += m[0].length; return s[i] === "%" ? (i++, +m[0] / 100) : +m[0]; } if (/[a-z]/.test(s[i] || "") && s[i] in env) return env[s[i++]]; throw 0; };
    try { const x = sum(); if (i < s.length || !isFinite(x)) throw 0; return x; } catch (e) { return null; }
  }
  const tidy = (a) => clean(String(a === undefined || a === null ? "" : a).replace(/[₀ₙ₊₁]/g, (c) => "0n+1"["₀ₙ₊₁".indexOf(c)])).replace(/[$_{}]/g, "").replace(/(\d),(?=\d{3}(?!\d))/g, "$1");
  function readRule(p, a) { const s = tidy(a).replace(/^[a-z](?:n|\(n\))?=/, ""); if (!s) return { empty: true }; const env = {}; p.vars.forEach((x) => { env[x.toLowerCase()] = 2.7; }); return calc(s, env) === null ? null : { f: (e) => { const E = {}; for (const x in e) E[x.toLowerCase()] = e[x]; return calc(s, E); } }; }
  function readRr(a) {
    const s = tidy(a); if (!s) return { empty: true }; const m = s.match(/^([a-z])\(?0\)?=(.+?)(?:[,;]|and)?\1(?:n\+1|\(n\+1\))=(.+)$/); if (!m) return null;
    const next = m[3].replace(new RegExp(m[1] + "(?:n|\\(n\\))", "g"), "w"), f = (w) => calc(next, { w }), a0 = calc(m[2], {}); if (a0 === null || f(1) === null) return null; const d = f(0) === null ? NaN : f(0); return { L: m[1], a: a0, R: f(1) - d, d, lin: Math.abs(f(10) - (10 * (f(1) - d) + d)) < 1e-6 };
  }
  const tiny = (a, b) => Math.abs(a - b) <= 1e-7 * Math.max(1, Math.abs(b));
  function markRule(p, a) {
    if (p.kind === "rule") { const r = readRule(p, a); if (!r || r.empty) return { m: 0, none: true }; return { m: [1.7, 3.2, 5.9].every((z) => { const e = {}; p.vars.forEach((x, i) => { e[x] = z + i * 0.6; }); const g = r.f(e); return g !== null && tiny(g, p.f(e)); }) ? p.marks : 0 }; }
    const r = readRr(a); if (!r || r.empty) return { m: 0, none: true }; const A = tiny(r.a, p.a), B = r.lin && Math.abs(r.R - p.R) < 1e-7 && tiny(r.d, p.d);
    return A && B ? { m: p.marks } : A !== B ? { m: 0, msg: A ? "Your starting value is right. Check the second part of the relation." : "The second part of your relation is right. Check the starting value." } : { m: 0 };
  }
  const sameAlg = (p, r) => r.c[0] === p.c[0] && r.c[1] === p.c[1] && [...new Set([...Object.keys(p.P), ...Object.keys(r.P)])].every((x) => near(exN(p.P[x] || 0), r.P[x] || 0));
  /* a product of powers such as 2^3×5 */
  function readPf(a) { const s = clean(a).replace(/x/g, "×"); if (!s) return { empty: true }; const F = {}; let twice = false; for (const t of s.split("×")) { const m = t.match(/^(\d+)(?:\^\(?(-?\d+)\)?)?$/); if (!m) return null; if (m[1] in F) twice = true; F[m[1]] = (F[m[1]] || 0) + (m[2] === undefined ? 1 : +m[2]); } return { F, twice, v: Object.entries(F).reduce((q, [b, e]) => q + e * Math.log(+b), 0) }; }
  /* scientific notation such as 4.1×10^-3 */
  function readSci(a) { const s = clean(a).replace(/x/g, "×").replace(/([\d)])(mm|cm|km|kg|seconds|litres|bytes|m|s|g|l)$/, "$1"); if (!s) return { empty: true }; let m = s.match(/^(-?\d+(?:\.\d+)?)×10\^?\(?(-?\d+)\)?$/); if (m) return { v: +`${m[1]}e${m[2]}`, a: Math.abs(+m[1]), sci: true, sf: m[1].replace(/[-.]/g, "").replace(/^0+/, "").length }; m = s.match(/^-?\d+(\.\d+)?$/); return m ? { v: +s, sci: false } : null; }
  const close = (a, b) => Math.abs(a - b) <= Math.max(1e-300, Math.abs(b) * 1e-9);
  function markForm(p, a) {
    const r = { surd: readSurd, alg: readAlg, pf: readPf, sci: readSci }[p.kind](a); if (!r || r.empty) return { m: 0, none: true }; const half = (msg) => ({ m: p.marks > 1 ? p.marks - 1 : 0, part: p.marks > 1, msg });
    if (p.kind === "surd") { if (r.L.length === p.L.length && r.L.every((z) => p.L.some((w) => w.join() === z.join()))) return r.ok ? { m: p.marks } : half("Your answer has the right value, but it is not fully simplified."); return Math.abs(r.v - p.v) < 0.006 && /\./.test(clean(a)) ? { m: 0, msg: "Close. Give the exact value, not a rounded decimal." } : { m: 0 }; }
    if (p.kind === "alg") { if (sameAlg(p, r)) return r.neg ? half("Your answer has the right value, but it needs positive exponents.") : r.twice || r.low ? half("Your answer has the right value, but it is not fully simplified.") : { m: p.marks }; return { m: 0 }; }
    if (p.kind === "pf") { const K = Object.keys(p.F); if (!r.twice && Object.keys(r.F).length === K.length && K.every((b) => r.F[b] === p.F[b])) return { m: p.marks }; return Math.abs(r.v - Object.entries(p.F).reduce((q, [b, e]) => q + e * Math.log(+b), 0)) < 1e-9 ? half(p.why || "Your answer has the right value, but it is not in the form the question asks for.") : { m: 0 }; }
    if (close(r.v, p.v)) return !r.sci ? { m: 0, msg: "The value is right, but write it in scientific notation." } : r.a < 1 || r.a >= 10 ? { m: 0, msg: "The value is right, but the first number must be at least 1 and less than 10." } : { m: p.marks };
    return p.sf && Math.abs(r.v - p.raw) <= 10 ** (p.n - p.sf + 1) ? { m: 0, msg: "Close. Check your rounding." } : { m: 0 };
  }
  const KINDS = {}; /* kinds of answer added by other files, such as algebra.js */
  const FORMS = ["surd", "alg", "pf", "sci"], reader = { surd: readSurd, alg: readAlg, pf: readPf, sci: readSci };
  const near = (a, b, e = 1e-7) => Math.abs(a - b) < e;
  const HINT = { num: "Type one number only, such as 12.5. A unit after it is fine.", ex: "Type one exact value, such as √20 or 6. Use the √ button if you need it.", surd: "Type an answer like 3√2 + √5, 7 − 2√3 or 4√3/3.", alg: "Type an answer like 6x^5y^2 or 3x^2/(4y). Use ^ for an exponent.", pf: "Type an answer like 2^3 × 5. Use ^ for an exponent.", sci: "Type an answer like 4.1 × 10^-3.", pm: "Type your solutions like ±7, or 7 and −7. Use the buttons if you need ± or √." };
  /* the question asks for a fraction, a decimal or a percentage (p.as), but the answer was typed in another form */
  const IMP = "an improper fraction, like 7/3";
  /* a mixed number such as 2 1/3. Spaces inside a large number, such as 10 000/3, are not one */
  const MIX = /(^|[^\d.])(\d+)[\s\u00a0]+(\d+)\s*\/\s*(\d+)(?![\d.])/, mixed = (p, a) => { const m = typeof a === "string" && !["fill", "draw", "txt"].includes(p.kind) && a.match(MIX); return !!m && !/^0/.test(m[3]) && +m[3] < +m[4]; };
  const improper = (a) => String(a).replace(MIX, (z, b, w, n, d) => `${b}${+w * +d + +n}/${d}`);
  const otherForm = (p, a) => { if (mixed(p, a)) return true; if (!p.as) return false; const s = String(a === undefined || a === null ? "" : a), dot = /\d?\.\d/.test(s), bar = /\//.test(s), pc = /%/.test(s); return p.as === "fraction" ? dot || pc : p.as === "decimal" ? bar || pc : bar || (dot && !pc); };
  const LIKE = { fraction: "like 3/8", decimal: "like 0.35", percentage: "like 35%" };
  const unreadable = (p, a) => (mixed(p, a) && (!p.as || p.as === "fraction") ? (p.imp ? `This question asks for ${IMP}.` : `Write a mixed number as ${IMP}.`) : otherForm(p, a) ? `This question asks for ${p.imp ? IMP : `a ${p.as}, ${LIKE[p.as]}`}.` : canRead(p, a));
  const canRead = (p, a) => (KINDS[p.kind] ? KINDS[p.kind].unreadable(p, a) : p.kind === "rule" || p.kind === "rr" ? (clean(a) && (p.kind === "rule" ? readRule(p, a) : readRr(a)) === null ? (p.kind === "rr" ? `Type the starting value, then a comma, then the rule, like ${p.L}0 = 50, ${p.L}n+1 = ${p.L}n + 3.` : `Type a rule using ${p.vars.join(" and ")}. Use ^ for an exponent and / for a fraction.`) : "") : p.kind === "surd" && /\/\d+√/.test(clean(a)) ? "Use brackets to show what is on the bottom, like (4√3)/3 or 4/(3√3)." : FORMS.includes(p.kind) ? (clean(a) && reader[p.kind](a) === null ? HINT[p.kind] : p.fr && /\^-?\d+\/\d/.test(clean(a)) ? "Put brackets around a fraction exponent, like x^(1/2)." : "") : ["num", "ex", "pm"].includes(p.kind) && a !== undefined && String(a).trim() !== "" && read(a) === null ? HINT[p.kind] : "");
  const valueOf = (p, a) => { if (mixed(p, a)) a = improper(a); if (p.kind === "surd" || p.kind === "sci") { const z = reader[p.kind](a); return z && !z.empty ? z.v : null; } const r = read(a); return r && r.vals && r.vals.length === 1 ? r.vals[0].v : null; };
  /* a typed fraction such as 6/4 or 8/2 that is not in simplest form. The branches of a tree diagram may stay unsimplified, as in the booklet */
  const unsimplified = (p, a) => typeof a === "string" && ["num", "xa", "pr", "pt", "pair", "sols", "pm", "ineq", "eqn", "expr"].includes(p.kind) && [...clean(a).replace(/(\d),(?=\d{3}(?!\d))/g, "$1").matchAll(/(^|[^\d.^a-zπ√)])(\d+)\/\(?(\d+)(?![\d.])/g)].some((m) => +m[3] === 1 || gcd(+m[2], +m[3]) > 1);
  const lowMark = (p) => ({ m: p.marks > 1 ? p.marks - 1 : 0, part: p.marks > 1, form: true, msg: "Your answer has the right value, but it is not in simplest form." });
  /* mark one part. Returns { m: marks (null if the student marks it), msg } */
  function mark(p, a) {
    const r = markValue(p, mixed(p, a) ? improper(a) : a); return r.m > 0 && otherForm(p, a) ? { m: 0, form: true, msg: p.imp ? "The value is right, but the question asks for an improper fraction." : !p.as ? "The value is right, but write it as an improper fraction." : `The value is right, but the question asks for a ${p.as}.` } : r.m === p.marks && r.m > 0 && unsimplified(p, a) ? lowMark(p) : r;
  }
  function markValue(p, a) {
    if (p.kind === "txt") return { m: null }; if (KINDS[p.kind]) return KINDS[p.kind].mark(p, a);
    if (p.kind === "mc" || p.kind === "sel") return a === undefined ? { m: 0, none: true } : { m: a === p.c ? p.marks : 0, msg: p.kind === "mc" && a !== p.c ? p.opts[a].why : "" };
    if (FORMS.includes(p.kind)) return markForm(p, a); if (p.kind === "rule" || p.kind === "rr") return markRule(p, a);
    const r = read(a); if (!r || r.empty) return { m: 0, none: !r || !!r.empty };
    if (p.kind === "pm") {
      const V = r.vals.map((x) => x.v), hit = (z) => V.some((x) => near(x, z));
      if (V.length === 2 && hit(p.v) && hit(-p.v)) return { m: p.marks };
      if (V.length === 1 && near(Math.abs(V[0]), p.v)) return { m: 0, msg: "There are two solutions, one positive and one negative." };
      if (V.some((x) => Math.abs(Math.abs(x) - p.v) < 0.01)) return { m: 0, msg: "Close. Give the exact solutions, not rounded decimals." };
      return { m: 0 };
    }
    if (r.vals.length !== 1) return { m: 0, msg: r.plus ? "A length is positive, so only one value makes sense here." : "Give one answer only." };
    const x = r.vals[0]; if (p.also && p.also.some((z) => near(x.v, p.dp === undefined ? z : rd(z, p.dp)))) return { m: p.marks };
    if (p.kind === "ex") return near(x.v, p.v) ? { m: p.marks } : Math.abs(x.v - p.v) < 0.01 ? { m: 0, msg: "Close. Give the exact value, not a rounded decimal." } : { m: 0 };
    if (near(x.v, p.v, p.dp === undefined ? Math.max(1e-13, Math.min(1e-7, Math.abs(p.v) * 1e-7)) : 1e-7)) return { m: p.marks };
    if (p.dp !== undefined && Math.abs(x.v - p.raw) <= Math.pow(10, -p.dp) + 1e-9) return { m: 0, msg: x.surd ? `Correct as an exact value, but the question asks for it ${correctTo(p.dp)}.` : "Close. Check your rounding." };
    return { m: 0 };
  }
  /* every part, with follow-on marks: a later part worked correctly from an earlier wrong answer still gets its marks */
  function markAll(q, ans) {
    const A = ans || [], res = q.parts.map((p, k) => mark(p, A[k]));
    q.parts.forEach((p, k) => {
      if (!p.follow || res[k].m || res[k].none || res[k].form || otherForm(p, A[k])) return; const given = {}, from = [];
      q.parts.slice(0, k).forEach((e, j) => { given[j] = e.v; if (res[j].m === 0 && ["num", "ex", "surd", "sci"].includes(e.kind)) { const w = valueOf(e, A[j]); if (w !== null) { given[j] = w; from.push(e.label); } } });
      const want = p.follow(given); if (want === null || !isFinite(want) || want <= 0) return;
      const mine = valueOf(p, A[k]), target = p.dp === undefined ? want : rd(want, p.dp);
      if (mine !== null && near(mine, target, 1e-6 * Math.max(1, Math.abs(target)))) res[k] = unsimplified(p, A[k]) ? lowMark(p) : from.length ? { m: p.marks, follow: from } : { m: p.marks };
    });
    return res;
  }

  /* ---------- the course, skills and building questions ---------- */
  const SKILLS = {}, MODES = ["sa", "mc", "er"];
  const addSkill = (o) => { SKILLS[o.id] = o; };
  function make(skill, type, seed) {
    const S = SKILLS[skill]; if (!S) return null; let g = null, mode = ""; for (const m of MODES) { const f = S[m].find((x) => x.id === type); if (f) { g = f; mode = m; } } if (!g) return null;
    for (let t = 0; t < 2000; t++) { setSeed((seed + t * 7919) >>> 0); try { const q = Object.assign(item(g.gen()), { skill, type, seed, mode, lv: g.lv || 1 }); if (S8.improper) S8.improper(q); if (S8.formOf) q.parts.forEach((p) => { const f = S8.formOf(q, p); if (f) p.as = f; }); return q; } catch (e) { if (t === 1999) throw e; } }
  }
  const plain = (h) => String(h || "").replace(/<svg[\s\S]*?<\/svg>/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  const sig = (q) => q.type + "|" + plain(q.stim) + "|" + q.parts.map((p) => plain(p.prompt) + "=" + plain(p.right || p.model)).join("|");
  /* n questions of one mode from some skills. Works through every type before repeating one, and never shows a question twice. */
  const harder = (s, mode) => SKILLS[s][mode].filter((g) => (g.lv || 1) > 1);
  function makeSet(skills, mode, n, seen = new Set(), hard = false) {
    /* hard: only level 2 and 3 questions. A skill with none in this mode is left out, unless no skill has any */
    if (hard) { const H = skills.filter((s) => harder(s, mode).length); if (H.length) skills = H; else hard = false; } const types = (s) => (hard ? harder(s, mode) : SKILLS[s][mode]).map((g) => g.id);
    setSeed(newSeed()); const by = skills.map((s) => ({ s, bag: [] })), out = [], order = []; let last = "";
    while (order.length < n) order.push(...shuffle(by)); order.length = n;
    for (let i = 1; i < n; i++) if (order[i] === order[i - 1] && by.length > 1) { const j = order.findIndex((x, k) => k > i && x !== order[i]); if (j > 0) [order[i], order[j]] = [order[j], order[i]]; }
    for (const b of order) {
      setSeed(newSeed()); if (!b.bag.length) { b.bag = shuffle(types(b.s)); if (b.bag.length > 1 && b.bag[0] === last) b.bag.push(b.bag.shift()); }
      let type = b.bag.shift(), q; const all = types(b.s); for (let t = 0; t < 240; t++) { if (t && t % 40 === 0) type = all[(all.indexOf(type) + 1) % all.length]; q = make(b.s, type, newSeed()); if (!seen.has(sig(q)) && !(t < 15 && q.ctx && out.some((x) => x.ctx === q.ctx))) break; } last = type;
      seen.add(sig(q)); out.push(q);
    }
    return skills.length === 1 ? out.map((q, i) => [q.lv, i, q]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((x) => x[2]) : out;
  }
  function like(q, seen = new Set()) { let x; for (let t = 0; t < 60; t++) { x = make(q.skill, q.type, newSeed()); if (sig(x) !== sig(q) && !seen.has(sig(x))) break; } return x; }

  root.S8 = { KINDS, sub, rule, rr, rrH, setSeed, newSeed, rand, rnd, pick, shuffle, rd, fmt, v, sq, root2, frac, correctTo, isSq, lines, steps, esc, fig, rightTri, num, exact, pm, sel, txt, item, mc, mcNum, read, unreadable, mark, markAll, SKILLS, MODES, addSkill, make, makeSet, harder, like, sig, plain, LEARN: {}, ALT: {}, gcd, simp, canon, term, sumH, surdH, surdV, pw, rootN, rec, algH, mono, pfH, sciH, surd, alg, pf, sci, readSurd, readAlg, readPf, readSci, MINUS };
  if (typeof module !== "undefined" && module.exports) module.exports = root.S8;
})(typeof window !== "undefined" ? window : globalThis);
