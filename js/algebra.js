/* Algebra tools for Topic 3 on: reads algebra typed on one line, sets it out as maths, and marks it.
   In content files, algebra is written the way a student types it, such as (2x-1)/(x+3), so the question, the answer and the marking all use one reader. */
(function (root) {
  "use strict";
  const S8 = root.S8 || (typeof require !== "undefined" ? require("./core.js") : null), { v, pw, frac, fmt, gcd, KINDS, surdH, rd } = S8, MINUS = "\u2212";
  const near = (a, b) => Math.abs(a - b) < 1e-7 * Math.max(1, Math.abs(a), Math.abs(b));
  const tidy = (a) => String(a === undefined || a === null ? "" : a).replace(/<=|=</g, "≤").replace(/>=|=>/g, "≥").replace(/[\u2212\u2013\u2014]/g, "-").replace(/[⁰¹²³⁴-⁹]+/g, (z) => "^" + [...z].map((c) => "0123456789"["⁰¹²³⁴⁵⁶⁷⁸⁹".indexOf(c)]).join("")).replace(/sqrt|root/gi, "√").replace(/infinity|inf/gi, "∞").replace(/pi(?![a-z])/gi, "π").replace(/[·*]/g, "×").replace(/[\s\u00a0\u202f$]/g, "").replace(/(\d),(?=\d{3}(\D|$))/g, "$1");

  /* ---------- reader. strict stops at 1/2x, where it is not clear what is on the bottom ---------- */
  function parse(s, strict) {
    let i = 0; const err = (m) => { const e = new Error(m || "read"); e.amb = m === "amb"; throw e; };
    const start = (c) => c !== undefined && /[\d.a-zπθα√(]/i.test(c);
    const sum = () => {
      const T = []; let sg = 1, first = true;
      for (;;) { let any = first; while (s[i] === "+" || s[i] === "-") { if (s[i] === "-") sg = -sg; i++; any = true; } if (!any) break; T.push([sg, prod()]); sg = 1; first = false; if (s[i] !== "+" && s[i] !== "-") break; }
      return T.length === 1 ? (T[0][0] < 0 ? { t: "neg", a: T[0][1] } : T[0][1]) : { t: "+", T };
    };
    const signed = () => { if (s[i] === "-") { i++; return { t: "neg", a: pow() }; } return pow(); };
    const prod = () => {
      let n = pow();
      for (;;) {
        if (s[i] === "×") { i++; n = join(n, signed(), "×"); } else if (s[i] === "÷") { i++; n = { t: "÷", a: n, b: signed() }; }
        else if (s[i] === "/") { i++; const b = signed(); if (strict && !b.g && start(s[i])) err("amb"); n = { t: "/", a: n, b }; }
        else if (start(s[i])) n = join(n, pow(), ""); else return n;
      }
    };
    const join = (a, b, op) => (a.t === "n" && a.v === 1 && !a.g && !op && b.t !== "n" ? b : a.t === "*" && !a.g ? { t: "*", f: [...a.f, b], op: [...a.op, op] } : { t: "*", f: [a, b], op: [op] });
    const pow = () => { const a = atom(); if (s[i] !== "^") return a; i++; let e; if (s[i] === "(") { i++; e = sum(); if (s[i++] !== ")") err(); } else { let neg = false; if (s[i] === "-") { neg = true; i++; } const m = s.slice(i).match(/^(\d+|[a-z])/i); if (!m) err(); i += m[0].length; e = /\d/.test(m[0]) ? { t: "n", v: +m[0] } : { t: "v", c: m[0] }; if (neg) e = { t: "neg", a: e }; } return { t: "^", a, e }; };
    const atom = () => {
      const c = s[i]; if (c === "(") { i++; const n = sum(); if (s[i++] !== ")") err(); return Object.assign({}, n, { g: true }); }
      if (c === "√") { i++; return { t: "r", a: atom() }; } if (c === "π") { i++; return { t: "v", c: "π" }; }
      const m = s.slice(i).match(/^(\d+(\.\d+)?|\.\d+)/); if (m) { i += m[0].length; return m[0] === "00" ? { t: "n", v: 0, z: 1 } : { t: "n", v: +m[0] }; } if (c && /[a-zθα]/i.test(c)) { i++; return { t: "v", c }; } err();
    };
    const n = sum(); if (i < s.length) err(); return n;
  }
  const memo = {}, P = (s) => memo[s] || (memo[s] = parse(tidy(s)));
  const val = (n, e) => {
    switch (n.t) {
      case "n": return n.v; case "v": return n.c === "π" ? Math.PI : n.c in e ? e[n.c] : NaN; case "neg": return -val(n.a, e); case "+": return n.T.reduce((a, [g, x]) => a + g * val(x, e), 0);
      case "*": return n.f.reduce((a, x) => a * val(x, e), 1); case "/": case "÷": return val(n.a, e) / val(n.b, e); case "^": return val(n.a, e) ** val(n.e, e); default: return Math.sqrt(val(n.a, e));
    }
  };
  const letters = (n, L = new Set()) => { if (n.t === "v" && n.c !== "π") L.add(n.c); [n.a, n.b, n.e, ...(n.f || []), ...(n.T || []).map((x) => x[1])].forEach((x) => x && letters(x, L)); return L; };
  const count = (n, f) => (f(n) ? 1 : 0) + [n.a, n.b, n.e, ...(n.f || []), ...(n.T || []).map((x) => x[1])].reduce((s, x) => s + (x ? count(x, f) : 0), 0);

  /* ---------- polynomials: { "x^2": 3, "": -1 } ---------- */
  const mk = (E) => Object.keys(E).filter((x) => E[x]).sort().map((x) => x + "^" + E[x]).join("|"), un = (k) => { const E = {}; if (k) k.split("|").forEach((z) => { const [x, e] = z.split("^"); E[x] = +e; }); return E; };
  const clean0 = (A) => { const B = {}; for (const k in A) if (Math.abs(A[k]) > 1e-9) B[k] = A[k]; return B; };
  const addP = (A, B, g = 1) => { const C = Object.assign({}, A); for (const k in B) C[k] = (C[k] || 0) + g * B[k]; return clean0(C); };
  const mulP = (A, B) => { const C = {}; for (const a in A) for (const b in B) { const E = un(a), F = un(b); for (const x in F) E[x] = (E[x] || 0) + F[x]; const k = mk(E); C[k] = (C[k] || 0) + A[a] * B[b]; } return clean0(C); };
  const isK = (A) => Object.keys(A).every((k) => k === ""), kOf = (A) => A[""] || 0;
  /* numerator and denominator, with nothing cancelled */
  const ratio = (n) => {
    const one = { "": 1 };
    switch (n.t) {
      case "n": return [n.v ? { "": n.v } : {}, one]; case "v": return [{ [n.c + "^1"]: 1 }, one]; case "neg": { const [a, b] = ratio(n.a); return [mulP(a, { "": -1 }), b]; }
      case "+": return n.T.reduce(([a, b], [g, x]) => { const [c, d] = ratio(x); if (isK(b) && isK(d)) return [addP(mulP(a, { "": 1 / kOf(b) }), mulP(c, { "": 1 / kOf(d) }), g), one]; return [addP(mulP(a, d), mulP(c, b), g), mulP(b, d)]; }, [{}, one]);
      case "*": return n.f.map(ratio).reduce(([a, b], [c, d]) => [mulP(a, c), mulP(b, d)], [one, one]); case "/": case "÷": { const [a, b] = ratio(n.a), [c, d] = ratio(n.b); return [mulP(a, d), mulP(b, c)]; }
      case "^": { const e = val(n.e, {}); if (!(Number.isInteger(e) && Math.abs(e) < 13)) throw new Error("power"); let [a, b] = ratio(n.a); if (e < 0) [a, b] = [b, a]; let A = one, B = one; for (let i = 0; i < Math.abs(e); i++) { A = mulP(A, a); B = mulP(B, b); } return [A, B]; }
      default: { const [a, b] = ratio(n.a); if (!isK(a) || !isK(b)) throw new Error("root"); return [{ "": Math.sqrt(kOf(a) / kOf(b)) }, one]; }
    }
  };
  const poly = (n) => { const [a, b] = ratio(typeof n === "string" ? P(n) : n); if (!isK(b)) throw new Error("not a polynomial"); return mulP(a, { "": 1 / kOf(b) }); };
  /* B = k × A for one number k, or null */
  const times = (A, B) => { const a = Object.keys(A), b = Object.keys(B); if (a.length !== b.length || !a.length) return null; const k = B[a[0]] / A[a[0]]; return a.every((x) => x in B && near(B[x], k * A[x])) ? k : null; };
  const same = (A, B) => { const k = times(A, B); return (k !== null && near(k, 1)) || (!Object.keys(A).length && !Object.keys(B).length); };
  const content = (A) => { const V = Object.values(A); return V.length && V.every((x) => near(x, Math.round(x))) ? V.reduce((g, x) => gcd(g, Math.abs(Math.round(x))), 0) : 1; };
  const toF = (x) => { for (let d = 1; d <= 400; d++) if (Math.abs(x * d - Math.round(x * d)) < 1e-8 * d) return [Math.round(x * d), d]; return null; };
  /* a polynomial written out as text, highest power first */
  const write = (A) => { const deg = (k) => Object.values(un(k)).reduce((a, b) => a + b, 0), K = Object.keys(A).sort((a, b) => deg(b) - deg(a) || lead(b, a)); if (!K.length) return "0"; if (K.length === 2 && A[K[0]] < 0 && A[K[1]] > 0) K.reverse(); return K.map((k, i) => { const m = k.split("|").filter(Boolean).map((z) => z.replace(/\^1$/, "")).join(""), f = toF(Math.abs(A[k])) || [Math.abs(A[k]), 1], n = f[0] === 1 && m ? "" : f[0]; return (A[k] < 0 ? "-" : i ? "+" : "") + (f[1] === 1 ? n + m : `(${n}${m})/${f[1]}`); }).join(""); };
  const lead = (b, a) => { const A = un(a), B = un(b), L = [...new Set([...Object.keys(A), ...Object.keys(B)])].sort(); for (const x of L) if ((A[x] || 0) !== (B[x] || 0)) return (B[x] || 0) - (A[x] || 0); return 0; };
  const expand = (s) => write(poly(s));

  /* ---------- setting out ---------- */
  const PM = " \u2212 ", brk = (h) => `(${h})`;
  function show(n) {
    switch (n.t) {
      case "n": return fmt(n.v); case "v": return n.c === "π" ? "π" : v(n.c); case "neg": return MINUS + inside(n.a);
      case "+": { const T = n.T.filter(([, x]) => !(x.t === "n" && x.v === 0 && !x.z) && !(x.t === "*" && x.f[0].t === "n" && x.f[0].v === 0 && !x.op[0])); return T.length ? T.map(([g, x], i) => (i ? (g < 0 ? PM : " + ") : g < 0 ? MINUS : "") + inside(x)).join("") : "0"; }
      case "*": { let h = "", f = n.f, op = n.op; if (f[0].t === "n" && f[0].v === 1 && !op[0] && f[1].t !== "n") { f = f.slice(1); op = op.slice(1); } f.forEach((x, i) => { const o = i ? op[i - 1] : ""; h += (o ? " × " : i && x.t === "n" && !x.g ? " × " : "") + (x.t === "n" && x.g && i && !o ? brk(show(x)) : inside(x, !!i || f.length > 1)); }); return h; }
      case "/": return frac(show(n.a), show(n.b)); case "÷": return inside(n.a) + " ÷ " + inside(n.b);
      case "^": return n.e.t === "n" && n.e.v === 1 ? inside(n.a) : pw(["n", "v"].includes(n.a.t) ? show(n.a) : n.a.g ? brk(show(n.a)) : inside(n.a), show(n.e));
      default: return `<span class="rt${/class="fr"|<sup/.test(show(n.a)) ? " tall" : ""}">√<span>${show(n.a)}</span></span>`;
    }
  }
  const inside = (n) => (n.g && !["n", "v", "/", "r", "^"].includes(n.t) && !(n.t === "*" && !n.f.some((x) => x.t === "/")) ? brk(show(n)) : show(n));
  /* maths written in one line, which may hold = < ≤ > ≥ ≡ or commas */
  const H = (s) => { const memoS = String(s); return tidy(memoS).split(/([=<>≤≥≡,≠])/).map((x, i) => (i % 2 ? (x === "," ? ", " : ` ${x === "<" ? "&lt;" : x === ">" ? "&gt;" : x} `) : x === "" ? "" : inside(P(x)))).join(""); };
  /* words with maths in braces: "Expand {2(x+3)}." ex marks the maths for the checks */
  const t = (s) => (typeof s === "string" ? s.replace(/\{\{([^{}]+)\}\}/g, (z, m) => `<span class="ex">${H(m)}</span>`).replace(/\{([^{}]+)\}/g, (z, m) => H(m)) : s);

  /* ---------- typed answers ---------- */
  const strictP = (s) => parse(s, true), KEYS = ["^", "/", "(", ")", "+", MINUS];
  const attempt = (a, f) => { const s = tidy(a); if (!s) return { empty: true }; try { return f(s); } catch (e) { return e.amb ? { amb: true } : null; } };
  const AMB = "Use brackets to show what is on the bottom, like x/(2y) or (1/2)x.";
  const kind = (id, o) => { KINDS[id] = { mark(p, a) { const r = o.read(p, a); return !r || r.empty || r.amb ? { m: 0, none: true } : o.mark(p, r); }, unreadable(p, a) { const r = o.read(p, a); return r === null ? o.hint(p) : r.amb ? AMB : ""; }, keys: o.keys, seen(p, a) { try { const s = tidy(a); return s && o.read(p, a) ? (o.seen || H)(s, p) : ""; } catch (e) { return ""; } } }; };
  const cs = (p, s) => { const L = new Set([...(p.vars || "")]); return s.replace(/[a-z]/gi, (c) => (L.has(c) ? c : L.has(c.toLowerCase()) ? c.toLowerCase() : L.has(c.toUpperCase()) ? c.toUpperCase() : c)); };
  const part = (p, msg) => ({ m: p.marks > 1 ? p.marks - 1 : 0, part: p.marks > 1, msg }), full = (p) => ({ m: p.marks });
  const pts = (L) => [[1.7, 0.9], [3.1, 1.3], [5.3, 0.7], [2.3, 1.9], [9.1, -0.8], [11.3, -1.1], [8.7, -0.6]].map(([a, d], j) => { const e = {}; [...L].forEach((x, i) => { e[x] = a + i * d + ((i * i + j) % 3) * 0.37; }); return e; });
  const sameV = (a, b) => { const L = new Set([...letters(a), ...letters(b)]); let k = 0; for (const e of pts(L)) { const x = val(a, e), y = val(b, e); if (isNaN(x) !== isNaN(y)) return false; if (isNaN(x) || !isFinite(x)) continue; if (!near(x, y)) return false; k++; } return k > 1; };
  const isSum = (n) => n.t === "+", hasSum = (n) => count(n, isSum) > 0;
  const facs = (n, out = [], e = 1) => { if (n.t === "neg") { out.push([{ "": -1 }, 1]); facs(n.a, out, e); } else if (n.t === "*") n.f.forEach((x) => facs(x, out, e)); else if (n.t === "^" && n.e.t === "n" && Number.isInteger(n.e.v) && !["v", "n"].includes(n.a.t)) facs(n.a, out, e * n.e.v); else if (n.t === "/" && isK(poly(n.b))) { facs(n.a, out, e); out.push([{ "": 1 / kOf(poly(n.b)) }, 1]); } else out.push([poly(n), e]); return out; };
  const FORM = {
    exp(p, n) { if (!same(poly(p.ast), poly(n))) return { m: 0 }; const T = n.t === "+" ? n.T.map((x) => x[1]) : [n], need = Object.keys(poly(p.ast)).length || 1; return T.length === need && !T.some((x) => count(x, (z) => isSum(z) || z.t === "÷" || (z.t === "*" && z.f.filter((f) => f.t === "n").length > 1))) ? full(p) : part(p, "Your answer has the right value, but it is not fully expanded and simplified."); },
    fac(p, n) {
      if (!same(poly(p.ast), poly(n))) return { m: 0 }; const low = part(p, "Your answer has the right value, but it is not fully factorised."), split = (x) => facs(x).flatMap(([A, e]) => Array(e).fill(A)).filter((A) => !isK(A)).flatMap((A) => { const k = Object.keys(A); return k.length > 1 ? [A] : Object.entries(un(k[0])).flatMap(([y, m]) => Array(m).fill({ [y + "^1"]: 1 })); });
      const want = split(p.ast), got = split(n); if (want.length !== got.length || got.some((A) => content(A) !== 1)) return low; for (const A of got) { const i = want.findIndex((B) => times(A, B) !== null); if (i < 0) return low; want.splice(i, 1); } return full(p);
    },
    frac(p, n) {
      const [A, B] = ratio(n), [C, D] = ratio(p.ast), l = mulP(A, D), r = mulP(B, C); if (!same(l, r)) return { m: 0 }; const divs = count(n, (z) => z.t === "/" || z.t === "÷");
      if (divs > 1 || count(n, (z) => z.t === "+" && z.T.some(([, x]) => count(x, (y) => y.t === "/")))) return part(p, "Your answer has the right value, but it should be a single fraction."); const k = times(D, B); return k !== null && times(C, A) !== null && gcd(content(A), content(B)) === 1 ? full(p) : part(p, "Your answer has the right value, but it can be simplified more.");
    },
    /* turning-point form: the letter appears once only */
    tp(p, n) { const x = [...letters(p.ast)][0]; return !sameV(p.ast, n) ? { m: 0 } : count(n, (z) => z.t === "v" && z.c === x) === 1 ? full(p) : part(p, "Your answer has the right value, but it is not in turning-point form."); },
    any(p, n) { return p.L && letters(n).has(p.L) ? { m: 0, msg: `${v(p.L)} should be on the left side only.` } : sameV(p.ast, n) ? full(p) : { m: 0 }; }
  };
  kind("expr", { keys: (p) => [...KEYS, ...(/√/.test(p.src) ? ["√"] : []), ...(/π/.test(p.src) ? ["π"] : [])], hint: () => "Type algebra on one line, like 3x^2 − 5x, (x + 2)(x − 3) or (x + 1)/4.",
    read: (p, a) => attempt(a, (s) => { s = cs(p, s); if (p.L) s = s.replace(new RegExp("^" + p.L + "="), ""); s = s.replace(/^=/, ""); const n = strictP(s); if (p.form !== "any") ratio(n); return { n }; }),
    mark: (p, r) => FORM[p.form](p, r.n) });
  /* form: exp (expanded), fac (fully factorised), frac (one fraction in simplest form) or any (a rearranged formula, L is its subject) */
  const ex = (prompt, src, form, sol, o = {}) => { const ast = P(src), q = Object.assign({ kind: "expr", marks: 1, prompt: t(prompt), src, ast, form, sol: sol.map(t) }, o); q.vars = [...letters(ast), o.L || ""].join(""); q.right = (o.L ? v(o.L) + " = " : "") + H(src); return q; };

  /* equations and inequalities that a student writes for a problem. Each one may be rearranged */
  const REL = { "=": 0, "<": -1, "≤": -2, ">": 1, "≥": 2 }, rel = (s) => { const m = s.split(/([=<>≤≥])/); if (m.length !== 3 || !m[0] || !m[2]) throw new Error("rel"); let k = REL[m[1]], [A, B] = ratio(strictP(m[0])), [C, D] = ratio(strictP(m[2])); if (k && !(isK(B) && isK(D))) throw new Error("rel"); return { A: addP(mulP(A, D), mulP(C, B), -1), k }; };
  kind("eqn", { keys: (p) => [p.eqs.length > 1 ? "," : "", "=", ...[...new Set(p.eqs.join("").match(/[<>≤≥]/g) || [])], "/", "(", ")", "+", MINUS].filter(Boolean), hint: (p) => (p.eqs.length > 1 ? "Type both equations with a comma between them, like 2a + b = 9, a − b = 3." : "Type both sides, with a sign such as = between them."),
    read: (p, a) => attempt(a, (s) => { const L = cs(p, s.replace(/and/gi, ",")).split(/[,;]/).filter(Boolean).map(rel); return { L }; }),
    mark(p, r) { const W = p.eqs.map((e) => rel(tidy(e))); if (r.L.length !== W.length) return { m: 0, msg: W.length > 1 ? "Two equations are needed." : "" }; let k = 0; W.forEach((w) => { if (r.L.some((g) => { const z = times(w.A, g.A); return z !== null && (w.k === 0 ? g.k === 0 : g.k === (z > 0 ? w.k : -w.k)); })) k++; }); return k === W.length ? full(p) : k ? Object.assign(part(p, "One of your equations is correct."), { m: Math.floor(p.marks / 2) }) : { m: 0 }; } });
  const eqn = (prompt, eqs, sol, o = {}) => { eqs = [].concat(eqs); return Object.assign({ kind: "eqn", marks: eqs.length, prompt: t(prompt), eqs, vars: [...new Set(eqs.join("").match(/[a-z]/gi))].join(""), sol: sol.map(t), right: eqs.map(H).join(", ") }, o); };

  /* the solution of simultaneous equations: x = 3, y = −2 or (3, −2) */
  const kv = (s) => { const n = strictP(s); if (letters(n).size) throw new Error("number"); return val(n, {}); };
  kind("pair", { keys: (p) => [p.xs[0] + " = ", ", ", p.xs[1] + " = ", MINUS, "/"], hint: (p) => `Type both values, like ${p.xs[0]} = 3, ${p.xs[1]} = −2.`,
    read: (p, a) => attempt(a, (s) => { s = cs(p, s.replace(/and/gi, ",")).replace(/^\((.*,.*)\)$/, "$1"); if (/[a-z0-9.)][a-z]=/i.test(s)) s = s.replace(/([^,;])([a-z]=)/gi, "$1,$2"); const B = s.split(/[,;]/).filter(Boolean); if (B.length !== 2) return null; const g = {}; B.forEach((z, i) => { const m = z.match(/^([a-z])=(.*)$/i), k = m ? m[1] : p.xs[i]; if (!p.xs.includes(k)) throw new Error("letter"); g[k] = kv(m ? m[2] : z); }); return Object.keys(g).length === 2 ? { g } : null; }),
    mark(p, r) { const ok = p.xs.map((x, i) => near(r.g[x], p.V[i][0] / p.V[i][1])); return ok[0] && ok[1] ? full(p) : near(r.g[p.xs[0]], p.V[1][0] / p.V[1][1]) && near(r.g[p.xs[1]], p.V[0][0] / p.V[0][1]) ? { m: 0, msg: "These are the right numbers, but the wrong way around." } : ok[0] || ok[1] ? part(p, "One of the two values is correct.") : { m: 0 }; } });
  const Fs = (n, d = 1) => { const f = toF(n / d); return f[1] === 1 ? String(f[0]) : `${f[0] < 0 ? "-" : ""}(${Math.abs(f[0])}/${f[1]})`; };
  const pair = (prompt, xs, V, sol, o = {}) => { V = V.map((z) => [].concat(z)).map((z) => (z.length === 1 ? toF(z[0]) : z)); return Object.assign({ kind: "pair", marks: 2, prompt: t(prompt), xs: [...xs], vars: xs, V, sol: sol.map(t), right: [...xs].map((x, i) => H(`${x}=${Fs(...V[i])}`)).join(", ") }, o); };

  /* inequalities: iv is a list of [low, low included, high, high included] */
  const INF = Infinity, ivs = (s, x) => {
    const one = (z) => {
      let m = z.match(/^([([])(.+),(.+)([)\]])$/); const e = (q) => (/^\+?∞$/.test(q) ? INF : q === "-∞" ? -INF : kv(q)); if (m) return [e(m[2]), m[1] === "[" ? 1 : 0, e(m[3]), m[4] === "]" ? 1 : 0];
      const T = z.split(/([<>≤≥])/); if (T.length !== 3 && T.length !== 5) throw new Error("ineq"); let R = [-INF, 0, INF, 0];
      for (let i = 0; i + 2 < T.length; i += 2) { let [a, r, b] = T.slice(i, i + 3); if (b === x) { [a, b] = [b, a]; r = { "<": ">", ">": "<", "≤": "≥", "≥": "≤" }[r]; } if (a !== x) throw new Error("ineq"); const k = kv(b), c = /[≤≥]/.test(r) ? 1 : 0; R = cut(R, /[<≤]/.test(r) ? [-INF, 0, k, c] : [k, c, INF, 0]); } return R;
    };
    return s.replace(/^\{?[a-z]:/i, "").replace(/\}$/, "").split(/or|∪|U/).map((u) => u.split(/and|&/).flatMap((z) => (/^[([].*,.*[)\]]$/.test(z) ? [z] : z.split(","))).map(one).reduce(cut)).sort((a, b) => a[0] - b[0]);
  };
  const cut = (A, B) => { const lo = A[0] > B[0] || (A[0] === B[0] && !A[1]) ? A : B, hi = A[2] < B[2] || (A[2] === B[2] && !A[3]) ? A : B; return [lo[0], lo[1], hi[2], hi[3]]; };
  const eqEnd = (a, b) => a === b || (isFinite(a) && isFinite(b) && near(a, b));
  const seenI = (s) => s.replace(/and/g, ",").split(/(or|∪|[[\](){}:,<>≤≥∞])/).map((z) => (z === "or" ? " or " : z === "<" ? " &lt; " : z === ">" ? " &gt; " : z === "≤" || z === "≥" ? ` ${z} ` : z === "," ? ", " : z === "-" ? MINUS : /^[[\](){}:∞∪]?$/.test(z) ? z : show(P(z)))).join("");
  kind("ineq", { keys: (p) => (p.style === "int" ? ["(", ")", "[", "]", ",", "∞", MINUS, "/"] : ["<", ">", "≤", "≥", MINUS, "/", ...(p.iv.length > 1 ? [" or "] : [])]), hint: (p) => (p.style === "int" ? "Type interval notation, like (−3, 5] or [2, ∞)." : `Type an inequality, like ${p.x} > 4 or −1 ≤ ${p.x} < 6.`), seen: seenI,
    read: (p, a) => attempt(a, (s) => { s = cs(p, s.replace(/or/gi, "\ue000")).replace(/\ue000/g, "or"); if (p.style === "int" && !/^[([]/.test(s)) return null; return { L: ivs(s, p.x) }; }),
    mark(p, r) { if (p.low && r.L.length === 1 && r.L[0][0] === -INF && eqEnd(r.L[0][2], p.iv[0][2]) && r.L[0][3] === p.iv[0][3]) return part(p, p.low); const ends = r.L.length === p.iv.length && r.L.every((z, i) => eqEnd(z[0], p.iv[i][0]) && eqEnd(z[2], p.iv[i][2])); if (ends) return r.L.every((z, i) => (!isFinite(z[0]) || z[1] === p.iv[i][1]) && (!isFinite(z[2]) || z[3] === p.iv[i][3])) && (p.style !== "int" || r.L.every((z) => (isFinite(z[0]) || !z[1]) && (isFinite(z[2]) || !z[3]))) ? full(p) : part(p, "The numbers are right. Check which end values are included."); if (r.L.length === 1 && p.iv.length === 1 && eqEnd(r.L[0][0], p.iv[0][2]) && eqEnd(r.L[0][2], p.iv[0][0])) return part(p, ""); const a = r.L[0], b = p.iv[0]; return r.L.length === 1 && p.iv.length === 1 && ((!isFinite(a[0]) && !isFinite(b[2]) && eqEnd(a[2], b[0])) || (!isFinite(a[2]) && !isFinite(b[0]) && eqEnd(a[0], b[2]))) ? { m: 0, msg: "The number is right, but the inequality sign points the wrong way." } : { m: 0 }; } });
  /* text for one interval as an inequality or in interval notation */
  const ineqH = (iv, x) => iv.map(([a, c, b, d]) => (a === -INF ? H(`${x}${d ? "≤" : "<"}${Fs(b)}`) : b === INF ? H(`${x}${c ? "≥" : ">"}${Fs(a)}`) : H(`${Fs(a)}${c ? "≤" : "<"}${x}${d ? "≤" : "<"}${Fs(b)}`))).join(" or ");
  const intH = (iv) => iv.map(([a, c, b, d]) => `${c ? "[" : "("}${a === -INF ? MINUS + "∞" : H(Fs(a))}, ${b === INF ? "∞" : H(Fs(b))}${d ? "]" : ")"}`).join(" ∪ ");
  const ineq = (prompt, x, iv, sol, o = {}) => { if (!Array.isArray(iv[0])) iv = [iv]; return Object.assign({ kind: "ineq", marks: 1, prompt: t(prompt), x, vars: x, iv, sol: sol.map(t), right: o.style === "int" ? intH(iv) : ineqH(iv, x) }, o); };

  /* a number line showing the same list of intervals */
  function numLine(iv, o = {}) {
    if (!Array.isArray(iv[0])) iv = [iv]; const E = iv.flatMap((z) => [z[0], z[2]]).filter(isFinite), lo = o.lo !== undefined ? o.lo : Math.floor(Math.min(...E)) - 3, hi = o.hi !== undefined ? o.hi : Math.ceil(Math.max(...E)) + 3, W = 300, x = (k) => 20 + (k - lo) / (hi - lo) * (W - 40), f = (z) => z.toFixed(1), Y = 26, step = hi - lo > 12 ? 2 : 1; let s = `<line x1="4" y1="${Y}" x2="${W - 4}" y2="${Y}" stroke="#1f3864" stroke-width="1.6"/><path d="M4,${Y} l7,-4 v8 z M${W - 4},${Y} l-7,-4 v8 z" fill="#1f3864"/>`;
    for (let k = lo; k <= hi; k++) { s += `<line x1="${f(x(k))}" y1="${Y - 5}" x2="${f(x(k))}" y2="${Y + 5}" stroke="#1f3864" stroke-width="1.4"/>`; if (step === 1 || k % 2 === 0) s += `<text x="${f(x(k))}" y="${Y + 21}" text-anchor="middle">${k < 0 ? MINUS + -k : k}</text>`; }
    iv.forEach(([a, c, b, d]) => { const p = isFinite(a) ? x(a) : 6, q = isFinite(b) ? x(b) : W - 6; s += `<line x1="${f(p)}" y1="13" x2="${f(q)}" y2="13" stroke="#b3261e" stroke-width="3.2"/>`; if (!isFinite(a)) s += `<path d="M2,13 l9,-6 v12 z" fill="#b3261e"/>`; if (!isFinite(b)) s += `<path d="M${W - 2},13 l-9,-6 v12 z" fill="#b3261e"/>`; [[a, c, p], [b, d, q]].forEach(([e, inc, at]) => { if (isFinite(e)) s += `<circle cx="${f(at)}" cy="13" r="5.5" fill="${inc ? "#b3261e" : "#fff"}" stroke="#b3261e" stroke-width="2.4"/>`; }); });
    const say = iv.map(([a, c, b, d]) => [isFinite(a) ? `${c ? "closed" : "open"} circle at ${rd(a, 2)}` : "arrow to the left", isFinite(b) ? `${d ? "closed" : "open"} circle at ${rd(b, 2)}` : "arrow to the right"].join(", ")).join("; ");
    return `<svg class="fig nl" viewBox="0 0 ${W} 54" style="max-width:340px" role="img" aria-label="Number line with ${say}." font-family="Arial, Helvetica, sans-serif" font-size="13" fill="#1b1f29">${s}</svg>`;
  }
  Object.assign(S8, { ax: { parse, P, val, letters, poly, ratio, expand, write, same, sameV, H, t, ex, eqn, pair, ineq, ineqH, intH, numLine, Fs, toF, near } });
  if (typeof module !== "undefined") module.exports = S8;
})(typeof window !== "undefined" ? window : globalThis);
