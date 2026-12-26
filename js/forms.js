/* One short sentence that tells students the form their answer must be in. It is shown under the question when the question does not already say it. */
(function () {
  "use strict";
  const S8 = (typeof window !== "undefined" ? window : globalThis).S8, { v, plain } = S8, DP = ["the nearest whole number", "one decimal place", "two decimal places", "three decimal places"];
  /* one form only, chosen from how the answer is written: a fraction, a decimal or a percentage */
  const FR = /class="fr/, num = (p) => String(p.right || ""), oneOf = (q, p) => (FR.test(num(p)) ? "fraction" : /%/.test(num(p)) ? "percentage" : /\d\.\d/.test(plain(num(p))) || (p.kind === "pr" && /\b0\.\d/.test(plain(q.stim) + plain(p.prompt))) ? "decimal" : p.kind === "pr" ? "fraction" : "");
  const TOLD = /\bas an? (?:exact |simplified |single |improper )?(fraction|decimal|percentage)/i;
  /* the form that the question asks for, so that the marking can check it */
  function as(q, p) {
    if (!["num", "xa", "pr"].includes(p.kind) || p.dp !== undefined || p.unit === "%") return ""; const m = (plain(p.prompt) + " " + plain(form(q, p))).match(TOLD) || (plain(p.prompt) ? null : plain(q.stim).match(TOLD));
    return m && m[1].toLowerCase() === oneOf(q, p) ? m[1].toLowerCase() : "";
  }
  /* a fraction answer is asked for in simplest form, and as an improper fraction if it is above 1 */
  const ONE = /^[\u2212-]?<span class="fr"><span>([\d\u202f]+)<\/span><span>([\d\u202f]+)<\/span><\/span>(?: [a-z°²³]+)?$/, big = (x) => +x.replace(/\u202f/g, ""), AS = /\bas a (?:simplified |single )?fraction/g, LOW = /\b(as an? (?:improper )?fraction)(?! in (?:its )?simplest)/g, NUM = /<span class="fr"><span>[\d\u202f]+<\/span><span>[\d\u202f]+<\/span>/;
  function improper(q) {
    const typed = q.parts.filter((p) => !["mc", "sel", "txt", "draw", "fill"].includes(p.kind)); typed.forEach((p) => { const m = ONE.exec(num(p).replace(/<\/?i[^>]*>/g, "")); if (m && big(m[1]) > big(m[2])) { p.imp = true; if (p.prompt) p.prompt = p.prompt.replace(AS, "as an improper fraction"); } });
    if (typed.length && typed.every((p) => p.imp) && q.stim) q.stim = q.stim.replace(AS, "as an improper fraction");
    typed.forEach((p) => { if (p.prompt && NUM.test(num(p))) p.prompt = p.prompt.replace(LOW, "$1 in simplest form"); }); if (typed.length && q.stim && typed.some((p) => NUM.test(num(p)))) q.stim = q.stim.replace(LOW, "$1 in simplest form");
  }
  function form(q, p) {
    const f = worded(q, p); if (p.kind === "fill") return f; const said = /simplest|simplif/i.test(plain(q.stim) + plain(p.prompt) + f), g = said ? f : f.replace(LOW, "$1 in simplest form");
    if (said || g !== f || !NUM.test(num(p)) || !["pt", "pair", "sols", "ineq", "eqn", "expr", "pm", "xa"].includes(p.kind)) return g;
    return /…$/.test(g) ? `${g}, with fractions in simplest form.` : `${g ? g + " " : ""}Give fractions in simplest form.`;
  }
  function worded(q, p) {
    const f = asked(q, p); if (!p.imp) return f; const t = plain(p.prompt) + " " + plain(q.stim); if (/as a fraction/.test(f)) return f.replace("as a fraction", "as an improper fraction");
    return /improper/.test(t) || (f && !/^Write an exact/.test(f)) ? f : `Write your answer as an improper fraction${p.kind === "surd" ? " in simplest form" : ""}.`;
  }
  function asked(q, p) {
    const own = plain(p.prompt), all = plain(q.stim) + " " + own, has = (re) => re.test(all), k = p.kind, ask = (own || all).split(/\. (?=[A-Z])/).pop(), cut = ask.match(own && !/^(Find|Write|State|Hence)/.test(own) ? /^([A-Za-z]) ?-intercept/ : /(?:Find|Write|State)[^.]*? ([A-Za-z]) ?-intercept/);
    if (["num", "xa"].includes(k) && cut) return `Write the ${v(cut[1])}-value only${FR.test(num(p)) ? ", as a fraction" : ""}.`;
    if (k === "num") { if (p.dp !== undefined && Math.abs(p.raw - p.v) > 1e-9 && !has(/round|decimal place|nearest|correct to|significant/i)) return `Round your answer to ${DP[p.dp]}.`; const w = p.dp === undefined && p.unit !== "%" ? oneOf(q, p) : ""; return (w === "fraction" || (w === "decimal" && p.full)) && !TOLD.test(all) ? `Write your answer as a ${w}.` : ""; }
    if (k === "pt") return has(/coordinates/i) && /coordinates/i.test(own) ? "" : `Write your answer as coordinates, (${v("x")}, ${v("y")}).`;
    if (k === "pair") return `Write your answer as ${v(p.xs[0])} = … , ${v(p.xs[1])} = …`;
    if (k === "sols") return !/=/.test(plain(p.right)) ? "Write both numbers, with a comma between them." : p.dp !== undefined ? `Write every solution, as ${v(p.x)} = …` + (has(/round|decimal place/i) ? "" : ` Round to ${DP[p.dp]}.`) : `Write every solution, as ${v(p.x)} = …${p.surd ? " Use exact values." : ""}`;
    if (k === "pm") return /√/.test(plain(p.right)) ? "Write both exact solutions." : "Write both solutions.";
    if (k === "pr") return TOLD.test(own || all) ? "" : `Write your answer as a ${oneOf(q, p)}.`;
    if (k === "xa") { if (/π/.test(p.src)) return has(/in terms of π/) ? "" : "Write your answer in terms of π."; if (has(/exact/i)) return ""; if (/√/.test(p.src)) return "Write an exact value."; return FR.test(num(p)) && !TOLD.test(all) ? "Write your answer as a fraction." : ""; }
    if (k === "ex") return has(/exact/i) ? "" : "Write an exact value.";
    if (k === "surd") { if (has(/fraction/i) && !/√/.test(plain(p.right))) return ""; if (p.L.every((z) => z[2] === 1) && !/√/.test(all)) return FR.test(num(p)) ? "Write your answer as a fraction in simplest form." : has(/exact/i) ? "" : "Write your answer as a whole number."; return has(/simplest/i) ? "" : "Write an exact answer in simplest form."; }
    if (k === "alg") return has(/positive exponent|exponent form|single power/i) ? "" : "Leave your answer with positive exponents.";
    if (k === "sci") return has(/scientific notation/i) ? "" : "Write your answer in scientific notation.";
    if (k === "rule") return `Write your answer as ${p.right.split(" = ")[0]} = …`;
    if (k === "rr") return `Write the starting value and the rule, as ${S8.sub(p.L, 0)} = … , ${S8.sub(p.L, "n+1")} = …`;
    if (k === "expr") {
      if (p.L) return has(/in the form/i) || new RegExp(`Make ${p.L} the subject`).test(all) ? "" : `Write your answer as ${v(p.L)} = …`;
      if (p.form === "exp") return has(/expand|simplif|simplest/i) ? "" : "Write your answer in expanded and simplified form."; if (p.form === "frac") return has(/single fraction|simplest|simplif/i) ? "" : "Write your answer in simplest form."; return "";
    }
    if (k === "eqn") return p.eqs.length > 1 ? "Write both equations, with a comma between them." : has(/equation|formula|in the form/i) && !/inequalit/i.test(all) ? "" : "Write your answer as an equation.";
    if (k === "ineq") return has(/interval/i) && /interval notation/i.test(own || all) ? "" : /as an inequality|the inequality|an inequality/i.test(own || all) && !/^Solve/.test(own || all) ? "" : "Write your answer as an inequality.";
    if (k === "word") { const r = plain(p.right); if (/^[NS]\d/.test(r)) return /such as|like/.test(all) ? "" : "Write it like N40°E."; if (/^△/.test(r)) return "Write the letters in matching order."; if (/^∠/.test(r)) return "Name the angle with three letters."; return /^[A-Z]{2}$/.test(r) ? "Name the side with two letters." : ""; }
    if (k === "fill") { const t = p.B.map((b) => String(b.t || "")).join(" "); return p.rows || TOLD.test(own) || /as (fractions|decimals)/.test(own) ? "" : /\d\/\d/.test(t) ? "Write each probability as a fraction." : /\d\.\d/.test(t) ? "Write each probability as a decimal." : ""; }
    if (k === "est") return has(/estimate/i) ? "" : "Give an estimate from the graph."; return "";
  }
  S8.form = form; S8.formOf = as; S8.improper = improper;
})();
