/* Tables, Venn diagrams and tree diagrams with boxes to fill in. The answer kind is fill, and the answer is saved as a list of what was typed.
   B: the boxes, { v: value, r: how the answer is written, leaf: digits of a stem plot row, pc: the box is followed by % }.
   rows: a table, where { b: 0 } is a box. fig: a function that draws the picture, given what goes in each box. at: where the boxes go on the picture */
(function () {
  "use strict";
  const S8 = (typeof window !== "undefined" ? window : globalThis).S8, { esc, fmt, KINDS } = S8, { t: tx } = S8.ax, { venn2, venn3, tree } = S8.stats, near = (a, b) => Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(b));
  const read = (p, a) => { try { const L = JSON.parse(a); return Array.isArray(L) ? p.B.map((b, i) => String(L[i] || "")) : null; } catch (e) { return null; } }, none = (p, a) => { const L = read(p, a); return !L || L.every((s) => !s.trim()); };
  const clean = (s) => String(s).replace(/[\u2212\u2013]/g, "-").replace(/[\s,$\u202f]/g, "").replace(/%$/, "");
  /* a typed number, fraction or percentage. Gives null when it cannot be read */
  const value = (b, s) => { const pc = /%\s*$/.test(s) && !b.pc, m = clean(s).match(/^(-?(?:\d+\.?\d*|\.\d+))(?:\/(\d+\.?\d*))?$/); if (!m || (m[2] !== undefined && !+m[2])) return null; return m[1] / (m[2] || 1) / (pc ? 100 : 1); };
  const right = (b, s) => { if (b.leaf !== undefined) return String(s).replace(/[\s,|]/g, "") === b.leaf; const z = value(b, s); return z !== null && near(z, b.v); };
  KINDS.fill = {
    mark(p, a) { if (none(p, a)) return { m: 0, none: true }; const L = read(p, a), n = p.B.length, hit = p.B.filter((b, i) => right(b, L[i])).length; return { m: hit === n ? p.marks : Math.min(p.marks - 1, Math.floor(p.marks * hit / n)), msg: hit === n ? "" : `${hit} of the ${n} boxes ${hit === 1 ? "is" : "are"} right.` }; },
    unreadable(p, a) { if (none(p, a)) return ""; const L = read(p, a); for (let i = 0; i < p.B.length; i++) { const s = L[i].trim(), b = p.B[i]; if (!s) { if (b.leaf !== "") return "Some boxes are still empty. Fill in every box."; } else if (b.leaf === undefined ? value(b, s) === null : !/^[\d\s,|]+$/.test(s)) return b.leaf === undefined ? `Type a number in each box. You can use / for a fraction. Check “${esc(s)}”.` : `Type only the leaves, like 2 3 5. Check “${esc(s)}”.`; } return ""; },
    keys: () => [], seen: () => ""
  };
  /* h: what to put in box i of a table */
  const cells = (p, h) => `<table class="tbl mid tw fill${p.B.some((b) => b.leaf !== undefined) ? " stems" : ""}">${p.rows.map((r, i) => `<tr>${r.map((c, j) => { const box = c && c.b !== undefined, x = box ? h(c.b) + (p.B[c.b].pc ? "%" : "") : c === "" ? "&nbsp;" : typeof c === "number" ? fmt(c) : c; return i === 0 || (j === 0 && !box) ? `<th>${x}</th>` : `<td>${x}</td>`; }).join("")}</tr>`).join("")}</table>`;
  const wide = (p) => Math.max(...p.B.map((b) => (b.leaf !== undefined ? Math.max(5, b.leaf.length * 1.5) : String(b.r).replace(/<[^>]+>/g, "").length + (/class="fr"/.test(b.r) ? 1 : 0))));
  /* the boxes. k: number of the part. r: true after marking */
  function html(p, a, k, r) {
    const L = read(p, a) || p.B.map(() => ""), w = Math.min(9, Math.max(2.8, wide(p) * 0.62 + 1.1)), num = p.B.every((b) => b.leaf !== undefined || (Number.isInteger(b.v) && b.v >= 0)) && !p.frac;
    const box = (i, st = "") => `<input class="fi${r ? (right(p.B[i], L[i]) ? " right" : " wrong") : ""}" style="width:${w.toFixed(1)}em${st}" data-p="${k}" data-b="${i}" value="${esc(L[i])}" ${r ? "disabled" : ""} autocomplete="off" autocapitalize="off" spellcheck="false" ${num ? 'inputmode="numeric"' : ""} aria-label="Box ${i + 1}: ${esc(p.B[i].n || "missing number")}">`;
    if (p.rows) return cells(p, (i) => box(i)); const s = p.fig(p.B.map(() => undefined), true), [, W, H] = s.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/).map(Number);
    return `<div class="figin" style="max-width:${Math.round(W * 1.3)}px">${s.replace(/max-width:\d+px/, "max-width:none")}${p.at().map(([x, y], i) => box(i, `;left:${(100 * x / W).toFixed(2)}%;top:${(100 * y / H).toFixed(2)}%`)).join("")}</div>`;
  }
  /* the picture or table with nothing in the boxes (for printing), or with the answers */
  const show = (p, full) => (p.rows ? cells(p, (i) => (full ? `<b>${p.B[i].r}</b>` : "&nbsp;")) : full ? p.fig(p.B.map((b) => b.t)) : p.fig(p.B.map(() => undefined), true));
  const make = (prompt, B, sol, o) => Object.assign({ kind: "fill", marks: Math.min(B.length, 2), prompt: tx(prompt), B, right: B.map((b) => (b.n ? b.n + ": " : "") + (b.leaf === "" ? "no leaves" : b.r)).join("; "), sol: sol.map(tx) }, o);
  /* in rows, { v: 12 } or { v: 0.4, r: "2/5" } is a box */
  function table(prompt, rows, sol, o = {}) { const B = [], R = rows.map((r) => r.map((c) => { if (!c || typeof c !== "object") return c; B.push(Object.assign({ r: c.leaf !== undefined ? c.leaf.split("").join(" ") : fmt(c.v) + (c.pc ? "%" : "") }, c, c.pc ? { r: fmt(c.v) } : {})); return { b: B.length - 1 }; })); return make(prompt, B, sol, Object.assign({ rows: R }, o)); }
  /* r: the number in each region, in the order that venn2 and venn3 use */
  function venn(prompt, n, r, sol, o = {}) { const T = n.length === 3, nm = T ? [`${n[0]} only`, `${n[1]} only`, `${n[2]} only`, `${n[0]} and ${n[1]} only`, `${n[0]} and ${n[2]} only`, `${n[1]} and ${n[2]} only`, "all three", "none"] : [`${n[0]} only`, "both", `${n[1]} only`, "neither"], at = T ? [[82, 77], [202, 77], [142, 177], [142, 67], [104, 126], [180, 126], [142, 108], [254, 196]] : [[78, 88], [135, 88], [192, 88], [240, 146]]; return make(prompt, r.map((z, i) => ({ v: z, r: fmt(z), t: z, n: nm[i] })), sol, Object.assign({ fig: (V) => (T ? venn3 : venn2)({ n, r: V }), at: () => at }, o)); }
  /* k: as in tree, with p: { v, t } for each box, where t is a decimal or a fraction such as 3/8 */
  function treeIn(prompt, k, sol, o = {}) {
    const B = [], walk = (L, pre) => L.map((z) => { const q = { t: z.t }; if (z.p && z.p.v !== undefined) { q.b = B.length; B.push({ v: z.p.v, t: z.p.t, r: String(z.p.t).replace(/^(\d+)\/(\d+)$/, (m, a, b) => S8.frac(a, b)), n: pre ? `${z.t} after ${pre}` : z.t }); } else q.p = z.p; if (z.k) q.k = walk(z.k, z.t); return q; }), K = walk(k, "");
    const fig = (V, blank, at = []) => { const f = (L) => L.map((z) => Object.assign({ t: z.t, p: z.b === undefined ? z.p : V[z.b] === undefined ? { b: z.b } : V[z.b] }, z.k ? { k: f(z.k) } : {})); return tree({ k: f(K), at, gap: blank ? 58 : undefined }); };
    return make(prompt, B, sol, Object.assign({ frac: B.some((b) => /[/.]/.test(b.t)), fig, at: () => { const at = []; fig(B.map(() => undefined), true, at); return at; } }, o));
  }
  S8.fill = { table, venn, tree: treeIn, html, show, read };
})();
