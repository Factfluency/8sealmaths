/* Added in Release 11: hints, the to do list and progress on the home page, search, today's review, the ALT revision plan,
   board view, find the mistake, challenge problems, reporting a problem, and the next lesson button.
   js/app.js calls S8.extra once and puts these pieces into its pages. Everything is saved on the student's device only. */
S8.extra = function (K) {
  "use strict";
  const { $, $$, app, over, load, save, list, page, go, esc, me, begin, beginExam, build, forSkill, skillPct, skillsOf, lessonName, hashOf, altOf, readHw, hwAll, hwId, dueTxt, padOf, keyFace, seen, ask, solHTML, previewPart, copyTxt, fullLink, sumM, marksTxt, scored, store, pct, KEYNAME, TYPE, IN_FRAME, now } = K;
  const { SKILLS, LEARN, make, makeSet, markAll, unreadable, plain, lines } = S8, RELEASE = "13", ALL = Object.keys(LEARN), DAY = 864e5, ABC = "ABCDEFGH";
  const lesOf = (s) => `${SKILLS[s].topic}.${SKILLS[s].lesson}`, know = (s) => LEARN[lesOf(s)].know.find((k) => k.skill === s), some = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
  const obj = (k) => { const x = load(k, {}); return x && typeof x === "object" && !Array.isArray(x) ? x : {}; };
  /* days are counted from midnight on this device */
  const dayNo = (t = Date.now()) => { const d = new Date(t); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY); }, iso = (n) => new Date(n * DAY).toISOString().slice(0, 10), noOf = (s) => Math.round(Date.parse(s + "T00:00Z") / DAY), isDate = (s) => /^\d{4}-\d\d-\d\d$/.test(s || "") && !isNaN(Date.parse(s + "T00:00Z"));
  const dayTxt = (n) => new Date(n * DAY).toLocaleDateString("en-AU", { timeZone: "UTC", weekday: "long", day: "numeric", month: "long" }), gapTxt = (n) => (n === 1 ? "1 day" : n >= 14 ? some(Math.round(n / 7), "week") : `${n} days`);

  /* ---------- hints: the key rule, then the working one line at a time. The line with the answer is never shown. There are none in homework ---------- */
  const rows = (el) => [...el.children].flatMap((c) => { if (!c.classList.contains("eqs")) return [[c]]; const L = [...c.children], out = []; if (c.classList.contains("long")) return L.slice(1).map((x, i) => (i ? [x] : [L[0], x])); for (let i = 0; i < L.length; i += 2) out.push([L[i], L[i + 1]]); return out; });
  const tail = (h) => plain(h).replace(/\s+/g, "").replace(/[.,]$/, "");
  /* the lines that can be shown: all of those before the first line that ends with the answer, and never the last line */
  function linesFor(p) {
    if (!p.sol || ["txt", "fill", "draw"].includes(p.kind)) return { el: null, L: [] }; const el = document.createElement("div"); el.innerHTML = lines(p.sol); const L = rows(el), A = [p.right, p.alt, p.unit && String(p.right).replace(p.unit, ""), String(p.right).split("=").pop()].filter(Boolean).map(tail).filter(Boolean);
    let n = L.length - 1; L.some((r, i) => { const z = tail(r.map((x) => x.innerHTML).join(" ")); if (i < n && A.some((a) => z.endsWith(a) && !/[\d./√]$/.test(z.slice(0, z.length - a.length)))) { n = i; return true; } return false; }); return { el, L, n: Math.max(0, n) };
  }
  const homework = (set) => !!set.hw && !set.sub, usedOf = (set, i) => (set.hints || {})[i] || {}, helped = (set, i) => !!(set && Object.keys(usedOf(set, i)).length);
  function hintIn(q, k, used) {
    const p = q.parts[k], { el, L, n } = linesFor(p), steps = n, shown = Math.min(used[k] || 0, steps), rule = used.r === k; let h = "";
    if (rule) h += `<div class="sol help"><b class="h">Hint: the key rule</b>${know(q.skill).rule.map((r) => `<p>${r}</p>`).join("")}</div>`;
    if (shown) { L.forEach((r, i) => { if (i >= shown) r.forEach((x) => { x.hidden = true; }); }); h += `<div class="sol help"><b class="h">Working so far</b>${el.innerHTML}</div>`; }
    const left = used.r === undefined || shown < steps; return h + (left ? `<button class="txtb hintb" data-hint="${k}">${used.r === undefined ? "Give me a hint" : shown ? "Show the next step" : "Show the first step"}</button>` : `<p class="hnote">No more hints. Try to finish it from here.</p>`);
  }
  const hintBox = (q, k) => { const { set } = now(); return know(q.skill) && !homework(set) ? `<div class="hint" id="hp${k}">${hintIn(q, k, usedOf(set, set.i))}</div>` : ""; };
  function hint(k) {
    const { set, Q } = now(), q = Q[set.i], all = (set.hints = set.hints || {}), u = (all[set.i] = all[set.i] || {}); if (u.r === undefined) u.r = k; else u[k] = (u[k] || 0) + 1; store();
    q.parts.forEach((p, j) => { const b = $("#hp" + j); if (b) b.innerHTML = hintIn(q, j, u); }); const b = $(`[data-hint="${k}"]`) || $("#hp" + k); if (b.focus) b.focus({ preventScroll: true });
  }
  const withHints = (s) => { const n = forSkill(s).filter((r) => r.h).length; return n ? `, ${n} with hints` : ""; };

  /* ---------- progress on the home page ---------- */
  const tried = (id) => LEARN[id].skills.filter((s) => forSkill(s).length).length;
  const topicNote = (t) => { const L = ALL.filter((id) => id.split(".")[0] === String(t)), n = L.filter(tried).length; return n ? `<small>${n} of ${L.length} lessons started</small>` : ""; };
  const lessonNote = (id) => { const n = LEARN[id].skills.length, d = tried(id); return `<span class="lprog ${d === n ? "done" : ""}"><span class="bar"><i style="width:${100 * d / n}%"></i></span><small>${d === n ? "All tried" : d ? `${d} of ${n} skills` : "Not started"}</small></span>`; };
  /* homework shows on the home page once its link has been opened on this device */
  function saw(id, h) { const A = obj("hws"); A[id] = { h: h.hash, at: A[id] ? A[id].at : Date.now() }; save("hws", Object.fromEntries(Object.entries(A).sort((a, b) => b[1].at - a[1].at).slice(0, 30))); }
  function hwRows() {
    const A = obj("hws"), B = hwAll(), T = dayNo(); Object.entries(B).forEach(([id, s]) => { if (!A[id] && s.hw && s.hw.hash) A[id] = { h: s.hw.hash, at: s.at || 0 }; });
    return Object.entries(A).filter(([, x]) => x && !x.off && typeof x.h === "string").map(([id, x]) => {
      const h = readHw(x.h), s = B[id]; if (!h) return null; const due = h.due ? noOf(h.due) : null, late = due !== null && due < T, end = s && s.done;
      if (s && s.handed && dayNo(s.handed) < T - 2) return null; if (due !== null && due < T - 21) return null; if (due === null && dayNo(x.at) < T - 42) return null;
      const when = due === null ? "" : due === T ? "Due today. " : due === T + 1 ? "Due tomorrow. " : late ? `Was due ${dayTxt(due)}. ` : `Due ${dayTxt(due)}. `, how = !s ? "Not started." : !end ? `You are up to question ${s.i + 1} of ${s.items.length}.` : s.handed ? "Finished. You have opened the hand in form." : "Finished, but not handed in yet.";
      return { due: due === null ? 1e9 : due, row: `<div class="hwrow"><span><b>Homework: ${esc(h.title)}</b><small class="${late && !end ? "late" : ""}">${when}${how}</small><button class="txtb tiny" data-hwoff="${esc(id)}">Remove from this list</button></span><button class="prac" data-go="${esc(x.h)}">${!s ? "Start" : end ? "Open" : "Keep going"}</button></div>` };
    }).filter(Boolean).sort((a, b) => a.due - b.due).slice(0, 6).map((x) => x.row);
  }
  const row = (b, small, btn) => `<div class="hwrow"><span><b>${b}</b><small>${small}</small></span>${btn}</div>`;
  function carryOn() {
    const R = list("results").filter((r) => SKILLS[r.s]), z = R[R.length - 1]; if (!z) return ""; let id = lesOf(z.s), n = LEARN[id].skills.length, d = tried(id);
    if (d === n) { const j = ALL.indexOf(id) + 1; id = ALL[j]; if (!id || tried(id)) return ""; n = LEARN[id].skills.length; d = 0; }
    return row(`Lesson ${id}: ${lessonName(id)}`, d ? `Carry on. You have tried ${d} of ${n} skills.` : "This lesson is next.", `<button class="prac" data-go="#lesson-${id}">Open</button>`);
  }
  /* a reminder to save a copy of the scores: four weeks after the first score or the last copy. Safari can delete what a site has saved after
     7 days with no visit, so on iPhones, iPads and Macs with Safari it is one week, and there is a warning in the week before each holiday */
  const UA = navigator.userAgent, APPLE = /iPhone|iPad|iPod/.test(UA) || (/Macintosh/.test(UA) && (navigator.maxTouchPoints > 1 || (/Safari\//.test(UA) && !/Chrome|Chromium|Edg|Firefox/.test(UA))));
  function saveRow() {
    const R = list("results"), b = obj("bk"), T = dayNo(), last = R.length ? R[R.length - 1].d : 0; if (!R.length || last <= (b.at || 0)) return "";
    const end = APPLE && R.length >= 5 ? HOLIDAYS.map(noOf).find((d) => d >= T && d - T < 7) : undefined, soon = end !== undefined && dayNo(b.at || 0) < end - 6 && dayNo(b.no || 0) < end - 6, gap = APPLE ? 7 : 28, from = Math.max(b.at || 0, b.no || 0, R[0].d);
    if (!soon && (R.length < (APPLE ? 10 : 20) || Date.now() - from < gap * DAY)) return "";
    const why = soon ? `School holidays start after ${dayTxt(end)}. Safari can delete your scores if you do not open this site for 7 days.` : APPLE ? "Safari can delete your scores if you do not open this site for 7 days." : "Your scores are only in this browser.";
    return `<div class="hwrow"><span><b>Save a copy of your scores${soon ? " before the holidays" : ""}</b><small>${why} ${b.at ? `You last saved a copy on ${dayTxt(dayNo(b.at))}.` : "You have not saved a copy yet."}</small><button class="txtb tiny" data-bkno>${soon ? "Not now" : `Remind me in ${APPLE ? "1 week" : "4 weeks"}`}</button></span><button class="prac" data-bkgo>Save</button></div>`;
  }
  const saveNote = () => (APPLE ? `<p style="margin-top:0"><b>Safari can delete your scores if you do not open this site for 7 days.</b> Save a copy each week and before every holiday.</p>` : "");
  function todo(s) {
    const L = []; [...Object.keys(S8.ALT).map((t) => `alt-${t}`), "exam"].forEach((id) => { const a = K.altOpen(id); if (a) L.push(row(`Finish your ${K.altName(id)}`, K.altWhere(a), `<button class="prac" data-altgo="${id}">${a.done ? "Mark it" : "Keep going"}</button>`)); });
    if (s && !s.done && !(s.hw && !s.sub) && !(s.exam && !s.sub)) L.push(row(`Finish your last set`, `${s.title}. You are up to question ${s.i + 1} of ${s.items.length}.`, `<button class="prac" data-go="#quiz">Keep going</button>`));
    L.push(...hwRows(), ...planRows(), s && s.catch && !s.done ? "" : K.catchRow()); if (dueNow().length && obj("rev").d !== dayNo()) L.push(row("Today’s review", `${some(dueNow().slice(0, 4).length, "question")} from earlier lessons, so you do not forget them.`, `<button class="prac" data-review-go>Start</button>`));
    if (!s || s.done) L.push(carryOn()); L.push(saveRow()); const H = L.filter(Boolean); return H.length ? `<section class="card todo" aria-label="To do"><h2>To do</h2>${H.join("")}</section>` : "";
  }

  /* ---------- search ---------- */
  const ALSO = { indices: "exponent", index: "exponent", indicies: "exponent", power: "exponent", powers: "exponent", sohcahtoa: "trig", trig: "trig", trigonometry: "trig", average: "mean", factorize: "factoris", factorise: "factoris", factoring: "factoris", hcf: "hcf", dops: "difference of two squares", pythag: "pythagor", parabola: "parabola", quadratics: "quadratic", "straight line": "y = mx", slope: "gradient", probabilities: "probability", percent: "percentage", "standard form": "scientific notation", wages: "wages", mapping: "mapping", histogram: "histogram", equations: "equation", graphs: "graph", angles: "angle", circles: "circle", triangles: "triangle" };
  let index = null;
  const searchBox = () => `<div class="srch"><label for="find">Find a skill or lesson</label><input id="find" type="search" autocomplete="off" placeholder="Such as surds, box plot or indices"><div id="found" aria-live="polite"></div></div>`;
  function search(q) {
    const out = $("#found"), box = $("#topics"), t = q.trim().toLowerCase(); if (t.length < 2) { out.innerHTML = ""; box.hidden = false; return; }
    if (!index) index = Object.values(SKILLS).map((s) => { const k = know(s.id); return { s, n: plain(s.name).toLowerCase(), l: `${lessonName(lesOf(s.id))}`.toLowerCase(), d: `${plain(s.does)} ${k ? k.rule.map(plain).join(" ") : ""}`.toLowerCase() }; });
    const stem = (w) => (w.length > 4 ? w.replace(/(?:ing|es|s)$/, "") : w), score = (L) => (x) => { let z = 0; for (const w of L) { const v = x.n.includes(w) ? 8 : x.l.includes(w) ? 4 : x.d.includes(w) ? 1 : 0; if (!v) return 0; z += v; } return z / L.length; };
    const A = score(t.split(/\s+/).map(stem)), B = ALSO[t] ? score([ALSO[t]]) : () => 0; let R = index.map((x) => [Math.max(A(x), B(x)), x.s]).filter((r) => r[0] > 0).sort((a, b) => b[0] - a[0]); if (R.length && R[0][0] >= 4) R = R.filter((r) => r[0] >= 4);
    box.hidden = true; out.innerHTML = R.length ? `<p class="lead" style="margin:10px 0 6px">${R.length > 12 ? `The first 12 of ${R.length} skills found.` : `${some(R.length, "skill")} found.`}</p><div class="card found">${R.slice(0, 12).map(([, s]) => `<button class="lrow on" data-skill="${s.id}"><span class="t">${s.name}<br><small>Lesson ${lesOf(s.id)}: ${lessonName(lesOf(s.id))}</small></span><span class="pill y">Open</span></button>`).join("")}</div>` : `<p class="lead" style="margin:10px 0 6px">No skill found for “${esc(q.trim())}”. Try another word.</p>`;
  }
  const wireHome = () => { const f = $("#find"); if (f) f.oninput = () => search(f.value); };
  /* open a lesson with one skill already open */
  function openSkill(s) { go("#lesson-" + lesOf(s)); setTimeout(() => { const d = $("#learn-" + s); if (d) { d.open = true; d.parentElement.scrollIntoView({ block: "start" }); } }, 60); }

  /* ---------- today's review: a skill comes back sooner after a mistake, and later each time it is right ---------- */
  function schedule(s) {
    const D = {}; forSkill(s).forEach((r) => { const k = dayNo(r.d); (D[k] = D[k] || [0, 0])[0] += r.m; D[k][1] += r.of; }); let gap = 0, last = 0;
    Object.keys(D).map(Number).sort((a, b) => a - b).forEach((k) => { const good = D[k][0] / D[k][1] >= 0.8; gap = good ? Math.min(64, gap ? gap * 2 : 4) : 2; last = k; }); return last ? { gap, last, due: last + gap } : null;
  }
  function dueNow() { const T = dayNo(), S = [...new Set(list("results").map((r) => r.s))].filter((s) => SKILLS[s]); return S.map((s) => ({ s, ...schedule(s) })).filter((x) => x.due <= T).sort((a, b) => (T - b.last) / b.gap - (T - a.last) / a.gap); }
  function startReview() {
    const S = dueNow().slice(0, 4).map((x) => x.s); if (!S.length) return go("#home"); const seenQ = new Set(), qs = S.map((s) => makeSet([s], SKILLS[s].sa.length ? "sa" : "mc", 1, seenQ)[0]).sort((a, b) => (b.mode === "sa") - (a.mode === "sa"));
    save("rev", { d: dayNo() }); begin({ lesson: K.placeOf(qs), skills: S, title: "Today’s review", home: true, rev: true }, qs);
  }
  /* shown on the results page of a finished set */
  function afterSet(set) {
    if (set.plan && set.done) planDone(set.plan); if (set.catch && set.done && !set.sub) return K.catchDone(set); if (!set.rev || !set.items.every((x, i) => scored(set.res[i]))) return "";
    return `<h2 class="sec">When you will see these skills again</h2><div class="card">${[...new Set(set.items.map((x) => x[0]))].map((s) => { const x = schedule(s); return `<div class="srow"><div class="h"><b>${SKILLS[s].name}</b><span>${x ? `in ${gapTxt(x.gap)}` : ""}</span></div></div>`; }).join("")}</div>`;
  }

  /* ---------- the ALT revision plan: weakest skills first, a little each day, then a practice ALT on the last day ---------- */
  const plans = () => obj("plan");
  function makePlan(id, date, weekend) {
    const T = dayNo(), end = noOf(date), all = []; for (let d = T; d < end; d++) all.push(d); const D = weekend ? all : all.filter((d) => ![0, 6].includes(new Date(d * DAY).getUTCDay())), use = D.length ? D : all;
    const test = use.length > 2 ? use[use.length - 1] : null, study = test === null ? use : use.slice(0, -1), rank = (s) => { const p = skillPct(s); return p === null ? 60 : p; };
    const S = S8.shuffle(skillsOf(id)).sort((a, b) => rank(a) - rank(b)), per = Math.min(6, Math.max(2, Math.ceil(S.length / study.length))), days = study.map((d, i) => { const L = S.slice(i * per, i * per + per); return L.length ? { d: iso(d), k: "skills", s: L } : { d: iso(d), k: i % 2 ? "mixed" : "weak" }; });
    if (test !== null) days.push({ d: iso(test), k: "alt" }); return { date, weekend: !!weekend, days, left: S.slice(study.length * per).length };
  }
  const WHAT = { skills: (x) => x.s.map((s) => SKILLS[s].name).join(", "), weak: () => "My weakest skills", mixed: () => "Mixed revision", alt: () => "A full practice ALT" };
  const good = (P) => P && isDate(P.date) && Array.isArray(P.days) && P.days.every((x) => isDate(x.d) && WHAT[x.k] && (x.k !== "skills" || (Array.isArray(x.s) && x.s.every((s) => SKILLS[s]))));
  const planRows = () => Object.entries(plans()).filter(([id, P]) => altOf(id) && good(P) && noOf(P.date) > dayNo()).map(([id, P]) => { const x = P.days.find((z) => z.d === iso(dayNo())), n = noOf(P.date) - dayNo(); return x && !x.done ? row(`Revise for ALT ${id.slice(4)}`, `${n === 1 ? "Your ALT is tomorrow." : `${n} days to go.`} Today: ${WHAT[x.k](x)}.`, `<button class="prac" data-plan="${id}" data-day="${x.d}">Start</button>`) : ""; });
  function planCard(id) {
    const P = plans()[id], T = dayNo(), on = good(P) && noOf(P.date) > T, n = id.slice(4);
    const form = `<label class="fld"><span>Date of your ALT</span><input type="date" id="pldate" min="${iso(T + 1)}" value="${on ? P.date : ""}"></label><label class="tick" style="border:0"><input type="checkbox" id="plwk" ${!on || P.weekend ? "checked" : ""}><span>Include weekends</span></label><div class="warn" id="plw" role="alert" hidden></div><button class="go" id="plmake" style="margin-top:8px">${on ? "Make a new plan" : "Make my plan"}</button>`;
    if (!on) return `<h2 class="sec">Revision plan<small>Shares the skills over the days you have left, with your weakest skills first.</small></h2><div class="card hwf">${form}</div>`;
    const done = P.days.filter((x) => x.done).length;
    return `<h2 class="sec">Revision plan<small>ALT ${n} is on ${dayTxt(noOf(P.date))}. ${done} of ${some(P.days.length, "day")} done.</small></h2><div class="card">${P.left ? `<p class="hnote" style="margin-top:0">There is not enough time for every skill, so your ${P.left} strongest skills are left out.</p>` : ""}${P.days.map((x) => { const d = noOf(x.d); return `<div class="hwrow ${d === T ? "nowrow" : ""}"><span><b>${d === T ? "Today" : dayTxt(d)}</b><small>${WHAT[x.k](x)}</small></span>${x.done ? `<span class="pill g">Done</span>` : d > T ? `<button class="txtb" data-plan="${id}" data-day="${x.d}">Do it early</button>` : `<button class="prac" data-plan="${id}" data-day="${x.d}">${d < T ? "Catch up" : "Start"}</button>`}</div>`; }).join("")}<details class="chg"><summary>Change the date</summary>${form}<button class="txtb" id="plno">Remove this plan</button></details></div>`;
  }
  function wirePlan(id) {
    const b = $("#plmake"); if (!b) return; const again = () => { const y = window.scrollY; go(hashOf(id)); window.scrollTo(0, y); };
    b.onclick = () => { const v = $("#pldate").value, w = $("#plw"); if (!isDate(v) || noOf(v) <= dayNo()) { w.textContent = "Choose a date after today."; w.hidden = false; return; } if (noOf(v) > dayNo() + 120) { w.textContent = "Choose a date in the next 4 months."; w.hidden = false; return; } const P = plans(); P[id] = makePlan(id, v, $("#plwk").checked); save("plan", P); again(); };
    const x = $("#plno"); if (x) x.onclick = () => { const P = plans(); delete P[id]; save("plan", P); again(); };
  }
  function startPlan(id, day) {
    const P = plans()[id], x = good(P) && P.days.find((z) => z.d === day); if (!x) return; const n = id.slice(4);
    if (x.k === "alt") return beginExam(id, { plan: { id, day } });
    let qs; if (x.k === "skills") { const seenQ = new Set(); qs = ["sa", "mc"].flatMap((m) => x.s.filter((s) => SKILLS[s][m].length).flatMap((s) => makeSet([s], m, 1, seenQ))); } else { const S = x.k === "mixed" ? skillsOf(id) : [...skillsOf(id)].sort((a, b) => (skillPct(a) === null ? -1 : skillPct(a)) - (skillPct(b) === null ? -1 : skillPct(b))).slice(0, 5); qs = build(S, "mix", 10); }
    begin({ lesson: id, skills: [...new Set(qs.map((q) => q.skill))], title: `ALT ${n} revision plan`, plan: { id, day } }, qs);
  }
  function planDone({ id, day }) { const P = plans(), x = good(P[id]) && P[id].days.find((z) => z.d === day); if (x && !x.done) { x.done = true; save("plan", P); } }

  /* ---------- the next lesson ---------- */
  function nextLesson(id) {
    const L = COURSE.flatMap((t) => [...ALL.filter((x) => x.split(".")[0] === String(t.n)), ...(S8.ALT[t.n] ? [`alt-${t.n}`] : [])]), i = L.indexOf(id), z = L[i + 1], nm = (x) => (altOf(x) ? altOf(x).name : `Lesson ${x}: ${lessonName(x)}`); if (i < 0) return "";
    return `<nav class="nextl" aria-label="Next lesson"><button class="go" data-go="${z ? hashOf(z) : "#exam"}"><small>Next</small>${z ? nm(z) : EXAM.name}</button>${i ? `<button class="txtb" data-go="${hashOf(L[i - 1])}">Back to ${nm(L[i - 1])}</button>` : ""}</nav>`;
  }

  /* ---------- report a problem: copies what the student saw, to send to the teacher. The site sends nothing ---------- */
  const reportLink = (i) => `<button class="txtb rep" data-report="${i}">Report a problem with this question</button>`;
  function report(i) {
    const { set, Q } = now(), q = Q[i], from = document.activeElement, shut = homework(set) && !set.res[i], link = fullLink(`#${shut ? "question" : "check"}-${q.type}.${q.seed.toString(36)}`), WH = ["The answer looks wrong", "My answer should be marked correct", "The question is not clear", "The diagram or layout looks wrong", "Something else"];
    const A = q.parts.map((p, k) => { const a = (set.ans[i] || [])[k], said = a === undefined || a === "" ? "no answer" : p.kind === "mc" ? `${ABC[a]}: ${plain(p.opts[a].t)}` : p.kind === "sel" ? plain(p.opts[a]) : ["draw", "fill"].includes(p.kind) ? "drawn or filled in" : String(a); return `${p.label ? `Part ${p.label}: ` : ""}${said}${set.res[i] && set.res[i][k].m !== null ? ` (${set.res[i][k].m} out of ${p.marks})` : ""}`; });
    const who = me().t && me().t !== "Other" ? me().t : "your teacher";
    const text = () => [`Problem with a question on 8 SEAL Maths`, `Problem: ${WH[+$("#rpw").value]}`, $("#rpn").value.trim() && `Note: ${$("#rpn").value.trim()}`, `Lesson ${lesOf(q.skill)}, ${plain(SKILLS[q.skill].name)}`, `My answer: ${A.join("; ")}`, `See the question: ${link}`, `Release ${RELEASE}, question ${q.type}`].filter(Boolean).join("\n");
    over.innerHTML = `<div class="shade"><div class="sheet" role="dialog" aria-modal="true" aria-label="Report a problem"><h2>Report a problem</h2><label class="fld"><span>What is wrong?</span><select id="rpw">${WH.map((w, j) => `<option value="${j}">${w}</option>`).join("")}</select></label><label class="fld"><span>Anything else? (if you want)</span><input id="rpn" maxlength="200" autocomplete="off"></label><label class="fld"><span>What gets copied</span><textarea id="rpt" readonly rows="6"></textarea></label><p class="hnote" id="rpm" role="status">Copy this, then paste it in a Teams message to ${who}.</p><div class="acts"><button class="go line" data-x>Close</button><button class="go" id="rpc">Copy</button></div></div></div>`;
    const fill = () => { $("#rpt").value = text(); }, close = () => { over.innerHTML = ""; document.removeEventListener("keydown", esc1); if (from && from.isConnected) from.focus(); }, esc1 = (e) => { if (e.key === "Escape") close(); }; document.addEventListener("keydown", esc1); fill(); $("#rpw").onchange = fill; $("#rpn").oninput = fill; $("#rpw").focus(); over.onchange = null;
    $("#rpc").onclick = async () => { $("#rpm").textContent = await copyTxt(text(), $("#rpt")) ? `Copied. Now open Teams and send it in a message to ${who}.` : `Copying is blocked here. Select the text to copy it, then send it to ${who} on Teams.`; };
    over.onclick = (e) => { if (e.target.closest("[data-x]") || e.target.classList.contains("shade")) close(); };
  }
  /* the page that a report links to: the same question with its answer */
  function checkPage(type, seed) {
    const q = TYPE[type] && make(TYPE[type], type, seed), shut = q && K.sealed(type, seed); if (shut) return go(`#question-${type}.${seed.toString(36)}`); if (!q) return page(`<h1 class="page">This link does not work</h1><button class="go navy" data-go="#home">Go to the home page</button>`);
    page(`<button class="back" data-go="#lesson-${lesOf(q.skill)}">‹ Lesson ${lesOf(q.skill)}</button><h1 class="page">Check a question</h1><p class="lead">${SKILLS[q.skill].name}. Question ${type}.</p><div class="qcard"><div class="qhead"><span class="pill ${q.mode === "sa" ? "y" : "n"}">${q.mode === "sa" ? "No calculator" : "Calculator allowed"}</span><span class="mk">${marksTxt(q.marks)}</span></div><div class="stem">${q.stim}</div>${q.fig}${q.parts.map((p) => previewPart(q, p)).join("")}</div>`);
  }

  /* ---------- a question on its own page, for find the mistake and challenge problems. These do not count in results ---------- */
  function mini(box, q, o) {
    const A = [];
    const part = (p, k) => { const pad = padOf(p), pick = p.kind === "mc" || p.kind === "sel"; return `<div class="part ${q.parts.length === 1 ? "solo" : ""}">${p.label || p.prompt ? `<div class="pp">${p.label ? `<b>${p.label}</b>` : ""}<span class="x">${p.prompt}</span>${q.parts.length > 1 ? `<span class="mk">${marksTxt(p.marks)}</span>` : ""}</div>` : ""}${ask(q, p)}${pick ? `<div class="chips" role="group">${p.opts.map((x, i) => `<button class="opt" data-xo="${i}" data-xk="${k}" aria-pressed="false"><span>${p.kind === "mc" ? x.t : x}</span></button>`).join("")}</div>` : `<div class="box" data-xb="${k}">${p.pre ? `<span class="u">${p.pre}</span>` : ""}<input data-xi="${k}" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Your answer${p.label ? ` to part ${p.label}` : ""}">${p.unit ? `<span class="u">${p.unit}</span>` : ""}</div>${pad ? `<div class="keys">${pad.map((c) => `<button data-xc="${esc(c)}" data-xk="${k}" aria-label="${KEYNAME[c] || esc(c)}">${keyFace(c)}</button>`).join("")}</div><p class="seen" data-xs="${k}"></p>` : ""}`}<div class="warn" data-xw="${k}" hidden></div><div data-xr="${k}"></div></div>`; };
    box.innerHTML = `<div class="qcard"><div class="qhead"><span class="pill ${o.calc ? "n" : "y"}">${o.pill}</span><span class="mk">${marksTxt(q.marks)}</span></div>${q.stim ? `<div class="stem">${q.stim}</div>` : ""}${q.fig || ""}${q.parts.map(part).join("")}<div data-xe></div><div class="acts wrapx" data-xa>${o.left || ""}<button class="go" data-xgo>${q.parts.length > 1 ? "Check my answers" : "Check answer"}</button></div></div>`;
    const typed = (k, val) => { A[k] = val; const s = $(`[data-xs="${k}"]`, box); if (s) s.innerHTML = seen(val, q.parts[k]); $(`[data-xw="${k}"]`, box).hidden = true; };
    const check = () => {
      let bad = null; q.parts.forEach((p, k) => { const none = A[k] === undefined || String(A[k]).trim() === "", m = none ? "Answer this part first." : unreadable(p, A[k]), w = $(`[data-xw="${k}"]`, box); w.textContent = m || ""; w.hidden = !m; if (m && !bad) bad = w; }); if (bad) return bad.scrollIntoView({ block: "center" });
      const R = markAll(q, A), full = R.every((r, k) => r.m === q.parts[k].marks);
      R.forEach((r, k) => { const p = q.parts[k], ok = r.m === p.marks, b = $(`[data-xb="${k}"]`, box); if (b) { b.classList.add(ok ? "right" : r.m ? "part" : "wrong"); $("input", b).disabled = true; } $$(`[data-xo][data-xk="${k}"]`, box).forEach((x) => { x.disabled = true; x.classList.remove("sel"); if (+x.dataset.xo === p.c) x.classList.add("right"); else if (+x.dataset.xo === A[k]) x.classList.add("wrong"); }); $$(`[data-xc][data-xk="${k}"]`, box).forEach((x) => { x.parentElement.hidden = true; });
        $(`[data-xr="${k}"]`, box).innerHTML = `<div class="fb ${ok ? "g" : r.m ? "y" : "b"}"><div class="fbh"><span>${ok ? "Correct" : r.m ? "Partly correct" : "Not correct"}</span><span>${r.m} out of ${marksTxt(p.marks)}</span></div>${ok && !r.follow ? "" : `<small>${r.follow ? `Your answer follows correctly from your answer to part ${r.follow.join(" and ")}. ` : r.msg ? r.msg + " " : ""}The answer is ${p.kind === "mc" ? p.opts[p.c].t : p.right}.</small>`}</div>${solHTML(p)}`; });
      $("[data-xe]", box).innerHTML = ""; $("[data-xa]", box).innerHTML = ""; o.done(full, sumM(R), $("[data-xa]", box), $("[data-xe]", box));
    };
    $$("[data-xi]", box).forEach((x) => { x.oninput = () => typed(+x.dataset.xi, x.value); x.onkeydown = (e) => { if (e.key === "Enter") { e.preventDefault(); const n = $(`[data-xi="${+x.dataset.xi + 1}"]`, box); if (n && !n.value) n.focus(); else check(); } }; });
    $$("[data-xc]", box).forEach((b) => { b.onclick = () => { const x = $(`[data-xi="${b.dataset.xk}"]`, box), s = x.selectionStart, c = b.dataset.xc; x.value = x.value.slice(0, s) + c + x.value.slice(x.selectionEnd); x.focus(); x.setSelectionRange(s + c.length, s + c.length); typed(+b.dataset.xk, x.value); }; });
    $$("[data-xo]", box).forEach((b) => { b.onclick = () => { A[+b.dataset.xk] = +b.dataset.xo; $$(`[data-xo][data-xk="${b.dataset.xk}"]`, box).forEach((x) => { x.classList.toggle("sel", x === b); x.setAttribute("aria-pressed", x === b); }); $(`[data-xw="${b.dataset.xk}"]`, box).hidden = true; }; });
    $("[data-xgo]", box).onclick = check;
  }
  /* build a question from a seed. A generator that cannot use its numbers throws, and the next numbers are tried */
  const roll = (gen, seed = S8.newSeed()) => { for (let t = 0; t < 400; t++) { S8.setSeed((seed + t * 7919) >>> 0); try { return gen(); } catch (e) { if (t === 399) throw e; } } };

  /* ---------- find the mistake ---------- */
  const BAD = window.MISTAKES || {};
  const mistakeTile = (id) => { if (!BAD[id]) return ""; const n = obj("mk")[id]; return `<button class="tile" style="width:100%;margin-top:12px" data-go="#mistake-${id}"><b>Find the mistake</b><span class="d">Find the wrong line in a student’s working, then fix it.</span>${n ? `<span class="f"><span class="pill g">${n} fixed</span></span>` : ""}</button>`; };
  const lastM = {};
  function mistakePage(id) {
    const G = BAD[id]; if (!G) return go("#home"); const j = lastM[id] = ((lastM[id] === undefined ? -1 : lastM[id]) + 1) % G.length, m = roll(G[j]); let misses = 0;
    page(`<button class="back" data-go="#lesson-${id}">‹ Lesson ${id}</button><h1 class="page">Find the mistake</h1><p class="lead">Lesson ${id}: ${lessonName(id)}</p><div class="qcard"><div class="stem">${m.q}</div>${m.fig || ""}<p class="ask">Press the first line that is wrong.</p>${m.L.map((l, i) => `<button class="mline" data-ml="${i}"><span class="mn">${i + 1}</span><span class="stem">${l}</span></button>`).join("")}<div id="mfb" role="status"></div></div><div id="mfix"></div>`);
    $$("[data-ml]").forEach((b) => { b.onclick = () => {
      const i = +b.dataset.ml, F = $("#mfb"); if (i !== m.bad) { misses++; b.classList.add("wrong"); b.disabled = true; F.innerHTML = `<div class="fb b">${i < m.bad ? `Line ${i + 1} is correct. The mistake is further down.` : `Line ${i + 1} follows from the line before it. The mistake is further up.`}</div>`; return; }
      $$("[data-ml]").forEach((x) => { x.disabled = true; }); b.classList.add("right"); F.innerHTML = `<div class="fb g">You found it<small>${m.why}</small></div>`;
      mini($("#mfix"), m.fix, { pill: "Now fix it", done: (full, got, acts, extra) => { if (full) { const M = obj("mk"); M[id] = (M[id] || 0) + 1; save("mk", M); } extra.innerHTML = full && !misses ? `<p class="hnote">Found and fixed the first time.</p>` : ""; acts.innerHTML = `<button class="go line" data-go="#lesson-${id}">Back to the lesson</button><button class="go" data-mmore="${id}">Try another</button>`; } });
      $("#mfix").scrollIntoView({ block: "nearest" });
    }; });
  }

  /* ---------- challenge problems ---------- */
  const CH = window.CHALLENGES || [], chOf = (t) => CH.filter((c) => c.topic === t), solved = (L) => { const D = obj("ch"); return L.filter((c) => D[c.id]).length; };
  const challengeRow = (t) => (chOf(t).length ? `<button class="lrow on" data-go="#challenges-${t}"><span class="t">Challenge problems</span><span class="lprog"><small>${solved(chOf(t))} of ${chOf(t).length} solved</small></span></button>` : "");
  const challengeTile = (t) => (chOf(t).length ? `<h2 class="sec">Challenge problems<small>Each problem joins skills from different lessons or topics.</small></h2><button class="tile dark" style="width:100%" data-go="#challenges-${t}"><b>Topic ${t} challenge problems</b><span class="d">${solved(chOf(t))} of ${chOf(t).length} solved.</span></button>` : "");
  function challenges(t) {
    const D = obj("ch"), T = COURSE.filter((c) => chOf(c.n).length); if (!chOf(t).length) t = T[0].n;
    page(`<button class="back" data-go="#home">‹ All topics</button><h1 class="page">Challenge problems</h1><p class="lead">Each problem joins skills from different lessons or topics. Work in your book, then type your answers. These do not count in your results.</p><div class="qnav" role="group" aria-label="Topic">${T.map((c) => `<button data-go="#challenges-${c.n}" aria-label="Topic ${c.n}: ${esc(c.name)}" aria-current="${c.n === t}">${c.n}</button>`).join("")}</div><h2 class="sec">Topic ${t}: ${COURSE[t - 1].name}</h2>${chOf(t).map((c) => `<button class="tile" style="width:100%;margin-top:10px" data-go="#challenge-${c.id}"><b>${c.name}</b><span class="d">${c.about}</span><span class="f">${D[c.id] ? `<span class="pill g">Solved</span>` : `<span class="pill">Not solved yet</span>`}</span></button>`).join("")}`);
  }
  function challenge(id) {
    const c = CH.find((x) => x.id === id); if (!c) return go("#challenges-1"); const q = roll(() => S8.item(c.gen())); if (S8.improper) S8.improper(q); let n = 0;
    q.parts.forEach((p) => { const f = S8.formOf(q, p); if (f) p.as = f; });
    page(`<button class="back" data-go="#challenges-${c.topic}">‹ Challenge problems</button><h1 class="page">${c.name}</h1><p class="lead">Topic ${c.topic}: ${COURSE[c.topic - 1].name}</p><div id="chq"></div>`);
    mini($("#chq"), q, { pill: c.calc ? "Calculator allowed" : "No calculator", calc: c.calc, left: `<button class="go line" id="chh">Where do I start?</button>`, done: (full, got, acts, extra) => {
      if (full) { const D = obj("ch"); D[id] = 1; save("ch", D); } extra.innerHTML = `<div class="tot" role="status"><span>${full ? "Solved" : "Total"}</span><b>${got} out of ${marksTxt(q.marks)}</b></div><p class="hnote"><b>Skills used:</b></p><div class="chips">${c.uses.map((s) => `<button class="opt" data-skill="${s}"><span>${SKILLS[s].name} (${lesOf(s)})</span></button>`).join("")}</div>`;
      const L = chOf(c.topic), z = L[L.indexOf(c) + 1]; acts.innerHTML = `<button class="go line" data-chmore="${id}">Try it with new numbers</button><button class="go" data-go="${z ? `#challenge-${z.id}` : `#challenges-${c.topic}`}">${z ? "Next problem" : "All challenge problems"}</button>`; } });
    $("#chh").onclick = () => { const e = $("[data-xe]"); if (!n) e.innerHTML = `<div class="sol help"><b class="h">Where to start</b></div>`; $(".help", e).insertAdjacentHTML("beforeend", `<p>${S8.ax.t(c.hints[n])}</p>`); n++; const b = $("#chh"); if (n === c.hints.length) b.remove(); else b.textContent = "Another hint"; };
  }

  /* ---------- board view for a teacher: a worked example one step at a time, then new questions ---------- */
  const B = { s: "", mode: "sa", at: "eg", n: 0, q: null };
  function board(h) {
    const m = h.match(/^#board-(.+)$/); if (m) { const s = SKILLS[m[1]] ? m[1] : LEARN[m[1]] ? LEARN[m[1]].skills[0] : ""; if (s) Object.assign(B, { s, at: "eg", n: 0 }); } if (!B.s) B.s = LEARN["1.1"].skills[0]; const id = lesOf(B.s);
    page(`${K.teachBack}<h1 class="page">Board view</h1><p class="lead">For teachers. Show a worked example one step at a time, then new questions. <button class="txtb" data-go="#homework">Set homework</button> &nbsp; <button class="txtb" data-go="#links">Lesson links</button></p>
      <div class="bpick"><label class="fld"><span>Lesson</span><select id="bles">${COURSE.map((t) => `<optgroup label="Topic ${t.n}: ${esc(t.name)}">${ALL.filter((x) => x.split(".")[0] === String(t.n)).map((x) => `<option value="${x}" ${x === id ? "selected" : ""}>${x} ${esc(plain(lessonName(x)))}</option>`).join("")}</optgroup>`).join("")}</select></label><label class="fld"><span>Skill</span><select id="bsk">${LEARN[id].skills.map((s) => `<option value="${s}" ${s === B.s ? "selected" : ""}>${esc(plain(SKILLS[s].name))}</option>`).join("")}</select></label></div>
      <div class="boardv" id="bv"></div><p class="hnote">Press the space bar or the right arrow key for the next step. To open a lesson here from your lesson plan, add #board- and the lesson number to the site’s address, such as #board-${id}.</p>`);
    $("main").classList.add("wide"); $("#bles").onchange = (e) => { B.s = LEARN[e.target.value].skills[0]; B.at = "eg"; B.n = 0; board("#board"); }; $("#bsk").onchange = (e) => { B.s = e.target.value; B.at = "eg"; B.n = 0; drawB(); }; drawB();
  }
  function drawB(focus) {
    const V = $("#bv"); if (!V) return; const k = know(B.s), e = k && k.eg; let h = "", left = 0; if (B.at === "eg" && !e) B.at = "q"; if (B.at === "q" && (!B.q || B.q.skill !== B.s || B.q.mode !== B.mode)) newB();
    if (B.at === "eg") { left = e.s.length - B.n; h = `<div class="big stem">${e.q}</div>${e.fig ? e.fig() : ""}${e.s.slice(0, B.n).map(([w, x]) => `<div class="stp"><span class="w">${w}</span><span class="m">${S8.steps(x)}</span></div>`).join("")}`; }
    else { const q = B.q; left = B.n ? 0 : 1; h = `<div class="big stem">${q.stim}</div>${q.fig}${q.parts.map((p) => `<div class="bpart">${p.label || p.prompt ? `<div class="big">${p.label ? `<b>${p.label}</b> &nbsp;` : ""}${p.prompt}</div>` : ""}${ask(q, p)}${B.n ? `${p.kind === "draw" ? S8.sketch.svg(p, "", { show: 1 }) : p.kind === "fill" ? S8.fill.show(p, true) : ""}<div class="sol big">${p.kind === "txt" ? lines([p.model]) : lines(p.sol) + (["draw", "fill"].includes(p.kind) ? "" : `<p><b>Answer: ${p.kind === "mc" ? `${ABC[p.c]}, ` : ""}${p.right}</b></p>`)}</div>` : p.kind === "mc" ? `<div class="bopts big">${p.opts.map((x, i) => `<div><b>${ABC[i]}</b> &nbsp;${x.t}</div>`).join("")}</div>` : p.kind === "sel" ? `<div class="big">${p.opts.join(" &nbsp; or &nbsp; ")}</div>` : p.kind === "draw" ? S8.sketch.svg(p, "") : p.kind === "fill" ? S8.fill.show(p) : ""}</div>`).join("")}`; }
    const seg = [["eg", "Worked example"], ...[["sa", "Short answer"], ["mc", "Multiple choice"], ["er", "Extended response"]].filter(([m]) => SKILLS[B.s][m].length)];
    V.innerHTML = `<div class="btop2"><div class="tabs">${seg.map(([m, t]) => `<button data-bm="${m}" aria-pressed="${m === "eg" ? B.at === "eg" : B.at === "q" && B.mode === m}">${t}</button>`).join("")}</div>${B.at === "q" ? `<span class="pill ${B.mode === "sa" ? "y" : "n"}">${B.mode === "sa" ? "No calculator" : "Calculator allowed"}</span>` : ""}</div><div class="bbody">${h}</div><div class="acts wrapx">${document.fullscreenEnabled ? `<button class="go line" data-bfull>${document.fullscreenElement ? "Leave full screen" : "Full screen"}</button>` : ""}<button class="go" data-bnext>${left ? (B.at === "eg" ? "Show the next step" : "Show the answer") : B.at === "eg" ? "Your turn: a new question" : "Another question"}</button></div>`;
    $$("[data-bm]", V).forEach((b) => { b.onclick = () => { B.at = b.dataset.bm === "eg" ? "eg" : "q"; if (B.at === "q") { B.mode = b.dataset.bm; newB(); } B.n = 0; drawB(); }; });
    $("[data-bnext]", V).onclick = () => { if (left) B.n++; else { if (B.at === "eg") B.mode = SKILLS[B.s].sa.length ? "sa" : "mc"; B.at = "q"; B.n = 0; newB(); } drawB(true); }; if (focus) $("[data-bnext]", V).focus({ preventScroll: !document.fullscreenElement });
    const f = $("[data-bfull]", V); if (f) f.onclick = async () => { try { if (document.fullscreenElement) await document.exitFullscreen(); else await V.requestFullscreen(); } catch (x) { f.textContent = "Full screen is blocked here"; f.disabled = true; } };
  }
  const newB = () => { if (!SKILLS[B.s][B.mode].length) B.mode = ["sa", "mc", "er"].find((m) => SKILLS[B.s][m].length); B.q = makeSet([B.s], B.mode, 1, new Set(B.q ? [S8.sig(B.q)] : []))[0]; };
  document.addEventListener("fullscreenchange", () => drawB(true));
  document.addEventListener("keydown", (e) => { if (!$("#bv") || !["ArrowRight", " "].includes(e.key) || e.target.closest("select,input,button,textarea,a") && !e.target.closest("[data-bnext]")) return; e.preventDefault(); $("[data-bnext]").click(); });

  /* ---------- pages and clicks ---------- */
  function route(h) {
    let m; if (/^#board(-|$)/.test(h)) board(h); else if ((m = h.match(/^#mistake-(\d+\.\d+)$/))) mistakePage(m[1]); else if ((m = h.match(/^#challenges(?:-(\d))?$/))) challenges(+(m[1] || 1)); else if ((m = h.match(/^#challenge-(\w+)$/))) challenge(m[1]); else if ((m = h.match(/^#check-([a-z0-9_]+)\.([0-9a-z]{1,7})$/i))) checkPage(m[1], parseInt(m[2], 36)); else return false; return true;
  }
  function click(d) {
    if (d.hint !== undefined) hint(+d.hint); else if (d.report !== undefined) report(+d.report); else if (d.skill && !d.lesson) openSkill(d.skill); else if ("reviewGo" in d) startReview(); else if (d.plan) startPlan(d.plan, d.day); else if (d.mmore) mistakePage(d.mmore); else if (d.chmore) challenge(d.chmore);
    else if (d.hwoff) { const A = obj("hws"), s = hwAll()[d.hwoff]; A[d.hwoff] = Object.assign({ h: s ? s.hw.hash : "", at: Date.now() }, A[d.hwoff], { off: 1 }); save("hws", A); go("#home"); }
    else if ("bkno" in d) { save("bk", Object.assign(obj("bk"), { no: Date.now() })); go("#home"); } else if ("bkgo" in d) { go("#scores"); setTimeout(() => { const b = $("#bsave"); if (b) b.scrollIntoView({ block: "center" }); }, 60); }
    else return false; return true;
  }
  return { saveNote, hintBox, helped, withHints, topicNote, lessonNote, todo, saw, searchBox, wireHome, afterSet, planCard, wirePlan, nextLesson, reportLink, mistakeTile, challengeRow, challengeTile, route, click };
};
