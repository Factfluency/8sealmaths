/* Added in Release 12: the skills map, the revision sheet, homework on the board, saving and loading a copy, and the page that a report
   opens while homework is not finished. js/app.js calls S8.study once. Everything is saved on the student's device only. */
S8.study = function (K) {
  "use strict";
  const { learnHTML, begin, $, $$, app, over, load, save, list, page, go, esc, pct, skillPct, forSkill, skillsOf, lessonName, hashOf, altOf, nameOf, readHw, hwAll, hwId, hwMine, hwHash, sent, ask, coversQ, marksTxt, outOf, chooser, toPaper, tidy, paperTop, today, TYPE, ABC, KEYS } = K;
  const { SKILLS, LEARN, ALT, make, markAll, plain } = S8, IDS = Object.keys(LEARN), lesOf = (s) => `${SKILLS[s].topic}.${SKILLS[s].lesson}`, know = (s) => LEARN[lesOf(s)].know.find((k) => k.skill === s), some = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`, isObj = (x) => !!x && typeof x === "object" && !Array.isArray(x), obj = (k) => { const x = load(k, {}); return isObj(x) ? x : {}; };

  /* ---------- skills map. It uses the recent score shown everywhere else, the last 15 questions. A skill needs 4 questions for a level ---------- */
  const LEVELS = [["new", "Not tried"], ["few", "Just started"], ["low", "Needs work"], ["mid", "Getting there"], ["top", "Strong"]], WORD = Object.fromEntries(LEVELS);
  /* Strong also needs 80% on the recent questions that were done without hints, and at least 4 of them */
  const alone = (s) => { const R = forSkill(s).slice(-15).filter((r) => !r.h); return { n: R.length, p: pct(R.reduce((a, r) => a + r.m, 0), R.reduce((a, r) => a + r.of, 0)) }; }, strong = (s) => { const a = alone(s); return a.n >= 4 && a.p >= 80; };
  const levelOf = (s) => { const n = forSkill(s).length, p = skillPct(s); return !n ? "new" : n < 4 ? "few" : p < 50 ? "low" : p < 80 || !strong(s) ? "mid" : "top"; };
  let only = "";
  function map() {
    const L = IDS.flatMap((id) => LEARN[id].skills).map((s) => ({ s, v: levelOf(s) })), n = (v) => L.filter((x) => x.v === v).length; if (only && !n(only)) only = "";
    const tile = ({ s, v }) => { const z = SKILLS[s], p = skillPct(s); return `<button class="mtile m-${v}" data-tile="${s}"><small>${lesOf(s)} Skill ${z.n}</small><b>${z.name}</b><span>${WORD[v]}${p === null ? "" : ` <em>${p}%</em>`}</span></button>`; };
    page(`<button class="back" data-go="#home">‹ All topics</button><h1 class="page">Skills map</h1><p class="lead">All ${L.length} skills. Press a skill to practise it or see its key rule.</p>
      <div class="mkey" role="group" aria-label="Show">${[["", `All ${L.length}`], ...LEVELS.map(([v, w]) => [v, `${w}: ${n(v)}`])].map(([v, w]) => `<button data-mapk="${v}" aria-pressed="${v === only}" ${v && !n(v) ? "disabled" : ""}>${v ? `<i class="m-${v}"></i>` : ""}${w}</button>`).join("")}</div>
      <p class="hnote">Needs work is under 50%. Getting there is 50% to 79%. Strong is 80% or more, and 80% or more on questions done without hints (at least 4). Scores use your last 15 questions, and a skill needs 4 questions to get a level.</p>
      ${COURSE.map((t) => { const l = L.filter((x) => SKILLS[x.s].topic === t.n && (!only || x.v === only)); return l.length ? `<h2 class="sec">Topic ${t.n}: ${t.name}</h2><div class="mgrid">${l.map(tile).join("")}</div>` : ""; }).join("")}`); $("main").classList.add("wide");
  }
  function openTile(s) {
    const z = SKILLS[s], n = forSkill(s).length, v = levelOf(s), id = lesOf(s), from = document.activeElement, close = () => { over.innerHTML = ""; document.removeEventListener("keydown", key); if (from && from.isConnected) from.focus(); }, key = (e) => { if (e.key === "Escape") close(); };
    over.innerHTML = `<div class="shade"><div class="sheet" role="dialog" aria-modal="true" aria-label="Skill"><h2>${z.name}</h2><p>Lesson ${id}: ${lessonName(id)}</p><p><b>${WORD[v]}${n ? `, ${skillPct(s)}%` : ""}</b><br>${n ? `${some(n, "question")} done.` : "You have not tried this skill yet."}${v === "mid" && skillPct(s) >= 80 ? ` ${alone(s).n < 4 ? `Do ${4 - alone(s).n} more without hints to reach Strong.` : `You have ${alone(s).p}% without hints. Reach 80% to be Strong.`}` : ""}</p><p>${z.does}</p><div class="acts wrapx"><button class="go line" data-rule>Key rule</button><button class="go" data-do>Practise</button></div><div class="acts" style="margin-top:10px"><button class="go line" data-x>Close</button></div></div></div>`;
    $("[data-do]", over).focus(); document.addEventListener("keydown", key); over.onchange = null;
    over.onclick = (e) => { if (e.target.classList.contains("shade") || e.target.closest("[data-x]")) close(); else if (e.target.closest("[data-rule]")) { close(); openSkill(s); } else if (e.target.closest("[data-do]")) { close(); chooser(id, s); } };
  }
  function openSkill(s) { go("#lesson-" + lesOf(s)); setTimeout(() => { const d = $("#learn-" + s); if (d) { d.open = true; d.parentElement.scrollIntoView({ block: "start" }); } }, 60); }

  /* ---------- catch up on a lesson after being away: rule, example, video and three questions for one skill at a time.
     y8s_catch holds, for each lesson, the skills that are done and when ---------- */
  const ASKS = 3, caught = (id) => { const x = obj("catch")[id]; return isObj(x) ? x : {}; }, leftIn = (id) => LEARN[id].skills.filter((s) => !caught(id)[s]);
  function catchUp(id) {
    if (!LEARN[id]) return go("#home"); const L = LEARN[id].skills, D = caught(id), left = leftIn(id), next = left[0], n = L.length - left.length, [t, l] = id.split(".");
    page(`<button class="back" data-go="#lesson-${id}">‹ Lesson ${id}</button><h1 class="page">Catch up: ${lessonName(id)}</h1><p class="lead">Lesson ${id}. Do one skill at a time: read the rule and the example, watch the video if there is one, then do ${ASKS} questions.</p>
      <div class="cup"><b>${n} of ${L.length} skills done</b><div class="bar"><i style="width:${100 * n / L.length}%"></i></div></div>
      ${next ? "" : `<div class="card next"><h2>You have caught up</h2><p>Try mixed practice next. It checks that you can choose the right method.</p><button class="go navy" data-choose="" data-lesson="${id}">Mixed practice for Lesson ${l}</button></div>`}
      ${L.map((s, i) => `<details class="fold" data-cu="${s}" ${s === next ? "open" : ""}><summary><span class="badge">${i + 1}</span><span>${SKILLS[s].name}</span><span class="pill ${D[s] ? "g" : s === next ? "y" : ""}">${D[s] ? "Done" : s === next ? "Do this now" : "Later"}</span></summary><div class="in">${learnHTML(s, id)}<button class="go" data-catch="${s}">${D[s] ? `Do ${ASKS} more questions` : `Do ${ASKS} questions`}</button></div></details>`).join("")}`);
    if (next && n) $(`[data-cu="${next}"]`).scrollIntoView({ block: "start" });
  }
  function catchStart(s) { const id = lesOf(s); begin({ lesson: id, skills: [s], title: `Catch up: ${SKILLS[s].name}`, catch: id }, S8.makeSet([s], SKILLS[s].sa.length ? "sa" : "mc", ASKS)); }
  /* at the end of the three questions: keep a record, then point to the next skill */
  function catchDone(set) {
    const id = set.catch; if (!LEARN[id]) return ""; const A = obj("catch"), s = set.skills[0]; if (!caught(id)[s]) { A[id] = { ...caught(id), [s]: Date.now() }; save("catch", A); }
    const left = leftIn(id); return `<div class="card next" style="margin-top:12px"><h2>Catch up: ${LEARN[id].skills.length - left.length} of ${LEARN[id].skills.length} skills done</h2><p>${left.length ? `Next: ${SKILLS[left[0]].name}` : "That was the last skill in this lesson."}</p><button class="go navy" data-go="#catchup-${id}">${left.length ? "Go to the next skill" : "Finish catching up"}</button></div>`;
  }
  /* a lesson that has been started but not finished, for the home page */
  function catchRow() {
    const L = Object.keys(obj("catch")).filter((id) => LEARN[id] && Object.keys(caught(id)).length && leftIn(id).length).sort((a, b) => Math.max(...Object.values(caught(b))) - Math.max(...Object.values(caught(a))));
    return L.length ? `<div class="hwrow"><span><b>Catch up on Lesson ${L[0]}</b><small>${LEARN[L[0]].skills.length - leftIn(L[0]).length} of ${some(LEARN[L[0]].skills.length, "skill")} done.</small></span><button class="prac" data-go="#catchup-${L[0]}">Keep going</button></div>` : "";
  }

  /* ---------- one page for teachers, with every teacher tool. Students do not see a button for it ---------- */
  function teacherPage() {
    const n = sent().length, tile = (h, t, d) => `<button class="tile" data-go="${h}"><b>${t}</b><span class="d">${d}</span></button>`;
    page(`<button class="back" data-go="#home">‹ Student home page</button><h1 class="page">Teacher page</h1><p class="lead">Bookmark this page. Students do not see a link to it, but it is not locked.</p>
      <h2 class="sec">Homework</h2><div class="grid">${tile("#homework", "Set homework", `Choose skills and get a link for your students.${n ? ` ${n} set in this browser so far.` : ""}`)}${tile("#class", "Homework results", "See marks from the Excel file, and enter marks from paper.")}</div>
      <h2 class="sec">In class</h2><div class="grid">${tile("#board", "Board view", "Worked examples one step at a time, then new questions, in large print.")}${tile("#links", "Lesson and catch-up links", "Copy links for lesson plans and for students who are away.")}</div>
      <h2 class="sec">Check the questions</h2><div class="grid">${tile("#preview", "Question preview", "One example of every question type, with answers and what earns each mark.")}${tile("#map", "Skills map", "All the skills on one page. The colours show scores from this browser.")}</div>`);
  }

  /* ---------- revision sheet: s is the skills chosen, n the student's notes, eg and fig are the worked examples and pictures ---------- */
  const NOTE = 600; let place = "exam";
  const sheet = () => { const x = obj("ref"), n = {}; Object.entries(isObj(x.n) ? x.n : {}).forEach(([s, t]) => { if (SKILLS[s] && typeof t === "string" && t.trim()) n[s] = t.slice(0, NOTE); }); return { s: Array.isArray(x.s) ? x.s.filter((s) => SKILLS[s]) : [], n, eg: x.eg ? 1 : 0, fig: x.fig === 0 ? 0 : 1 }; };
  const weak = (P) => P.filter((s) => forSkill(s).length >= 4 && skillPct(s) < 80).sort((a, b) => skillPct(a) - skillPct(b)).slice(0, 6);
  /* one column. A picture sits beside the words it goes with. An example with no picture has its words on the left and its working on the right */
  const noteP = (t) => (t ? `<p class="rvn"><b>My note.</b> ${esc(t).replace(/\n/g, "<br>")}</p>` : ""), beside = (words, fig) => `<div class="rvb${fig ? " two" : ""}"><div class="rvw">${words}</div>${fig ? `<div class="rvf">${fig}</div>` : ""}</div>`;
  function skillHTML(R, s) {
    const k = know(s), pic = R.fig && k && k.fig ? k.fig() : "", ex = R.eg && k ? k.eg : null, epic = ex && R.fig && ex.fig ? ex.fig() : "";
    return `<div class="rv" data-rv="${s}"><h3 class="pl">${SKILLS[s].name}</h3>${k ? beside(k.rule.map((r) => `<p class="pl">${r}</p>`).join(""), pic) : ""}${ex ? `<div class="rve${epic ? "" : " row"}">${beside(`<p><b>Example.</b> <span class="pl">${ex.q}</span></p>${ex.s.map(([w, m]) => `<div class="rvst"><span class="pl">${w}</span><div class="pl">${S8.steps(m)}</div></div>`).join("")}`, epic)}</div>` : ""}${noteP(R.n[s])}</div>`;
  }
  function sheetHTML(R, P) {
    const H = P.filter((s) => R.s.includes(s)), T = [...new Set(H.map(lesOf))], alt = place.slice(4);
    return paperTop("Revision sheet", place === "exam" ? "End of year exam: Topics 1 to 6" : `${place === "alt-7" ? "Topic 7 review" : `ALT ${alt}`}: ${COURSE[alt - 1].name}`, today()) + `<div class="rvs">${T.map((id) => `<h2>Lesson ${id}: ${lessonName(id)}</h2>${H.filter((s) => lesOf(s) === id).map((s) => skillHTML(R, s)).join("")}`).join("")}</div>`;
  }
  function revision(id) {
    place = altOf(id) ? id : place; const R = sheet(), P = skillsOf(place), keep = () => save("ref", R), low = weak(P), les = [...new Set(P.map(lesOf))];
    page(`<button class="back" data-go="${hashOf(place)}">‹ ${nameOf(place)}</button><h1 class="page">Revision sheet</h1><p class="lead">Choose skills, add your own notes, then print your sheet. Your choices and notes are saved on this device.</p>
      <div class="rvg" data-tab="pick"><div class="seg rvtab" role="group" aria-label="Show"><button data-rvt="pick" aria-pressed="true">Choose skills</button><button data-rvt="see" aria-pressed="false">My sheet</button></div>
      <div class="rvpick"><div class="card hwf"><label class="fld"><span>What are you revising for?</span><select id="rvp">${[...Object.keys(ALT).map((t) => `alt-${t}`), "exam"].map((x) => `<option value="${x}" ${x === place ? "selected" : ""}>${x === "exam" ? "End of year exam (Topics 1 to 6)" : `${x === "alt-7" ? "Topic 7 review" : `ALT ${x.slice(4)}`}: ${COURSE[x.slice(4) - 1].name}`}</option>`).join("")}</select></label>
      <div class="acts wrapx"><button class="go line" id="rvlow" ${low.length ? "" : "disabled"}>Add my weakest skills</button><button class="go line" id="rvall">Add every skill</button><button class="go line" id="rvnone">Clear all</button></div>${low.length ? "" : `<p class="hnote">Your weakest skills can be added once you have done 4 or more questions on a skill and scored under 80%.</p>`}
      <label class="tick" style="border:0;margin-top:8px"><input type="checkbox" id="rvfig" ${R.fig ? "checked" : ""}><span>Pictures</span></label><label class="tick"><input type="checkbox" id="rveg" ${R.eg ? "checked" : ""}><span>Worked examples</span></label></div>
      <h2 class="sec">Skills<small>Tick a skill to add it. Then you can write a note for it.</small></h2><div id="rvl">${les.map((l) => `<details class="fold" data-rl="${l}"><summary><span class="badge">${place === "exam" ? l : l.split(".")[1]}</span><span>${lessonName(l)}<small></small></span></summary><div class="in">${P.filter((s) => lesOf(s) === l).map((s) => `<div class="rvr"><label class="tick"><input type="checkbox" value="${s}"><span>${SKILLS[s].name}${skillPct(s) === null ? "" : `<small>Recent score: ${skillPct(s)}%</small>`}</span></label><label class="fld" hidden><span>Your note</span><textarea data-rn="${s}" maxlength="${NOTE}">${esc(R.n[s] || "")}</textarea></label></div>`).join("")}</div></details>`).join("")}</div></div>
      <section class="rvsee" aria-label="Preview of my sheet"><div class="rvbar"><p id="rvsum" role="status"></p><button class="go" id="rvprint">Print my revision sheet</button></div><div class="rvpane" id="rvpane" tabindex="0" role="region" aria-label="Preview"><div class="print" id="rvpv"></div></div></section></div>`); $("main").classList.add("wide");
    const G = $(".rvg"), pane = $("#rvpane"), pv = $("#rvpv"), at = (s) => $(`[data-rv="${s}"]`, pv);
    /* the preview is the same page that prints, made smaller to fit. On a phone its writing stays full size, so its lines are shorter than on paper */
    const size = () => { if (pv.isConnected) pv.style.zoom = window.innerWidth >= 900 && pane.clientWidth ? Math.min(1, (pane.clientWidth - 24) / 794) : ""; else window.removeEventListener("resize", size); };
    const look = (s) => { const e = at(s); if (e) pane.scrollTop += e.getBoundingClientRect().top - pane.getBoundingClientRect().top - 40; };
    const see = (s) => { const y = pane.scrollTop; pv.innerHTML = P.some((x) => R.s.includes(x)) ? tidy(sheetHTML(R, P)) : `<p class="rvnil">Your sheet shows here. Tick a skill to add it.</p>`; pane.scrollTop = y; if (s) look(s); };
    const show = () => { const n = P.filter((s) => R.s.includes(s)).length; $("#rvsum").textContent = n ? `${some(n, "skill")} on this sheet.` : "No skills chosen yet."; $("[data-rvt=see]").textContent = `My sheet (${n})`; $("#rvprint").disabled = !n; $$("#rvl details").forEach((d) => { const S = P.filter((s) => lesOf(s) === d.dataset.rl), k = S.filter((s) => R.s.includes(s)).length; $("summary small", d).textContent = k ? `${k} of ${S.length} chosen` : some(S.length, "skill"); }); $$("#rvl input[value]").forEach((b) => { b.checked = R.s.includes(b.value); b.closest(".rvr").lastElementChild.hidden = !b.checked; }); };
    const put = (L, on) => { R.s = R.s.filter((s) => !L.includes(s)).concat(on ? L : []); keep(); show(); see(on && L.length === 1 ? L[0] : ""); };
    $("#rvp").onchange = (e) => go("#revision-" + e.target.value); $("#rvlow").onclick = () => put(low, true); $("#rvall").onclick = () => put(P, true); $("#rvnone").onclick = () => put(P, false);
    $("#rvfig").onchange = (e) => { R.fig = e.target.checked ? 1 : 0; keep(); see(); }; $("#rveg").onchange = (e) => { R.eg = e.target.checked ? 1 : 0; keep(); see(); };
    $$("#rvl input[value]").forEach((b) => { b.onchange = () => put([b.value], b.checked); }); $$("[data-rn]").forEach((b) => { b.oninput = () => { if (b.value.trim()) R.n[b.dataset.rn] = b.value; else delete R.n[b.dataset.rn]; keep(); const e = at(b.dataset.rn); if (e) { const o = $(".rvn", e); if (o) o.remove(); e.insertAdjacentHTML("beforeend", noteP(R.n[b.dataset.rn])); } }; b.onfocus = () => look(b.dataset.rn); });
    $$("[data-rvt]").forEach((b) => { b.onclick = () => { G.dataset.tab = b.dataset.rvt; $$("[data-rvt]").forEach((x) => x.setAttribute("aria-pressed", x === b)); if (G.getBoundingClientRect().top < 0) G.scrollIntoView({ block: "start" }); see(); }; });
    $("#rvprint").onclick = () => toPaper(sheetHTML(R, P)); show(); size(); see(); window.addEventListener("resize", size);
  }

  /* ---------- homework that is not finished on this device. Its answers stay hidden, except in a browser that has been used to set homework ---------- */
  const teacher = () => sent().length > 0;
  const same = (x, t, n) => x[1] === t && x[2] === n;
  function sealed(type, seed) {
    if (teacher()) return false; const B = hwAll(), A = obj("hws");
    return [...new Set([...Object.keys(A), ...Object.keys(B)])].some((id) => { const s = B[id]; if (s) return s.items.some((x, i) => same(x, type, seed) && !s.res[i]); const h = A[id] && typeof A[id].h === "string" && readHw(A[id].h), m = h && hwMine(h); return !!m && m.qs.some((q) => q.type === type && q.seed === seed); });
  }
  /* the question with no answer. A teacher sees the answer straight away */
  function questionPage(type, seed) {
    const q = TYPE[type] && make(TYPE[type], type, seed); if (!q) return page(`<h1 class="page">This link does not work</h1><button class="go navy" data-go="#home">Go to the home page</button>`); if (teacher()) return go(`#check-${type}.${seed.toString(36)}`);
    page(`<button class="back" data-go="#home">‹ All topics</button><h1 class="page">Check a question</h1><p class="lead">${SKILLS[q.skill].name}. Question ${type}.</p><div class="qcard"><div class="qhead"><span class="pill ${q.mode === "sa" ? "y" : "n"}">${q.mode === "sa" ? "No calculator" : "Calculator allowed"}</span><span class="mk">${marksTxt(q.marks)}</span></div>${bare(q)}</div><p class="hnote">The answer is not shown, because this question is from homework that was not finished.</p>`);
  }
  const bare = (q) => `<div class="stem">${q.stim}</div>${q.fig}${q.parts.map((p) => partQ(q, p, "")).join("")}`;
  const partQ = (q, p, big) => `<div class="${big ? "bpart" : "part"}">${p.label || p.prompt ? `<div class="${big || "pp"}">${p.label ? `<b>${p.label}</b> &nbsp;` : ""}<span class="x">${p.prompt}</span></div>` : ""}${ask(q, p)}${p.kind === "mc" ? `<div class="bopts ${big}">${p.opts.map((x, i) => `<div><b>${ABC[i]}</b> &nbsp;${x.t}</div>`).join("")}</div>` : p.kind === "sel" ? `<div class="${big}">${p.opts.join(" &nbsp; or &nbsp; ")}</div>` : p.kind === "draw" ? S8.sketch.svg(p, "") : p.kind === "fill" ? S8.fill.show(p) : ""}</div>`;

  /* ---------- homework on the board: one question at a time, with the answer to one part at a time. #board/ and then the rest of the homework link ---------- */
  const B = { h: null, i: 0, n: [] }, boardOf = (h) => "#board/" + h.hash.slice(4);
  function hwBoard(hash) {
    const h = readHw("#hw/" + hash.slice(7)); if (!h) return page(`<h1 class="page">This homework link does not work</h1><button class="go navy" data-go="#home">Go to the home page</button>`);
    const id = hwId(h), s = hwAll()[id]; if (!teacher() && (id in obj("hws") || s) && !(s && s.done)) return go(h.hash);
    if (!B.h || B.h.id !== h.id) Object.assign(B, { i: 0, n: h.qs.map(() => 0) }); B.h = h;
    page(`<button class="back" data-go="#homework">‹ Set homework</button><h1 class="page">${esc(h.title)}</h1><p class="lead">Homework on the board. ${coversQ(h.qs)}.${h.vary ? " Each student has different numbers. The board shows the numbers from the sheet that you print." : ""}</p><div class="boardv" id="hb"></div><p class="hnote">Press the space bar or the right arrow key to show the next answer, then the next question. The left arrow key goes back one question.</p>`); $("main").classList.add("wide"); draw();
  }
  function answer(q, k) {
    const p = q.parts[k], C = p.marks > 1 && S8.ticks(q, k); return `${p.kind === "draw" ? S8.sketch.svg(p, "", { show: 1 }) : p.kind === "fill" ? S8.fill.show(p, true) : ""}<div class="sol big">${p.kind === "txt" ? S8.lines([p.model]) + (C ? S8.tickShow(C) : "") : S8.lines(p.sol) + (["draw", "fill"].includes(p.kind) ? "" : `<p><b>Answer: ${p.kind === "mc" ? `${ABC[p.c]}, ` : ""}${p.right}${p.alt ? ` or ${p.alt}` : ""}</b></p>`)}</div>`;
  }
  function draw(focus) {
    const V = $("#hb"); if (!V) return; const L = B.h.qs, q = L[B.i], n = B.n[B.i], left = q.parts.length - n, last = B.i === L.length - 1;
    V.innerHTML = `<div class="btop2"><div class="qnav" role="group" aria-label="Question">${L.map((x, i) => `<button data-hb="${i}" class="${B.n[i] === x.parts.length ? "done" : ""}" aria-current="${i === B.i}" aria-label="Question ${i + 1}">${i + 1}</button>`).join("")}</div><span class="pill ${q.mode === "sa" ? "y" : "n"}">${q.mode === "sa" ? "No calculator" : "Calculator allowed"}</span></div>
      <div class="bbody"><p class="hnote" style="margin:0 0 8px"><b>Question ${B.i + 1}</b> (${marksTxt(q.marks)}). ${SKILLS[q.skill].name}</p><div class="big stem">${q.stim}</div>${q.fig}${q.parts.map((p, k) => partQ(q, p, "big") + (k < n ? answer(q, k) : "")).join("")}</div>
      <div class="acts wrapx">${document.fullscreenEnabled ? `<button class="go line" data-hbfull>${document.fullscreenElement ? "Leave full screen" : "Full screen"}</button>` : ""}<button class="go line" data-hbprev ${B.i ? "" : "disabled"}>Previous question</button><button class="go" data-hbnext ${!left && last ? "disabled" : ""}>${left ? (q.parts.length > 1 ? `Show the answer to part ${q.parts[n].label}` : "Show the answer") : last ? "End of the homework" : "Next question"}</button></div>`;
    $$("[data-hb]", V).forEach((b) => { b.onclick = () => { B.i = +b.dataset.hb; draw(); $(`[data-hb="${B.i}"]`).focus({ preventScroll: true }); }; }); $("[data-hbprev]", V).onclick = () => { B.i--; draw(true); };
    $("[data-hbnext]", V).onclick = () => { if (left) B.n[B.i]++; else B.i++; draw(true); if (left) { const A = $$(".sol.big", V); A[A.length - 1].scrollIntoView({ block: "nearest" }); } else V.scrollIntoView({ block: "start" }); };
    if (focus) $("[data-hbnext]", V).focus({ preventScroll: true });
    const f = $("[data-hbfull]", V); if (f) f.onclick = async () => { try { if (document.fullscreenElement) await document.exitFullscreen(); else await V.requestFullscreen(); } catch (x) { f.textContent = "Full screen is blocked here"; f.disabled = true; } };
  }
  document.addEventListener("fullscreenchange", () => draw(true));
  document.addEventListener("keydown", (e) => { if (!$("#hb") || !["ArrowRight", "ArrowLeft", " "].includes(e.key) || (e.key === " " && e.target.closest("button,a") && !e.target.closest("[data-hbnext]"))) return; e.preventDefault(); $(e.key === "ArrowLeft" ? "[data-hbprev]" : "[data-hbnext]").click(); });

  /* ---------- a copy of everything on this device, apart from the name, class and teacher ---------- */
  const MORE = ["mk", "ch", "hw", "hws", "alts", "plan", "ref", "catch"];
  const copyOut = () => { const d = { app: "y8s", version: 2, saved: new Date().toISOString() }; [...KEYS, ...MORE].forEach((k) => { d[k] = load(k, null); }); return d; };
  const num = (x) => (Number.isFinite(x) ? x : 0), flat = (x, f) => Object.fromEntries(Object.entries(isObj(x) ? x : {}).filter(([k, v]) => /^\d+$/.test(k) && f(v)));
  /* read a saved set from a file. Marks are worked out again, apart from the ones that a student gave. Null if anything is wrong with it */
  function cleanSet(x) {
    try {
      if (!isObj(x) || x.sub || !Array.isArray(x.items) || !x.items.length || !(altOf(x.lesson) || LEARN[x.lesson])) return null; const n = x.items.length; if (x.ans.length !== n || x.res.length !== n || !(x.i >= 0 && x.i < n)) return null;
      const items = x.items.map(([s, t, z]) => { if (TYPE[t] !== s || !Number.isInteger(z)) throw 0; return [s, t, z]; }), Q = items.map((z) => make(...z)), ans = x.ans.map((a, i) => Q[i].parts.map((p, k) => (typeof a[k] === "string" ? a[k].slice(0, 20000) : p.opts && Number.isInteger(a[k]) && p.opts[a[k]] !== undefined ? a[k] : undefined)));
      const res = x.res.map((r, i) => (!Array.isArray(r) ? null : markAll(Q[i], ans[i]).map((m, k) => { const p = Q[i].parts[k], g = r[k] || {}; if (p.kind !== "txt") return m; m.m = Number.isInteger(g.m) && g.m >= 0 && g.m <= p.marks ? g.m : null; if (Array.isArray(g.tk)) m.tk = g.tk.filter((z) => /^\d-\d$/.test(z)); return m; })));
      const s = { lesson: x.lesson, skills: [...new Set(items.map((z) => z[0]))], title: esc(plain(x.title).replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"')).slice(0, 200), items, ans, res, i: Math.floor(x.i), done: !!x.done };
      ["home", "rev", "wait"].forEach((k) => { if (x[k]) s[k] = true; }); ["id0", "uid", "start", "seen", "handed", "at", "reading"].forEach((k) => { if (Number.isFinite(x[k])) s[k] = x[k]; }); s.redone = flat(x.redone, (v) => v === "right" || v === "part"); s.flags = flat(x.flags, (v) => v === 1);
      s.hints = Object.fromEntries(Object.entries(flat(x.hints, isObj)).map(([k, v]) => [k, Object.fromEntries(Object.entries(v).filter(([a, b]) => /^(r|\d)$/.test(a) && Number.isInteger(b)))])); if (isObj(x.plan) && altOf(x.plan.id) && /^[\d-]{10}$/.test(x.plan.day)) s.plan = { id: x.plan.id, day: x.plan.day };
      if (LEARN[x.catch] && x.lesson === x.catch && !x.exam && !x.hw) s.catch = x.catch; if (x.exam) { if (!altOf(x.lesson) || !altOf(x.lesson).mc || !s.uid || !s.start) return null; s.exam = true; s.split = Math.min(n, Math.max(0, Math.floor(num(x.split)))); if (Array.isArray(x.used)) s.used = x.used.filter(Number.isFinite); }
      if (x.hw) { const h = readHw(x.hw.hash), code = String(x.hw.code || ""); if (!h || h.qs.length !== n || h.qs.some((q, i) => q.type !== items[i][1])) return null; s.hw = { id: hwId(h), hash: h.hash, due: h.due, code: /^[a-z0-9_.-]+$/i.test(code) && readHw(`#hw/0/${code}/x`) ? code : h.id }; }
      return s;
    } catch (e) { return null; }
  }
  /* the copy with more work in it wins: finished before unfinished, then the later one */
  const better = (a, b) => (!b ? true : !!a.done !== !!b.done ? !!a.done : (a.at || a.seen || 0) > (b.at || b.seen || 0));
  /* add a copy to what is already here. Returns the number of homeworks in it */
  function copyIn(d) {
    if (!isObj(d) || d.app !== "y8s" || (d.results && !(Array.isArray(d.results) && d.results.every((r) => r && SKILLS[r.s] && Number.isFinite(r.m) && Number.isFinite(r.of) && r.of > 0)))) throw Error("copy");
    /* the same question marked again on either device is one result, and the later one is kept */
    const R = new Map(), key = (r) => (r.set ? `${r.set}/${r.k}/${r.t}` : `${r.d}${r.t}${r.k}`); [...(d.results || []), ...list("results")].forEach((r) => { const o = R.get(key(r)); if (!o || r.d >= o.d) R.set(key(r), r); }); save("results", [...R.values()].sort((a, b) => a.d - b.d).slice(-3000));
    ["mk", "ch"].forEach((k) => { if (isObj(d[k])) save(k, Object.assign({}, d[k], load(k, {}))); });
    const H = hwAll(); let n = 0; Object.values(isObj(d.hw) ? d.hw : {}).forEach((x) => { const s = cleanSet(x); if (!s || !s.hw) return; n++; if (better(s, H[s.hw.id])) H[s.hw.id] = s; }); save("hw", Object.fromEntries(Object.entries(H).sort((a, b) => (b[1].at || 0) - (a[1].at || 0)).slice(0, 40)));
    const O = obj("hws"); Object.values(isObj(d.hws) ? d.hws : {}).forEach((x) => { const h = x && typeof x.h === "string" && readHw(x.h); if (h && !O[hwId(h)]) O[hwId(h)] = { h: h.hash, at: num(x.at), ...(x.off ? { off: 1 } : {}) }; }); save("hws", O);
    const A = obj("alts"); Object.values(isObj(d.alts) ? d.alts : {}).forEach((x) => { const s = cleanSet(x); if (s && s.exam && better(s, A[s.lesson])) A[s.lesson] = s; }); save("alts", A);
    const mine = load("set", null), s = d.set && !d.set.exam && !d.set.hw ? cleanSet(d.set) : null; if (s && !s.done && (!mine || mine.done)) save("set", s);
    const P = obj("plan"); Object.entries(isObj(d.plan) ? d.plan : {}).forEach(([id, x]) => { if (altOf(id) && !P[id] && isObj(x)) P[id] = x; }); save("plan", P);
    const U = obj("catch"); Object.entries(isObj(d.catch) ? d.catch : {}).forEach(([id, x]) => { if (LEARN[id] && isObj(x)) U[id] = Object.assign(Object.fromEntries(LEARN[id].skills.filter((s) => Number.isFinite(x[s])).map((s) => [s, x[s]])), isObj(U[id]) ? U[id] : {}); }); save("catch", U);
    if (isObj(d.ref)) { const was = sheet(), all = load("ref", null); save("ref", d.ref); const f = sheet(); save("ref", { s: [...new Set([...was.s, ...f.s])], n: { ...f.n, ...was.n }, eg: all ? was.eg : f.eg, fig: all ? was.fig : f.fig }); }
    return n;
  }

  function route(h) {
    let m; if (h === "#map") map(); else if (h === "#teacher") teacherPage(); else if ((m = h.match(/^#catchup-(\d+\.\d+)$/))) catchUp(m[1]); else if ((m = h.match(/^#revision(?:-(alt-[1-7]|exam))?$/))) revision(m[1]); else if (h.startsWith("#board/")) hwBoard(h); else if ((m = h.match(/^#question-([a-z0-9_]+)\.([0-9a-z]{1,7})$/i))) questionPage(m[1], parseInt(m[2], 36)); else return false; return true;
  }
  function click(d) { if (d.mapk !== undefined) { only = d.mapk; const y = window.scrollY; map(); window.scrollTo(0, Math.min(y, document.body.scrollHeight)); $(`[data-mapk="${only}"]`).focus({ preventScroll: true }); } else if (d.tile) openTile(d.tile); else if (d.catch) catchStart(d.catch); else return false; return true; }
  return { catchRow, catchDone, route, click, sealed, boardOf, copyOut, copyIn };
};
