/* Tick-lists for written answers: what earns each mark. The points come from the example answer, so they always have the numbers in the question.
   S8.TICKS says which sentences of the example answer are needed. "2" is the second sentence. "1,3" is one mark that needs both. "1|2" is one mark each.
   A list gives the points in words instead: one inner list for each mark, where a number is still a sentence.
   With no entry: "Yes" or "No" and the sentence after it, or the first sentence alone. A proof needs its lines, then its last line. */
(function (S8) {
  "use strict";
  const OTHER = [["Names another variable that could affect both"]];
  const T = S8.TICKS = {
    "s1_area.1": "2", "s1e_tiles.2": "2", "s1e_fall.2": "2|1,3", "s2e_screen.2": [[3], [1, "Says that the new diagonal is twice the first one"]],
    "s4e_frame.2": "1|2", "s4e_family.1": "2|3", "s4e_family.3": "1,2", "s4e_split.1": "1,2|3", "s5e_garden.2": [[1, "Compares the two areas, or says that shapes with equal sides can have different areas"]],
    "r1_prod.1": "2", "r1e_sum.0": [["Gives an irrational number that works", "Shows that the product is a whole number"]], "r1e_sum.1": [["Gives two irrational numbers", "Shows that they add to the number in the question"]], "r1e_sum.2": "1|2",
    "r2e_show.2": "1|2", "s25e_trial.3": "1|2", "s33e_tri.0": "1,2", "s33e_rect.0": "1,2", "s33e_rect.2": "2,3|1,4", "s44e_id.2": "1,2|3", "s63e_tel.1": "1,2", "s71e_tiles.1": "1,2",
    "s73e_cube.2": "2|1,3", "s81e_paper.3": "1,3", "s82e_pat.3": "1,2", "s91e_cube.3": "1,2", "s94e_eqs.1": "1,2", "s103e_drop.3": [[1, "Compares the number with a billion, which is 10<sup>9</sup>"]],
    "s212_swap.1": "1,2", "s217e_edge.3": "2|1,4", "s231e_sale.2": "2|1,3", "s232_wage.1": "2", "s232e_shop.4": "1,3", "s242_more.1": "2", "s243_why.1": "1", "s244e_boat.3": "1,2|3", "s273e_ball.3": "2", "s274e_camp.3": "2|1,3",
    "s324e_path.3": "2", "s326e_num.2": "1", "s333e_ring.0": [["Takes π out as a common factor"], ["Uses the difference of two squares to finish the factorising"]], "s333e_ring.2": "2|1", "s334e_zero.2": "2", "s343e_min.2": "1,2", "s371e_gen.2": "1,2", "s372e_plan.2": "1,2",
    "s374e_lens.1": [["Writes both fractions with the same denominator and adds them"], ["Turns both sides upside down to get <i class=\"v\">f</i>"]], "s382e_line.3": [["Tests a value of <i class=\"v\">x</i> that is in the wrong answer", "Shows that this value does not make the inequality true"]],
    "s3103e_line.2": "1|2", "s413e_two.4": "2", "s422e_trip.0": "1,2", "s423e_turn.3": "2", "s424e_sym.2": "2", "s432e_ladder.4": "1,2", "s461e_card.3": "2", "s462e_boxes.2": "1,2", "s463e_bin.0": "1,2", "s472e_stack.2": "2", "s4112e_cube.3": "2", "s4121e_box.2": "1,2,3", "s4121e_box.3": "1,2", "s4122e_choc.3": "1,2|3",
    "s513e_para.3": "2", "s514e_rt.3": "1,2", "s543e_tri.4": "1", "s5114e_m.4": "1,2", "s5114e_arch.4": "2",
    "s613e_err.0": "1,2|3", "s621e_gym.4": "1,2", "s632e_col.3": "1,2", "s633e_line.3": "1|2", "s653e_house.3": "1,2", "s654e_choir.4": "1,2", "s655e_squad.3": "2", "s661_why.0": "2", "s661e_form.4": "1,2", "s661e_round.1": "2", "s661e_round.3": "1,2", "s663e_comp.4": "1|2",
    "s683_sent.1": "1|2", "s683e_route.3": "1,2", "s683e_two.3": "1|2", "s692_sent.1": "1|2", "s692_cause.1": OTHER, "s692e_news.2": OTHER, "s694e_car.4": [["Says that this is extrapolation, or that the line gives a negative price"]], "s694e_model.3": "2", "s695e_ben.0": "2",
    "s6101e_late.3": "1,2", "s6111e_err.0": "1,2", "s711e_diag.3": "2", "s711e_two.3": "1,2", "s712e_err.1": "2", "s713e_no.3": "1,2", "s713e_acute.3": "1,2", "s714e_claim.1": "1,2", "s714e_big.3": "1,2", "s715e_star.3": "2", "s715e_tile.3": "1,2?",
    "s723e_x.3": "1,2", "s723e_quad.1": "1,2", "s724e_alg.0": "1,3", "s725e_quad.1": "1,2", "s725e_quad.2": "1,2", "s725e_bis.3": "1,2", "s742e_ch.0": "1,2", "s743e_alt.3": "1,2", "s744e_full.3": "1,2", "s751e_prf.1": "1,2", "s752e_prf.1": "1,2", "s753e_rh.1": "1,2", "s755e_table.3": "1,2",
    "s763e_py.3": [["Names a test that works, such as RHS, SSS or SAS", "Gives every fact that this test needs"]], "s763e_err.0": "1,2", "s764e_hen.2": "1,2", "s764e_cr.2": "1,2", "s765e_rect.2": "2", "s772e_err.0": "2", "s774e_two.0": "1,2", "s774e_ramp.3": "2"
  };
  /* the sentences of an answer. A full stop inside a tag, brackets or a number does not end a sentence */
  function sentences(h) {
    const out = []; let deep = 0, from = 0;
    for (let i = 0; i < h.length; i++) {
      if (h[i] === "<") { const j = h.indexOf(">", i); if (!h.startsWith("<br", i)) deep += h[i + 1] === "/" ? -1 : 1; i = j; continue; }
      if (h[i] === "(") deep++; else if (h[i] === ")") deep = Math.max(0, deep - 1); else if (!deep && h[i] === "." && /^\. +(?=[^a-z ])/.test(h.slice(i))) { out.push(h.slice(from, i)); from = i + 2; }
    }
    return [...out, h.slice(from)].map((x) => x.trim().replace(/\.$/, "")).filter(Boolean);
  }
  const cap = (x) => (/^[a-z]/.test(x) ? x[0].toUpperCase() + x.slice(1) : x);
  /* what earns each mark: [{ m: marks, t: [points] }]. Null if the points do not match the marks, and then students choose a mark */
  S8.ticks = function (q, k) {
    const p = q.parts[k]; if (!p || p.kind !== "txt") return null; const h = String(p.model), spec = T[`${q.type}.${k}`]; let L;
    const lines = h.split("<br>").map((x) => x.trim().replace(/[.:]$/, "")).filter(Boolean);
    if (!spec && lines.length > 2 && /^So /.test(lines[lines.length - 1])) {
      const end = lines.pop(), F = lines.filter((x) => !/^In △/.test(x)), n = p.marks - 1; if (n < 1 || F.length < n) return null;
      L = [F.slice(0, F.length - n + 1), ...F.slice(F.length - n + 1).map((x) => [x]), [end]];
    } else {
      const S = sentences(h), word = (x) => (/^(Yes|No|More|Less)$/.test(x) ? `Says “${x}”` : cap(x)), at = (x) => (S[x - 1] === undefined ? null : word(S[x - 1]));
      const use = spec || (/^(Yes|No|More|Less)$/.test(S[0]) && S.length > 1 ? "1,2" : "1");
      L = (typeof use === "string" ? use.split("|").map((s) => s.split(",").filter((x) => !(x.endsWith("?") && !S[parseInt(x, 10) - 1])).map((x) => at(parseInt(x, 10)))) : use.map((s) => s.map((x) => (typeof x === "number" ? at(x) : x))));
    }
    return L.length === p.marks && L.every((s) => s.length && s.every(Boolean)) ? L.map((t) => ({ m: 1, t })) : null;
  };
  S8.tickMark = (C, on) => C.reduce((a, s, i) => a + (s.t.every((x, j) => on.includes(`${i}-${j}`)) ? s.m : 0), 0);
  S8.tickAll = (C) => C.flatMap((s, i) => s.t.map((x, j) => `${i}-${j}`));
  /* the list to read, without boxes to tick */
  S8.tickShow = (C) => `<div class="tks"><b>What earns each mark</b><ul>${C.map((s) => `<li><b>1 mark:</b> <span class="pl">${s.t.join(". ")}</span></li>`).join("")}</ul></div>`;
})(S8);
