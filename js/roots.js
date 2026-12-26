/* Root signs. The sign from the font often misses the bar above the number, so the sign is drawn instead and always meets the bar.
   In text, the drawing goes behind the (see-through) √ and the bar is in style.css. In diagram labels, the sign and bar are one line,
   measured from the label. Until a label can be measured (a closed drop-down), it keeps the plain sign and overline. */
(function () {
  "use strict";
  const NS = "http://www.w3.org/2000/svg", f = (n) => n.toFixed(1);
  function join(b) {
    const h = b.previousElementSibling, t = b.closest("text"); if (!h || !t) return;
    let p, q; try { p = h.getExtentOfChar(0); q = b.getNumberOfChars() ? [b.getStartPositionOfChar(0), b.getEndPositionOfChar(b.getNumberOfChars() - 1)] : null; } catch (e) { return; }
    if (!q || !(p.width > 0) || !(q[1].x > q[0].x)) return;
    const cs = getComputedStyle(b), z = parseFloat(cs.fontSize), y = q[0].y, x = q[0].x, w = Math.max(z * 0.42, Math.min(z * 0.62, x - p.x)), top = y - z * 0.86, l = document.createElementNS(NS, "path");
    l.setAttribute("d", `M${f(x - w)} ${f(y - z * 0.27)}L${f(x - w * 0.76)} ${f(y - z * 0.35)} ${f(x - w * 0.46)} ${f(y + z * 0.08)} ${f(x - 1)} ${f(top)}H${f(q[1].x + 1)}`);
    l.setAttribute("style", `fill:none;stroke:${cs.fill};stroke-width:1.5;stroke-linejoin:round`); l.setAttribute("class", "rj");
    if (t.getAttribute("transform")) l.setAttribute("transform", t.getAttribute("transform"));
    b.setAttribute("data-j", 1); b.removeAttribute("text-decoration"); h.setAttribute("style", "fill:none;stroke:none"); t.after(l);
  }
  function hook(r) {
    let b = r.querySelector(":scope > .rs"); r.setAttribute("data-j", 1);
    if (!b) { const n = [...r.childNodes].find((c) => c.nodeType === 3 && c.data.includes("√")); if (!n) return; b = document.createElement("b"); b.className = "rs"; n.replaceWith(b); b.append(n); }
    b.insertAdjacentHTML("beforeend", '<svg viewBox="0 0 16 40" preserveAspectRatio="none" aria-hidden="true"><path d="M.6 24.5L4 21.5 8.6 38.5 15.2.6" vector-effect="non-scaling-stroke"/></svg>');
  }
  /* Pictures in the key notes: trim the empty space around the drawing, so that the drawing and its labels are as large as they can be. */
  function trim(g) {
    let b; try { b = g.getBBox(); } catch (e) { return; } if (!(b.width > 0) || !(b.height > 0)) return;
    const P = 5, w = b.width + 2 * P, h = b.height + 2 * P, side = g.closest(".pics"), old = g.viewBox.baseVal.width, k = (parseFloat(g.style.maxWidth) || old) / old;
    g.setAttribute("data-c", 1); g.setAttribute("viewBox", `${f(b.x - P)} ${f(b.y - P)} ${f(w)} ${f(h)}`);
    g.style.maxWidth = `${Math.round(side ? Math.min(w * 1.25, (side.classList.contains("one") ? 200 : 165) * w / h) : w * k)}px`;
  }
  const all = () => { document.querySelectorAll(".rule svg.fig:not([data-c]), .eg svg.fig:not([data-c])").forEach(trim); document.querySelectorAll(".rt:not([data-j])").forEach(hook); document.querySelectorAll("tspan.rb:not([data-j])").forEach(join); };
  new MutationObserver(all).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener("toggle", all, true); window.addEventListener("beforeprint", all); window.addEventListener("hashchange", () => setTimeout(all)); all();
})();
