/* Equations and rules stay on one line. Each equation is put in a span that cannot break, so a long one moves to the next line as a whole.
   If an equation is wider than its box, its writing is made smaller until it fits. This file only changes how a page looks, not its words. */
(function () {
  "use strict";
  const BOX = ".rule p,.does,.eg p,.stepr .w,.eqs>span,.stem,.stem p,.pp .x,.sol p,.opt>span,.opts button>span,.an,.nm,h1,h2,.tile b,.pl,.ps p", HOLD = ".rvst>*,.rvw,.rv,.rule,.eg,.sol,.stem,.part,.opt,.opts button,.nm,h1,h2,.tile,.card,main,body", MIN = 0.7;
  const REL = /^[=≈≠<>≤≥≅∼∝∥⊥]$/, OP = /^[+−×÷±:∩∪]$/, hasRel = (t) => /[=≈≠<>≤≥≅∼∝]/.test(t), BLOCK = /^(BR|P|DIV|TABLE|UL|OL|svg|INPUT|SELECT|BUTTON|SMALL|LABEL|FIGURE)$/;
  const STOP = /^(when|where|so|if|because|for|to)$/, FN = /\b(sin|cos|tan|Pr|log|IQR|SD|LCM|HCF)\b/g, UNIT = /^(mm|cm|m|km|ha|mL|L|kL|kg|g|s|h|min|km\/h|m\/s|minutes?|hours?|seconds?|days?|years?|units?|litres?)[²³]?[.,;:?]?$/;
  const SMALL = /^(of|is|to|in|at|by|an|as|on|or|if|so|be|no|we|it|do|up)$/i;
  /* words: does this item have a word in it? Pr(both red), sin, AB and ax are not words */
  const bare = (t) => t.replace(/Pr\([^)]*\)/g, "P").replace(FN, "").replace(/\b[A-Z]{2,4}\b/g, "X"), words = (t) => { const z = bare(t).trim(); return SMALL.test(z.replace(/[.,;:?!]$/, "")) || /[A-Za-z]{3,}/.test(z); }, ends = (t) => /[.,;:?!]$/.test(t) && !/^[:]$/.test(t);
  /* items: what stands between two spaces. An item with an open bracket goes on until the bracket closes. null: a new line or a table */
  function items(e) {
    const L = []; let cur = null; const add = (n, t) => { if (!cur) L.push(cur = { n: [], t: "" }); cur.n.push(n); cur.t += t; }, open = () => cur && (cur.t.match(/[([]/g) || []).length > (cur.t.match(/[)\]]/g) || []).length;
    [...e.childNodes].forEach((c) => {
      if (c.nodeType === 3) {
        const P = c.data.split(/([ \n\u00a0]+)/).filter(Boolean); if (!P.length) return; const F = document.createDocumentFragment(), N = P.map((s) => F.appendChild(document.createTextNode(s))); c.replaceWith(F);
        N.forEach((n) => { if (/^[ \n\u00a0]/.test(n.data)) { if (open() && (/Pr\([^)]*$/.test(cur.t) || !/[A-Za-z]{3,}/.test(bare(cur.t)))) add(n, " "); else cur = null; } else add(n, n.data); });
      } else if (c.nodeType === 1) { if (BLOCK.test(c.tagName)) { cur = null; L.push(null); } else add(c, c.textContent); }
    }); return L;
  }
  const frac = (x) => x.n[0].nodeType === 1 && x.n[0].matches(".fr") || x.n[0].firstElementChild && x.n[0].firstElementChild === x.n[0].firstChild && x.n[0].firstElementChild.matches(".fr");
  function wrap(e) {
    e.setAttribute("data-l", 1); if (!/[=≈≠<>≤≥≅∼∝∥⊥+−×÷±∩∪]|[xy]-/.test(e.textContent)) return; const L = items(e), is = (i, r) => L[i] && r.test(L[i].t.trim()), op = (i) => is(i, REL) || is(i, OP), R = [];
    /* one side of a sign: a number or letter with its unit, or a name in words such as "area of the base" */
    const right = (i) => { if (!L[i] || op(i)) return i - 1; if (!words(L[i].t) || frac(L[i])) return !ends(L[i].t) && L[i + 1] && UNIT.test(L[i + 1].t) ? i + 1 : i; while (L[i] && !ends(L[i].t) && L[i + 1] && !op(i + 1) && !STOP.test(L[i + 1].t)) i++; return i; };
    const left = (i) => { if (!L[i] || op(i) || ends(L[i].t)) return i + 1; if (UNIT.test(L[i].t) && L[i - 1] && /\d$/.test(L[i - 1].t)) return i - 1; if (!words(L[i].t) || frac(L[i])) return i; while (L[i - 1] && !ends(L[i - 1].t) && !op(i - 1)) i--; return i; };
    for (let i = 0; i < L.length; i++) {
      if (!L[i]) continue;
      if (!op(i)) { const T = L[i].t, dash = L[i].n.length > 1 && L[i].n[0].nodeType === 1 && /^[a-z]-[a-z]/.test(T); if (dash || (/^Pr\([^)]* /.test(T) || / [+−×÷±=] /.test(T) && !words(T)) && !op(i + 1) && !op(i - 1) || L[i].n.some((n) => n.nodeType === 1 && / /.test(n.textContent)) && !op(i + 1) && !op(i - 1) && (hasRel(L[i].t) || !words(L[i].t))) R.push([i, i]); continue; }
      let a = left(i - 1), b = i; while (op(a - 1)) a = left(a - 2); do { const z = right(b + 1); if (z === b) break; b = z; if (ends(L[b].t)) break; } while (op(b + 1) && ++b);
      const T = L.slice(a, b + 1).map((x) => x.t).join(" "); if (words(T) && !L.slice(a, b + 1).some((x) => REL.test(x.t.trim()))) { i = b; continue; }
      const p = R[R.length - 1]; if (p && a <= p[1]) p[1] = Math.max(p[1], b); else R.push([a, b]); i = b;
    }
    R.forEach(([a, b]) => { const s = document.createElement("span"), last = L[b].n[L[b].n.length - 1]; s.className = "eqn"; L[a].n[0].before(s); let n = s.nextSibling; for (;;) { const m = n.nextSibling; s.append(n); if (n === last || !m) break; n = m; } if (s.textContent.length > 46) s.classList.add("long"); if (s.textContent.length > 58) s.classList.add("xlong"); });
  }
  function fit(again) {
    const Q = [...document.querySelectorAll(again ? ".eqn" : ".eqn:not([data-f])")].filter((s) => s.offsetWidth); if (again) Q.forEach((s) => { s.style.fontSize = ""; s.classList.remove("two"); });
    Q.map((s) => { const h = s.closest(HOLD), c = getComputedStyle(h), r = h.getBoundingClientRect(), z = s.getBoundingClientRect(); return [s, (r.right - parseFloat(c.paddingRight) - z.left) / z.width]; })
      .forEach(([s, k]) => { s.setAttribute("data-f", 1); if (k < 1) { if (k >= MIN) s.style.fontSize = `${Math.floor(k * 985) / 10}%`; else s.classList.add("two"); } });
  }
  const all = () => { document.querySelectorAll(BOX.split(",").map((s) => s + ":not([data-l])").join(",")).forEach(wrap); fit(); };
  let w = innerWidth, t; new MutationObserver(all).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener("toggle", all, true); window.addEventListener("beforeprint", all); window.addEventListener("resize", () => { if (innerWidth !== w) { w = innerWidth; clearTimeout(t); t = setTimeout(() => fit(1), 120); } }); if (document.fonts) document.fonts.ready.then(() => fit(1)); all();
})();
