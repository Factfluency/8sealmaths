/* Challenge problems: three for each topic. Each one joins skills from different lessons or topics. They do not count in results.
   uses: the skills that a student may want to look at again. hints: shown one at a time. calc: a calculator is allowed. New numbers every time. */
(function () {
  "use strict";
  const S8 = (typeof window !== "undefined" ? window : globalThis).S8, { rnd, pick, shuffle, rd, fmt, surd, sci, gcd, simp, root2 } = S8, { t, pair, ineq } = S8.ax, { N, X, SEL, OK, NAMES, NO, Q } = S8.kit, { E, SO, PT, SL } = S8.G5, { PB, PD } = S8.G6, { geo } = S8.geo, { round, cuboid, RAD } = S8.draw, { plot } = S8.graph || S8, D2 = { dp: 2 }, INF = Infinity;
  const L = [], add = (topic, id, name, about, uses, hints, gen, calc) => L.push({ id, topic, name, about, uses, hints, gen, calc: !!calc });
  const fr = (n, d) => { const g = gcd(n, d), a = n / g, b = d / g; return b === 1 ? `${a}` : `${a}/${b}`; }, sg = (n) => (n < 0 ? `-${-n}` : `+${n}`), nb = (n) => (n < 0 ? `(${n})` : `${n}`), rt = (n) => { const [k, m] = simp(n); return m === 1 ? `${k}` : `${k === 1 ? "" : k}√${m}`; }, money = (x) => "$" + (Number.isInteger(rd(x, 2)) ? fmt(rd(x, 2)) : fmt(rd(x, 2), 2)), SU = (p, l, sol, o) => surd(t(p), l, OK(sol), o), MX = { unit: "$" };
  const P2 = (x, y) => `(${S8.fmt(x)}, ${S8.fmt(y)})`.replace(/-/g, "−");

  /* ---------- Topic 1 ---------- */
  add(1, "c1rect", "A rectangle made of surds", "The sides of a rectangle are sums and differences of surds.", ["exp2surd", "hyp", "simpsurd", "rat3"],
    ["The area is a product of two brackets that differ only in the sign.", "For the diagonal, square each side first. What happens to the middle terms when you add?", "For the last part, multiply the top and the bottom by a conjugate."], () => {
      const [a, b] = pick([[7, 3], [5, 3], [7, 5], [11, 7], [11, 5], [10, 2], [6, 2], [13, 7], [10, 6], [13, 11]]), d = a - b, k = simp(a * b);
      return Q(`A rectangle is {√${a}+√${b}} cm long and {√${a}-√${b}} cm wide.`, [
        N("Find the area of the rectangle.", d, [`{(√${a}+√${b})(√${a}-√${b})=(√${a})^2-(√${b})^2}`, `{=${a}-${b}}`, `{=${d}}`], { unit: "cm²" }),
        SU("Find the exact length of a diagonal.", [[1, 1, 2 * (a + b)]], [`{(√${a}+√${b})^2=${a + b}+2√${a * b}}`, `{(√${a}-√${b})^2=${a + b}-2√${a * b}}`, `The sum of these is {${2 * (a + b)}}.`, `{√${2 * (a + b)}${rt(2 * (a + b)) === `√${2 * (a + b)}` ? "" : `=${rt(2 * (a + b))}`}}`], { unit: "cm" }),
        SU("Find {(√" + a + "+√" + b + ")/(√" + a + "-√" + b + ")}, the length divided by the width, with a rational denominator.", [[a + b, d, 1], [2, d, a * b]], [`{((√${a}+√${b})×(√${a}+√${b}))/((√${a}-√${b})×(√${a}+√${b}))}`, `{=(${a + b}+2√${a * b})/${d}}`, k[0] > 1 || (a + b) % d === 0 || gcd(a + b, gcd(2, d)) > 1 ? "Simplify the surd and the fraction." : ""])] ); });
  add(1, "c1cube", "Inside a cube", "A cube has sides that are a surd. Find its volume and the length through its middle.", ["mulsurd", "boxd", "simpsurd", "rat1"],
    ["Cube the number in front and the surd separately.", "AG is a diagonal of the cube. Use Pythagoras’ Theorem twice, or in three directions at once.", "A cube has six equal faces."], () => {
      const k = rnd(2, 4), n = pick([2, 3, 5, 7]), s = `${k}√${n}`, m = k * k * n;
      return Q(`ABCDEFGH is a cube. Each edge is {${s}} cm long.`, [
        SU("Find the exact volume of the cube.", [[k * m, 1, n]], [`{${s}×${s}=${m}}`, `{${m}×${s}=${k * m}√${n}}`], { unit: "cm³" }),
        SU("Find the exact length of AG.", [[k, 1, 3 * n]], [`AG<sup>2</sup> = {${m}+${m}+${m}=${3 * m}}`, `AG = {√${3 * m}=${rt(3 * m)}}`], { unit: "cm" }),
        SU("Find the surface area divided by the volume. Rationalise the denominator.", [[6, k * n, n]], [`Surface area = {6×${m}=${6 * m}}`, `{${6 * m}/(${k * m}√${n})=6/(${k}√${n})}`, `{=(6√${n})/${k * n}}`, gcd(6, k * n) > 1 ? `{=${fr(6, k * n).includes("/") ? `(${fr(6, k * n).split("/")[0] === "1" ? "" : fr(6, k * n).split("/")[0]}√${n})/${fr(6, k * n).split("/")[1]}` : `${fr(6, k * n) === "1" ? "" : fr(6, k * n)}√${n}`}}` : ""])], { fig: cuboid(5, 5, 5, [`${k}√${n} cm`, "", ""]) }); });
  add(1, "c1fold", "Folding paper to the Moon", "Each fold doubles the thickness. How many folds does it take to go a very long way?", ["law12", "pow3", "sciw", "scic"],
    ["Doubling 10 times is the same as multiplying by {2^10}.", "{2^20=(2^10)^2}, and {2^30=(2^10)^3}.", "Use your answer to part b, then keep doubling until you pass the distance."], () => {
      const [w, a, n, z] = pick([["the height of Mount Everest, about 8.8 × 10<sup>3</sup> m", 8.8e3, 20, 27], ["the distance to the Moon, about 3.8 × 10<sup>8</sup> m", 3.8e8, 40, 42], ["the distance from Melbourne to Sydney, about 7 × 10<sup>5</sup> m", 7e5, 30, 33], ["the flight from Sydney to London, about 1.7 × 10<sup>7</sup> m", 1.7e7, 30, 38]]), e = 3 * n / 10, B = [`{2^${n}=(2^10)^${n / 10}}`, `This is about {(10^3)^${n / 10}=10^${e}}.`, `{10^-4×10^${e}=10^${e - 4}}`], T = []; for (let i = n + 1; i <= z; i++) T.push(`${i} folds: about {${2 ** (i - n)}×10^${e - 4}} m`);
      return Q(`A very large sheet of paper is {10^-4} m thick. Each time it is folded in half, its thickness doubles. {2^10=1024}, which is close to {10^3}.`, [
        sci(t("Find the exact thickness after 10 folds, in metres. Write your answer in scientific notation."), "1.024", -1, OK(["{1024×10^-4=1.024×10^3×10^-4}", "{=1.024×10^-1}"]), { unit: "m" }),
        sci(t(`Use {2^10≈10^3} to estimate the thickness after ${n} folds, in metres. Write your answer in scientific notation.`.replace("{2^10≈10^3}", "2<sup>10</sup> ≈ 10<sup>3</sup>")), "1", e - 4, OK(B), { unit: "m" }),
        N(`Use your estimate to find the smallest number of folds that makes the paper thicker than ${w}.`, z, [...(T.length > 4 ? T.slice(-2) : T), `${z} folds is the first to pass this distance.`], { unit: "folds" })]); });

  /* ---------- Topic 2 ---------- */
  add(2, "c2race", "Which investment wins?", "Simple interest starts ahead, but compound interest catches up.", ["sirule", "ciR", "citot"],
    ["Simple interest adds the same amount each year. Compound interest multiplies by the same number each year.", "For the last part, try different numbers of years for both investments.", "Look for the first year when compound interest is ahead. Check the year before it too."], () => {
      const P = rnd(2, 12) * 1000, s = rnd(5, 9), c = s - pick([1, 1, 2]) + pick([0, 0.5]), [a, b] = shuffle(NAMES), V = (n) => P * (1 + s * n / 100), W = (n) => P * (1 + c / 100) ** n; let y = 1; while (W(y) <= V(y)) y++; NO(y >= 4 && y <= 14); const m = pick([3, 4, 5].filter((x) => x < y) .concat(3));
      return Q(`${a} invests ${money(P)} at ${s}% per year simple interest. ${b} invests ${money(P)} at ${c}% per year, compounding every year.`, [
        N(`Find the value of ${a}’s investment after ${m} years.`, V(m), [`Interest = {${P}×${s / 100}×${m}=${P * s * m / 100}}`, `Value = ${money(V(m))}`], MX),
        N(`Find the value of ${b}’s investment after ${m} years.`, W(m), [`{${P}×${rd(1 + c / 100, 4)}^${m}=${rd(W(m), 2)}}`], { ...MX, dp: 2, to: "the nearest cent" }),
        N(`After how many whole years is ${b}’s investment first worth more than ${a}’s?`, y, [`After ${y - 1} years: ${a} has ${money(V(y - 1))} and ${b} has ${money(W(y - 1))}.`, `After ${y} years: ${a} has ${money(V(y))} and ${b} has ${money(W(y))}.`], { unit: "years" })]); }, 1);
  add(2, "c2shop", "The shop’s real profit", "Work backwards through a discount, GST and a profit.", ["pcrev", "infl", "ploss"],
    ["Do each step in order: the discount first, then the GST, then the profit.", "GST is 10%, so the price with GST is 110% of the price without it.", "The price without GST is the cost and the profit together."], () => {
      const C = rnd(4, 40) * 10, g = pick([20, 25, 40, 50, 60]), d = pick([12, 20, 45, 50, 25, 10]), ex = C * (1 + g / 100), sale = ex * 1.1, tag = sale / (1 - d / 100), pf = (tag / 1.1 - C) / C * 100; NO([ex, sale, tag].every((x) => Math.abs(x * 100 - Math.round(x * 100)) < 1e-7) && Math.abs(tag - Math.round(tag)) < 1e-7 && Math.abs(pf * 10 - Math.round(pf * 10)) < 1e-6);
      const it = pick(["bike", "desk", "guitar", "tent", "coffee machine"]);
      return Q(`A shop sells a ${it} for ${money(tag)}, which includes 10% GST. In a sale, the price is reduced by ${d}%. The shop pays the GST to the government and still makes a profit of ${g}% of what the ${it} cost the shop.`, [
        N("Find the sale price.", sale, [`{${rd(tag, 2)}×${rd(1 - d / 100, 2)}=${rd(sale, 2)}}`], MX),
        N("Find the sale price without GST.", ex, [`{${rd(sale, 2)}÷1.1=${rd(ex, 2)}}`], MX),
        N(`Find what the ${it} cost the shop.`, C, [`${100 + g}% of the cost is ${money(ex)}.`, `{${rd(ex, 2)}÷${1 + g / 100}=${C}}`], MX),
        N(`Find the shop’s percentage profit when the ${it} is not in the sale.`, rd(pf, 1), [`Price without GST = {${rd(tag, 2)}÷1.1=${rd(tag / 1.1, 2)}}`, `Profit = {${rd(tag / 1.1, 2)}-${C}=${rd(tag / 1.1 - C, 2)}}`, `{${rd(tag / 1.1 - C, 2)}/${C}×100=${rd(pf, 1)}}`], { unit: "%" })]); }, 1);
  add(2, "c2trip", "There and back", "Speed and time are in inverse proportion, so an average speed can surprise you.", ["invp", "avspd", "speed"],
    ["In inverse proportion, multiplying the two amounts always gives the same number.", "Average speed is the total distance divided by the total time.", "For the last part, find the total time first. Then take away the time that has already been used."], () => {
      const D = pick([120, 180, 240, 300, 360]), s = pick([40, 50, 60, 80, 90]), A = pick([48, 50, 60, 64, 70, 72, 75, 80]), b = s * A / (2 * s - A), s2 = pick([40, 50, 60, 72, 80, 90, 100]); NO(b > 0 && b <= 110 && Number.isInteger(b) && b !== s && s2 !== s && s2 !== b && [D / s, D / b, 2 * D / A, D / s2].every((x) => Number.isInteger(rd(x * 4, 6))));
      return Q(`The time {T} hours for a trip is inversely proportional to the average speed {s} km/h. At ${s} km/h the trip takes ${rd(D / s, 2)} hours.`, [
        N(`How long does the trip take at ${s2} km/h?`, D / s2, [`{T=k/s}`, `{k=${rd(D / s, 2)}×${s}=${D}}`, `{T=${D}/${s2}=${rd(D / s2, 2)}}`], { unit: "hours" }),
        N(`${pick(NAMES)} drives there at ${s} km/h and back at ${s2} km/h. Find the average speed for the whole journey.`, 2 * D / (D / s + D / s2), [`Total distance = {2×${D}=${2 * D}} km`, `Total time = {${rd(D / s, 2)}+${rd(D / s2, 2)}=${rd(D / s + D / s2, 2)}} hours`, `{${2 * D}÷${rd(D / s + D / s2, 2)}=${rd(2 * D / (D / s + D / s2), 1)}}`], { unit: "km/h", dp: 1 }),
        N(`On another day the trip there is at ${s} km/h. What speed is needed on the way back for an average of ${A} km/h over the whole journey?`, b, [`Total time = {${2 * D}÷${A}=${rd(2 * D / A, 2)}} hours`, `Time left = {${rd(2 * D / A, 2)}-${rd(D / s, 2)}=${rd(D / b, 2)}} hours`, `{${D}÷${rd(D / b, 2)}=${b}}`], { unit: "km/h" })]); }, 1);

  /* ---------- Topic 3 ---------- */
  add(3, "c3squares", "A shortcut for big squares", "Find a rule with algebra, then use it to calculate in your head.", ["psq", "combo", "dops", "ineq2"],
    ["Expand each square, then subtract. Watch the signs in the second bracket.", "Choose {x} so that the two numbers in part b match the rule.", "Use the rule from part a on the left side of the inequality."], () => {
      const a = rnd(2, 9), b = pick([100, 200, 500, 1000]), z = rnd(3, 12), n = 4 * a * z;
      return Q(`Look at the expression {(x+${a})^2-(x-${a})^2}.`, [
        E("Expand and simplify the expression.", `${4 * a}x`, "exp", [`{(x^2+${2 * a}x+${a * a})-(x^2-${2 * a}x+${a * a})}`, `{=x^2+${2 * a}x+${a * a}-x^2+${2 * a}x-${a * a}}`, `{=${4 * a}x}`]),
        N(`Use your answer to evaluate {${b + a}^2-${b - a}^2}.`, 4 * a * b, [`{x=${b}}`, `{${4 * a}×${b}=${4 * a * b}}`]),
        ineq(`Solve {(x+${a})^2-(x-${a})^2>${n}}.`, "x", [z, 0, INF, 0], [`{${4 * a}x>${n}}`, `{x>${z}}`])]); });
  add(3, "c3rect", "A rectangle in disguise", "Factorise to find a side, then use the perimeter to find the size.", ["monic", "lin", "subst", "combo"],
    ["The area is length times width, so factorise the area.", "Add all four sides, then collect like terms.", "Make your expression for the perimeter equal to the number, then solve."], () => {
      const a = rnd(1, 6), b = a + rnd(1, 6), z = rnd(3, 15), p = 4 * z + 2 * (a + b);
      return Q(`A rectangle has an area of {x^2+${a + b}x+${a * b}} cm². Its width is {x+${a}} cm.`, [
        E("Find an expression for the length, in centimetres.", `x+${b}`, "any", [`{x^2+${a + b}x+${a * b}=(x+${a})(x+${b})}`, `The length is {x+${b}}.`]),
        E("Find an expression for the perimeter, in centimetres. Expand and simplify.", `4x+${2 * (a + b)}`, "exp", [`{2(x+${a})+2(x+${b})}`, `{=4x+${2 * (a + b)}}`]),
        N(`The perimeter is ${p} cm. Find {x}.`, z, [`{4x+${2 * (a + b)}=${p}}`, `{4x=${4 * z}}`, `{x=${z}}`], { pre: S8.v("x") + " =" }),
        N("Find the area of the rectangle.", (z + a) * (z + b), [`{(${z}+${a})(${z}+${b})}`, `{=${z + a}×${z + b}}`, `{=${(z + a) * (z + b)}}`], { unit: "cm²" })]); });
  add(3, "c3zoo", "Tickets on a budget", "Two families give two equations. A budget gives an inequality.", ["elimw", "elim2", "ineqw"],
    ["Write one equation for each family, using {a} and {c}.", "If {a} people are adults, the rest of the group are children.", "The number of adults must be a whole number. Which way do you round?"], () => {
      const a = rnd(12, 28), c = rnd(5, a - 4), [p, q, r, s] = pick([[2, 3, 1, 2], [2, 1, 1, 3], [1, 4, 2, 3], [2, 5, 1, 1], [3, 2, 1, 1]]), n = pick([12, 15, 20, 25]), k = rnd(3, n - 3), B = c * n + (a - c) * k + rnd(1, a - c - 1), ad = (x) => `${x} adult${x > 1 ? "s" : ""}`, ch = (x) => `${x} ${x > 1 ? "children" : "child"}`, m = p - r * 1, w = (x, l) => (x === 1 ? l : `${x}${l}`);
      return Q(`Zoo tickets for ${ad(p)} and ${ch(q)} cost ${money(p * a + q * c)}. Tickets for ${ad(r)} and ${ch(s)} cost ${money(r * a + s * c)}. An adult ticket costs $\u2060{a} and a child ticket costs $\u2060{c}.`, [
        pair("Find {a} and {c}.", "ac", [a, c], [`{${w(p, "a")}+${w(q, "c")}=${p * a + q * c}}`, `{${w(r, "a")}+${w(s, "c")}=${r * a + s * c}}`, "Make the number in front of {a} the same in both equations, then subtract.", `{c=${c}} and {a=${a}}`]),
        E(`A group of ${n} people has {x} adults. The rest are children. Write the total cost of their tickets, in dollars, in terms of {x}. Expand and simplify.`, `${a - c}x+${c * n}`, "exp", [`{${a}x+${c}(${n}-x)}`, `{=${a}x+${c * n}-${c}x}`, `{=${a - c}x+${c * n}}`]),
        N(`The group can spend at most ${money(B)}. Find the greatest number of adults in the group.`, k, [`{${a - c}x+${c * n}≤${B}}`, `{${a - c}x≤${B - c * n}}`, `{x≤${B - c * n}/${a - c}}`, `The greatest whole number is ${k}.`], { unit: "adults" })]); });

  /* ---------- Topic 4 ---------- */
  add(4, "c4tower", "A tower from two places", "Exact values, a hidden isosceles triangle and no calculator.", ["exside", "elev", "intun", "simpsurd"],
    ["Find the angles inside triangle ABT. Start with ∠ABT, which is on a straight line.", "What do two equal angles tell you about the sides of a triangle?", "Triangle BCT has a right angle and a 60° angle. Use exact values."], () => {
      const k = rnd(4, 30), d = 2 * k;
      return Q(`TC is a tower on flat ground. From A, the angle of elevation of T is 30°. From B, which is ${d} m closer, it is 60°.`, [
        N("Find ∠ATB.", 30, ["∠ABT = {180-60=120}°", "∠ATB = {180-30-120=30}°"], { unit: "°" }),
        N("Find the length of BT.", d, ["∠ATB = ∠TAB, so triangle ABT is isosceles.", `BT = AB = ${d} m`], { unit: "m" }),
        SU("Find the exact height of the tower.", [[k, 1, 3]], ["sin(60°) = TC ÷ BT", `TC = {${d}×√3/2}`, `= {${k}√3} m`], { unit: "m" }),
        N("Find the distance from A to C.", 3 * k, [`BC = ${d} × cos(60°)`, `BC = {${d}×1/2=${k}} m`, `AC = {${d}+${k}=${3 * k}} m`], { unit: "m" })],
        { fig: geo({ P: { A: [0, 0], B: [2, 0], C: [3, 0], T: [3, 1.732] }, S: ["AC", "CT", "AT", "BT"], on: { B: ["A", "C", "T"] }, L: { AB: `${d} m` }, A: { TAB: "30°", TBC: "60°" }, R: ["TCB"], nm: { B: 270 }, w: 260, kind: "A tower TC, with A, B and C in a line on the ground" }) }); });
  add(4, "c4cone", "A cone cut from a cylinder", "Find what is left, inside and out, in exact form.", ["volc", "volcone", "sacone", "sacyl"],
    ["The cone and the cylinder have the same radius and the same height.", "Use Pythagoras’ Theorem for the slant height.", "The surface that is left has three parts: the base, the curved side of the cylinder, and the curved side of the cone."], () => {
      const [r, h, l] = pick([[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13], [9, 12, 15], [12, 9, 15], [8, 15, 17]]); NO(r * r * h % 3 === 0); const V = r * r * h, A = r * l + 2 * r * h + r * r;
      return Q(`A wooden cylinder has a radius of ${r} cm and a height of ${h} cm. A cone with the same radius and height is cut out of it from the top.`, [
        N("Find the slant height of the cone.", l, [`{l^2=${r}^2+${h}^2=${l * l}}`, `{l=${l}}`], { unit: "cm" }),
        X("Find the exact volume of the wood that is left.", `${2 * V / 3}π`, [`Cylinder = {π×${r}^2×${h}=${V}π}`, `Cone = {1/3×${V}π=${V / 3}π}`, `{${V}π-${V / 3}π=${2 * V / 3}π}`], "cm³"),
        X("Find the exact surface area of the wood that is left.", `${A}π`, [`Base = {π×${r}^2=${r * r}π}`, `Curved side of the cylinder = {2×π×${r}×${h}=${2 * r * h}π}`, `Curved side of the cone = {π×${r}×${l}=${r * l}π}`, `{${r * r}π+${2 * r * h}π+${r * l}π=${A}π}`], "cm²")]); });
  add(4, "c4roll", "From a sector to a cone", "A flat piece of paper is rolled into a party hat.", ["arc", "volcone", "short", "volc"],
    ["When the sector is rolled up, its arc becomes the edge of the base of the cone.", "The radius of the sector becomes the slant height of the cone.", "Find the height with Pythagoras’ Theorem before you find the volume."], () => {
      const [R, r, h] = pick([[5, 3, 4], [5, 4, 3], [10, 6, 8], [10, 8, 6], [15, 9, 12], [15, 12, 9], [20, 12, 16], [25, 15, 20]]), th = 360 * r / R; NO(r * r * h % 3 === 0);
      return Q(`A sector of a circle has a radius of ${R} cm and an angle of ${th}°. Its two straight sides are joined to make a cone.`, [
        X("Find the exact arc length of the sector.", `${2 * r}π`, [`{${th}/360×2×π×${R}}`, `{=${2 * r}π}`], "cm"),
        N("Find the radius of the base of the cone.", r, [`{2×π×r=${2 * r}π}`, `{r=${r}}`], { unit: "cm" }),
        N("Find the height of the cone.", h, [`{h^2=${R}^2-${r}^2=${h * h}}`, `{h=${h}}`], { unit: "cm" }),
        X("Find the exact volume of the cone.", `${r * r * h / 3}π`, [`{1/3×π×${r}^2×${h}}`, `{=${r * r * h / 3}π}`], "cm³")]); });

  /* ---------- Topic 5 ---------- */
  add(5, "c5tan", "A tangent to a circle", "A line touches a circle and makes a triangle with the axes.", ["dist", "perpeq", "cenrad", "triarea"],
    ["The radius is the distance from C to A.", "The gradients of perpendicular lines multiply to −1.", "Write the equation of the tangent. Then find where it crosses each axis."], () => {
      const [dx, dy] = pick([[3, 4], [4, 3]]), h = rnd(-2, 4), k = rnd(-2, 4), p = h + dx, q = k + dy, K = dx * p + dy * q; NO(p > 0 && q > 0 && K > 0 && (h || k)); const a = K / dx, b = K / dy; NO(a <= 14 && b <= 14);
      const lo = Math.min(-2, h - 6), hi = Math.max(Math.ceil(a) + 1, h + 6), ly = Math.min(-2, k - 6), hy = Math.max(Math.ceil(b) + 1, k + 6);
      return Q(`A circle has its centre at C${P2(h, k)} and passes through A${P2(p, q)}. The tangent at A is perpendicular to CA. It meets the {x}-axis at P and the {y}-axis at Q.`, [
        N("Find the radius of the circle.", 5, [`{√((${p}-${nb(h)})^2+(${q}-${nb(k)})^2)}`, `{=√(${dx * dx}+${dy * dy})}`, "{=√25=5}"], { unit: "units" }),
        X("Find the gradient of the tangent.", `-(${dx}/${dy})`, [`Gradient of CA = {${dy}/${dx}}`, `Gradient of the tangent = {-(${dx}/${dy})}`]),
        X("Find the {y}-coordinate of Q.", fr(K, dy), [`{y=-(${dx}/${dy})x+c}`, `{${q}=-(${dx}/${dy})×${p}+c}`, `{c=${q}+${fr(dx * p, dy)}}`, `{c=${fr(K, dy)}}`]),
        X("Find the exact area of triangle OPQ, where O is the origin.", fr(K * K, 2 * dx * dy), [`At P, {y=0}, so {x=${fr(K, dx)}}.`, `Area = {1/2×${fr(K, dx).includes("/") ? `(${fr(K, dx)})` : fr(K, dx)}×${fr(K, dy).includes("/") ? `(${fr(K, dy)})` : fr(K, dy)}}`, `= {${fr(K * K, 2 * dx * dy)}} square units`], "square units")],
        { fig: plot({ x: [lo, hi], y: [ly, hy], eq: 1, circ: [{ h, k, r: 5 }], fns: [{ f: (x) => (K - dx * x) / dy }], pts: [{ p: [h, k], t: "C" }, { p: [p, q], t: "A" }, { p: [a, 0], t: "P" }, { p: [0, b], t: "Q" }] }) }); });
  add(5, "c5meet", "A line through a parabola", "Find where they cross, how far apart, and when they only touch.", ["solfac", "dist", "midp", "discr"],
    ["At the points where they cross, both rules give the same {y}.", "Use the {x}-coordinates in the rule of the line to find the {y}-coordinates.", "The graphs touch once when the quadratic equation has exactly one solution. What does this tell you about the discriminant?"], () => {
      const r = rnd(-3, 2), s = r + pick([2, 4, 6]), m = pick([1, 2, 3]), k = rnd(-4, 5), b = m - r - s, c = k + r * s; NO(b && c && r && s && k); const w = (z) => (z === 1 ? "" : z === -1 ? "-" : z), Y = (x) => m * x + k, z = c - ((b - m) / 2) ** 2; NO(z !== 0); const d = s - r, B = b - m, S = r + s;
      const f = `x^2${b < 0 ? "-" : "+"}${Math.abs(b) === 1 ? "" : Math.abs(b)}x${sg(c)}`, q0 = `x^2${B ? `${B < 0 ? "-" : "+"}${Math.abs(B) === 1 ? "" : Math.abs(B)}x` : ""}${sg(r * s)}`, fc = (u) => `(x${sg(-u)})`;
      return Q(`The parabola {y=${f}} and the line {y=${w(m)}x${sg(k)}} meet at A and B.`, [
        SO("Find the {x}-coordinates of A and B.", [String(r), String(s)], [`{${f}=${w(m)}x${sg(k)}}`, `{${q0}=0}`, `{${fc(r)}${fc(s)}=0}`, `{x=${r}} or {x=${s}}`], { marks: 2 }),
        SU("Find the exact length of AB.", [[d, 1, 1 + m * m]], [`The points are ${P2(r, Y(r))} and ${P2(s, Y(s))}.`, `{√((${s}-${nb(r)})^2+(${Y(s)}-${nb(Y(r))})^2)}`, `{=√(${d * d}+${m * m * d * d})}`, `{=√${d * d * (1 + m * m)}=${rt(d * d * (1 + m * m))}}`], { unit: "units" }),
        PT("Find the midpoint of AB.", S / 2, (Y(r) + Y(s)) / 2, [`{x=(${r}+${nb(s)})/2=${S / 2}}`, `{y=(${Y(r)}+${nb(Y(s))})/2=${(Y(r) + Y(s)) / 2}}`]),
        N(`The line {y=${w(m)}x+k} touches the parabola exactly once. Find {k}.`, z, [`{x^2${B ? `${B < 0 ? "-" : "+"}${Math.abs(B) === 1 ? "" : Math.abs(B)}x` : ""}${sg(c)}-k=0}`, `{b^2-4ac=0}`, `{${nb(B)}^2-4(${c}-k)=0}`, `{${B * B}${sg(-4 * c)}+4k=0}`, `{k=${z}}`], { pre: S8.v("k") + " =" })]); });
  add(5, "c5yard", "The largest yard", "Use a parabola to find the best way to use some fencing.", ["appq", "csq", "solfac", "qtp"],
    ["The fence covers two widths and one length. Write the length using {w}.", "For part b, make the area equal to the number, then factorise.", "The largest area is at the turning point."], () => {
      const k = rnd(4, 15), F = 4 * k, e = rnd(1, k - 1), A = 2 * (k - e) * (k + e), who = pick(NAMES);
      return Q(`${who} builds a rectangular yard against a long wall. The wall is one side, and ${F} m of fencing makes the other three sides. The two sides that meet the wall are {w} m long.`, [
        E("Write the area, {A} m², in terms of {w}. Expand your answer.", `-2w^2+${F}w`, "exp", [`Length = {${F}-2w}`, `{A=w(${F}-2w)}`, `{A=${F}w-2w^2}`], { L: "A" }),
        SO(`Find both values of {w} that give an area of ${A} m².`, [String(k - e), String(k + e)], [`{${F}w-2w^2=${A}}`, `{w^2-${2 * k}w+${A / 2}=0}`, `{(w-${k - e})(w-${k + e})=0}`, `{w=${k - e}} or {w=${k + e}}`], { x: "w", marks: 2 }),
        E("Write your rule for {A} in turning-point form.", `-2(w-${k})^2+${2 * k * k}`, "tp", [`{A=-2(w^2-${2 * k}w)}`, `{A=-2((w-${k})^2-${k * k})}`, `{A=-2(w-${k})^2+${2 * k * k}}`], { L: "A" }),
        N("Find the largest possible area.", 2 * k * k, [`The turning point is (${k}, ${2 * k * k}).`, `The largest area is ${2 * k * k} m².`], { unit: "m²" })], { fig: geo({ P: { A: [0, 0], B: [2.2, 0], C: [2.2, 1], D: [0, 1], X: [-0.35, 1], Y: [2.55, 1] }, F: ["ABCD"], S: ["XY"], L: { DA: "w m", BC: "w m", DC: "wall" }, hide: ["A", "B", "C", "D", "X", "Y"], kind: "A rectangular yard with a wall along one long side" }) }); });

  /* ---------- Topic 6 ---------- */
  add(6, "c6game", "Is the game fair?", "Two draws without replacement, then a condition, then money.", ["without", "cpword", "evx"],
    ["Draw a tree diagram. The numbers on the second branches change.", "“At least one red” leaves out only one outcome.", "Multiply each prize by its probability, then add. Compare this with the price."], () => {
      const r = rnd(3, 6), b = rnd(2, 6), n = r + b, T = n * (n - 1), rr = r * (r - 1), bb = b * (b - 1), one = T - bb, w = pick([5, 10, 12, 20]), ev = rr / T * w; NO(rd(ev, 2) === rd(ev, 6)); const c = pick([1, 2, 3, 4]); NO(Math.abs(c - ev) > 0.2 && c < w && c - ev < 3 && ev - c < 3);
      return Q(`A bag has ${r} red and ${b} blue counters. Two counters are taken out without replacement.`, [
        PB("Find the probability that both counters are red.", rr, T, [`{${r}/${n}×${r - 1}/${n - 1}}`, `{=${rr}/${T}}`, gcd(rr, T) > 1 ? `{=${fr(rr, T)}}` : ""]),
        PB("Find the probability that at least one counter is red.", one, T, [`Pr(both blue) = {${b}/${n}×${b - 1}/${n - 1}=${bb}/${T}}`, `{1-${bb}/${T}=${one}/${T}}`, gcd(one, T) > 1 ? `{=${fr(one, T)}}` : ""]),
        PB("At least one of the counters is red. Find the probability that both are red.", rr, one, ["Divide Pr(both red) by Pr(at least one red).", `{(${rr}/${T})÷(${one}/${T})=${rr}/${one}}`, gcd(rr, one) > 1 ? `{=${fr(rr, one)}}` : ""]),
        N(`A game costs ${money(c)} to play. It pays ${money(w)} if both counters are red, and nothing if they are not. Find the expected prize.`, ev, [`{${fr(rr, T)}×${w}=${rd(ev, 2)}}`], MX),
        SL("Who does the game favour?", ["The player", "The person running the game"], ev > c ? 0 : 1, [`The expected prize is ${money(ev)} and the price is ${money(c)}.`])]); }, 1);
  add(6, "c6shots", "One hit is enough", "How many tries make success almost certain?", ["three", "indep", "cpword", "compl"],
    ["“At least one” is the complement of “none”.", "Exactly one hit can happen in two ways.", "Find the probability of no hits for more and more shots. Stop when it is less than 0.01."], () => {
      const p = pick([0.3, 0.4, 0.5, 0.6, 0.7, 0.8]), q = rd(1 - p, 1), a2 = rd(1 - q * q, 4), one = rd(2 * p * q, 4), c = rd(p * p / a2, 4); let n = 1; while (q ** n >= 0.01) n++;
      return Q(`${pick(NAMES)} hits a target with probability ${p} on each shot. The shots are independent.`, [
        PD("Find the probability of at least one hit in 2 shots.", a2, [`Pr(no hits) = {${q}×${q}=${rd(q * q, 4)}}`, `{1-${rd(q * q, 4)}=${a2}}`]),
        PD("Find the probability of exactly one hit in 2 shots.", one, [`{${p}×${q}+${q}×${p}}`, `{=${one}}`]),
        N("There was at least one hit in 2 shots. Find the probability that both shots hit.", p * p / a2, [`Pr(both hit) = {${p}×${p}=${rd(p * p, 4)}}`, `{${rd(p * p, 4)}÷${a2}=${c}}`], { dp: 3 }),
        N("Find the smallest number of shots for which the probability of at least one hit is more than 0.99.", n, [`The probability of no hits must be less than 0.01.`, `${n - 1} shot${n > 2 ? "s" : ""}: {${q}^${n - 1}=${rd(q ** (n - 1), 5)}}`, `${n} shots: {${q}^${n}=${rd(q ** n, 5)}}`], { unit: "shots" })]); }, 1);
  add(6, "c6data", "The missing values", "Work backwards from the mean, the median, the mode and the range.", ["mmm", "rnge", "fivenum", "lin"],
    ["The range tells you the largest value.", "The mean tells you the total of all five values.", "When a sixth value joins, find the new total first."], () => {
      const a = rnd(2, 12), m = a + rnd(2, 6), e = m + rnd(5, 14), x = rnd(m + 1, e - 1), T = 2 * a + m + x + e; NO(T % 5 === 0); const M = T / 5, M2 = M + pick([-1, 1, 2]), z = 6 * M2 - T; NO(z > 0 && z !== x && z !== e); const S = [a, a, m, x, e, z].sort((u, v) => u - v);
      return Q(`Five whole numbers are in order. The two smallest numbers are both ${a}. The median is ${m}, the range is ${e - a} and the mean is ${M}.`, [
        N("Find the largest number.", e, [`{${a}+${e - a}=${e}}`]),
        N("Find the fourth number.", x, [`Total = {5×${M}=${T}}`, `{${T}-${a}-${a}-${m}-${e}=${x}}`]),
        N(`A sixth number is added and the mean becomes ${M2}. Find the sixth number.`, z, [`New total = {6×${M2}=${6 * M2}}`, `{${6 * M2}-${T}=${z}}`]),
        N("Find the median of all six numbers.", (S[2] + S[3]) / 2, [`In order: ${S.join(", ")}`, `{(${S[2]}+${S[3]})/2=${(S[2] + S[3]) / 2}}`])]); }, 1);

  /* ---------- Topic 7 ---------- */
  add(7, "c7poly", "Diagonals in a regular polygon", "Three lessons of angle facts in one diagram.", ["regpol", "conisos", "intsum", "extang"],
    ["Find the size of each interior angle first.", "Two sides of triangle ABC are sides of the regular polygon. What kind of triangle is it?", "∠BCD is an interior angle, and AC splits it into two parts. For the last part, look for exterior angles."], () => {
      const n = pick([5, 6, 8, 9, 10, 12]), I = 180 - 360 / n, c = 180 / n, nm = "ABCDEFGHIJKL".slice(0, n), P = {}; [...nm].forEach((x, i) => { const u = (90 + 180 / n + 360 * (i - 1) / n - 180 / n) * RAD; P[x] = [Math.cos(u), Math.sin(u)]; }); const nam = { 5: "pentagon", 6: "hexagon", 8: "octagon", 9: "nonagon", 10: "decagon", 12: "dodecagon" }[n];
      return Q(`${nm} is a regular ${nam}. The diagonal AC is drawn.`, [
        N("Find ∠ABC.", I, [`Angle sum = {(${n}-2)×180=${(n - 2) * 180}}°`, `{${(n - 2) * 180}÷${n}=${I}}`], { unit: "°" }),
        N("Find ∠BCA.", c, ["AB = BC, so triangle ABC is isosceles.", `{(180-${I})÷2=${c}}`], { unit: "°" }),
        N("Find ∠ACD.", I - c, [`∠BCD = ${I}°`, `{${I}-${c}=${I - c}}`], { unit: "°" }),
        N("The sides AB and DC are extended until they meet at Z. Find ∠BZC.", 180 - 720 / n, [`∠ZBC = ∠ZCB = {180-${I}=${360 / n}}°`, `{180-${360 / n}-${360 / n}=${180 - 720 / n}}`], { unit: "°" })],
        { fig: geo({ P, F: [nm], S: ["AC"], h: 190, w: 190, kind: `A regular ${nam} with the diagonal AC` }) }); });
  add(7, "c7alt", "Triangles inside a triangle", "One extra line makes three similar triangles.", ["simalt", "simtest", "simpsurd", "short"],
    ["Triangles ADC and CDB have the same angles. Match the sides in order.", "Triangle ADC has a right angle at D.", "AB is the base of the large triangle and CD is its height."], () => {
      const k = pick([1, 2, 3]), [a, b] = pick([[1, 2], [2, 3], [1, 3], [3, 4], [2, 1], [3, 2], [3, 1], [4, 3]]), p = a * a * k, q = b * b * k, h = a * b * k; NO(p + q < 60 && h > 1); const r = a * k; NO(p > 1 && q > 1);
      return Q(`Triangle ABC has a right angle at C. D is on AB, and CD is perpendicular to AB. AD = ${p} cm and DB = ${q} cm.`, [
        SL("Which test shows that triangles ADC and CDB are similar?", ["AA", "SAS", "SSS"], 0, ["∠ADC = ∠CDB = 90°", "∠CAD = {90}° − ∠ACD = ∠BCD", "Two pairs of angles are equal."]),
        N("Find the length of CD.", h, ["CD ÷ AD = DB ÷ CD", `CD<sup>2</sup> = {${p}×${q}=${p * q}}`, `CD = ${h} cm`], { unit: "cm" }),
        SU("Find the exact length of AC.", [[r, 1, a * a + b * b]], [`AC<sup>2</sup> = {${p}^2+${h}^2=${p * p + h * h}}`, `AC = {√${p * p + h * h}=${rt(p * p + h * h)}}`], { unit: "cm" }),
        N("Find the area of triangle ABC.", (p + q) * h / 2, [`AB = {${p}+${q}=${p + q}} cm`, `{1/2×${p + q}×${h}=${(p + q) * h / 2}}`], { unit: "cm²" })],
        { fig: geo({ P: { A: [0, 0], B: [p + q, 0], D: [p, 0], C: [p, h] }, F: ["ABC"], S: ["CD"], on: { D: ["A", "B", "C"] }, L: {}, R: ["ACB", "CDB"], nm: { D: 270 }, w: 240, kind: `Triangle ABC with CD drawn to AB. AD = ${p} cm, DB = ${q} cm` }) }); });
  add(7, "c7trap", "Crossing diagonals", "Similar triangles, a scale factor and four areas.", ["simover", "simtest", "usesf", "parang"],
    ["AB is parallel to DC, so look for equal alternate angles.", "Areas are multiplied by the square of the scale factor.", "Triangles AXB and AXD have the same height from A, so compare their bases XB and XD."], () => {
      const k = pick([2, 3, 1.5, 2.5]), a = 2 * rnd(2, 6), x = 2 * rnd(2, 6), S = 4 * rnd(2, 9), b = a * k; NO(x > a / (1 + k) && x < a + 4);
      return Q(`ABCD is a trapezium with AB parallel to DC. AB = ${a} cm and DC = ${b} cm. The diagonals AC and BD cross at X. AX = ${x} cm, and the area of triangle AXB is ${S} cm².`, [
        SL("Which test shows that triangles AXB and CXD are similar?", ["AA", "SAS", "SSS"], 0, ["∠XAB = ∠XCD (alternate angles, AB ∥ DC)", "∠AXB = ∠CXD (vertically opposite)", "Two pairs of angles are equal."]),
        N("Find the length of CX.", x * k, [`Scale factor = {${b}÷${a}=${k}}`, `{${x}×${k}=${x * k}}`], { unit: "cm" }),
        N("Find the area of triangle CXD.", S * k * k, [`{${S}×${k}^2=${S * k * k}}`], { unit: "cm²" }),
        N("Find the area of triangle AXD.", S * k, [`XD = {${k}} × XB, and the two triangles have the same height from A.`, `{${S}×${k}=${S * k}}`], { unit: "cm²" }),
        N("Find the area of the trapezium.", S * (1 + k) ** 2, [`Triangle BXC has the same area as triangle AXD.`, `{${S}+${S * k * k}+${S * k}+${S * k}=${S * (1 + k) ** 2}}`], { unit: "cm²" })],
        { fig: (() => { const A = [1.1, 1.7], B = [1.1 + 2.6 / k, 1.7], C = [2.6, 0], D = [0, 0], u = 1 / (1 + k); return geo({ P: { A, B, C, D, X: [A[0] + (C[0] - A[0]) * u, 1.7 * (1 - u)] }, F: ["ABCD"], S: ["AC", "BD"], on: { X: ["A", "B", "C", "D"] }, V: { AB: 1, DC: 1 }, kind: "Trapezium ABCD with diagonals that cross at X" }); })() }); });

  (typeof window !== "undefined" ? window : globalThis).CHALLENGES = L; if (typeof module !== "undefined" && module.exports) module.exports = L;
})();
